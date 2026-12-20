import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeCharacterCombatProfile } from '../modules/combat/combat-profile-model.js';
import { createCharacterLevelUpPlan, previewCharacterLevelUp } from '../modules/combat/combat-level-up-model.js';
import { getLearningChoices, filterLearningChoices } from '../modules/character-development/learning-choices.js';
import { renderLearningRow } from '../modules/character-development/learning-markup.js';
import { isCommittedDevelopmentInput, updateDevelopmentPlan } from '../modules/character-development/development-plan-input.js';
import { getBalanceLabel, handleDevelopmentAction, renderDevelopmentSelections } from '../modules/character-development/development-overview.js';
import { renderDevelopmentBalance } from '../modules/character-development/development-ui.js';
import { getDevelopmentAttackCatalog } from '../modules/character-development/development-purchases.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';
import { parseSceneEffectSeconds } from '../modules/scene-time/scene-effect-duration.js';

const makeProfile = () => sanitizeCharacterCombatProfile({
  templateSelections: { classId: 'milwr' },
  progression: { level: 1, development: { mode: 'purchase' } }
});
const choose = (plan, dataset, checked = true, value = '') =>
  assert.equal(updateDevelopmentPlan(plan, { dataset, checked, value }), true);

test('Fokuswechsel erkennt bereits verarbeitete Zahlen- und Sucheingaben', () => {
  const plan = { targetLevel: 3, development: { startingPoints: 0 }, traitSearch: 'Mana' };
  const level = { type: 'number', dataset: { levelUpPath: 'targetLevel' }, value: '5' };
  assert.equal(isCommittedDevelopmentInput(plan, level), false);
  updateDevelopmentPlan(plan, level);
  assert.equal(isCommittedDevelopmentInput(plan, level), true);
  assert.equal(isCommittedDevelopmentInput(plan, { ...level, value: '' }), false);
  assert.equal(isCommittedDevelopmentInput(plan, { ...level, dataset: { levelUpPath: 'development.startingPoints' }, value: '0' }), true);
  assert.equal(isCommittedDevelopmentInput(plan, { type: 'search', dataset: { levelUpPath: 'traitSearch' }, value: 'Mana' }), true);
  assert.equal(isCommittedDevelopmentInput(plan, { type: 'checkbox', dataset: { developmentPurchase: 'lernen' } }), false);
});

test('Balance zeigt das Vorzeichen und erlaubt alle drei Ergebnisse', () => {
  const profile = makeProfile();
  for (const [startingPoints, status] of [[1,'Schwach'], [0,'Ausbalanciert'], [-1,'Nicht ausbalanciert']]) {
    const preview = previewCharacterLevelUp(profile, { targetLevel: 1, development: { startingPoints } });
    assert.equal(preview.ready, true, preview.errors.join(' '));
    assert.equal(getBalanceLabel(preview.balance), status);
    assert.ok(renderDevelopmentBalance(preview).includes(status));
  }
});

test('Schulwahl priorisiert und filtert alle Grade ohne andere Schulen zu sperren', () => {
  const profile = makeProfile(), plan = createCharacterLevelUpPlan(profile);
  choose(plan, { developmentSchool: 'illusion' });
  choose(plan, { developmentSchool: 'toene' });
  const spells = getLearningChoices(profile, plan, 'spell');
  const sorted = filterLearningChoices(spells, {});
  assert.equal(sorted.length, 598);
  assert.equal(sorted.findIndex(row => !row.mastered), 96);
  assert.equal(filterLearningChoices(spells, { school: 'mastered' }).length, 96);
  assert.equal(filterLearningChoices(spells, { school: 'illusion', grade: '0', search: 'falsche groschen' }).length, 1);
  assert.ok(filterLearningChoices(spells, { search: 'toene' }).length >= 48);
  const foreign = filterLearningChoices(spells, { school: 'beschwoerung', grade: '10' })[0];
  choose(plan, { developmentSpell: foreign.id });
  assert.equal(previewCharacterLevelUp(profile, plan).profile.magic.spells[0].catalogReference.id, foreign.id);
  assert.match(renderLearningRow(sorted[0]), /is-mastered/);
  assert.doesNotMatch(renderLearningRow(foreign), /is-mastered/);
});

test('Wechsel zwischen zwei Lehrplänen derselben Technik ersetzt das Angebot', () => {
  const profile = makeProfile(), plan = createCharacterLevelUpPlan(profile);
  const all = getDevelopmentAttackCatalog();
  const first = all.find(entry => all.some(other => other.technique.id === entry.technique.id && other.id !== entry.id));
  const other = all.find(entry => entry.technique.id === first.technique.id && entry.id !== first.id);
  choose(plan, { developmentPurchase: first.id });
  choose(plan, { developmentPurchase: other.id });
  assert.deepEqual(plan.purchaseIds, [other.id]);
  const offers = getLearningChoices(profile, { ...plan, targetLevel: 20 }, 'attack', { curriculum: '' });
  assert.equal(offers.filter(x => [first.id, other.id].includes(x.id)).length, 1);
  assert.equal(offers.find(x => x.chosen).id, other.id);
});

