import { getSpellCatalogEntry } from '../spell-catalog/spell-catalog.js';
import { listSpellCatalogSchools } from '../spell-catalog/spell-catalog-schools.js';
import { getDevelopmentTraitId } from './development-entry-reference.js';

export const ELEMENT_AFFINITIES = [
  { id: 'feuer', name: 'Feuer', sections: ['F'] },
  { id: 'wasser', name: 'Wasser', sections: ['W'] },
  { id: 'wind', name: 'Wind', sections: ['L'] },
  { id: 'gewitter', name: 'Blitz und Donner', sections: ['BL', 'DN'] },
  { id: 'erde', name: 'Erde', sections: ['E'] }
];
export const schoolAffinityId = id => `schulaffinitaet-${id}`;
export const elementAffinityId = id => `elementaffinitaet-${id}`;

const schoolKey = name => String(name || '').trim().toLocaleLowerCase('de');
const schools = new Map(listSpellCatalogSchools().map(({ id, name }) => [schoolKey(name), id]));
// The first edition of Elemente used the school name Elementarismus.
schools.set('elementarismus', 'elemente');
const elements = new Map(ELEMENT_AFFINITIES.flatMap(({ id, sections }) => sections.map(key => [key, id])));

// Use the proposed IDs in the shop, active instances (including archive copies) in play.
// A school preference in the learning browser does not confer a trait.
export function spellManaDiscount(profile, selectedIds) {
  const resource = profile.magic?.manaResourceId || 'mana-focus';
  if (resource !== 'mana-focus') return () => 0;
  const traits = new Set(selectedIds ?? (profile.quirks || [])
    .filter(entry => entry.active !== false).map(getDevelopmentTraitId));
  const hasElement = ELEMENT_AFFINITIES.some(({ id }) => traits.has(`development-trait-${elementAffinityId(id)}`));
  return spell => {
    const reference = spell.catalogReference;
    const { school, section, catalog } = reference && hasElement
      ? getSpellCatalogEntry(reference.id, reference.revision) || spell : spell;
    const id = catalog === 'elementarismus' ? 'elemente' : catalog || schools.get(schoolKey(school));
    if (id && traits.has(`development-trait-${schoolAffinityId(id)}`)) return 1;
    // A personal spell can specify a school. Only a catalogue section identifies an
    // element reliably, even for utility spells without a damage type.
    const element = id === 'elemente' && elements.get(section);
    return element && traits.has(`development-trait-${elementAffinityId(element)}`) ? 1 : 0;
  };
}

export function affinityManaCost(base, discount) {
  return discount && base > 0 ? Math.max(1, base - discount) : base;
}
