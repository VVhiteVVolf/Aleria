import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeCharacterCombatProfile as sanitize } from '../modules/combat/combat-profile-model.js';
import { applyManualCharacterLevel } from '../modules/combat/combat-level-up-model.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { getCasterManaMaximum } from '../modules/combat/combat-resource-progression.js';
import { overlayCombatHitPointState } from '../modules/combat/combat-state-model.js';
import { getPersistentCombatResources, recoverDailyCombatResources } from '../modules/combat/combat-action-economy.js';
import { recoverSceneRestResources } from '../modules/scene-rest/scene-rest-model.js';
import { buildSceneRegenerationState } from '../modules/scene-regeneration/scene-regeneration-model.js';

const high = { id: 'development-trait-hohes-manavolumen' };
const low = { id: 'development-trait-niedriges-manavolumen' };
const caster = (quirks, options = {}) => sanitize({ magic: { enabled: true }, quirks, ...options });
const mana = resources => resources.find(resource => resource.id === 'mana-focus');
function expectMana(resources, current, maximum) {
  const pool = mana(resources);
  assert.deepEqual([pool.current, pool.maximum], [current, maximum]);
}

test('Manavolumen skaliert mit Voll-, Halb- und Sonderstufen, auch nach erneutem Speichern', () => {
  for (const [casterTier, level, specialLevels, expected] of [
    ['full', 1, 0, 2], ['half', 1, 0, 2], ['full', 5, 0, 6], ['full', 20, 0, 23], ['full', 20, 10, 50]
  ]) {
    const regular = getCasterManaMaximum(casterTier, level, specialLevels);
    for (const [trait, sign] of [[high, 1], [low, -1]]) {
      const profile = caster([trait], { magic: { enabled: true, casterTier }, progression: { level, specialLevels } });
      const maximum = regular + sign * expected;
      expectMana(profile.resources, maximum, maximum);
      const saved = sanitize(JSON.parse(JSON.stringify(profile)));
      assert.deepEqual(mana(saved.resources), mana(profile.resources));
    }
  }
});

test('Archivkopien und inaktive Manatraits erzeugen keinen zusätzlichen Bonus', () => {
  const archive = { id: 'archiv-1', developmentTraitId: high.id };
  const legacy = { id: 'archiv-2', tags: 'Charakterentwicklung', icon: '/AleriaAlmanach/assets/development-traits/web/hohes-manavolumen.webp' };
  expectMana(caster([archive]).resources, 16, 16);
  expectMana(caster([legacy]).resources, 16, 16);
  expectMana(caster([high, archive, legacy, { ...low, active: false }]).resources, 16, 16);
  expectMana(caster([{ ...high, active: false }]).resources, 14, 14);
  expectMana(caster([high, low]).resources, 14, 14);
});

test('Volumenwechsel bewahrt Verbrauch und manuelle Reserven, aufgebrauchtes Mana bleibt leer', () => {
  const manual = caster([high], { resources: [{ id: 'mana-focus', maximum: 30, current: 23 }] });
  expectMana(manual.resources, 25, 32);
  const reduced = sanitize({ ...manual, quirks: [low] });
  expectMana(reduced.resources, 21, 28);
  const neutral = sanitize({ ...reduced, quirks: [] });
  expectMana(neutral.resources, 23, 30);
  assert.equal(Object.hasOwn(mana(neutral.resources), 'manaVolumeAdjustment'), false);
  const empty = caster([low], { resources: [{ id: 'mana-focus', maximum: 14, current: 1 }] });
  expectMana(empty.resources, 0, 12);
  expectMana(sanitize({ ...empty, quirks: [high] }).resources, 0, 16);
  const partial = caster([low], { resources: [{ id: 'mana-focus', maximum: 14, current: 7 }] });
  const advanced = applyManualCharacterLevel(partial, 5).profile;
  expectMana(advanced.resources, 26, 33);
  expectMana(sanitize(advanced).resources, 26, 33);
});

