import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';
import { actorId, opponentId, person } from './fixtures/graded-challenge-fixtures.mjs';
import { createField } from '../modules/battlefield/field-state.js';

// Exercise the real composer and its local draft. The field controller supplies
// the same handoff for a map opened from the scene or from an existing bubble.
const run = await openVenueBrowserPreview('comment-field-actions', { localOnly: true });
const { page, output } = run;
const views = [{ width: 1440, height: 940 }, { width: 390, height: 844 }];
const actors = [actorId, opponentId].map(id => ({ ...person(id), ownerUid:'spieler' }));
const battlefield = { ...createField(), fog: 'party',
  tokens: [{ id: actorId, x: 2, y: 3, extra: true }, { id: opponentId, x: 13, y: 3, extra: true }],
  objects: [{ kind: 'wall', x: 8, y: 3 }],
  loot: [{ id: 'key', x: 3, y: 3 }]
};
const inputs = page.locator('#cf-segment-list .comment-segment-textarea');
page.setDefaultTimeout(7500);
console.log(output);

try {
  for (const viewport of views) {
    await page.setViewportSize(viewport);
    const threadId = 'test::session:field-' + viewport.width;
    await page.evaluate(({ threadId, actors, battlefield }) => {
      const marker = (id, title, mode, x) => ({
        id, entryId: threadId, serverValidatedMechanics: true, herausforderung: {
          title, publicDescription: title, elementType: 'item', activation: { field: { mode, x, y: 3 } },
          approaches: [{ approachId: 'pick', label: 'Schloss öffnen', preferredSkills: ['sleight-of-hand'], difficulty: 15 }]
        }
      });
      const history = [
        { id: 'key', entryId: threadId, serverValidatedMechanics: true, sceneItemEvent: {
          sceneItemId: 'key', operation: 'place', item: { id: 'brass-key', name: 'Messingschlüssel', quantity: '1' }
        } },
        { id: 'board', entryId: threadId, serverValidatedMechanics: true, battlefield },
        marker('lock', 'Das Schloss', 'inspect', 3),
        marker('other', 'Zweites Schloss', 'inspect', 12),
        marker('public', 'Stadttor', 'either', 7)
      ];
      Object.assign(window, {
        _fbAuth: { getAccess: () => ({ authenticated:true, uid:'spieler', role:'user', canModerate:false }) },
        getCurrentCommentThread: () => ({ threadId, kind: 'session', formTitle: 'Sitzung fortführen' }),
        getCurrentCommentThreadId: () => threadId, getCachedCommentsForThread: () => history,
        getAvailableCommentCharacters: () => actors,
        getAvailableCommentCharacterById: id => actors.find(actor => actor.id === id),
        loadSceneActorData: async () => {}
      });
    }, { threadId, actors, battlefield });
    const request = { threadId, actorId, action: 'speech', name: 'Messingschlüssel' };
    const open = options => page.evaluate(data => openCommentFormForField(data), { ...request, ...options });
    assert.equal(await open({ threadId: 'other' }), false);
    assert.ok(await open());
    await inputs.first().waitFor();
    assert.equal(await inputs.count(), 1);
    assert.match(await inputs.first().getAttribute('placeholder'), /Messingschlüssel/);
    assert.equal(await inputs.first().inputValue(), '');
    assert.deepEqual(await page.evaluate(() => [_selectedCharId, _commentSegments[0].mechanicMode,
      buildCommentSegmentsForSave().length]), [actorId, 'normal', 0]);
    await run.capture('rede-' + viewport.width);
    const text = 'Wem gehört wohl dieser Schlüssel?';
    await inputs.first().fill(text);
    const hints = page.locator('#cf-segment-list .bf-discoveries').first();
    await hints.locator('summary').click();
    assert.doesNotMatch(await hints.innerText(), /Zweites Schloss/);
    await hints.getByRole('button', { name: /Messingschlüssel/ }).click();
    const picker = page.locator('dialog.bf-interaction[open]');
    assert.equal(await picker.locator('[data-field-choice="speech"]').count(), 1);
    await run.capture('auswahl-' + viewport.width);
    await picker.locator('[data-field-choice="pickup"]').click();
    await inputs.nth(1).waitFor();
    assert.equal(await inputs.first().inputValue(), text);
    assert.equal(await inputs.nth(1).inputValue(), 'Hebt Messingschlüssel auf.');
    assert.equal(await page.locator('#cf-segment-list [data-inventory-use-input="selection"]').inputValue(), 'scene|key');
    assert.equal(await page.locator('#cf-segment-list [data-inventory-use-input="operation"]').inputValue(), 'pickup');
    await run.capture('aufheben-' + viewport.width);
    assert.equal(await open({ segmentId: 'deleted' }), false);
    assert.equal(await open({ actorId: opponentId }), false);
    assert.equal(await page.evaluate(() => _selectedCharId), actorId);
    await page.evaluate(() => closeCommentForm());
    assert.ok(await open({ action: 'interact', name: 'Schloss' }));
    await inputs.nth(2).waitFor();
    assert.ok(await inputs.nth(2).evaluate(el => el === document.activeElement));
    assert.match(await inputs.nth(2).getAttribute('placeholder'), /Schloss/);
    await inputs.nth(2).fill('Prüft die Scharniere.');
    assert.ok(await page.evaluate(actorId => {
      const [challenge] = AleriaHerausforderung.collectApproaches(getCachedCommentsForThread());
      return openCommentFormForSkillChallenge(challenge, 'sleight-of-hand', actorId);
    }, actorId));
    assert.deepEqual(await page.evaluate(() => _commentSegments.map(s => s.mechanicMode)), ['normal', 'normal', 'normal', 'skill']);
    assert.deepEqual(await page.evaluate(() => {
      const s = _commentSegments.at(-1);
      return [s.skillTargetChallengeId, s.skillId, s.challengeReplyToCommentId, s.storedSkillResolution];
    }), ['herausforderung:lock:pick', 'sleight-of-hand', 'lock', null]);
    assert.equal(await inputs.first().inputValue(), text);
    const target = page.locator('#cf-segment-list [data-skill-input="targetActorKey"]');
    assert.match(await target.innerText(), /Das Schloss/);
    assert.doesNotMatch(await target.innerText(), /Zweites Schloss/);
    assert.ok(await target.locator('option[value="herausforderung:public"]').evaluate(option => option.disabled));
    await target.scrollIntoViewIfNeeded();
    await run.capture('probe-' + viewport.width);
    await page.locator('#cf-char-picker [data-id="' + opponentId + '"]').click();
    const clear = page.locator('[data-skill-action="clear-field-target"]');
    await clear.waitFor();
    assert.equal(await target.count(), 0);
    assert.match(await page.evaluate(async () => {
      const segment = _commentSegments.at(-1), submission = { threadId: getCurrentCommentThreadId(), characterId: _selectedCharId };
      try {
        await AleriaSkillChecks.resolveDraftSegment(segment, submission, {
          comments: getCachedCommentsForThread(), profileResolver: { resolve: actor => ({ characterId: actor.id }) }
        });
      } catch (error) { return error.message; }
    }), /gerade nicht untersuchen/);
    await clear.click();
    assert.doesNotMatch(await target.innerText(), /Das Schloss/);
    assert.match(await target.innerText(), /Zweites Schloss/);
    await hints.locator('summary').click();
    assert.match(await hints.innerText(), /Zweites Schloss/);
    assert.doesNotMatch(await hints.innerText(), /Das Schloss|Messingschlüssel/);
    assert.equal(await inputs.first().inputValue(), text);
    await page.evaluate(() => closeCommentForm());
  }
  assert.deepEqual(run.errors, []);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ views, passed: true,
    network: 'local GET only', actors: 'synthetic', actions: ['speech', 'pickup', 'interact', 'challenge'],
    draft: 'same actor, different actor, stale section and reopen' }, null, 2));
} catch (error) {
  console.log(run.errors);
  await run.capture('error');
  throw error;
} finally {
  await run.close();
}
