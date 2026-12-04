import { readFile } from 'node:fs/promises';
import test, { after, before } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment
} from '@firebase/rules-unit-testing';
import assert from 'node:assert/strict';
import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, query, setDoc, updateDoc, runTransaction, where, writeBatch } from 'firebase/firestore';
import { saveCharacterContent } from '../../AleriaAlmanach/modules/characters/character-content-firebase.js';

const PROJECT_ID = process.env.ALERIA_RULES_TEST_PROJECT || 'aleria-default-rules-test';
if (process.env.ALERIA_RULES_TEST_PROJECT && !PROJECT_ID.startsWith('demo-')) throw Error('An isolated rules project must use a demo- project ID.');
let environment;

function comment(createdBy, overrides = {}) {
  return {
    entryId: 'brandhof-test',
    text: 'Ein unverfänglicher Beitrag.',
    charName: 'Testfigur',
    createdBy,
    createdAtClient: 1,
    ...overrides
  };
}

before(async () => {
  environment = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8'),
      host: '127.0.0.1',
      port: Number(process.env.FIRESTORE_RULES_TEST_PORT || 8080)
    }
  });
});

after(async () => environment?.cleanup());
test.beforeEach(async () => environment.clearFirestore());

test('first avatar and editorial saves create a local figure online with its original identity', async () => {
  const player = environment.authenticatedContext('ordinary-player').firestore();
  for (const data of [
    { portrait: '/portrait.png', emotes: [{ img: '/avatar.png', label: 'Freude' }], imageSets: [{ id: 'standard' }], updatedAt: 'now' },
    { bio: 'An edited description', updatedAt: 'now' },
    { archived: true, updatedAt: 'now' }
  ]) {
    const reference = doc(player, 'characters', `local-${Object.keys(data)[0]}`);
    await assertSucceeds(saveCharacterContent({ db: player, reference, getDoc, setDoc, runTransaction, data,
      source: { name: 'Local test figure', identity: { worldPersonId: 'world-test' }, inventory: { items: [{ id: 'ignored' }] } },
      userId: 'ordinary-player' }));
    const stored = (await getDoc(reference)).data();
    assert.equal(stored.name, 'Local test figure');
    assert.equal(stored.ownerUid, 'ordinary-player');
    assert.equal(stored.identity.worldPersonId, 'world-test');
    assert.equal(stored.inventory, undefined);
    assert.equal(stored.combatProfile, undefined);
    for (const field of Object.keys(data)) assert.deepEqual(stored[field], data[field]);
  }
});

test('ordinary players can save images on existing locked figures without copying other profile sections', async () => {
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'characters/existing'), { name: 'Existing', ownerUid: 'original-owner',
      createdBy: 'original-creator', inventory: { definitionSchemaVersion: 1, items: [{ id: 'real-item' }], revision: 19 },
      combatProfile: { revision: 23, hitPoints: { current: 1 } }, biography: { text: 'Keep this' } });
    await setDoc(doc(context.firestore(), 'combat_profile_locks/characters/records/existing'), { activeEncounterKeys: ['encounter'] });
  });
  const player = environment.authenticatedContext('ordinary-player').firestore();
  const reference = doc(player, 'characters/existing');
  const before = (await getDoc(reference)).data();
  await assertSucceeds(saveCharacterContent({ db: player, reference, getDoc, setDoc, runTransaction,
    userId: 'ordinary-player', source: { name: 'Stale name', inventory: {} }, data: { portrait: '/new.png' } }));
  assert.deepEqual((await getDoc(reference)).data(), { ...before, portrait: '/new.png' });
});

test('two first editorial saves preserve both changes and the initial creator', async () => {
  const first = environment.authenticatedContext('first-player').firestore();
  const second = environment.authenticatedContext('second-player').firestore();
  await Promise.all([
    saveCharacterContent({ db: first, reference: doc(first, 'characters/concurrent'), getDoc, setDoc, runTransaction,
      userId: 'first-player', source: { name: 'Concurrent figure' }, data: { portrait: '/portrait.png' } }),
    saveCharacterContent({ db: second, reference: doc(second, 'characters/concurrent'), getDoc, setDoc, runTransaction,
      userId: 'second-player', source: { name: 'Concurrent figure' }, data: { bio: 'Concurrent description' } })
  ]);
  const stored = (await getDoc(doc(first, 'characters/concurrent'))).data();
  assert.equal(stored.portrait, '/portrait.png');
  assert.equal(stored.bio, 'Concurrent description');
  assert.equal(stored.name, 'Concurrent figure');
  assert(['first-player', 'second-player'].includes(stored.ownerUid));
  assert.equal(stored.createdBy, stored.ownerUid);
});

