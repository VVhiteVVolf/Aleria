import military from '../../../Kontinente/modules/administration/data/celtigerns-militaer.mjs';
import { getRegisteredFamily } from '../../../Stammbäume/assets/js/data/families.registry.js';
import { createFamilyPersonCandidate } from '../character-genealogy/genealogy-mapping.js';

// Curated membership. Neither a family's liege nor a military occupation proves service in the city watch.
function member(familyId, personId, role, duty) {
  const record = getRegisteredFamily(familyId);
  const person = record?.family.persons.find(item => item.id === personId);
  if (!person?.portrait) throw new Error(`Fehlende Wachakte für ${familyId}/${personId}`);
  const candidate = createFamilyPersonCandidate(record, person);
  return { id: candidate.worldPersonId, name: candidate.displayName, role, duty,
    portrait: candidate.portrait, familyId, familyTitle: candidate.familyTitle, personId, status: candidate.status };
}

const offices = id => military.groups.find(group => group.id === id).roles;
const command = offices('militaer-kommandanten').find(role => role.id === 'ferydnand-gafyr');
const commander = member('haus-gafyr', command.id, 'Kommandant', command.description);
const lieutenant = member('haus-brynfael', 'edric-brynfael', 'Leutnant',
  'Edric teilt die Wachen am Stadttor ein. Besondere Vorkommnisse meldet er seinem Hauptmann.');
const patrol = [
  member('glynmor', 'person-f1b4fd4f', 'Stadtwache', 'Ilar stammt aus der Gwynthorer Kerzenzieherfamilie Glynmor. Seine Schwester Ffraid ist mit Edric verheiratet.'),
  member('haus-brynfael', 'mabli-brynfael', 'Stadtwache', 'Mabli trägt wie ihr älterer Bruder Edric den roten Mantel der Stadtwache. Ihr Bruder Gethin dient als Waffenknecht im Haus Draig.'),
  member('haus-brynfael', 'aled-brynfael', 'Stadtwache', 'Aled ist der Sohn des Kammerdieners Meilyr Brynfael und der Vetter von Edric und Mabli.')
];
export const activeWatch = Object.freeze([commander, lieutenant, ...patrol]);
export const formerWatchman = member('haus-arwydd', 'idwalladr-arwydd', 'Früherer Stadtwächter',
  'Idwalladr diente zunächst als Stadtwächter in Gwynthor, später am Hof. Er fiel 1720 in der Schlacht um Castellbryn und wurde postum zum Ritter geschlagen.');

function personCard(person, details = []) {
  return {
    title: person.role, subtitle: person.name, portrait: person.portrait, text: person.duty,
    details: [{ label: 'Familie', value: person.familyTitle }, ...details,
      { label: 'Dienst', value: person.status === 'dead' ? 'Ehemalige Stadtwache · † 1720' : 'Cochllamwyr · Gwynthor' }]
  };
}

function officeLevel(id, label) {
  return { label, nodes: offices(id).map(office => ({
    title: office.title.replace(' des Kommandanten', '').replace(' der Cochllamwyr', ''),
    subtitle: 'Nicht benannt', text: office.description,
    details: [{ label: 'Dienstweg', value: office.reportsTo }]
  })) };
}

export function buildWatchTrees() {
  const levels = [
    { label: 'Kommando', nodes: [personCard(commander, [{ label: 'Unterstellt', value: command.reportsTo }])] },
    officeLevel('militaer-cochllamwyr-stellvertreter', 'Stellvertretung · gleichrangig'),
    officeLevel('militaer-cochllamwyr-hauptmaenner', 'Hauptleute · gleichrangig'),
    { label: 'Leutnante', nodes: [personCard(lieutenant, [{ label: 'Unterstellt', value: 'Zuständiger Hauptmann' }])] },
    { label: 'Unteroffiziere', nodes: [{ title: 'Unteroffiziere', subtitle: 'Nicht benannt',
      text: 'Sie führen die einzelnen Wachgruppen und geben die Meldungen ihrer Leute an den zuständigen Offizier weiter.' }] },
    { label: 'Mannschaft', nodes: patrol.map(person => personCard(person)) }
  ];
  return [
    { id: 'cochllamwyr-aktiv', label: 'Cochllamwyr', levels },
    { id: 'stadtwache-ehemalige', label: 'Ehemalige Stadtwächter', levels: [
      { label: 'Verstorbene', nodes: [personCard(formerWatchman)] }
    ] }
  ];
}
