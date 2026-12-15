import { listSpellCatalogSchools } from '../spell-catalog/spell-catalog-schools.js';
import { ELEMENT_AFFINITIES, elementAffinityId, schoolAffinityId } from './spell-affinities.js';
import { effectiveGroupedTraits, selectGroupedTrait } from './development-trait-groups.js';
import { getDevelopmentTraitId } from './development-entry-reference.js';

export const MAGIC_TRAIT_GROUPS = Object.freeze({
  'magic-school': 'Schulaffinitäten',
  'magic-element': 'Elementaffinitäten',
  'magic-mana': 'Manavolumen',
  'magic-concentration': 'Konzentration',
  'magic-defense': 'Resistenzen und Anfälligkeiten'
});
const discount = 'kosten 1 Mana weniger, mindestens 1 Mana. Nur eine Affinität pro Zauber.';
const schoolTraits = listSpellCatalogSchools().map(({ id, name }) => [
  schoolAffinityId(id), `Schulaffinität · ${name}`,
  `Zauber der Schule „${name}“ ${discount}`, {}, id === 'elemente' ? 4 : 3,
  { tags: 'Begabung · Schulaffinität' }
]);
const elementTraits = ELEMENT_AFFINITIES.map(({ id, name }) => [
  elementAffinityId(id), `Elementaffinität · ${name}`,
  `Zauber der Rubrik${id === 'gewitter' ? 'en Blitz und Donner' : ' ' + name} ${discount} Kein Schadensschutz.`,
  {}, 2, { tags: 'Begabung · Elementaffinität' }
]);

export const MAGIC_TRAIT_DEFINITIONS = [
  ...schoolTraits, ...elementTraits,
  ['hohes-manavolumen', 'Hohes Manavolumen',
    'Dein Manavorrat steigt um 15 % des regulären Stufenwerts, auf ganze Punkte gerundet, mindestens um 2 Mana. Erfordert einen Manavorrat. Paktpunkte und Fokus bleiben gleich.',
    {}, 3, { tags: 'Magie · Manavolumen' }],
  ['niedriges-manavolumen', 'Niedriges Manavolumen',
    'Dein Manavorrat sinkt um 15 % des regulären Stufenwerts, auf ganze Punkte gerundet, mindestens um 2 Mana. Erfordert einen Manavorrat. Paktpunkte und Fokus bleiben gleich.',
    {}, -3, { tags: 'Magie · Manavolumen' }],
  ['feuerempfindlich', 'Feuerempfindlich', 'Du erleidest doppelten Feuerschaden. Feuerangst bleibt eine eigene Eigenschaft.',
    {}, -2, { tags: 'Anfälligkeit', damageAffinities: [{ damageType: 'feuer', response: 'vulnerable', magicScope: 'any' }] }],
  ['fluechtige-konzentration', 'Flüchtige Konzentration',
    'Nachteil auf KON-Rettungswürfe zum Aufrechterhalten einer Konzentration. Andere KON-Rettungswürfe bleiben unverändert.',
    {}, -2, { tags: 'Magie · Konzentration', triggerRules: [{
      id: 'fluechtige-konzentration', phase: 'on-concentration-check', recipient: 'target', sourceRelation: 'self',
      activation: 'passive', frequency: 'always', condition: 'always', effects: { rollMode: 'disadvantage' }
    }] }]
];

const categories = new Map();
function register(group, slugs, exclusive = false) {
  const category = { id: group, tag: MAGIC_TRAIT_GROUPS[group], exclusiveGroup: exclusive ? group : null };
  for (const slug of slugs) categories.set(`development-trait-${slug}`, category);
}
register('magic-school', schoolTraits.map(([id]) => id));
register('magic-element', elementTraits.map(([id]) => id));
register('magic-mana', ['hohes-manavolumen', 'niedriges-manavolumen'], true);
register('magic-concentration', ['konzentriert', 'fluechtige-konzentration'], true);

export function getMagicTraitCategory(entry) {
  const id = typeof entry === 'string' ? entry : getDevelopmentTraitId(entry);
  if (categories.has(id)) return categories.get(id);
  if (entry?.mechanics?.damageAffinities?.length)
    return { id: 'magic-defense', tag: MAGIC_TRAIT_GROUPS['magic-defense'] };
  return null;
}

export function selectMagicTrait(ids, id) {
  return selectGroupedTrait(ids, id, getMagicTraitCategory);
}

export function normalizeMagicTraitSelection(ids) {
  return effectiveGroupedTraits(ids.map(id => ({ id })), getMagicTraitCategory).map(entry => entry.id);
}

// An element is a subset of the school. Keep both choices editable but count
// their shared benefit only once, including copies from the character archive.
export function reviewMagicTraitCosts(profile, traits, warnings) {
  const hasSchool = traits.some(trait => trait.id === `development-trait-${schoolAffinityId('elemente')}`);
  const seen = new Set();
  let covered = 0;
  let costsMana = false;
  for (const trait of traits) {
    const group = categories.get(trait.id)?.id;
    if (!group || !['magic-school', 'magic-element', 'magic-mana'].includes(group)) continue;
    costsMana = true;
    if (seen.has(trait.id) || (hasSchool && group === 'magic-element')) {
      covered += trait.cost;
      warnings.push(`${trait.name} ist bereits abgedeckt. Die Wirkung und der Preis zählen nur einmal.`);
    }
    seen.add(trait.id);
  }
  if (costsMana && (!profile.magic?.enabled || (profile.magic.manaResourceId || 'mana-focus') !== 'mana-focus')) {
    warnings.push('Diese Figur verwendet derzeit kein reguläres Mana. Manavolumen und Affinitäten wirken erst mit einem eigenen Manavorrat.');
  }
  return covered;
}
