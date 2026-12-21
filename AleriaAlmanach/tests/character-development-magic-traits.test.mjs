import assert from 'node:assert/strict';
import test from 'node:test';
import { DEVELOPMENT_TRAITS } from '../modules/character-development/development-traits.js';
import { getLearningChoices } from '../modules/character-development/learning-choices.js';
import { updateDevelopmentPlan } from '../modules/character-development/development-plan-input.js';
import { createCharacterLevelUpPlan, previewCharacterLevelUp } from '../modules/combat/combat-level-up-model.js';
import { sanitizeCharacterCombatProfile } from '../modules/combat/combat-profile-model.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { getSpellManaCost } from '../modules/combat/combat-resource-progression.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { getCharacterSpellPresentation } from '../modules/characters/character-spell-presentation.js';
import { createCatalogSpell, listSpellCatalogEntries } from '../modules/spell-catalog/spell-catalog.js';
import { listSpellCatalogSchools } from '../modules/spell-catalog/spell-catalog-schools.js';
import { resolveCombatProfile as serverResolve } from '../../firebase/functions/src/generated/combat/combat-profile-resolver.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';

const trait = slug => {
  const match = DEVELOPMENT_TRAITS.find(t => t.id === 'development-trait-' + slug);
  assert.ok(match, slug);
  return match;
};
const school = trait('schulaffinitaet-elemente');
const fire = trait('elementaffinitaet-feuer');
const storm = trait('elementaffinitaet-gewitter');
const elements = listSpellCatalogEntries();
const elemental = sourceId => createCatalogSpell(elements.find(s => s.sourceId === sourceId).id);
const mana = (costs, key = 'mana-focus') => costs.find(c => c.resourceId === key)?.amount;

function caster(spell, quirks, magic = {}) {
  return { id: 'magier', name: 'Magier', combatProfile: {
    progression: { level: 20 }, hitPoints: { current: 20, maximumOverride: 20 },
    magic: { enabled: true, casterTier: 'full', spells: [spell], ...magic }, quirks
  } };
}

function cast(spell, quirks, castLevel = spell.level) {
  return resolveCombatProfile(caster(spell, quirks), { actionId: 'spell:' + spell.id, castLevel });
}

test('Alle Schulen und Elemente im Punktekauf, Wechsel zwischen Trait und passiver Fähigkeit', () => {
  const profile = sanitizeCharacterCombatProfile({ magic: { enabled: true },
    progression: { level: 1, development: { mode: 'purchase' } } });
  const plan = createCharacterLevelUpPlan(profile);
  const offers = getLearningChoices(profile, plan, 'ability');
  assert.equal(offers.filter(row => row.group === 'magic-school').length, 11);
  assert.equal(offers.filter(row => row.group === 'magic-element').length, 5);
  assert.equal(new Set(offers.map(row => row.id)).size, offers.length);
  const select = (source, entry) => updateDevelopmentPlan(plan, { dataset: { [source]: entry.id }, checked: true });
  const high = trait('hohes-manavolumen'), low = trait('niedriges-manavolumen');
  select('developmentTrait', low);
  select('developmentPassive', high);
  assert.deepEqual(plan.traitIds, [high.id]);
  select('developmentTrait', low);
  assert.deepEqual(plan.traitIds, [low.id]);
  select('developmentPassive', fire);
  select('developmentTrait', school);
  select('developmentTrait', fire);
  const preview = previewCharacterLevelUp(profile, plan);
  assert.ok(preview.ready, preview.errors.join(' '));
  assert.equal(preview.balance.traitCost, school.cost + low.cost);
  assert.equal(preview.balance.abilityCost, 0);
  assert.match(preview.balance.warnings.join(' '), /bereits abgedeckt/);
  const spell = getLearningChoices(profile, plan, 'spell').find(e => e.id === elemental('M01-1-1').id);
  assert.equal(spell.cost, 2);
  assert.match(spell.meta, /2 Mana · Affinität/);
  assert.equal(spell.mastered, false);
  assert.deepEqual(new Set(createCharacterLevelUpPlan(preview.profile).traitIds), new Set(plan.traitIds));
});

test('Jede Schulaffinität wirkt auf die eigene Schule, auch bei Zaubern ohne Schaden', () => {
  for (const { id } of listSpellCatalogSchools()) {
    const list = listSpellCatalogEntries({ catalog: id });
    const spell = createCatalogSpell((list.find(s => !s.damage.length) || list[0]).id);
    const own = trait('schulaffinitaet-' + id);
    const foreign = id === 'elemente' ? trait('schulaffinitaet-restitution') : school;
    assert.equal(mana(cast(spell, [own]).resourceCosts), spell.manaCost - 1, id);
    assert.equal(mana(cast(spell, [foreign]).resourceCosts), spell.manaCost, id);
  }
});

