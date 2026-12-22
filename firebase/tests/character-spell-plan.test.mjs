import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { planCharacterSpells, reviewedCasters } from '../scripts/content/character-spell-plan.mjs';
import { resolveCombatProfile } from '../../AleriaAlmanach/modules/combat/combat-profile-resolver.js';
import { getSpellCatalogEntry } from '../../AleriaAlmanach/modules/spell-catalog/spell-catalog.js';
import { getSpellManaCost } from '../../AleriaAlmanach/modules/combat/combat-resource-progression.js';
import { getDevelopmentLearningStatus } from '../../AleriaAlmanach/modules/character-development/development-learning.js';
import { resolveCombatProfile as serverProfile } from '../functions/src/generated/combat/combat-profile-resolver.js';

async function exported(folder, id) {
  const url = new URL(`../../Charakter Archiv Exporte/${folder}/${id}.json`, import.meta.url);
  return JSON.parse(await readFile(url, 'utf8')).character;
}

const release = 'Zauberprofile 2026-12-22';
const counts = { barddwyr: [5,4,4,3,1], skalde: [4,4,4,3], magier: [6,6,5,5] };

for (const review of reviewedCasters) {
  test(`${review.name} uses only accessible, prepared spells with the catalogue artwork and one mana payment`, async () => {
    const character = await exported(release, review.id);
    const profile = character.combatProfile;
    assert.equal(planCharacterSpells(character, character.updatedAt).changed, false);
    const { spells } = profile.magic;
    const grades = counts[review.classId];
    assert.deepEqual(grades.map((_, grade) => spells.filter(s => s.level === grade).length), grades);
    assert.equal(new Set(spells.map(s => s.catalogReference.id)).size, grades.reduce((a,b) => a+b));
    for (const spell of spells) {
      const entry = getSpellCatalogEntry(spell.id, spell.catalogReference.revision);
      assert.equal(spell.icon, '../' + entry.iconPath);
      assert.equal(spell.name, entry.name);
      assert.equal(spell.prepared, true);
      assert.equal(getDevelopmentLearningStatus(profile, 'spell', entry).known, true);
      const options = { segmentKind: review.songs ? 'song' : 'spell', actionId: 'spell:' + spell.id, includeAiSnapshot: false };
      const actor = resolveCombatProfile(character, options);
      assert.equal(actor.profileActionId, options.actionId);
      assert.equal(actor.selectedAction.compatible, true, spell.name);
      assert.deepEqual(actor.selectedAction, serverProfile(character, options).selectedAction);
      assert.deepEqual(actor.resourceCosts.filter(c => c.resourceId === 'mana-focus').map(c => c.amount), [getSpellManaCost(entry.level)]);
      assert(!actor.resourceCosts.some(c => c.resourceId.startsWith('spell-slot-')));
    }
  });
}

test('Replacement preserves the current sheet, including spent mana and the independent Arcane Cry', async () => {
  for (const { id, classId } of reviewedCasters.filter(row => row.classId !== 'barddwyr')) {
    const before = await exported('Bestätigte Bogenrevisionen 2026-11-02', id);
    const expected = await exported(release, id);
    before.combatProfile.resources.find(r => r.id === 'mana-focus').current = 3;
    const original = structuredClone(before);
    const plan = planCharacterSpells(before, expected.updatedAt);
    assert.deepEqual(before, original);
    assert.equal(plan.changed, true);
    assert.deepEqual(plan.fieldPaths, ['combatProfile.magic.spells', 'combatProfile.magic.notes', 'combatProfile.revision', 'updatedAt']);
    assert.deepEqual(plan.character.combatProfile, { ...before.combatProfile,
      magic: expected.combatProfile.magic, revision: expected.combatProfile.revision });
    if (classId === 'skalde') assert(plan.character.combatProfile.abilities.some(a => a.id === 'freya-arkaner-schrei'));
    before.combatProfile.magic.spells[0].name = 'Neue Fassung';
    assert.throws(() => planCharacterSpells(before, expected.updatedAt), /andere Zauberdaten/);
  }
});

test('Neither namesakes, archived records nor missing sheets are assigned a caster profile', async () => {
  const isobel = await exported(release, reviewedCasters.find(row => row.classId === 'barddwyr').id);
  for (const changed of [{ id: 'namesake' }, { name: 'Andere Figur' }, { archived: true }, { combatProfile: undefined }]) {
    assert.throws(() => planCharacterSpells({ ...isobel, ...changed }, isobel.updatedAt), /Zauberprofil/);
  }
});
