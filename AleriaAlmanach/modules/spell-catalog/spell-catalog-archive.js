import { createCatalogSpell, getSpellCatalogEntry, listSpellCatalogEntries, normalizeSpellCatalogReference } from './spell-catalog.js';
import { listSpellCatalogSchools } from './spell-catalog-schools.js';

// An assigned grade slot and the way a particular caster delivers a spell
// belong on their sheet. Rebuild those defaults from the linked edition when
// projecting an automatic archive source. Leave detached and edited copies alone.
export function projectLearnedSpellForArchive(spell) {
  const ref = normalizeSpellCatalogReference(spell?.catalogReference);
  if (!ref || spell.catalogOrigin || spell.userAuthored || spell.explicitVariant
    || !getSpellCatalogEntry(ref.id, ref.revision)) return spell;
  const { slotResourceId, presentationKind, requiresVoice, ...shared } = spell;
  return shared;
}

export function buildSpellCatalogArchiveEntries() {
  return listSpellCatalogSchools({ includeBound: true }).flatMap(school => listSpellCatalogEntries({ catalog: school.id })).map(entry => {
    const data = createCatalogSpell(entry.id, { revision: entry.revision });
    return {
      id: `catalog--${entry.id}--v${entry.revision}`, kind: 'spell', name: entry.name,
      description: data.description, data, icon: data.icon, iconAssignmentVersion: 1,
      tags: [entry.school, data.tags, `Grad ${entry.level}`, `Fassung ${entry.revision}`],
      sources: [{ kind: 'spell-catalog', id: entry.id, name: `${entry.school} · Zauberkatalog` }],
      builtin: true
    };
  });
}