test('creature image edits work during encounters and merchant binding with an ordinary login', async () => {
  const player = environment.authenticatedContext('ordinary-player').firestore();
  const reader = environment.unauthenticatedContext().firestore();
  for (const sold of [false, true]) {
    const id = sold ? 'sold-creature' : 'owned-creature';
    const source = { name: 'Creature', ownerUid: 'original-owner', inventory: { definitionSchemaVersion: 1, items: [], revision: 7 },
      combatProfile: { revision: 9, hitPoints: { current: 2 } }, loot: { items: [] },
      itemOrigin: sold ? { disposition: 'sold', ownerMerchantId: 'merchant' } : { ownerCharacterId: 'original-character' } };
    await environment.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), 'creatures', id), source);
      await setDoc(doc(context.firestore(), 'combat_profile_locks/creatures/records', id), { activeEncounterKeys: ['encounter'] });
    });
    const reference = doc(player, 'creatures', id);
    await assertSucceeds(updateDoc(reference, { portrait: '/new.png', avatars: [{ img: '/avatar.png', label: 'Neugierig' }] }));
    const stored = (await getDoc(reference)).data();
    assert.deepEqual(stored.inventory, source.inventory);
    assert.deepEqual(stored.combatProfile, source.combatProfile);
    assert.deepEqual(stored.itemOrigin, source.itemOrigin);
    await assertFails(updateDoc(doc(reader, 'creatures', id), { portrait: '/anonymous.png' }));
    await assertFails(updateDoc(reference, { portrait: '/newer.png', combatProfile: { revision: 10 } }));
    await assertFails(updateDoc(reference, { inventory: { definitionSchemaVersion: 1, items: [] } }));
    if (sold) await assertFails(updateDoc(reference, { portrait: '/newer.png', itemOrigin: { disposition: 'owned' } }));
  }
});

test('Gruppenbuchungsbelege sind nur für Akteur und Spielleitung lesbar und für alle Browser schreibgeschützt', async () => {
  const actor = environment.authenticatedContext('owner').firestore(), stranger = environment.authenticatedContext('other').firestore();
  const gm = environment.authenticatedContext('gm', { aleriaRole: 'moderator' }).firestore();
  await environment.withSecurityRulesDisabled(context => setDoc(doc(context.firestore(), 'group_inventory_transactions/test'), { actorUid: 'owner', groupId: 'crew' }));
  await assertSucceeds(getDoc(doc(actor, 'group_inventory_transactions/test')));
  await assertSucceeds(getDoc(doc(gm, 'group_inventory_transactions/test')));
  await assertFails(getDoc(doc(stranger, 'group_inventory_transactions/test')));
  await assertFails(getDoc(doc(environment.unauthenticatedContext().firestore(), 'group_inventory_transactions/test')));
  for (const database of [actor, stranger, gm]) {
    await assertFails(setDoc(doc(database, 'group_inventory_transactions/new'), { actorUid: 'owner' }));
    await assertFails(updateDoc(doc(database, 'group_inventory_transactions/test'), { groupId: 'other' }));
    await assertFails(deleteDoc(doc(database, 'group_inventory_transactions/test')));
  }
});

test('Handelsbelege und Verkaufsablage bleiben serververwaltet; öffentliche Projektionen liefert die Callable', async () => {
  const actor = environment.authenticatedContext('owner').firestore(), stranger = environment.authenticatedContext('other').firestore();
  const gm = environment.authenticatedContext('gm', { aleriaRole: 'moderator' }).firestore();
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'scene_trade_transactions/test'), { actorUid: 'owner', receipt: { lines: [] } });
    await setDoc(doc(context.firestore(), 'item_merchant_sold/test'), { merchantId: 'shop', item: { name: 'Persönlicher Gegenstand' } });
    await setDoc(doc(context.firestore(), 'comments/trade-only'), comment('owner', { sceneTrade: { schemaVersion: 1, lines: [] } }));
  });
  await assertSucceeds(getDoc(doc(actor, 'scene_trade_transactions/test')));
  await assertSucceeds(getDoc(doc(gm, 'scene_trade_transactions/test')));
  await assertFails(getDoc(doc(stranger, 'scene_trade_transactions/test')));
  for (const database of [actor, stranger, gm]) {
    await assertFails(getDoc(doc(database, 'item_merchant_sold/test')));
    for (const collection of ['scene_trade_transactions', 'item_merchant_sold']) {
      await assertFails(setDoc(doc(database, `${collection}/forged`), { actorUid: 'owner' }));
      await assertFails(updateDoc(doc(database, `${collection}/test`), { note: 'edit' }));
      await assertFails(deleteDoc(doc(database, `${collection}/test`)));
    }
    await assertFails(updateDoc(doc(database, 'comments/trade-only'), { text: 'Handel ändern' }));
    await assertFails(deleteDoc(doc(database, 'comments/trade-only')));
  }
});

