import { sourceManagedFields } from '../source-family-field-upgrade.js';

// Vor der Verortung in Gwynthor hatten die Personen andere oder leere Berufsangaben.
// Nur diese Vorgaben ersetzen. Eigene Einträge und sämtliche Personen-IDs bleiben bestehen.
const revision = 4;
const previousTitles = new Map([
  ['abaelric-llynor', 'Fischer'], ['dynwen-llynor', 'Weberin'], ['avela-llynor', 'Netzmacherin'],
  ['unbekannter-vater-perans-llynor', 'Fischer'], ['peran-llynor', 'Fischer'],
  ['unbekannte-mutter-gwaedens-llynor', 'Korbmacherin'], ['gwaeden-llynor', 'Korbmacher'],
  ['partner-gwaeden-llynor', 'Weberin']
]);
const previousNotes = new Map([
  ['abaelen-llynor', 'Abaelen ist seit Langem blind und steht mit seinen sechsundneunzig Jahren noch aufrecht. Auf seinen schlichten Stab gestützt empfängt er Menschen, die in der Kapelle Ruhe oder ein Gespräch suchen. Er lehrt Neddyr und Saithen, die Aufgaben der Kapelle und das Gedenken an die Verstorbenen weiterzuführen.'],
  ['fira-llynor', 'Als Peran dem alten Kaplan von Firas Geburt berichtete, bat der ihn um ein Stück Schilf vom See.']
]);

function updateProfession(person) {
  const values = {};
  if (previousTitles.has(person.id)) values.title = ['', previousTitles.get(person.id)];
  if (previousNotes.has(person.id)) values.notes = [previousNotes.get(person.id)];
  else if (previousTitles.has(person.id) && person.notes) values.notes = [''];
  if (!Object.keys(values).length) return person;
  const extensions = person.extensions;
  return { ...person, extensions: sourceManagedFields({ ...extensions,
    registryManagedFieldPreviousValues: { ...extensions.registryManagedFieldPreviousValues, ...values }
  }, Object.keys(values), revision) };
}

function alignChildren(pair) {
  if (pair.id !== 'marriage-peran-llynor') return pair;
  // Die frühere Einzelkind-Achse weicht der gemeinsamen Mitte von Gwaeden und Gwenyn.
  return { ...pair, extensions: { ...pair.extensions,
    registryManagedExtensionFields: ['chartAlignParentPairOverChildPersonId', 'chartAlignChildGroupBelowParentPair'],
    registryManagedExtensionFieldRevisions: {
      chartAlignParentPairOverChildPersonId: revision, chartAlignChildGroupBelowParentPair: revision
    }
  } };
}

export function gwynthorRevision(family, biography) {
  const profileFields = ['seat', 'county', 'barony', 'folderPath'];
  const extensions = family.extensions;
  return Object.freeze({
    ...family, persons: family.persons.map(updateProfession), partnerships: family.partnerships.map(alignChildren),
    extensions: {
      ...extensions, sourceRevision: revision, houseBiographyModule: biography,
      sourceNote: 'Nutzervorgabe vom 20. Dezember 2026. Die Llynor leben in Gwynthor und stellen Priester, Schwurritter und Akolythen. Ihre Hauptzunft sind Buchbinder und Schreiber. Die Zuordnung zu Haus Draig und Patriarch Gwalchgwyn Saethwyr bezeichnet die Ausbildung. Einzelne Verwandte, Lebensjahre und Dienste sind Entwürfe für 1740.',
      registryManagedExtensionFieldRevisions: { ...extensions.registryManagedExtensionFieldRevisions, sourceNote: revision },
      registryManagedHouseProfileFields: profileFields,
      registryManagedHouseProfileFieldPreviousValues: { seat: [''], county: [''], barony: [''], folderPath: [['Cenyr']] },
      registryManagedHouseProfileFieldRevisions: Object.fromEntries(profileFields.map(name => [name, revision])),
      registryManagedDocumentFields: ['description'], registryManagedDocumentFieldRevisions: { description: revision },
      registryManagedDocumentFieldPreviousValues: { description: [
        'Abaelens jüngere Schwester Avela ist die Mutter Perans. Dessen Sohn Gwaeden ist der Großneffe des alten Kaplans.'
      ] }
    }
  });
}
