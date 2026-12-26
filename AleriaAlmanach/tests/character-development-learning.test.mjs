import test from 'node:test';
import assert from 'node:assert/strict';
import { getDevelopmentAttackCatalog } from '../modules/character-development/development-purchases.js';
import {
  getDevelopmentAbilityCatalog, getDevelopmentLearningStatus, getDevelopmentSchoolCatalog,
  getDevelopmentSkillCost, getDevelopmentSpellCatalog
} from '../modules/character-development/development-learning.js';
import { normalizeDevelopment } from '../modules/character-development/development-state.js';
import { createCharacterCreationDraft, previewCharacterCreationDraft } from '../modules/combat/character-creation-model.js';
import { createCharacterLevelUpPlan, previewCharacterLevelUp } from '../modules/combat/combat-level-up-model.js';
import { COMBAT_PROFILE_ENTRY_LIMIT, sanitizeCharacterCombatProfile } from '../modules/combat/combat-profile-model.js';
import { createCatalogSpell, detachCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { createCharacterArchiveProfileItem } from '../modules/character-archive/character-archive-model.js';
import { sanitizeCharacterCombatProfile as serverSanitize } from '../../firebase/functions/src/generated/combat/combat-profile-model.js';

const spells = getDevelopmentSpellCatalog();
const schools = getDevelopmentSchoolCatalog();
const companion = getDevelopmentAbilityCatalog().find(entry => entry.id === 'shared-animal-companion');
const cantrip = spells.find(entry => entry.level === 0);
const highSpell = spells.find(entry => entry.level === 9);
const skillId = 'default-skill-1';
const pointPlan = {
  targetLevel: 1, spellIds: [highSpell.id, highSpell.id], abilityIds: [companion.id],
  skillRanks: { [skillId]: 'expertise' }, development: { schoolIds: ['illusion', 'toene', 'illusion', 'invalid'] }
};

test('Die elf gelehrten Schulen teilen 756 Grundzauber mit dem Katalog. Grade bestimmen nur den Kaufpreis.', () => {
  assert.equal(schools.length, 11);
  assert.equal(new Set(spells.map(entry => entry.id)).size, 756);
  assert.deepEqual(new Set(spells.map(entry => entry.schoolId)), new Set(schools.map(entry => entry.id)));
  for (const entry of spells) {
    const spell = createCatalogSpell(entry.id);
    assert.equal(entry.name, spell.name);
    assert.equal(entry.icon, spell.icon);
    assert.ok(entry.summary, entry.name);
    assert.equal(entry.cost, 1 + Math.ceil(spell.level / 2));
  }
});

test('Erstellung mit und ohne Magie erlaubt Überschreitung und lässt Grundausbildung und Klassenressourcen intakt', () => {
  for (const classId of ['magier', 'teulu']) {
    const draft = createCharacterCreationDraft({});
    draft.selections.classId = classId;
    draft.developmentPlan = structuredClone(pointPlan);
    const result = previewCharacterCreationDraft({}, draft);
    assert.equal(result.ready, true, result.errors.join(' '));
    assert.equal(result.balance.remaining, -7);
    assert.equal(result.balance.spellCost, 6);
    assert.equal(result.balance.abilityCost, 2);
    assert.equal(result.balance.skillCost, 2);
    assert.equal(result.profile.magic.enabled, classId === 'magier');
    assert.equal(result.profile.magic.spells.length, 1);
    assert.equal(result.profile.skills[0].proficiency, 'expertise');
    assert.equal(result.baseProfile.skills[0].proficiency, 'none');
    assert.deepEqual(result.profile.progression.development.schoolIds, ['illusion', 'toene']);
    assert.deepEqual(result.profile.resources, result.baseProfile.resources);
    const reopened = createCharacterLevelUpPlan(result.profile);
    assert.deepEqual(reopened.development.schoolIds, ['illusion', 'toene']);
    assert.deepEqual(reopened.spellIds, []);
    assert.deepEqual(reopened.abilityIds, []);
    assert.deepEqual(reopened.skillRanks, {});

    draft.skippedSteps.push('development');
    const skipped = previewCharacterCreationDraft({}, draft);
    assert.equal(skipped.balance.spent, 0);
    assert.deepEqual(skipped.profile.progression.development.schoolIds, []);
    assert.deepEqual(skipped.profile.magic.spells, []);
    assert.equal(skipped.profile.skills[0].proficiency, 'none');
  }
});

test('Käufe über mehrere Stufen verbuchen nur einmal, gemeinsam mit Techniken und Traits', () => {
  const profile = sanitizeCharacterCombatProfile({ templateSelections: { classId: 'teulu' } });
  const before = structuredClone(profile);
  const attack = getDevelopmentAttackCatalog().find(e => e.classId === 'teulu' && e.minimumLevel === 1);
  const plan = { ...pointPlan, targetLevel: 5, purchaseIds: [attack.id], traitIds: ['development-trait-faehigkeit-ausweichen'] };
  const first = previewCharacterLevelUp(profile, plan);
  assert.equal(first.ready, true, first.errors.join(' '));
  const { earned, attackCost, spellCost, abilityCost, skillCost, traitCost, remaining } = first.balance;
  assert.deepEqual([earned, attackCost, spellCost, abilityCost, skillCost, traitCost, remaining], [15, 2, 6, 2, 2, 3, 0]);
  assert.deepEqual(profile, before);
  const receipts = first.profile.progression.development.learningPurchases;
  assert.equal(receipts.length, 4);
  assert.ok(receipts.every(receipt => receipt.level === 5));
  const next = previewCharacterLevelUp(JSON.parse(JSON.stringify(first.profile)), { ...plan, targetLevel: 6,
    development: { ...plan.development, purchases: [], learningPurchases: [] } });
  assert.equal(next.ready, true);
  assert.deepEqual(next.profile.progression.development.learningPurchases, receipts);
  assert.equal(next.balance.remaining, 3);
  assert.equal(next.profile.magic.spells.length, 1);
  assert.equal(next.profile.abilities.filter(entry => entry.id === companion.id).length, 1);
});

test('Die Grundausbildung bleibt kostenlos, höhere Fertigkeitsränge werden nur einmal berechnet', () => {
  const profile = sanitizeCharacterCombatProfile({});
  const skill = profile.skills[0];
  skill.proficiency = 'trained';
  assert.equal(getDevelopmentSkillCost(skill, 'trained', profile), 0);
  assert.equal(getDevelopmentSkillCost(skill, 'expertise', profile), 1);
  const first = previewCharacterLevelUp(profile, { targetLevel: 1, skillRanks: { [skill.id]: 'expertise' } });
  assert.equal(first.balance.skillCost, 1);
  const lower = previewCharacterLevelUp(first.profile, { targetLevel: 1, skillRanks: { [skill.id]: 'trained' } });
  assert.equal(lower.profile.skills[0].proficiency, 'expertise');
  assert.deepEqual(lower.plan.skillRanks, {});
  first.profile.skills[0].proficiency = 'trained';
  assert.equal(getDevelopmentSkillCost(first.profile.skills[0], 'expertise', first.profile), 0);
  const again = previewCharacterLevelUp(first.profile, { targetLevel: 1, skillRanks: { [skill.id]: 'expertise' } });
  assert.equal(again.profile.skills[0].proficiency, 'expertise');
  assert.equal(again.balance.skillCost, 1);
});

test('Archivkopien und eigene Fassungen bleiben erhalten. Die Zugehörigkeit folgt der Kennung.', () => {
  const archived = createCharacterArchiveProfileItem({ kind: 'ability', name: companion.name, data: companion.data });
  const detached = detachCatalogSpell(createCatalogSpell(cantrip.id));
  const profile = sanitizeCharacterCombatProfile({ abilities: [archived], magic: { spells: [
    { ...detached, id: 'my-copy', description: 'Eigene Fassung' },
    { id: 'same-name', name: highSpell.name, description: 'Eigener Zauber' }
  ] } });
  assert.equal(getDevelopmentLearningStatus(profile, 'ability', companion).known, true);
  assert.equal(getDevelopmentLearningStatus(profile, 'spell', cantrip).known, true);
  const result = previewCharacterLevelUp(profile, { targetLevel: 1, spellIds: [cantrip.id, highSpell.id], abilityIds: [companion.id] });
  assert.equal(result.ready, true);
  assert.equal(result.balance.spent, 6);
  assert.deepEqual(result.profile.abilities, profile.abilities);
  assert.deepEqual(result.profile.magic.spells.slice(0, 2), profile.magic.spells);
  assert.equal(result.profile.magic.spells[2].catalogReference.id, highSpell.id);
});

test('Bezahlte Einträge lassen sich wiederherstellen, Paktpunkte und verknüpfte Katalogfassung bleiben erhalten', () => {
  const start = { magic: { enabled: true, manaResourceId: 'pact-points' } };
  // A new grade-nine purchase needs the matching school and a full caster at level 17.
  const purchase = { ...pointPlan, development: { schoolIds: [highSpell.schoolId] } };
  const early = previewCharacterLevelUp(start, purchase);
  assert.equal(early.ready, false);
  assert.ok(early.errors.some(error => error.includes('Grad 9')));
  assert.equal(early.profile.magic.spells.length, 0);
  const result = previewCharacterLevelUp(start, { ...purchase, targetLevel: 17, actionPoolChoices: { 10: 'action', 15: 'reaction' } });
  assert.equal(result.ready, true, result.errors.join(' '));
  const spell = result.profile.magic.spells.pop();
  assert.equal(spell.costs.at(-1).resourceId, 'pact-points');
  result.profile.abilities = [];
  assert.deepEqual(getDevelopmentLearningStatus(result.profile, 'spell', highSpell), { known: false, paid: true, cost: 0 });
  const restored = previewCharacterLevelUp(result.profile, pointPlan);
  assert.equal(restored.ready, true);
  assert.equal(restored.balance.remaining, result.balance.remaining);
  assert.deepEqual(restored.profile.magic.spells[0], spell);
  assert.equal(restored.profile.abilities[0].id, companion.id);
  assert.deepEqual(restored.profile.progression.development.learningPurchases, result.profile.progression.development.learningPurchases);
});

test('Ungültige Einträge oder volle Speicherlisten erzeugen keine unbelegten Käufe', () => {
  const invalid = previewCharacterLevelUp({}, { spellIds: ['invalid'], abilityIds: ['invalid'], skillRanks: { missing: 'trained' } });
  assert.equal(invalid.ready, false);
  assert.equal(invalid.balance.spent, 0);
  const full = { magic: { spells: Array.from({ length: COMBAT_PROFILE_ENTRY_LIMIT }, (_, i) => ({ id: 'custom-' + i, name: 'Zauber ' + i })) } };
  const result = previewCharacterLevelUp(full, { targetLevel: 1, spellIds: [cantrip.id] });
  assert.equal(result.ready, false);
  assert.equal(result.balance.spent, 0);
  assert.equal(result.profile.magic.spells.length, COMBAT_PROFILE_ENTRY_LIMIT);
  const paid = { kind: 'spell', id: cantrip.id, level: 2, cost: 1 };
  const normalized = normalizeDevelopment({ learningPurchases: [paid, { ...paid, cost: 4 }, null, { kind: 'invalid' }] });
  assert.deepEqual(normalized.learningPurchases, [paid]);
});

test('Alle Käufe einschließlich Schulen und Belegen überstehen den Serverabgleich', () => {
  for (let offset = 0; offset < spells.length; offset += COMBAT_PROFILE_ENTRY_LIMIT) {
    const spellIds = spells.slice(offset, offset + COMBAT_PROFILE_ENTRY_LIMIT).map(entry => entry.id);
    const result = previewCharacterLevelUp({ magic: { enabled: true } }, {
      ...pointPlan, spellIds, abilityIds: getDevelopmentAbilityCatalog().map(entry => entry.id),
      development: { schoolIds: schools.map(school => school.id) }
    });
    assert.equal(result.ready, true, result.errors.join(' '));
    const wire = JSON.parse(JSON.stringify(result.profile));
    const server = serverSanitize(wire);
    assert.deepEqual(server.progression.development, result.profile.progression.development);
    assert.deepEqual(server.skills, result.profile.skills);
    assert.deepEqual(server.abilities, result.profile.abilities);
    assert.deepEqual(server.magic.spells.map(spell => spell.catalogReference.id), spellIds);
    server.magic.spells.forEach((spell, i) => assert.deepEqual(spell, result.profile.magic.spells[i], spell.id));
  }
});