test('verkaufte Tiere bleiben beim Händler; ehemalige Besitzer können Bindung und Profil nicht verändern', async () => {
  const owner = environment.authenticatedContext('owner').firestore(), gm = environment.authenticatedContext('gm', { aleriaRole: 'moderator' }).firestore();
  const itemOrigin = { instanceId: 'horse-instance', inventoryItemId: 'horse-item', ownerCharacterId: '', ownerMerchantId: 'shop', disposition: 'sold' };
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'creatures/sold-horse'), { name: 'Morgenwind', ownerUid: 'owner', itemOrigin });
    await setDoc(doc(context.firestore(), 'creatures/ordinary'), { name: 'Gewöhnliches Tier', ownerUid: 'owner' });
  });
  for (const changes of [{ name: 'Fremder Name' }, { itemOrigin: { disposition: 'owned' } }, { combatProfile: { hitPoints: { current: 99 } } }]) {
    await assertFails(updateDoc(doc(owner, 'creatures/sold-horse'), changes));
  }
  await assertFails(deleteDoc(doc(owner, 'creatures/sold-horse')));
  await assertSucceeds(updateDoc(doc(gm, 'creatures/sold-horse'), { notes: 'Geprüfter Händlerbestand' }));
  await assertFails(updateDoc(doc(gm, 'creatures/sold-horse'), { itemOrigin: { disposition: 'owned' } }));
  await assertSucceeds(updateDoc(doc(owner, 'creatures/ordinary'), { notes: 'Weiterhin editierbar' }));
  await assertFails(updateDoc(doc(owner, 'creatures/ordinary'), { itemOrigin }));
  await assertFails(setDoc(doc(owner, 'creatures/forged-sold'), { ownerUid: 'owner', itemOrigin }));
});

test('Questverläufe sind öffentlich lesbar; Browser können Fortschritt und Auszahlungen auch als GM nicht fälschen', async () => {
  const player=environment.authenticatedContext('owner').firestore(),gm=environment.authenticatedContext('gm',{aleriaRole:'moderator'}).firestore(),reader=environment.unauthenticatedContext().firestore();
  await environment.withSecurityRulesDisabled(async context=>{
    for(const name of ['quests','quest_runs','quest_events','quest_reward_claims','group_quest_accounts']) await setDoc(doc(context.firestore(),`${name}/test`),{title:'Test',actorUid:'owner'});
    await setDoc(doc(context.firestore(),'quest_transactions/test'),{actorUid:'owner'});
  });
  for(const name of ['quests','quest_runs','quest_events','quest_reward_claims','group_quest_accounts']){
    await assertSucceeds(getDoc(doc(reader,`${name}/test`)));
    await assertFails(updateDoc(doc(player,`${name}/test`),{status:'completed'}));
    await assertFails(setDoc(doc(gm,`${name}/forged`),{rewardStatus:'claimed'}));
  }
  await assertSucceeds(getDoc(doc(player,'quest_transactions/test')));
  await assertFails(getDoc(doc(reader,'quest_transactions/test')));
});
test('kanonische Itemversionen sind öffentlich lesbar; Browser können Regeln und geschützten Besitz nicht überschreiben', async () => {
  const player = environment.authenticatedContext('owner').firestore();
  const reader = environment.unauthenticatedContext().firestore();
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'item_definitions/item:test'), { id: 'item:test', revision: 'one' });
    await setDoc(doc(context.firestore(), 'item_definition_versions/item:test@one'), { id: 'item:test', revision: 'one' });
    await setDoc(doc(context.firestore(), 'characters/owner'), { ownerUid: 'owner', name: 'Test', inventory: { definitionSchemaVersion: 1, items: [] }, combatProfile: {} });
  });
  await assertSucceeds(getDoc(doc(reader, 'item_definition_versions/item:test@one')));
  await assertFails(setDoc(doc(player, 'item_definitions/item:test'), { revision: 'forged' }));
  await assertFails(setDoc(doc(player, 'item_unique_claims/unique:test'), { instanceId: 'forged' }));
  await assertFails(updateDoc(doc(player, 'characters/owner'), { inventory: { items: [] } }));
  await assertFails(updateDoc(doc(player, 'characters/owner'), { combatProfile: { weapons: [] } }));
  await assertSucceeds(updateDoc(doc(player, 'characters/owner'), { name: 'Bearbeitbare Biographie' }));
});

