import { withSourcePortraitFieldUpgrade } from '../source-portrait-field-upgrade.js';

const revision = 2;
const members = [
  'idren', 'branessa', 'odrig', 'rhaenna', 'bryndor', 'melyssa', 'rhydor',
  'gwenessa', 'cerydd', 'talwern', 'eilrann', 'iffryn', 'enora', 'brialeth',
  'odrann', 'gwelric', 'neryssa', 'cynradd', 'ffionna', 'mairfena', 'dewrann',
  'gwenrith', 'eirwenna'
];
const portraits = Object.fromEntries(members.map(name => {
  const id = `${name}-halenrhyd`;
  return [id, { portrait: `assets/images/portraits/haus-halenrhyd/${id}-v1.webp` }];
}));

export function withHalenrhydPortraits(family) {
  const updated = withSourcePortraitFieldUpgrade(family, { revision, collections: { persons: portraits } }, {
    inventory: 'halenrhyd-portraits-20261202',
    marker: 'halenrhydPortraitInventory'
  });
  return {
    ...updated,
    persons: updated.persons.map(person => Object.hasOwn(portraits, person.id) ? {
      ...person,
      extensions: {
        ...person.extensions,
        portraitIntentionallyAbsent: false,
        registryManagedExtensionFields: [...(person.extensions.registryManagedExtensionFields || []), 'portraitIntentionallyAbsent'],
        registryManagedExtensionFieldRevisions: {
          ...person.extensions.registryManagedExtensionFieldRevisions, portraitIntentionallyAbsent: revision
        }
      }
    } : person),
    extensions: {
      ...updated.extensions,
      sourceNote: 'Familienakte nach Nutzerauftrag vom 13. November 2026 mit drei Betriebszweigen. Gorweth und Eirfena erhielten die ersten Porträts. Seit dem 2. Dezember 2026 sind die übrigen benannten Angehörigen auf der Hausseite und im Stammbaum bebildert.',
      registryManagedExtensionFields: [...updated.extensions.registryManagedExtensionFields, 'sourceNote'],
      registryManagedExtensionFieldRevisions: { ...updated.extensions.registryManagedExtensionFieldRevisions, sourceNote: revision }
    }
  };
}