test('Blitz und Donner teilen eine Begabung. Freie Angabe, gemischte Magie und eingehender Schaden sind getrennt', () => {
  for (const code of ['BL', 'DN', 'L', 'Z']) {
    const spell = createCatalogSpell(elements.find(s => s.section === code).id);
    const reduction = ['BL', 'DN'].includes(code) ? 1 : 0;
    assert.equal(mana(cast(spell, [storm, { ...storm, id: 'kopie', developmentTraitId: storm.id }]).resourceCosts),
      spell.manaCost - reduction, code);
    assert.equal(mana(cast(spell, [{ ...storm, active: false }]).resourceCosts), spell.manaCost);
  }
  const personal = { id: 'frei', level: 1, name: 'Feuer und Donner', damageType: 'Feuer', tags: 'Elemente',
    prepared: true, rollFormula: '1d4', school: ' Illusion ' };
  assert.equal(mana(cast(personal, [fire, storm, school]).resourceCosts), 3);
  assert.equal(mana(cast(personal, [trait('schulaffinitaet-illusion')]).resourceCosts), 2);
  assert.equal(mana(cast(elemental('M01-1-1'), [trait('feueraffinitaet')]).resourceCosts), 3);
});

test('Aktuelle und archivierte Zaubertricks behalten ihren Regelstand, Mana fällt nie unter eins', () => {
  for (const revision of [1, 2]) {
    const spell = createCatalogSpell('elementarismus-glutfunke', { revision });
    for (const selection of [[fire], [school], [fire, school]]) {
      const current = cast(spell, selection);
      assert.equal(current.selectedAction.catalogReference.revision, revision);
      assert.equal(mana(current.resourceCosts), 1);
      assert.equal(current.magic.spells[0].manaCost, 2);
      assert.equal(current.aiSnapshot.magic.spells[0].manaCost, 1);
      assert.equal(mana(current.aiSnapshot.magic.spells[0].costs), 1);
    }
  }
});

test('Kosten stimmen in Bogen, Arsenal, Server, Hochwirken und tatsächlicher Abbuchung überein', async () => {
  const spell = elemental('M01-1-1');
  const character = caster(spell, [school, fire]);
  const target = resolveCombatProfile({ id: 'ziel', name: 'Ziel', combatProfile: { hitPoints: { current: 30, maximumOverride: 30 } } });
  for (const castLevel of [1, 2, 3]) {
    const options = { actionId: 'spell:' + spell.id, castLevel };
    const actor = resolveCombatProfile(character, options);
    const server = serverResolve(character, options);
    const amount = getSpellManaCost(castLevel) - 1;
    assert.deepEqual(server.resourceCosts, actor.resourceCosts);
    assert.equal(mana(actor.resourceCosts), amount);
    assert.equal(mana(actor.actions.find(a => a.id === options.actionId).costs), amount);
    assert.ok(actor.weapon.properties.includes(amount + ' Mana'));
    const card = getCharacterSpellPresentation(spell, actor);
    assert.match(card.costs, /2 Mana \(Affinität\)/);
    if (castLevel > 1) assert.ok(card.higherForms.some(form => form.includes(amount + ' Mana (Affinität)')));
    const service = new CombatResolutionService(new SeededCombatDice(4, 3));
    const { actorResourceSnapshot: paid } = await service.resolveAttack({ actor, target });
    const current = list => list.find(r => r.id === 'mana-focus').current;
    assert.equal(current(paid.before) - current(paid.after), amount);
    assert.equal(spell.manaCost, 3);
  }
});

test('Pakt, Aura und Ersatzzahlungen bleiben vom Mananachlass unberührt', () => {
  const spell = elemental('M01-1-1');
  const options = { actionId: 'spell:' + spell.id, castLevel: 3 };
  const pact = resolveCombatProfile(caster(spell, [fire], { manaResourceId: 'pact-points' }), options);
  assert.equal(mana(pact.resourceCosts, 'pact-points'), getSpellManaCost(3));
  const actor = caster(spell, [fire], { bypassResourceId: 'celestial-points' });
  actor.combatProfile.resources = [{ id: 'celestial-points', current: 10, maximum: 10 }];
  const alternative = resolveCombatProfile(actor, { ...options, paymentMode: 'mana-substitute' });
  assert.equal(mana(alternative.resourceCosts, 'celestial-points'), getSpellManaCost(3));
  assert.equal(mana(alternative.resourceCosts), undefined);
  const aura = resolveCombatProfile(actor, { ...options, paymentMode: 'aura' });
  assert.equal(mana(aura.resourceCosts, 'aura-focus'), 1);
  assert.equal(mana(aura.resourceCosts), undefined);
});
