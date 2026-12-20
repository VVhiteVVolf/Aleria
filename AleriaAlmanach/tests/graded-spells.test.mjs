import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { listSpellCatalogSchools } from '../modules/spell-catalog/spell-catalog-schools.js';
import { getSpellManaCost } from '../modules/combat/combat-resource-progression.js';
import { getDevelopmentSpellCatalog } from '../modules/character-development/development-learning.js';
import { buildSpellCatalogArchiveEntries } from '../modules/spell-catalog/spell-catalog-archive.js';
import { createCatalogSpell as serverSpell } from '../../firebase/functions/src/generated/spell-catalog/spell-catalog.js';
import { createCatalogSpell, listSpellCatalogEntries } from '../modules/spell-catalog/spell-catalog.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { overlayCombatHitPointState, deriveCombatStateFromComments } from '../modules/combat/combat-state-model.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';

const schools = listSpellCatalogSchools();
const books = schools.flatMap(({ id }) => listSpellCatalogEntries({ catalog: id }));
const additions = books.filter(entry => /^G\d{2}-/.test(entry.sourceId));

test('Die 125 neuen Grundzauber haben Belege, Lern- und Archivdaten und dieselben Kosten im Kampf', async () => {
  const sources = JSON.parse(await readFile(new URL('../../Magie/docs/grundzauber-20261220/vorlagen.json', import.meta.url), 'utf8'));
  const archive = buildSpellCatalogArchiveEntries();
  const learnable = getDevelopmentSpellCatalog();
  assert.equal(additions.length, 125);
  assert.equal(new Set(additions.map(entry => entry.sourceId)).size, 125);
  assert.deepEqual(new Set(sources.map(row => row.system.split(' ')[0])), new Set(['Morrowind', 'Oblivion', 'Skyrim', 'D&D', 'DSA']));
  assert.equal(sources.length, additions.length);
  for (const { id } of schools) {
    const spells = additions.filter(entry => entry.catalog === id);
    const perGrade = [1, 2, 3, 4].map(level => spells.filter(entry => entry.level === level).length);
    assert.deepEqual(perGrade, id === 'elemente' ? [1, 1, 1, 1] : id === 'entzauberung' ? [4, 3, 3, 3] : [3, 3, 3, 3], id);
  }
  for (const entry of additions) {
    const { id, name, iconPath, level } = entry;
    const source = sources.find(item => item.id === id);
    assert.ok(source.original && source.url.startsWith('https://'), id);
    assert.deepEqual([source.name, source.icon, source.level], [name, iconPath, level], id);
    assert.equal(learnable.find(row => row.id === id).cost, 1 + Math.ceil(level / 2), id);
    assert.deepEqual(archive.find(row => row.data.catalogReference.id === id).data, createCatalogSpell(id), id);
    assert.ok(entry.requirements && entry.manualResolution && entry.limits && entry.effect, id);
    for (const form of [entry, ...entry.forms]) {
      const spell = createCatalogSpell(id, { level: form.level });
      assert.deepEqual(spell, serverSpell(id, { level: form.level }), id);
      assert.equal(spell.manaCost, getSpellManaCost(form.level), id);
      assert.deepEqual(spell.costs.map(cost => cost.resourceId), [...form.actionIds, 'mana-focus'], id);
      if (spell.activationType === 'reaction') assert.ok(entry.trigger, id);
      assert.doesNotMatch(spell.description, /undefined|NaN|\bnull\b/);
    }
  }
});

test('Nebelschritt bleibt als einziger Ortswechsel der neuen Auswahl', () => {
  assert.deepEqual(books.filter(entry => entry.role === 'Ortswechsel').map(entry => entry.name), ['Nebelschritt']);
  assert.ok(!books.some(entry => ['Markieren', 'Markierung', 'Rückkehr', 'Seiltrick', 'Geheime Truhe', 'Verbannung'].includes(entry.name)));
  const step = createCatalogSpell('beschwoerung-nebelschritt');
  assert.equal(step.activationType, 'bonus-action');
  assert.match(step.range, /9 m/);
});

function preparedCaster(id, castLevel, state, characterId = 'adept') {
  const spell = createCatalogSpell(id);
  const profile = resolveCombatProfile({ id: characterId, name: 'Adeptin', combatProfile: {
    progression: { level: 20 }, hitPoints: { current: 30, maximumOverride: 50 },
    magic: { enabled: true, casterTier: 'full', spells: [spell] }
  } }, { actionId: 'spell:' + spell.id, castLevel });
  profile.resources = profile.resources.map(resource => ({ ...resource, current: resource.maximum }));
  return overlayCombatHitPointState(profile, state);
}

const wardCaster = (level, state) => preparedCaster('entzauberung-schutzschild', level, state);

async function castWard(level, state) {
  const actor = wardCaster(level, state);
  const result = await new CombatResolutionService(new SeededCombatDice(1, 10)).resolveAttack({ actor, target: actor });
  return { characterId: actor.characterId, commentSegments: [{ combatResolution: result }] };
}