test('Passive Fähigkeiten teilen die Trait-Auswahl und werden nur einmal bewertet', () => {
  const profile = makeProfile(), plan = createCharacterLevelUpPlan(profile);
  const passive = getLearningChoices(profile, plan, 'ability').find(row => row.kind === 'passive');
  choose(plan, { developmentPassive: passive.id });
  choose(plan, { developmentTrait: passive.id });
  assert.deepEqual(plan.traitIds, [passive.id]);
  const preview = previewCharacterLevelUp(profile, plan);
  assert.equal(preview.balance.traitCost, passive.cost);
  assert.equal(preview.balance.abilityCost, 0);
  choose(plan, { developmentPassive: passive.id }, false);
  assert.equal(plan.traitIds.length, 0);
});

test('Zurücksetzen trennt gespeicherte Käufe, Schulwahl und neue Auswahl', () => {
  const profile = makeProfile(), initial = createCharacterLevelUpPlan(profile);
  choose(initial, { developmentSchool: 'illusion' });
  choose(initial, { developmentSpell: getLearningChoices(profile, initial, 'spell')[0].id });
  const saved = previewCharacterLevelUp(profile, initial).profile;
  const plan = createCharacterLevelUpPlan(saved);
  choose(plan, { developmentSchool: 'toene' });
  const skill = saved.skills.find(entry => entry.proficiency === 'none');
  choose(plan, { developmentSkill: skill.id }, true, 'expertise');
  choose(plan, { developmentAbility: getLearningChoices(saved, plan, 'ability').find(a => a.kind === 'ability').id });
  assert.match(renderDevelopmentSelections(plan, saved), /Expertise/);
  handleDevelopmentAction(plan, saved, 'reset-prices');
  assert.deepEqual(plan.development.schoolIds, ['illusion','toene']);
  assert.deepEqual(plan.development.learningPurchases, saved.progression.development.learningPurchases);
  handleDevelopmentAction(plan, saved, 'reset-choices');
  assert.deepEqual(plan.skillRanks, {});
  assert.deepEqual(plan.development.schoolIds, ['illusion']);
  assert.deepEqual(plan.abilityIds, []);
  assert.equal(previewCharacterLevelUp(saved, plan).profile.magic.spells.length, 1);
});

test('Freie Zauber und Fähigkeiten erhalten im Stufenassistenten eine lesbare Szenendauer', () => {
  const profile = makeProfile(), plan = createCharacterLevelUpPlan(profile);
  for (const [item, label] of [['newAbility', 'Eine Minute'], ['newSpell', 'Zehn Minuten']]) {
    choose(plan, { levelUpPath: item + '.name' }, false, item);
    choose(plan, { levelUpPath: item + '.duration' }, false, label);
  }
  const preview = previewCharacterLevelUp(profile, plan);
  assert.equal(preview.ready, true, preview.errors.join(' '));
  assert.equal(parseSceneEffectSeconds(preview.profile.abilities.find(item => item.name === 'newAbility').duration), 60);
  assert.equal(parseSceneEffectSeconds(preview.profile.magic.spells.find(item => item.name === 'newSpell').duration), 600);
});

test('Eigene Einträge mit fester Dauer lassen sich ohne Schadenswürfel in der Szene einsetzen', async () => {
  const preview = previewCharacterLevelUp({
    progression: { level: 12 }, magic: { enabled: true, casterTier: 'full' }
  }, {
    targetLevel: 12, newAbility: { name: 'Schein', duration: 'Eine Minute' },
    newSpell: { name: 'Spiegelung', duration: 'Zehn Minuten' }
  });
  const { profile } = preview;
  const target = resolveCombatProfile({ id: 'guest', name: 'Gast', combatProfile: {} });
  const items = [['ability', profile.abilities.find(item => item.name === 'Schein'), 60],
    ['spell', profile.magic.spells.find(item => item.name === 'Spiegelung'), 600]];
  for (const [kind, entry, seconds] of items) {
    const actionId = kind + ':' + entry.id;
    const actor = resolveCombatProfile({ id: 'tester', name: 'Figur', combatProfile: profile }, { actionId });
    assert.equal(actor.selectedAction.id, actionId);
    assert.equal(actor.selectedAction.resolutionMode, 'automatic');
    const result = await new CombatResolutionService(new SeededCombatDice(1, 10))
      .resolveAttack({ actor, target }, { sceneId: 'clock', sceneClockSeconds: 100 });
    assert.equal(result.targetConditionSnapshot.after[0].durationModel.expiresAtSeconds, 100 + seconds);
    assert.equal(result.effectResults.some(row => row.effect.type === 'damage'), false);
  }
});