test('öffentliche Spieldaten bleiben ohne Anmeldung lesbar', async () => {
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'characters/gawain'), { name: 'Gawain', ownerUid: 'owner' });
  });
  await assertSucceeds(getDoc(doc(environment.unauthenticatedContext().firestore(), 'characters/gawain')));
});

test('abgeleitete Kommentaraktivität ist lesbar, aber auch für Redakteure nicht schreibbar', async () => {
  const reader = environment.unauthenticatedContext().firestore();
  const editor = environment.authenticatedContext('editor', { aleriaRole: 'editor' }).firestore();
  for (const path of ['comment_activity/thread', 'comment_activity_meta/state']) {
    await environment.withSecurityRulesDisabled(context => setDoc(doc(context.firestore(), path), { ready: true }));
    await assertSucceeds(getDoc(doc(reader, path)));
    await assertFails(setDoc(doc(editor, path), { ready: false }));
    await assertFails(deleteDoc(doc(editor, path)));
  }
});

test('Szenenabschlüsse und GitHub-Erfolgsbelege können nicht vom Browser gefälscht werden', async () => {
  const player = environment.authenticatedContext('owner').firestore();
  const threadId = 'hearing::session:main';
  const turnRef = doc(player, 'comment_turns', threadId);
  await assertSucceeds(setDoc(turnRef, { threadId, current: 'erdi', updatedBy: 'owner' }));
  await assertFails(updateDoc(turnRef, { current: 'ended' }));
  await assertFails(updateDoc(turnRef, { sceneBackup: { id: 'forged', status: 'saved', url: 'https://github.com/forged' } }));
  await environment.withSecurityRulesDisabled(async context => {
    await updateDoc(doc(context.firestore(), 'comment_turns', threadId), { current: 'ended', sceneBackup: { id: 'one', status: 'saved' } });
    await setDoc(doc(context.firestore(), 'scene_backup_jobs/one'), { moduleJson: 'private staging', status: 'saved' });
  });
  await assertSucceeds(getDoc(doc(environment.unauthenticatedContext().firestore(), 'comment_turns', threadId)));
  await assertSucceeds(updateDoc(turnRef, { current: 'patrick', updatedBy: 'owner' }));
  await assertFails(updateDoc(turnRef, { sceneBackup: null }));
  await assertFails(deleteDoc(turnRef));
  await assertFails(getDoc(doc(player, 'scene_backup_jobs/one')));
  await assertFails(setDoc(doc(player, 'scene_backup_jobs/two'), { status: 'queued' }));
});

test('Kalendertermine benötigen Anmeldung, gültige Daten und die nächste Revision', async () => {
  const player = environment.authenticatedContext('owner').firestore();
  const anonymous = environment.unauthenticatedContext().firestore();
  const event = {
    id: 'audienz', schemaVersion: 1, title: 'Audienz', type: 'audience',
    start: { year: 1740, month: 3, day: 9 }, end: { year: 1740, month: 3, day: 9 },
    startTime: '', endTime: '', location: 'Gwynthor', summary: '', icon: '', articleHref: '',
    recurrence: 'none', participants: [], revision: 1, deleted: false, updatedBy: 'owner', updatedAt: null
  };
  await assertFails(setDoc(doc(anonymous, 'calendar_events/audienz'), event));
  await assertFails(setDoc(doc(player, 'calendar_events/audienz'), { ...event, start: { ...event.start, month: 14 } }));
  await assertSucceeds(setDoc(doc(player, 'calendar_events/audienz'), event));
  await assertSucceeds(getDoc(doc(anonymous, 'calendar_events/audienz')));
  await assertFails(updateDoc(doc(player, 'calendar_events/audienz'), { title: 'Veraltet', revision: 1 }));
  await assertSucceeds(updateDoc(doc(player, 'calendar_events/audienz'), { title: 'Geändert', revision: 2 }));
  await assertSucceeds(updateDoc(doc(player, 'calendar_events/audienz'), { deleted: true, revision: 3 }));
  await assertFails(deleteDoc(doc(player, 'calendar_events/audienz')));
});

