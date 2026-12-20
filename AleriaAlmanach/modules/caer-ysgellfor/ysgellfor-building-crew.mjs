import { getRegisteredFamily } from '../../../Stammbäume/assets/js/data/families.registry.js';
import { createFamilyPersonCandidate } from '../character-genealogy/genealogy-mapping.js';

// Der Arbeitsauftrag begründet keinen weiteren Wohnsitz oder eigenen Stammbaum.
const commissions = [
  ['craigddu', 'cyran-craigddu', 'Gwynthor', 'Baubeauftragter aus Gwynthor',
    'Cyran Craigddu prüft den Bauplan und die Ausführung des neuen Lagerhauses. Der Baumeister kommt zur Abnahme der einzelnen Arbeiten aus Gwynthor.'],
  ['haus-cefnlas', 'brenan-cefnlas', 'Cenyr', 'Leiter der Zimmerleute',
    'Brenan Cefnlas leitet den Abbund auf dem Werkplatz der Burg und das Aufrichten der Balken am Lagerhaus. Sein Sohn Cyrwyn begleitet ihn auf diesem Auftrag.'],
  ['haus-cefnlas', 'cyrwyn-cefnlas', 'Cenyr', 'Zimmergeselle',
    'Cyrwyn zeichnet die Balken an und schneidet die Zapfen zu. Gemeinsam mit seinem Vater Brenan prüft er die Verbindungen und richtet die Binder auf.'],
  ['haus-maenglas', 'dyror-maenglas', 'Cenyr', 'Steinschleifergeselle',
    'Dyror bearbeitet die Auflager am Sockel des neuen Lagerhauses. Mit den Zimmerleuten prüft er den Sitz der hölzernen Schwellen.']
];

export const YSGELLFOR_BUILDING_CREW = commissions.map(([familyId, key, origin, title, bio]) => {
  const record = getRegisteredFamily(familyId);
  const member = record.family.persons.find(person => person.id === key);
  if (member?.status !== 'alive') throw Error('Auswärtige Familienakte prüfen: ' + key);
  const entry = createFamilyPersonCandidate(record, member);
  return { key, id: key, familyId, title, bio, notes: bio, origin, birth: entry.birth,
    name: entry.displayName, age: 1740 - Number(entry.birth), worldPersonId: entry.worldPersonId,
    portrait: entry.portrait.replace(/^\.\.\//, '/') };
});
