import test from 'node:test';
import assert from 'node:assert/strict';
import { createCharacterLevelUpPlan, previewCharacterLevelUp } from '../modules/combat/combat-level-up-model.js';
import { sanitizeCharacterCombatProfile as profile } from '../modules/combat/combat-profile-model.js';
import { sanitizeCharacterCombatProfile as serverProfile } from '../../firebase/functions/src/generated/combat/combat-profile-model.js';
import { DEVELOPMENT_TRAITS } from '../modules/character-development/development-traits.js';

const trait = DEVELOPMENT_TRAITS[0];
const dormant = { ...trait, id: 'my-copy', developmentTraitId: trait.id, description: 'Eigene Geschichte', active: false };

test('a standard level-up preserves dormant personal traits and reactivates the original instance on request', () => {
  const before = profile({ quirks: [dormant, { id: 'personal', name: 'Frei', active: false }] });
  const result = previewCharacterLevelUp(before, createCharacterLevelUpPlan(before));
  assert.equal(result.ready, true);
  assert.deepEqual(result.profile.quirks, before.quirks);
  assert.deepEqual(serverProfile(result.profile).quirks, before.quirks);
  assert.equal(result.changes.some(change => change.label === 'Trait entfernt'), false);
  const resumed = previewCharacterLevelUp(result.profile, { targetLevel: 2, traitIds: [trait.id] });
  assert.deepEqual(resumed.profile.quirks[0], { ...before.quirks[0], active: true });
});

test('an active trait can be removed without deleting another inactive personal copy', () => {
  const before = profile({ quirks: [dormant, trait] });
  const kept = previewCharacterLevelUp(before, createCharacterLevelUpPlan(before));
  assert.deepEqual(kept.profile.quirks, before.quirks);
  const removed = previewCharacterLevelUp(before, { targetLevel: 1, traitIds: [] });
  assert.deepEqual(removed.profile.quirks, [before.quirks[0]]);
});

const entries = count => Array.from({ length: count }, (_, n) => ({ id: 'id-' + n, name: 'Eintrag ' + n }));
for (const targetLevel of [1, 2, 4]) for (const count of [59, 60]) {
  test(`level ${targetLevel} validates additions at ${count} entries including required skills`, () => {
    const required = profile({ skills: [] }).skills;
    const before = profile({ skills: [...required, ...entries(count - required.length)], abilities: entries(count),
      magic: { enabled: true, spells: entries(count) } });
    const result = previewCharacterLevelUp(before, { targetLevel, newSkill: { name: 'Neue Fertigkeit' },
      newSpell: { name: 'Neuer Zauber' }, newAbility: { name: 'Neue Gabe' } });
    const success = count === 59;
    assert.equal(result.ready, success);
    assert.equal(result.errors.length, success ? 0 : 3);
    const additions = result.changes.filter(change => change.key.startsWith('new-'));
    assert.equal(additions.length, success ? 3 : 0);
    const saved = serverProfile(result.profile);
    for (const list of [saved.skills, saved.abilities, saved.magic.spells]) {
      assert.equal(list.length, 60);
      assert.equal(additions.some(change => change.after === list.at(-1).name), success);
    }
  });
}