test('nur reine Zeitmarker können gezielt bearbeitet werden, ohne Rast- oder Kampfzustand zu öffnen', async () => {
  const player = environment.authenticatedContext('owner').firestore();
  const marker = { presetKey: 'morning', title: 'Morgen', anchorDay: 1, anchorSeconds: 21600, calendarDay: 1, calendarDate: { year: 1740, month: 3, day: 9 } };
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'comments/time'), comment('owner', { sceneTimeEvent: marker, mechanicalAudit: true, commentSegments: null }));
    await setDoc(doc(context.firestore(), 'comments/rest-time'), comment('owner', { sceneTimeEvent: marker, sceneRest: { kind: 'long' } }));
  });
  await assertSucceeds(updateDoc(doc(player, 'comments/time'), { text: 'Mittag', sceneTimeEvent: { ...marker, title: 'Mittag', anchorSeconds: 43200 } }));
  await assertFails(updateDoc(doc(environment.unauthenticatedContext().firestore(), 'comments/time'), { text: 'Fremd' }));
  await assertFails(updateDoc(doc(player, 'comments/time'), { createdBy: 'forged' }));
  await assertFails(updateDoc(doc(player, 'comments/time'), { combatTransaction: { id: 'forged' } }));
  await assertFails(updateDoc(doc(player, 'comments/rest-time'), { text: 'Umschreiben', sceneTimeEvent: marker }));
});

const transitionSource = 'arrival-test::session:departure';
const transitionTarget = 'arrival-test::session:destination';
const transitionDate = { year: 1740, month: 3, day: 10 };
const transition = {
  transitionId: 'clock-pair', source: { threadId: transitionSource }, target: { threadId: transitionTarget },
  flavourText: 'Wechsel durch den Torbogen.'
};
const arrivalTime = { anchorDay: 1, anchorSeconds: 43200, calendarDay: 1, calendarDate: transitionDate };

function transitionDocument(entryId, sceneTransition, extra = {}) {
  return comment('owner', {
    entryId, sceneTransition, commentMode: 'scene-transition', commentKind: 'scene-transition-event',
    orderKey: 20, serverCommitted: true, mechanicalAudit: false, ...extra
  });
}

test('only the server can set the bound arrival clock on a transition comment', async () => {
  const player = environment.authenticatedContext('owner').firestore();
  const reader = environment.unauthenticatedContext().firestore();
  const origin = transitionDocument(transitionSource, transition);
  const destination = transitionDocument(transitionTarget, { ...transition, arrivalTime }, { sceneStartDateAleria: transitionDate });
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'comments/departure'), origin);
    await setDoc(doc(context.firestore(), 'comments/arrival'), destination);
    await setDoc(doc(context.firestore(), 'comments/ordinary'), comment('owner'));
  });
  const target = doc(player, 'comments/arrival');
  const source = doc(player, 'comments/departure');
  await assertFails(setDoc(doc(player, 'comments/new-arrival'), destination));
  await assertFails(updateDoc(doc(player, 'comments/ordinary'), { sceneTransition: destination.sceneTransition }));
  await assertFails(updateDoc(source, { 'sceneTransition.arrivalTime': arrivalTime }));
  for (const patch of [
    { 'sceneTransition.arrivalTime.anchorSeconds': 1 },
    { 'sceneTransition.arrivalTime': deleteField() },
    { sceneTransition: null },
    { 'sceneTransition.target.threadId': transitionSource },
    { entryId: transitionSource },
    { sceneStartDateAleria: { ...transitionDate, day: 12 } },
    { orderKey: 3 }, { serverCommitted: false }, { localOnly: true },
    { commentMode: 'scene-time' }, { commentKind: 'scene-time-event' }
  ]) await assertFails(updateDoc(target, patch));

  await assertSucceeds(updateDoc(target, { text: 'Ein erlaubter Textwechsel.' }));
  await assertSucceeds(updateDoc(source, { 'sceneTransition.flavourText': 'Älterer Wechsel bleibt bearbeitbar.' }));
  const pair = await assertSucceeds(getDocs(query(collection(reader, 'comments'), where('sceneTransition.transitionId', '==', transition.transitionId))));
  assert.deepEqual(pair.docs.map(item => item.id).sort(), ['arrival', 'departure']);
  assert.deepEqual((await getDoc(target)).data().sceneTransition.arrivalTime, arrivalTime);

  const batch = writeBatch(player);
  batch.delete(source);
  batch.delete(target);
  await assertSucceeds(batch.commit());
  assert.equal((await getDoc(target)).exists(), false);
  assert.equal((await getDoc(source)).exists(), false);
});

