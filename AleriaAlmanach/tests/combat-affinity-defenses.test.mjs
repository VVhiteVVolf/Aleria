import assert from 'node:assert/strict';
import test from 'node:test';
import { DEVELOPMENT_TRAITS } from '../modules/character-development/development-traits.js';
import { createManualCombatCondition } from '../modules/combat-status/combat-status-model.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { applyPeriodicConditionDamage } from '../modules/combat/combat-condition-periodic.js';
import { deriveCombatStateFromComments, overlayCombatHitPointState } from '../modules/combat/combat-state-model.js';
import { createCatalogSpell, listSpellCatalogEntries } from '../modules/spell-catalog/spell-catalog.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';

class KnownRolls extends SeededCombatDice {
  constructor(d20) { super(1, 3); this.d20 = d20; }
  die(sides) { return sides === 20 ? this.d20 : super.die(sides); }
}

const resolve = (actor, target, d20 = 15, options = {}) =>
  new CombatResolutionService(new KnownRolls(d20)).resolveAttack({ actor, target }, options);
const trait = suffix => {
  const entry = DEVELOPMENT_TRAITS.find(t => t.id === 'development-trait-' + suffix);
  assert.ok(entry, suffix);
  return entry;
};
const createTarget = (suffixes = [], id = 'Ziel', extra = {}) => resolveCombatProfile({
  name: id, id, combatProfile: {
    hitPoints: { current: 200, maximumOverride: 200 }, armorClass: { override: 8 },
    quirks: suffixes.map(trait), ...extra
  }
});
const condition = presetId => createManualCombatCondition(
  { presetId, durationKind: 'actor-comments', durationAmount: 2 }, { id: 'manual:' + presetId }
);
const wet = profile => overlayCombatHitPointState(profile, { temporaryConditions: [condition('wet')] });
const entries = listSpellCatalogEntries();
const cast = sourceId => {
  const entry = entries.find(s => s.id === sourceId || s.sourceId === sourceId);
  assert.ok(entry, 'Aktiver Testzauber fehlt: ' + sourceId);
  const spell = createCatalogSpell(entry.id);
  return resolveCombatProfile({ id: 'caster', name: 'Zauberin', combatProfile: {
    progression: { level: 20 }, magic: { casterTier: 'full', enabled: true, spells: [spell] }
  } }, { actionId: 'spell:' + spell.id });
};
const hits = result => result.effectResults.filter(row => row.effect.type === 'damage');
const ability = (effect, duration = '') => resolveCombatProfile({
  id: 'caster', name: 'Zauberin', combatProfile: { abilities: [{
    id: 'test', name: 'Elementarkraft', duration, combatUsable: true, active: true,
    effects: [{ target: 'target', on: 'always', ...effect }]
  }] }
}, { actionId: 'ability:test' });

test('Feuerempfindlichkeit greift beim Treffer, niemals beim Fehlschlag. Ein kritischer Treffer wird erst ausgewürfelt', async () => {
  assert.equal(trait('feuerempfindlich').cost, -2);
  const target = createTarget(['feuerempfindlich']);
  const actor = cast('elemente-feuerpfeil');
  const miss = await resolve(actor, target, 1);
  assert.ok(miss.attack.criticalFailure);
  assert.deepEqual(hits(miss), []);
  assert.equal(miss.targetSnapshot.hitPointsAfter, 200);

  const hit = await resolve(actor, target);
  assert.equal(hit.attack.rollMode, 'normal');
  assert.deepEqual(hits(hit)[0].roll.dice, [3, 3]);
  assert.equal(hits(hit)[0].applied.incoming, 12);
  const critical = await resolve(actor, target, 20);
  assert.ok(critical.attack.criticalSuccess);
  assert.equal(hits(critical)[0].roll.total, 18);
  assert.equal(critical.targetSnapshot.hitPointsAfter, 164);
});

test('Feuerphobie ändert nur den Rettungswurf. Feuerresistenz halbiert erst nach der Rettung', async () => {
  const target = createTarget(['feuer-phobie', 'feueraffinitaet']);
  const saved = await resolve(cast('F05'), target, 17);
  assert.equal(saved.attack.rollMode, 'disadvantage');
  assert.equal(saved.attack.diceResults.length, 2);
  assert.equal(saved.attack.saveSucceeded, true);
  const [fire] = hits(saved);
  assert.ok(fire.roll.halvedBySave);
  assert.deepEqual([fire.roll.rawTotal, fire.roll.total, fire.applied.incoming], [6, 3, 1]);
  const roll = await resolve(cast('elemente-feuerpfeil'), target);
  assert.equal(roll.attack.rollMode, 'normal');
  assert.equal(hits(roll)[0].applied.incoming, 3);
  assert.equal((await resolve(cast('BL06'), target, 17)).attack.rollMode, 'normal');
});

