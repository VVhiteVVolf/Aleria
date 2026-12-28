import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createCatalogSpell, getSpellCatalogEntry, listSpellCatalogEntries, resolveCatalogSpellSnapshot } from '../modules/spell-catalog/spell-catalog.js';
import { listSpellCatalogSchools } from '../modules/spell-catalog/spell-catalog-schools.js';
import { getDevelopmentSpellCatalog } from '../modules/character-development/development-learning.js';
import { buildSpellCatalogArchiveEntries } from '../modules/spell-catalog/spell-catalog-archive.js';
import { getCharacterSpellPresentation } from '../modules/characters/character-spell-presentation.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { getConditionUsageBenefits, consumeConditionUsage } from '../modules/combat/combat-condition-usage.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { createCatalogSpell as serverSpell } from '../../firebase/functions/src/generated/spell-catalog/spell-catalog.js';
import { withSpellIcons } from '../tools/spell-icon-directory.mjs';
import { renderEarlierSpell } from '../../Magie/modules/spell-list/spell-list-template.mjs';

const schools = listSpellCatalogSchools().filter(school => school.id !== 'elemente');
const current = schools.flatMap(({ id }) => listSpellCatalogEntries({ catalog: id })).filter(entry => entry.sourceId.startsWith('ZT'));
const earlier = schools.flatMap(({ id }) => listSpellCatalogEntries({ catalog: id, revision: 1 }));