test('the time-marker update rule cannot change the clock interpretation of an arrival receipt', async () => {
  const player = environment.authenticatedContext('owner').firestore();
  const marker = { ...arrivalTime, title: 'Alte Uhrzeit' };
  await environment.withSecurityRulesDisabled(context => setDoc(doc(context.firestore(), 'comments/arrival-with-marker'),
    transitionDocument(transitionTarget, { ...transition, arrivalTime }, { sceneTimeEvent: marker })));
  await assertFails(updateDoc(doc(player, 'comments/arrival-with-marker'), {
    text: 'Geänderte Uhrzeit', sceneTimeEvent: { ...marker, anchorSeconds: 40000 }
  }));
});

test('Kommentare brauchen eine Anmeldung, aber keinen bestimmten Verfasser mehr', async () => {
  const anonymous = environment.unauthenticatedContext().firestore();
  const owner = environment.authenticatedContext('owner').firestore();
  const other = environment.authenticatedContext('other').firestore();
  const moderator = environment.authenticatedContext('mod', { aleriaRole: 'moderator' }).firestore();
  await assertFails(setDoc(doc(anonymous, 'comments/a'), comment('owner')));
  await assertFails(setDoc(doc(owner, 'comments/a'), comment('other')));
  await assertFails(setDoc(doc(owner, 'comments/a'), comment('owner')));
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'comments/a'), comment('owner'));
  });
  await assertFails(updateDoc(doc(anonymous, 'comments/a'), { text: 'Ohne Anmeldung' }));
  await assertSucceeds(updateDoc(doc(other, 'comments/a'), { text: 'Fremdänderung' }));
  await assertSucceeds(updateDoc(doc(owner, 'comments/a'), { text: 'Eigene Änderung' }));
  await assertSucceeds(updateDoc(doc(moderator, 'comments/a'), { text: 'Moderiert' }));
});

test('jeder angemeldete Nutzer darf einen normalen fremden Kommentar löschen, aber niemand ohne Anmeldung', async () => {
  const anonymous = environment.unauthenticatedContext().firestore();
  const other = environment.authenticatedContext('other').firestore();
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'comments/deletable'), comment('owner'));
  });
  await assertFails(deleteDoc(doc(anonymous, 'comments/deletable')));
  await assertSucceeds(deleteDoc(doc(other, 'comments/deletable')));
});

test('reine Szenenzeit lässt sich auch als älterer oder auditierter Eintrag nach Anmeldung löschen', async () => {
  const anonymous = environment.unauthenticatedContext().firestore();
  const other = environment.authenticatedContext('other', { firebase: { sign_in_provider: 'anonymous' } }).firestore();
  const marker = { presetKey: 'evening', title: 'Der Abend senkt sich', timeLabel: 'Abend' };
  const samples = [
    { sceneTimeEvent: marker },
    { sceneTimeEvent: marker, mechanicalAudit: true, serverCommitted: true, commentSegments: null },
    {
      sceneTimeEvent: { ...marker, anchorDay: 1, anchorSeconds: 64800, calendarDay: 1, calendarDate: { year: 1740, month: 3, day: 9 } },
      mechanicalAudit: true, serverCommitted: true, commentSegments: []
    }
  ];
  await environment.withSecurityRulesDisabled(async context => {
    for (const [index, sample] of samples.entries()) {
      await setDoc(doc(context.firestore(), `comments/time-delete-${index}`), comment('owner', sample));
    }
  });
  for (const index of samples.keys()) {
    await assertFails(deleteDoc(doc(anonymous, `comments/time-delete-${index}`)));
    await assertSucceeds(deleteDoc(doc(other, `comments/time-delete-${index}`)));
    const deleted = await getDoc(doc(other, `comments/time-delete-${index}`));
    if (deleted.exists()) throw new Error('Der Zeitmarker wurde nicht gelöscht.');
  }
});