test('Nässe und Traits stapeln sich je Schadensart höchstens einmal. Immunität hat Vorrang', async () => {
  for (const [sourceId, suffix, incoming] of [
    ['elemente-feuerpfeil', 'feuerempfindlich', 6], ['elemente-feuerpfeil', 'feueraffinitaet', 3],
    ['BL05', 'blitzempfindlich', 18], ['BL05', 'blitzaffinitaet', 9],
    ['DN05', 'blitzaffinitaet', 9], ['DN05', 'schallaffinitaet', 4],
    ['DN05', 'schallempfindlich', 18]
  ]) {
    const result = await resolve(cast(sourceId), wet(createTarget([suffix])));
    assert.equal(hits(result)[0].applied.incoming, incoming, sourceId + ' ' + suffix);
  }
  const immune = createTarget(['feuerempfindlich'], 'Immun', {
    damageAffinities: [{ damageType: 'fire', response: 'immune' }]
  });
  assert.equal(hits(await resolve(cast('elemente-feuerpfeil'), wet(immune)))[0].applied.incoming, 0);
  const inactive = createTarget([], 'Inaktiv', { quirks: [{ ...trait('feuerempfindlich'), active: false }] });
  assert.equal(hits(await resolve(cast('elemente-feuerpfeil'), inactive))[0].applied.incoming, 6);
});

test('Blitzbahn wird einmal bezahlt. Nässe, Rettung und Abwehr werden pro Ziel ermittelt', async () => {
  const actor = cast('BL06');
  const first = await resolve(actor, wet(createTarget([], 'A')), 5);
  const { before, after } = first.actorResourceSnapshot;
  const balance = (list, id) => list.find(entry => entry.id === id).current;
  assert.equal(balance(before, 'mana-focus') - balance(after, 'mana-focus'), 4);
  assert.equal(first.attack.saveSucceeded, false);
  assert.equal(first.targetSnapshot.hitPointsAfter, 182);
  const second = await resolve({ ...actor, resources: after }, createTarget(['blitzaffinitaet'], 'B'), 17, {
    startedAction: first, skipResourceCosts: true, skipSelfEffects: true, skipAmmunition: true, skipChanneling: true
  });
  assert.deepEqual(second.resourceCosts, []);
  assert.equal(second.attack.saveSucceeded, true);
  assert.equal(second.targetSnapshot.hitPointsAfter, 198);
});

test('Großer Hagelsturm prüft Wucht und Kälte einzeln nach nur einer gelungenen Rettung', async () => {
  const result = await resolve(cast('Z09'), createTarget(['eisaffinitaet']), 18);
  assert.ok(result.attack.saveSucceeded);
  assert.deepEqual(hits(result).map(({ effect, roll, applied }) =>
    [effect.damageType, roll.rawTotal, roll.total, applied.incoming]), [['Wucht', 12, 6, 6], ['Kälte', 9, 4, 2]]);
  assert.equal(result.targetSnapshot.hitPointsAfter, 192);
});

test('Magische Resonanz erfasst magische Fähigkeiten und Zauber, gewöhnliche Angriffe bleiben unverändert', async () => {
  const target = createTarget(['magische-resonanz']);
  for (const magical of [true, false]) {
    const actor = ability({ type: 'damage', formula: '1d6', damageType: 'Feuer', magical });
    const result = await resolve(actor, target);
    assert.equal(hits(result)[0].applied.incoming, magical ? 6 : 3);
  }
  const ordinary = resolveCombatProfile({ id: 'fighter', name: 'Kämpfer', combatProfile: {
    weapons: [{ id: 'blade', name: 'Klinge', equipped: true, weaponType: 'sword', damageFormula: '1d8' }]
  } }, { actionId: 'weapon:blade' });
  assert.equal(hits(await resolve(ordinary, target))[0].applied.incoming, 3);
  assert.equal(hits(await resolve(cast('E02'), target))[0].applied.incoming, 6);
});

test('Brennend berücksichtigt Feuerempfindlichkeit und Nässe vor dem Abzug temporärer Trefferpunkte', () => {
  const target = createTarget(['feuerempfindlich']);
  for (const soaked of [false, true]) {
    const states = new Map([[target.characterId, {
      current: 200, maximum: 200, temporary: 1,
      temporaryConditions: soaked ? [condition('burning'), condition('wet')] : [condition('burning')]
    }]]);
    const [event] = applyPeriodicConditionDamage(states, { characterId: target.characterId }, () => target);
    assert.equal(event.absorbedByTemporary, 1);
    assert.equal(event.loss, soaked ? 1 : 3);
    assert.equal(states.get(target.characterId).current, 200 - event.loss);
  }
});

test('Eine Minute Nass durch eine Fähigkeit verdoppelt Blitzschaden bis zum Ablauf der Szenenzeit', async () => {
  const actor = ability({ type: 'apply-condition', condition: { presetId: 'wet' } }, 'Eine Minute');
  const target = createTarget();
  const sceneId = 'clock';
  const combatResolution = await resolve(actor, target, 15, { sceneId, sceneClockSeconds: 100 });
  for (const durationSeconds of [59, 60]) {
    const history = [
      { entryId: sceneId, serverValidatedMechanics: true, sceneTimeEvent: { anchorDay: 1, anchorSeconds: 100 } },
      { entryId: sceneId, serverValidatedMechanics: true, characterId: actor.characterId,
        commentSegments: [{ actorId: actor.characterId, text: 'Regen.', durationSeconds, combatResolution }] }
    ];
    const state = deriveCombatStateFromComments(history, { sceneId }).get(target.characterId);
    const bolt = await resolve(cast('BL05'), overlayCombatHitPointState(target, state));
    assert.equal(hits(bolt)[0].applied.incoming, durationSeconds < 60 ? 18 : 9);
  }
});
