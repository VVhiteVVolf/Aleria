import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { overlayCombatHitPointState, deriveCombatStateFromComments } from '../modules/combat/combat-state-model.js';
import { collectCombatTriggerRules } from '../modules/combat/combat-trigger-rules.js';
import { getCombatConditionGroups, formatStatusDuration } from '../modules/combat-status/combat-status-model.js';
import { renderMiniCombatProfile } from '../modules/comments/comments-combat-mini-profile-view.js';
import { renderCommentActorConditions } from '../modules/comments/comments-condition-tracker.js';
import { DEVELOPMENT_TRAITS } from '../modules/character-development/development-traits.js';
import { applyChallengeCombatBenefits } from '../modules/herausforderung/herausforderung-combat-effects.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';

const mana = current => ({ id: 'mana-focus', name: 'Mana', maximum: 14, current, recovery: 'day', scope: 'persistent' });
const dizzy = entry => entry.name === 'Manaschwindel';
function caster(current, extras = {}, actionId) {
  const profile = resolveCombatProfile({ id: 'mage', name: 'Zauberin', combatProfile: {
    magic: { enabled: true, casterTier: 'full', spells: [{ id: 'spark', name: 'Funke', level: 0 }] },
    resources: [mana(current)], hitPoints: { current: 30, maximumOverride: 30 }, ...extras
  } }, { actionId });
  return { ...profile, concentration: { instanceId: 'ongoing' } };
}
function diceWith(...values) {
  const dice = new SeededCombatDice();
  dice.die = () => values.shift() ?? assert.fail('Unerwarteter weiterer Wurf');
  return dice;
}

test('Manaschwindel setzt aktives Zaubern und einen echten Manavorrat unter vier voraus', () => {
  for (const profile of [caster(4), caster(14), caster(0, { magic: { enabled: false } }),
    caster(0, { magic: { enabled: true, manaResourceId: 'pact-points' } }),
    { magic: { enabled: true }, resources: [] },
    { magic: { enabled: true }, resources: [{ ...mana(0), maximum: 0 }] },
    { magic: { enabled: true }, resources: [mana(null)] }]) {
    assert.equal(getCombatConditionGroups(profile).temporary.some(dizzy), false);
    assert.equal(collectCombatTriggerRules(profile).some(dizzy), false);
  }
  for (const profile of [caster(0), caster(3, { magic: { enabled: true, casterTier: 'half' } })]) {
    const { temporary, permanent } = getCombatConditionGroups(profile);
    assert.equal(temporary.filter(dizzy).length, 1);
    assert.equal(permanent.some(dizzy), false);
    assert.equal(collectCombatTriggerRules(profile).filter(dizzy).length, 1);
    assert.equal(formatStatusDuration(temporary.find(dizzy)), 'Endet ab 4 Mana');
    assert.equal(profile.conditions.some(dizzy), false);
  }
});

test('Szenenstand aktualisiert Miniprofil, Beitrag und Regelkontext ohne gespeicherten oder löschbaren Effekt', () => {
  const base = caster(4);
  const low = overlayCombatHitPointState(base, { resources: [mana(3)] });
  const recovered = overlayCombatHitPointState(low, { resources: [mana(4)] });
  for (const render of [p => renderMiniCombatProfile(p, p.name, { canManage: true }), renderCommentActorConditions]) {
    const html = render(low);
    assert.match(html, /Manaschwindel/);
    assert.match(html, /dazed\.webp/);
    assert.match(html, /Nachteil/);
    assert.doesNotMatch(html, /Manaschwindel entfernen|Hauptaktion ist gesperrt/);
    assert.doesNotMatch(render(recovered), /Manaschwindel/);
  }
  assert.equal(low.aiSnapshot.conditionsAndEffects.filter(dizzy).length, 1);
  assert.equal(recovered.aiSnapshot.conditionsAndEffects.some(dizzy), false);
  assert.equal(low.temporaryConditions.some(dizzy), false);
  assert.equal(collectCombatTriggerRules(recovered).some(dizzy), false);
});

test('Nur die Konzentrationsrettung hat Nachteil, gleichartige Mali stapeln nicht und Vorteil gleicht ihn aus', async () => {
  const actor = resolveCombatProfile({ id: 'enemy', name: 'Gegner', combatProfile: { abilities: [{
    id: 'hit', name: 'Treffer', combatUsable: true, resolutionType: 'saving-throw', saveAttribute: 'constitution',
    saveDc: 20, effects: [{ type: 'damage', amount: 4, target: 'target', on: 'hit' }]
  }] } }, { actionId: 'ability:hit' });
  for (const [current, trait, expected] of [[4, '', [18]], [3, '', [18, 2]], [0, 'fluechtige-konzentration', [18, 2]], [3, 'konzentriert', [18]]]) {
    const quirks = DEVELOPMENT_TRAITS.filter(item => item.id === 'development-trait-' + trait);
    const target = caster(current, { quirks });
    const result = await new CombatResolutionService(diceWith(5, 18, 2)).resolveAttack({ actor, target });
    assert.deepEqual(result.attack.diceResults, [5]);
    const save = result.secondarySaves.find(entry => entry.type === 'concentration');
    assert.deepEqual(save.diceResults, expected);
    assert.equal(save.naturalRoll, Math.min(...expected));
    assert.equal(Boolean(result.targetConcentrationSnapshot.after), expected.length === 1);
    assert.equal(result.ruleApplications.filter(rule => rule.entryName === 'Manaschwindel').length, current < 4 ? 1 : 0);
  }
});

test('Manakosten zählen schon beim Eigenschaden derselben Handlung und bleiben im Szenenverlauf wirksam', async () => {
  const actor = caster(4, { abilities: [{
    id: 'cost', name: 'Eigenschaden', combatUsable: true, resolutionType: 'automatic',
    costs: [{ resourceId: 'mana-focus', amount: 1, scope: 'persistent' }],
    effects: [{ type: 'damage', amount: 2, target: 'self', on: 'always' }]
  }] }, 'ability:cost');
  for (const target of [actor, resolveCombatProfile({ id: 'other', name: 'Andere Figur' })]) {
    const result = await new CombatResolutionService(diceWith(18, 2)).resolveAttack({ actor, target });
    assert.deepEqual(result.secondarySaves.find(entry => entry.type === 'concentration').diceResults, [18, 2]);
    const state = deriveCombatStateFromComments([{ id: 'cost', combatResolution: result }]).get(actor.characterId);
    assert.equal(getCombatConditionGroups(overlayCombatHitPointState(actor, state)).temporary.filter(dizzy).length, 1);
    assert.equal((state.temporaryConditions || []).some(dizzy), false);
  }
});

test('Falle berücksichtigt vorherigen Manaentzug und Erholung in der Reihenfolge ihrer Effekte', async () => {
  for (const [current, type, expected] of [[4, 'spend-resource', [18, 2]], [3, 'restore-resource', [18]]]) {
    const profile = caster(current);
    const result = await applyChallengeCombatBenefits({ actorId: profile.characterId, dice: diceWith(18, 2),
      recipients: new Map([[profile.characterId, { profile }]]), benefits: { combatEffects: [
        { effectId: 'mana', type, resourceId: 'mana-focus', amount: 1 },
        { effectId: 'hit', type: 'damage', amount: 3 }
      ] } });
    assert.deepEqual(result.saves[0].diceResults, expected);
    assert.equal(Boolean(result.snapshots[0].after.concentration), expected.length === 1);
  }
});
