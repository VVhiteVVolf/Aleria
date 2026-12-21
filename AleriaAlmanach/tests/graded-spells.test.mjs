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
import { createCriticalConsequence } from '../modules/combat-critical/combat-critical-model.js';
import { buildCombatStatusChange, createManualCombatCondition } from '../modules/combat-status/combat-status-model.js';
import { CombatResolutionService as ServerResolver } from '../../firebase/functions/src/generated/combat/combat-resolution-service.js';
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

async function attackWard(spellId, state, { Resolver = CombatResolutionService, onHit, secondarySave } = {}) {
  const { level } = createCatalogSpell(spellId);
  const actor = preparedCaster(spellId, level, null, 'attacker');
  const target = wardCaster(4, state);
  if (onHit) actor.selectedAction.effects.push({ type: 'apply-condition', target: 'target', on: 'hit', condition: onHit });
  if (secondarySave) actor.selectedAction.secondarySave = secondarySave;
  const dice = {
    async rollAttack({ checkType }) {
      return checkType === 'saving-throw' ? { natural: 2, total: 3, dice: [2] } : { natural: 15, total: 25, dice: [15] };
    },
    async rollDamage() { return { dice: [4, 3, 4], total: 11 }; },
    async rollSavingThrow() { return { natural: 2, total: 3, dice: [2] }; }
  };
  return new Resolver(dice).resolveAttack({ actor, target });
}

test('Nur ein aktiver Schutzschild mit eigenen Restpunkten wehrt neue körperliche Zustände ab', async () => {
  const paralysis = 'verwandlung-paralysis';
  const ward = await castWard(2);
  const active = wardState([ward]);
  const blocked = async state => (await attackWard(paralysis, state)).effectResults.some(r => r.prevented?.includes('Schutzschild'));
  for (const grade of [1, 2, 3, 4]) assert.ok(await blocked(wardState([await castWard(grade)])));
  assert.ok(await blocked({ ...active, temporary: 1 }));
  assert.ok(await blocked(wardState([ward, ownTurn])));
  assert.equal(await blocked(wardState([ward, ownTurn, ownTurn])), false);
  for (const temporary of [10, 15]) {
    const foreign = wardState([await castWard(2, { current: 30, maximum: 50, temporary })]);
    assert.equal(await blocked(foreign), false);
  }
  const replaced = await attackWard('restitution-lebenskraft-festigen', active);
  assert.equal(await blocked({ ...active, temporary: 25, temporaryConditions: replaced.targetConditionSnapshot.after }), false);
  assert.equal(await blocked({ ...active, temporaryConditions: active.temporaryConditions.filter(c => !c.physicalConditionShield) }), false);
});

test('Der letzte Schildpunkt entscheidet nach dem Schaden über Blutung und die Folge eines Rettungswurfs', async () => {
  const active = wardState([await castWard(3)]);
  const onHit = { id: 'cut', name: 'Schnitt', presetId: 'bleeding' };
  const secondarySave = { enabled: true, attributeKey: 'strength', dc: 15,
    failureCondition: { id: 'trip', name: 'Sturz', presetId: 'prone' } };
  for (const Resolver of [CombatResolutionService, ServerResolver]) {
    for (const temporary of [12, 11, 10]) {
      const hit = await attackWard('schwarze-magie-vampirgriff', { ...active, temporary }, { Resolver, onHit, secondarySave });
      assert.equal(hit.targetSnapshot.temporaryHitPointsAfter, Math.max(0, temporary - 11));
      assert.equal(hit.targetSnapshot.hitPointsAfter, Math.min(30, 30 + temporary - 11));
      assert.equal(hit.effectResults.filter(row => row.prevented?.includes('Schutzschild')).length, temporary > 11 ? 2 : 0);
      const conditions = hit.targetConditionSnapshot?.after || active.temporaryConditions;
      assert.equal(conditions.some(c => c.presetId === 'bleeding'), temporary <= 11);
      assert.equal(conditions.some(c => c.presetId === 'prone'), temporary <= 11);
      assert.ok(conditions.some(c => c.mechanics?.armorClass === 3));
    }
  }
});

test('Schutzschild heilt keine Zustände und lässt Furcht, Flüche und positive Wirkungen zu', async () => {
  const manual = presetId => createManualCombatCondition({ presetId, durationAmount: 3 }, { id: 'manual:' + presetId });
  const state = wardState([await castWard(2, { current: 30, maximum: 50, temporaryConditions: [manual('poisoned')] })]);
  assert.ok(state.temporaryConditions.some(c => c.presetId === 'poisoned'));
  const add = presetId => buildCombatStatusChange({ operation: 'add', profile: wardCaster(2, state), state, condition: manual(presetId) });
  for (const id of ['poisoned', 'blinded', 'burning', 'bleeding', 'festgehalten', 'prone', 'stunned', 'frozen', 'paralyzed']) {
    assert.throws(() => add(id), /Schutzschild/, id);
  }
  for (const id of ['fear', 'bane', 'blessed', 'surprised', 'wet']) {
    assert.ok(add(id).temporaryConditions.some(c => c.presetId === id), id);
  }
});