const wardState = comments => deriveCombatStateFromComments(comments).get('adept');
const ownTurn = { characterId: 'adept' };

test('Schutzschild gewährt auf Grad 1–4 RK und temporäre TP bis zum Ende des zweiten eigenen Beitrags', async () => {
  assert.equal(createCatalogSpell('entzauberung-schutzschild', { level: 5 }), null);
  for (const grade of [1, 2, 3, 4]) {
    const base = wardCaster(grade);
    const history = [await castWard(grade), { characterId: 'other' }];
    const mana = [0, 3, 4, 6, 7][grade];
    assert.deepEqual(base.resourceCosts.map(cost => [cost.resourceId, cost.amount]),
      [['action', 1], ['bonus-action', 1], ['mana-focus', mana]]);
    for (const remaining of [2, 1, 0]) {
      const state = wardState(history);
      assert.equal(state.current, 30);
      assert.equal(state.temporary, remaining ? 5 * grade : 0);
      assert.equal(wardCaster(grade, state).totalDefense, base.totalDefense + (remaining ? grade : 0));
      assert.ok(state.temporaryConditions.every(condition => condition.remainingActorComments === remaining));
      history.push(ownTurn);
    }
  }
});

test('Schutzschild stapelt keine RK und lässt einen stärkeren oder gleich hohen fremden Vorrat bestehen', async () => {
  const base = wardCaster(1);
  const history = [await castWard(2)];
  const first = wardState(history);
  assert.equal(wardCaster(2, { ...first, temporary: 0 }).totalDefense, base.totalDefense + 2);
  history.push(await castWard(4, { ...first, resources: undefined }));
  const raised = wardState(history);
  assert.equal(raised.temporary, 20);
  assert.equal(wardCaster(4, raised).totalDefense, base.totalDefense + 4);
  history.push(await castWard(4, { ...raised, resources: undefined }), ownTurn);
  assert.equal(wardState(history).temporary, 20);
  assert.equal(wardState([...history, ownTurn]).temporary, 0);
  for (const temporary of [20, 25]) {
    const ward = await castWard(4, { current: 30, maximum: 50, temporary });
    assert.equal(wardCaster(4, wardState([ward])).totalDefense, base.totalDefense + 4);
    assert.equal(wardState([ward, ownTurn, ownTurn]).temporary, temporary);
  }
});

async function attackWard(spellId, state) {
  const { level } = createCatalogSpell(spellId);
  const actor = preparedCaster(spellId, level, null, 'attacker');
  const target = wardCaster(4, state);
  const dice = {
    async rollAttack({ checkType }) {
      return checkType === 'saving-throw' ? { natural: 2, total: 3, dice: [2] } : { natural: 15, total: 25, dice: [15] };
    },
    async rollDamage() { return { dice: [4, 3, 4], total: 11 }; }
  };
  return new CombatResolutionService(dice).resolveAttack({ actor, target });
}

test('Vampirgriff heilt nur die halben verlorenen TP. Der Puffer fängt Schaden vor dem Entzug ab', async () => {
  for (const [grade, lost, healed] of [[1, 6, 3], [2, 1, 0], [4, 0, 0]]) {
    const history = [await castWard(grade)];
    const hit = await attackWard('schwarze-magie-vampirgriff', wardState(history));
    assert.equal(hit.targetSnapshot.hitPointsAfter, 30 - lost);
    assert.equal(hit.targetSnapshot.temporaryHitPointsAfter, Math.max(0, grade * 5 - 11));
    assert.equal(hit.actorHitPointSnapshot?.after.current ?? 30, 30 + healed);
    history.push({ characterId: 'attacker', commentSegments: [{ combatResolution: hit }] });
    assert.equal(wardCaster(grade, wardState(history)).totalDefense, wardCaster(grade).totalDefense + grade);
  }
});

test('Magieentzug kostet das Ziel vier Mana und lässt die TP unberührt', async () => {
  const hit = await attackWard('schwarze-magie-magieentzug', wardState([await castWard(3)]));
  const mana = resources => resources.find(row => row.id === 'mana-focus').current;
  assert.equal(mana(hit.targetResourceSnapshot.before) - mana(hit.targetResourceSnapshot.after), 4);
  assert.equal(hit.targetSnapshot.hitPointsAfter, 30);
  assert.equal(hit.targetSnapshot.temporaryHitPointsAfter, 15);
});

test('Paralysis sperrt bei misslungener Rettung auch den Schaden für die Dauer der Erstarrung', async () => {
  const freeze = await attackWard('verwandlung-paralysis');
  const history = [{ characterId: 'attacker', commentSegments: [{ combatResolution: freeze }] }];
  const frozen = wardState(history);
  assert.equal(frozen.temporaryConditions[0].presetId, 'paralyzed');
  const hit = await attackWard('schwarze-magie-vampirgriff', frozen);
  assert.equal(hit.targetSnapshot.hitPointsAfter, 30);
  assert.equal(wardState([...history, ownTurn]).temporaryConditions.length, 0);
});