test('Szenenzeit erlaubt kein Löschen verbundener Spielvorgänge, auch nicht als Moderator', async () => {
  const owner = environment.authenticatedContext('owner').firestore();
  const moderator = environment.authenticatedContext('mod', { aleriaRole: 'moderator' }).firestore();
  const samples = [
    { sceneRest: { type: 'long' } },
    { restTransaction: { transactionId: 'rest-1' } },
    { combatTransaction: { transactionId: 'combat-1' } },
    { combatResolution: { resolutionId: 'combat-1' } },
    { combatEncounter: { encounterId: 'encounter-1' } },
    { combatStatus: { actorId: 'gawain', operation: 'add' } },
    { inventoryTransaction: { transactionId: 'inventory-1' } },
    { sceneInventoryTransfer: { transferId: 'transfer-1' } },
    { sceneTrade: { schemaVersion: 1, lines: [] } },
    { sceneDiceRoll: { notation: '1W20', results: [12] } },
    { skillResolution: { resolutionId: 'skill-1' } },
    { commentSegments: [{ skillChallenge: { id: 'challenge-1' } }] },
    { commentSegments: [{ combatResolution: { resolutionId: 'combat-1' } }] },
    { commentSegments: [{ inventoryUse: { usageId: 'usage-1' } }] }
  ];
  await environment.withSecurityRulesDisabled(async context => {
    for (const [index, sample] of samples.entries()) {
      await setDoc(doc(context.firestore(), `comments/protected-time-${index}`), comment('owner', {
        sceneTimeEvent: { anchorDay: 1, anchorSeconds: 64800 },
        mechanicalAudit: true, serverValidatedMechanics: true,
        ...sample
      }));
    }
  });
  for (const index of samples.keys()) {
    await assertFails(deleteDoc(doc(owner, `comments/protected-time-${index}`)));
    await assertFails(deleteDoc(doc(moderator, `comments/protected-time-${index}`)));
  }
});

test('mechanische Kommentare können nur serverseitig entstehen und nie verändert werden', async () => {
  const owner = environment.authenticatedContext('owner').firestore();
  const moderator = environment.authenticatedContext('mod', { aleriaRole: 'moderator' }).firestore();
  await assertFails(setDoc(doc(owner, 'comments/forged'), comment('owner', {
    combatTransaction: { transactionId: 'forged' }
  })));
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'comments/mechanical'), comment('owner', {
      combatTransaction: { transactionId: 'trusted' },
      serverValidatedMechanics: true
    }));
  });
  await assertFails(updateDoc(doc(owner, 'comments/mechanical'), { text: 'Umschreiben' }));
  await assertFails(deleteDoc(doc(moderator, 'comments/mechanical')));
});

test('temporäre Zustände können nicht als normaler Kommentar eingeschleust oder direkt überschrieben werden', async () => {
  const player = environment.authenticatedContext('owner').firestore();
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'comments/ordinary'), comment('owner'));
    await setDoc(doc(context.firestore(), 'comments/status'), comment('owner', {
      combatStatus: { actorId: 'gawain', operation: 'add', after: { temporaryConditions: [] } }, serverValidatedMechanics: true
    }));
  });
  await assertFails(updateDoc(doc(player, 'comments/ordinary'), { combatStatus: { actorId: 'gawain', operation: 'reset', after: { current: 999 } } }));
  await assertFails(updateDoc(doc(player, 'comments/status'), { text: 'Umschreiben' }));
  await assertFails(deleteDoc(doc(player, 'comments/status')));
});

test('Würfelbelege entstehen nur serverseitig und bleiben danach unveränderlich', async () => {
  const owner = environment.authenticatedContext('owner').firestore();
  await assertFails(setDoc(doc(owner, 'comments/dice'), comment('owner', {
    sceneDiceRoll: { notation: '1W20', results: [12] }
  })));
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'comments/dice'), comment('owner', {
      sceneDiceRoll: { notation: '1W20', results: [12] },
      mechanicalAudit: true
    }));
  });
  await assertFails(updateDoc(doc(owner, 'comments/dice'), { text: 'Nachträglich geändert' }));
});

test('jeder angemeldete Nutzer darf jede Spielfigur pflegen, aber niemand ohne Anmeldung', async () => {
  const anonymous = environment.unauthenticatedContext().firestore();
  const owner = environment.authenticatedContext('owner').firestore();
  const other = environment.authenticatedContext('other').firestore();
  await assertSucceeds(setDoc(doc(owner, 'characters/gawain'), { name: 'Gawain', ownerUid: 'owner' }));
  await assertFails(updateDoc(doc(anonymous, 'characters/gawain'), { name: 'Ohne Anmeldung' }));
  await assertSucceeds(updateDoc(doc(other, 'characters/gawain'), { name: 'Von anderem Spieler gepflegt' }));
  await assertSucceeds(updateDoc(doc(other, 'characters/gawain'), { ownerUid: 'other' }));
});