test('Kritische körperliche Folgen beachten den verbleibenden Schild, geistige Folgen bleiben möglich', async () => {
  const target = wardCaster(2, wardState([await castWard(2)]));
  const actor = { characterId: 'attacker' };
  const resolve = (roll, remaining) => createCriticalConsequence({
    actorId: actor.characterId, targetId: target.characterId, targetSnapshot: { temporaryHitPointsAfter: remaining }
  }, { encounter: { criticalEffectsVersion: 1 }, attack: { criticalSuccess: true, hit: true }, roll, id: 'crit', actor, target });
  for (const roll of [11, 12]) {
    assert.match(resolve(roll, 1).prevented, /Schutzschild/);
    assert.ok(resolve(roll, 0).condition);
  }
  assert.ok(resolve(13, 1).condition);
});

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

test('Donnerkeil und Blitzgewitter treffen TP und ziehen genau einmal Mana ab', async () => {
  for (const id of ['elemente-donnerkeil', 'elemente-blitzgewitter']) {
    const hit = await attackWard(id);
    const mana = resources => resources.find(row => row.id === 'mana-focus').current;
    assert.equal(mana(hit.targetResourceSnapshot.before) - mana(hit.targetResourceSnapshot.after), 3, id);
    assert.equal(hit.targetSnapshot.hitPointsAfter, 19, id);
  }
});

test('Lebenskraft festigen belässt normale TP und schützt einen größeren Vorrat', async () => {
  for (const temporary of [0, 15, 30]) {
    const result = await attackWard('restitution-lebenskraft-festigen', { current: 30, maximum: 50, temporary });
    assert.equal(result.targetSnapshot.hitPointsAfter, 30);
    assert.equal(result.targetSnapshot.temporaryHitPointsAfter, Math.max(25, temporary));
  }
});

test('Geteilte Wirkungen und TP-Untergrenzen verwenden nur einen geführten Wurf', async () => {
  for (const id of ['schwarze-magie-flut-negativer-energie', 'schwarze-magie-verderben', 'restitution-lebenskraft-uebertragen']) {
    const result = await attackWard(id);
    assert.equal(result.targetSnapshot.hitPointsAfter, 30, id);
    assert.deepEqual(result.effectResults.filter(row => row.effect.type === 'narrative').map(row => row.amount), [11], id);
  }
});

test('Regen löscht Brennend und verdoppelt Blitzschaden nur für zwei eigene Beiträge', async () => {
  const rain = await attackWard('elemente-regen', { current: 30, maximum: 50,
    temporaryConditions: [{ id: 'flamme', presetId: 'burning', name: 'Brennend', active: true }] });
  const history = [{ characterId: 'attacker', commentSegments: [{ combatResolution: rain }] }];
  assert.deepEqual(wardState(history).temporaryConditions.map(c => c.presetId), ['wet']);
  for (const remaining of [2, 1, 0]) {
    const target = wardState(history);
    const lightning = await attackWard('elemente-geschlossener-stromkreis', target);
    const fire = await attackWard('elemente-spontane-verbrennung', target);
    assert.equal(lightning.targetSnapshot.hitPointsAfter, remaining ? 8 : 19);
    assert.equal(fire.targetSnapshot.hitPointsAfter, remaining ? 25 : 19);
    history.push(ownTurn);
  }
});

test('Schutzschild hält Hühnerkralle, Blutregen und Tentakelhieb nur mit eigenen Restpunkten ab', async () => {
  const active = wardState([await castWard(4)]);
  for (const id of ['verwandlung-huehnerkralle', 'schwarze-magie-blutregen', 'verwandlung-tentakelhieb']) {
    const blocked = await attackWard(id, active);
    assert.ok(blocked.effectResults.some(row => row.prevented?.includes('Schutzschild')), id);
    const exposed = await attackWard(id, { ...active, temporary: 0 });
    assert.ok(exposed.effectResults.some(row => row.effect.type === 'apply-condition' && row.applied), id);
  }
});

test('Frostrüstung reinigt nur die vorgesehenen Zustände und behält den höheren TP-Vorrat', async () => {
  const presets = ['burning', 'poisoned', 'frozen', 'chilled', 'bleeding', 'fear'];
  for (const temporary of [0, 15]) {
    const result = await attackWard('entzauberung-frostruestung', { current: 30, maximum: 50, temporary,
      temporaryConditions: presets.map(presetId => ({ id: 'alt-' + presetId, presetId, active: true })) });
    const target = wardState([{ characterId: 'attacker', commentSegments: [{ combatResolution: result }] }]);
    assert.deepEqual(target.temporaryConditions.filter(c => c.presetId).map(c => c.presetId), ['bleeding', 'fear']);
    assert.equal(result.targetSnapshot.temporaryHitPointsAfter, Math.max(temporary, 8));
  }
});
