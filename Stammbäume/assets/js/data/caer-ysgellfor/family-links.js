import { createFamilyPerson, createMarriage, createParentages, createMarriedAwayBranch } from '../family-record-builders.js';
import { townPerson } from './town-residents.js';
import { birthHouses } from './resident-names.js';
import { couple } from './generation-records.js';

// Eine Hochzeit trägt auf beiden Seiten dieselben Personen- und Ehekennungen.
// Kinder werden nur am gemeinsamen Wohnsitz des Ehepaars weitergeführt.
export function birthBranch(origin, destination, marriageId) {
  const marriage = destination.partnerships.find(p => p.id === marriageId);
  const couple = marriage.participantIds.map(id => destination.persons.find(p => p.id === id));
  const child = couple.find(p => p.extensions.birthFamilyId === origin);
  if (!child) throw new Error('Fehlender Herkunftsbezug bei ' + marriageId);
  const home = destination.houses[0];
  const household = origin.replace(/^haus-/, 'house-');
  const people = couple.map(p => p === child
    ? { ...p, houseId: household, familyRole: 'core', lineageRole: 'branch', tags: [...p.tags, 'Wegverheiratet'] }
    : { ...p, houseId: home.id, familyRole: 'married', lineageRole: 'branch' });
  // Der Geburtsbaum zeigt ab der Trauung nur den Verweis zum anderen Haus.
  const layout = { ...marriage.extensions, chartAlignChildGroupBelowParentPair: false };
  delete layout.chartAlignParentPairOverChildPersonId;
  return {
    child: child.id, people,
    marriage: { ...marriage, extensions: layout },
    house: { ...home },
    branch: createMarriedAwayBranch({
      id: 'weg-' + marriageId, name: home.name, houseId: home.id, emblem: home.emblem, crestFrame: 'iron',
      parentPartnershipId: marriage.id, targetFamilyId: destination.document.id,
      extensions: { chartAlignBelowPartnership: true },
      notes: 'Die gemeinsame Linie wird bei ' + home.name + ' weitergeführt.'
    })
  };
}

// Eine auswärtige Ehe ohne belegtes Zielhaus endet wie bei den Chamois am Verweis.
export function externalMarriage(person, marriage) {
  const house = { id: 'house-unbekannt-' + person.id, name: 'Unbekanntes Haus', motto: '', emblem: '', status: 'active' };
  const branch = createMarriedAwayBranch({
    id: 'wegverheiratet-' + person.id, name: house.name, subtitle: 'Wegverheiratet', houseId: house.id,
    parentPartnershipId: marriage.id, targetFamilyId: 'haus-unbekannt', crestFrame: 'iron',
    notes: 'Die Familie des Ehemanns ist im Ortsregister nicht verzeichnet.',
    extensions: { chartAlignBelowPartnership: true }
  });
  return { house, branch };
}

export function addBirthBranch(family, parentMarriageId, destination, marriageId) {
  const link = birthBranch(family.document.id, destination, marriageId);
  const parentPair = family.partnerships.find(p => p.id === parentMarriageId);
  return {
    ...family,
    houses: [...family.houses, link.house],
    persons: [...family.persons, ...link.people],
    partnerships: [...family.partnerships, link.marriage],
    parentages: [...family.parentages, ...createParentages([link.child], parentPair.participantIds, parentPair.id,
      { certainty: parentPair.certainty })],
    cadetBranches: [...family.cadetBranches, link.branch]
  };
}

export function relativesAtCooperage(family, parents) {
  const [dyric, avelena, gwenys] = ['dyric', 'avelena', 'gwenys'].map(townPerson);
  const pair = couple(dyric, avelena, [gwenys.id], 1731);
  return {
    ...family, houses: [...family.houses, ...birthHouses([avelena])],
    persons: [...family.persons, dyric, avelena, gwenys],
    partnerships: [...family.partnerships, pair],
    parentages: [...family.parentages,
      ...createParentages([dyric.id], parents.participantIds, parents.id, { certainty: parents.certainty }),
      ...createParentages([gwenys.id], pair.participantIds, pair.id)]
  };
}

export function relativesAtForge(family) {
  const cefin = townPerson('cefin');
  const cyrwen = townPerson('cyrwen');
  const mother = createFamilyPerson({
    id: 'mutter-cyrwen-haelarn', name: 'Unbekannte Mutter', familyRole: 'married',
    sex: 'female', houseId: '', notes: 'Name und Herkunft der Mutter Cyrwens sind nicht überliefert.'
  });
  const parents = family.partnerships.find(pair => pair.id === 'marriage-haelarn-eltern');
  const pair = createMarriage('marriage-cefin-haelarn', cefin.id, mother.id,
    { certainty: 'unknown', extensions: { chartAlignParentPairOverChildPersonId: cyrwen.id } });
  return {
    ...family, persons: [...family.persons, cefin, mother, cyrwen],
    partnerships: [...family.partnerships, pair],
    parentages: [...family.parentages,
      ...createParentages([cefin.id], parents.participantIds, parents.id, { certainty: parents.certainty }),
      ...createParentages([cyrwen.id], pair.participantIds, pair.id)]
  };
}
