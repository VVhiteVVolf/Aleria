import { posix } from 'node:path';
import { listSpellCatalogEntries } from '../modules/spell-catalog/spell-catalog.js';
import { listSpellCatalogSchools } from '../modules/spell-catalog/spell-catalog-schools.js';
import { isRetiredSpell } from '../modules/spell-catalog/meisterzauber-v2/elemente-auswahl.js';

// Keep the original file addresses and search terms when a new spell reuses an illustration.
export function spellIllustrations() {
  const signs = new Map();
  // Index all earlier names before assigning current titles, including loans between schools.
  for (const revision of [1, undefined]) {
    for (const school of listSpellCatalogSchools({ revision })) {
      if (revision === 1 && school.id === 'elemente') continue;
      for (const spell of listSpellCatalogEntries({ catalog: school.id, revision, includeRetired: true })) {
        const earlier = signs.get(spell.iconPath);
        const area = school.sections.find(row => row.id === spell.section);
        const terms = [school.name, area?.name, spell.sourceId, earlier?.name, earlier?.terms];
        signs.set(spell.iconPath, {
          path: spell.iconPath, name: spell.name, school, retired: isRetiredSpell(spell),
          previousName: earlier?.name, terms: terms.filter(Boolean).join(' ')
        });
      }
    }
  }
  return signs.values();
}

export function withSpellIcons(catalog) {
  const icons = new Map();
  for (const sign of spellIllustrations()) {
    if (!sign.retired && sign.path.startsWith('Magie/assets/zauberzeichen/elemente/')) continue;
    const path = '../' + sign.path;
    icons.set(path, {
      name: sign.previousName ? sign.name + ' · ' + sign.previousName : sign.name,
      fileName: posix.basename(path), folder: 'Frei nutzbare Icons · ' + sign.school.name,
      path, width: 168, height: 168, ratio: 'square'
    });
  }
  return [...catalog.filter(item => !icons.has(item.path)), ...icons.values()];
}