test('71 Schnellzauber aus fünf Vorlagen haben dieselbe Lern-, Archiv- und Serverfassung', async () => {
  const sources = JSON.parse(await readFile(new URL('../../Magie/docs/schnellzauber-20261220/vorlagen.json', import.meta.url), 'utf8'));
  const archive = buildSpellCatalogArchiveEntries();
  const learnable = getDevelopmentSpellCatalog();
  assert.equal(current.length, 71);
  assert.equal(sources.length, current.length);
  const ids = listSpellCatalogSchools({ includeBound:true })
    .flatMap(({id}) => listSpellCatalogEntries({catalog:id}).map(entry => entry.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(archive.map(row => row.data.catalogReference.id).sort(), ids.sort());
  assert.deepEqual(new Set(sources.map(row => row.system.split(' ')[0])), new Set(['Morrowind', 'Oblivion', 'Skyrim', 'D&D', 'DSA']));
  for (const { id } of schools) assert.ok(current.filter(entry => entry.catalog === id).length >= 7);
  for (const entry of current) {
    const source = sources.find(item => item.id === entry.id);
    assert.ok(source.original && source.url.startsWith('https://'), entry.id);
    assert.equal(source.icon, entry.iconPath);
    assert.equal(source.name, entry.name);
    assert.equal(entry.level, 0);
    assert.equal(entry.revision, 2);
    assert.deepEqual(entry.forms, []);
    const spell = createCatalogSpell(entry.id);
    assert.equal(spell.manaCost, 2);
    assert.equal(learnable.find(row => row.id === entry.id).cost, 1);
    assert.deepEqual(archive.find(row => row.data.catalogReference.id === entry.id).data, spell);
    assert.deepEqual(serverSpell(entry.id), spell);
    assert.doesNotMatch(getCharacterSpellPresentation(spell).damage.label, /undefined|NaN/);
    assert.equal(createCatalogSpell(entry.id, { level: 1 }), null);
  }
});

test('478 alte Zauber bleiben nur über gespeicherte Referenzen erreichbar und die Zeichen frei wählbar', async () => {
  const custom = { path: '../IconOrdner/custom.png' };
  const icons = withSpellIcons([custom]);
  assert.equal(icons.length, 1 + 478 + 32 + 32 + 80 + 16 + 256 + 48);
  assert.deepEqual(withSpellIcons(icons), icons);
  assert.equal(icons[0], custom);
  await import('../modules/icon-directory/icon-directory-data.js');
  const actual = globalThis.ALERIA_ICON_DIRECTORY.filter(row => row.folder.startsWith('Frei nutzbare Icons · '));
  assert.deepEqual(actual, icons.slice(1));
  assert.equal(earlier.length, 478);
  for (const entry of [...earlier, ...current]) {
    const sign = actual.find(icon => icon.path === '../' + entry.iconPath);
    assert.ok(sign.name.includes(entry.name), entry.id);
    if (entry.revision === 2) continue;
    assert.equal(getSpellCatalogEntry(entry.id), null);
    const ref = { id: entry.id, revision: 1 };
    const saved = resolveCatalogSpellSnapshot({ id: 'my-copy', catalogReference: ref });
    assert.equal(saved.name, entry.name);
    assert.equal(saved.id, 'my-copy');
    assert.equal(saved.icon, sign.path);
    const card = renderEarlierSpell(entry.id, entry.catalog);
    assert.match(card, /nur für bereits gelernte Zauber/);
    assert.doesNotMatch(card, /zauberkatalog=/);
  }
});

function caster(id) {
  const actor = resolveCombatProfile({ id: 'caster', name: 'Zauberin', combatProfile: {
    progression: { level: 10 }, hitPoints: { current: 8, maximumOverride: 30 },
    magic: { enabled: true, casterTier: 'full', manaResourceId: 'mana-focus', spells: [createCatalogSpell(id)] }
  } }, { actionId: 'spell:' + id });
  actor.resources = actor.resources.map(resource => ({ ...resource, current: resource.maximum }));
  return actor;
}

function patient(current = 20, extra = {}) {
  const profile = resolveCombatProfile({ id: 'patient', name: 'Gegenüber', combatProfile: {
    hitPoints: { current, maximumOverride: 20 }, armorClass: { override: 10 }
  } });
  return { ...profile, ...extra };
}

function resolve(id, target, { save = false, hit = true, total = 5, formula } = {}) {
  const actor = caster(id);
  const roll = win => ({ natural: win ? 15 : 2, total: win ? 99 : -99, dice: [win ? 15 : 2] });
  const dice = {
    async rollAttack({ checkType }) { return roll(checkType === 'saving-throw' ? save : hit); },
    async rollSavingThrow() { return roll(save); },
    async rollDamage({ damageFormula }) {
      if (formula) assert.equal(damageFormula, formula);
      return { notation: damageFormula, dice: [total], total };
    }
  };
  return new CombatResolutionService(dice).resolveAttack({ actor, target: target || actor });
}

test('Berührung, Balsam und Heilender Gefährte unterscheiden Ziel, Heilwurf und Überheilung', async () => {
  const touch = await resolve('restitution-heilsame-beruehrung', patient(0));
  assert.equal(touch.targetSnapshot.hitPointsAfter, 1);
  const balm = 'restitution-heilender-balsam';
  await assert.rejects(resolve(balm, patient()), /nur auf dich/);
  const healed = await resolve(balm, null, { formula: '3d4', total: 9 });
  assert.equal(healed.targetSnapshot.hitPointsAfter, 17);
  const ally = 'restitution-heilender-gefaehrte';
  await assert.rejects(resolve(ally, null), /anderes Ziel/);
  assert.equal((await resolve(ally, patient(12), { formula: '1d10+5', total: 14 })).targetSnapshot.hitPointsAfter, 20);
  assert.equal((await resolve(ally, patient(0), { total: 6 })).targetSnapshot.hitPointsAfter, 6);
  await assert.rejects(resolve('restitution-sterbende-stabilisieren', patient(1)), /0 TP/);
  assert.equal((await resolve('restitution-sterbende-stabilisieren', patient(0))).targetSnapshot.hitPointsAfter, 0);
});

test('Gegengift entfernt die Vergiftung, erhält andere Zustände und stellt keine TP wieder her', async () => {
  const temporaryConditions = [
    { id: 'venom', name: 'Vergiftet', presetId: 'poisoned' }, { id: 'bite', name: 'Biss', tags: 'Gift' },
    { id: 'burn', name: 'Brennend' }
  ];
  const result = await resolve('restitution-gegengift', patient(11, { temporaryConditions }));
  assert.deepEqual(result.targetConditionSnapshot.after.map(item => item.id), ['burn']);
  assert.equal(result.targetSnapshot.hitPointsAfter, 11);
});

test('Lebensentzug überträgt nur tatsächlich verlorene reguläre TP', async () => {
  const id = 'schwarze-magie-lebensentzug';
  for (const [hp, temporaryHitPoints, hit, transfer] of [[15,0,true,5],[2,0,true,2],[9,3,true,2],[8,6,true,0],[7,0,false,0]]) {
    const result = await resolve(id, patient(hp, { temporaryHitPoints }), { hit });
    assert.equal(result.targetSnapshot.hitPointsAfter, hp - transfer);
    assert.equal(result.actorHitPointSnapshot?.after.current ?? 8, 8 + transfer);
  }
  await assert.rejects(resolve(id, null), /anderes Ziel/);
});

test('Klingenkranz und Totenglocke lassen bei gelungener Rettung keinen Restschaden durch', async () => {
  for (const [id, hp, formula] of [
    ['beschwoerung-klingenkranz', 20, '1d6'], ['schwarze-magie-totenglocke', 20, '1d8'],
    ['schwarze-magie-totenglocke', 18, '1d12']
  ]) {
    assert.equal((await resolve(id, patient(hp), { save: true })).targetSnapshot.hitPointsAfter, hp);
    assert.equal((await resolve(id, patient(hp), { formula })).targetSnapshot.hitPointsAfter, hp - 5);
  }
});

test('Waffenfraß beschädigt keine Person. Bannstrahlen und Benommenheit prüfen die Zielgrenzen.', async () => {
  const strike = await resolve('verwandlung-waffenfrass', patient(), { formula: '1d10+2d6+3', total: 11 });
  assert.equal(strike.targetSnapshot.hitPointsAfter, 20);
  assert.equal(strike.effectResults.find(row => row.effect.type === 'narrative').amount, 11);
  const ray = 'entzauberung-untote-stoeren';
  await assert.rejects(resolve(ray, patient()), /untot/);
  assert.equal((await resolve(ray, patient(20, { creatureGenus: 'Untote' }))).targetSnapshot.hitPointsAfter, 15);
  await assert.rejects(resolve('bezauberung-benommenheit', patient(20, { effectiveLevel: 5 })), /Stufe 4/);
});

test('Boshafter Spott betrifft genau einen Angriff und Benommenheit sperrt Handlungen nach misslungener Rettung', async () => {
  const mockery = 'toene-boshafter-spott';
  const mocked = await resolve(mockery, patient());
  const conditions = mocked.targetConditionSnapshot.after;
  const benefits = getConditionUsageBenefits(patient(15, { temporaryConditions: conditions }), patient());
  assert.equal(benefits.rollMode, 'disadvantage');
  assert.equal(consumeConditionUsage(conditions, benefits.actorIds).length, 0);
  assert.equal((await resolve(mockery, patient(), { save: true })).targetConditionSnapshot, null);
  const daze = 'bezauberung-benommenheit';
  const stunned = await resolve(daze, patient());
  const effect = stunned.targetConditionSnapshot.after[0];
  assert.equal(effect.mechanics.blocksActions, true);
  assert.equal(effect.durationModel.remainingActorComments, 1);
  assert.equal((await resolve(daze, patient(), { save: true })).targetConditionSnapshot, null);
});