test('Pakt, Fokus, Ersatzpunkte und Gradfreigaben bleiben unabhängig vom Manavolumen', () => {
  for (const magic of [
    { enabled: false }, { enabled: true, manaResourceId: 'pact-points' },
    { enabled: true, bypassResourceId: 'infernal-points', focusEnabled: true },
    { enabled: true, bypassResourceId: 'celestial-points' }
  ]) {
    const options = { magic, progression: { level: 10 } };
    const additional = profile => profile.resources.filter(entry => entry.id !== 'mana-focus');
    const profile = caster([high], options);
    assert.deepEqual(additional(profile), additional(caster([], options)));
    if (!magic.enabled || magic.manaResourceId === 'pact-points') expectMana(profile.resources, 0, 0);
  }
  const switched = sanitize({ ...caster([high]), magic: { enabled: true, manaResourceId: 'pact-points' } });
  expectMana(switched.resources, 14, 14);
});

test('Alte Kampfsnapshots behalten ihre Historie, die Szene verwendet das heutige Volumen', () => {
  const original = { resources: [{ id: 'mana-focus', current: 8, maximum: 14, recoveryDayKey: 'tag-1' }] };
  const profile = resolveCombatProfile({ id: 'test', combatProfile: caster([high]) });
  const live = overlayCombatHitPointState(profile, original);
  expectMana(original.resources, 8, 14);
  expectMana(live.resources, 10, 16);
  expectMana(live.aiSnapshot.dailyResources, 10, 16);
  expectMana(overlayCombatHitPointState(profile, live).resources, 10, 16);
  expectMana(overlayCombatHitPointState(caster([]), live).resources, 8, 14);
  expectMana(recoverDailyCombatResources(live.resources, 'tag-1'), 10, 16);
  expectMana(recoverSceneRestResources(live.resources, 'long', 'tag-1'), 10, 16);
  expectMana(recoverSceneRestResources(live.resources, 'short', 'tag-2', { dayChanged: true }), 16, 16);
  expectMana(buildSceneRegenerationState(live).resources, 16, 16);
  original.resources[0].current = 0;
  expectMana(overlayCombatHitPointState(profile, original).resources, 0, 16);
});

test('Zauber und aktive Fähigkeiten bezahlen nur einmal, eine Magiesperre und fehlendes Mana blockieren den Zauber', async () => {
  const combatProfile = {
    quirks: [low], hitPoints: { current: 10, maximumOverride: 10 },
    magic: { enabled: true, spells: [{ id: 'mond', name: 'Mondstrahl', level: 1, rollFormula: '1d4', prepared: true }] },
    abilities: [{ id: 'funke', name: 'Funke', active: true, combatUsable: true, activationType: 'action',
      rollFormula: '1d4', costs: [{ resourceId: 'mana-focus', amount: 3 }] }]
  };
  const service = new CombatResolutionService({
    async rollAttack({ modifier = 0 }) { return { natural: 10, dice: [10], keptDice: [10], total: 10 + modifier }; },
    async rollDamage({ bonus = 0, damageFormula }) { return { notation: damageFormula, dice: [1], keptDice: [1], total: 1 + bonus, modifier: bonus }; }
  });
  const target = resolveCombatProfile({ id: 'ziel', name: 'Ziel', combatProfile: { hitPoints: { current: 20, maximumOverride: 20 } } });
  for (const actionId of ['spell:mond', 'ability:funke']) {
    const actor = resolveCombatProfile({ id: 'magier', name: 'Magier', combatProfile }, { actionId });
    assert.equal(actor.selectedAction.id, actionId);
    const { actorResourceSnapshot } = await service.resolveAttack({ actor, target });
    expectMana(actorResourceSnapshot.before, 12, 12);
    expectMana(actorResourceSnapshot.after, 9, 12);
    const persisted = getPersistentCombatResources(actor.resources, actorResourceSnapshot.after);
    expectMana(sanitize({ ...combatProfile, resources: persisted }).resources, 9, 12);
    if (actionId === 'spell:mond') {
      const blocked = overlayCombatHitPointState(actor, { temporaryConditions: [{ id: 'sperre', name: 'Magiesperre', blocksMagic: true }] });
      await assert.rejects(service.resolveAttack({ actor: blocked, target }), /Magiesperre/);
      const exhausted = overlayCombatHitPointState(actor, { resources: [{ id: 'mana-focus', current: 2, maximum: 12 }] });
      await assert.rejects(service.resolveAttack({ actor: exhausted, target }), /nicht genug Mana/);
      expectMana(exhausted.resources, 2, 12);
    }
  }
});