test('laufende Kämpfe sperren nur kampfrelevante Profilfelder', async () => {
  const owner = environment.authenticatedContext('owner').firestore();
  await environment.withSecurityRulesDisabled(async context => {
    const database = context.firestore();
    await setDoc(doc(database, 'characters/gawain'), {
      name: 'Gawain', ownerUid: 'owner',
      combatProfile: { progression: { level: 4 } },
      inventory: { items: [] }
    });
    await setDoc(doc(database, 'combat_profile_locks/characters/records/gawain'), {
      activeEncounterKeys: ['brandhof:encounter-1']
    });
  });
  await assertSucceeds(updateDoc(doc(owner, 'characters/gawain'), {
    bio: 'Darf erzählerisch weiter gepflegt werden.'
  }));
  await assertFails(updateDoc(doc(owner, 'characters/gawain'), {
    combatProfile: { progression: { level: 9 } }
  }));
  await assertFails(updateDoc(doc(owner, 'characters/gawain'), {
    inventory: { items: [{ id: 'free-arrow' }] }
  }));
  await assertFails(deleteDoc(doc(owner, 'characters/gawain')));
});

test('nested skill evaluations are locked by the server audit marker', async () => {
  const owner = environment.authenticatedContext('owner').firestore();
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'comments/skill'), comment('owner', {
      commentSegments: [{ skillChallenge: { id: 'challenge-1', difficulty: 14 } }],
      mechanicalAudit: true
    }));
  });
  await assertFails(updateDoc(doc(owner, 'comments/skill'), {
    commentSegments: [{ text: 'The challenge never existed.' }]
  }));
  await assertFails(deleteDoc(doc(owner, 'comments/skill')));
});

test('geteilte Konfiguration darf jeder angemeldete Spieler pflegen', async () => {
  const anonymous = environment.unauthenticatedContext().firestore();
  const player = environment.authenticatedContext('player').firestore();
  await assertFails(setDoc(doc(anonymous, 'char_tabs/config'), { tabs: [] }));
  await assertSucceeds(setDoc(doc(player, 'char_tabs/config'), { tabs: [] }));
});

test('Themenvorschlaege sind oeffentlich lesbar und gemeinsam pflegbar', async () => {
  const anonymous = environment.unauthenticatedContext().firestore();
  const owner = environment.authenticatedContext('owner').firestore();
  const other = environment.authenticatedContext('other').firestore();
  const proposal = {
    title: 'Reise nach Abergwint',
    status: 'open',
    votes: {},
    voteCount: 0,
    travel: {
      enabled: true,
      distance: 420,
      distanceUnit: 'km',
      dailyDistance: 90,
      travelDays: 5,
      totalDays: 6,
      stopovers: [{ place: 'Dunvar', stayDays: 1 }]
    },
    createdBy: 'owner',
    createdAtClient: 1,
    updatedAtClient: 1
  };

  await assertFails(setDoc(doc(anonymous, 'topic_proposals/reise'), proposal));
  await assertSucceeds(setDoc(doc(owner, 'topic_proposals/reise'), proposal));
  await assertSucceeds(getDoc(doc(anonymous, 'topic_proposals/reise')));
  await assertSucceeds(updateDoc(doc(other, 'topic_proposals/reise'), {
    votes: { other: true },
    voteCount: 1,
    updatedAtClient: 2
  }));
  await assertFails(updateDoc(doc(other, 'topic_proposals/reise'), { createdBy: 'other' }));
  await assertFails(deleteDoc(doc(owner, 'topic_proposals/reise')));
});

test('das aktuelle Aleria-Datum ist öffentlich lesbar und nur gültig aktualisierbar', async () => {
  const anonymous = environment.unauthenticatedContext().firestore();
  const player = environment.authenticatedContext('player').firestore();
  const other = environment.authenticatedContext('other').firestore();
  const dateRef = doc(player, 'almanach_settings/current-date');
  const validDate = {
    year: 1740,
    month: 3,
    day: 9,
    schemaVersion: 1,
    updatedAtClient: 1,
    updatedBy: 'player'
  };

  await assertFails(setDoc(doc(anonymous, 'almanach_settings/current-date'), validDate));
  await assertSucceeds(setDoc(dateRef, validDate));
  await assertSucceeds(getDoc(doc(anonymous, 'almanach_settings/current-date')));
  await assertSucceeds(setDoc(doc(other, 'almanach_settings/current-date'), {
    ...validDate,
    day: 10,
    updatedAtClient: 2,
    updatedBy: 'other'
  }));
  await assertFails(setDoc(dateRef, { ...validDate, month: 14 }));
  await assertFails(setDoc(dateRef, { ...validDate, updatedBy: 'other' }));
  await assertFails(deleteDoc(dateRef));
});
