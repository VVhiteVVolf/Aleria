import { replaceSourceManagedFieldValues } from '../source-family-field-upgrade.js';

// Ortskennungen bleiben über Namensänderungen und Eheschließungen hinweg stabil.
const households = [
  ['Haelarn', ['mabon', 'cefin', 'cyrwen', 'celyn']],
  ['Porthonnen', ['briallen', 'lleuar', 'iwrwyn', 'dyric', 'avelena', 'gwenys']],
  ['Caeonwydd', ['mair', 'gwenella', 'brenwyn', 'iwrban', 'brenor']],
  ['Brynlaeth', ['guto', 'saithwyn', 'nerys']],
  ['Ysgellfor', ['angharad']],
  ['Gwenithen', ['sioned-ehemann', 'rhunedd-ehefrau']],
  ['Nanthelyn', ['eluned', 'neryn', 'neddric', 'gwenia', 'peren', 'sairin']],
  ['Penrhos', ['rhewella', 'neddyr', 'helban']],
  ['Cwmderi', ['abaelor', 'oeneth']],
  ['Rhosgarn', ['kyrban', 'cyror']],
  ['Penllan', ['ifan', 'idwal', 'llinos', 'perdwen']],
  ['Coedlas', ['tegid']],
  ['Rhoslan', ['thalen', 'janric', 'oenella', 'helian', 'thalyn']],
  ['Dolhelyg', ['avelin', 'saithen']],
  ['Llechwen', ['kyror']],
  ['Glynarth', ['aelwyn']],
  ['Penhydd', ['maeron', 'eifion']],
  ['Gwernddu', ['rhobert']],
  ['Cefnlas', ['rhunon']],
  ['Birkhavn', ['stig']],
  ['Maenglas', ['firric']],
  ['Llynor', ['abaelen']],
  ['Llysderi', ['uwchban']],
  ['Kaldvik', ['hakon']],
  ['Graufjord', ['ragnvald']],
];
const origin = new Map([
  ['gwenia', { birthName: 'Talwrn' }],
  ['oenella', { birthName: 'Cwmderi' }],
  ['avelena', { birthName: 'Coedlas' }],
  ['celyn', { birthName: 'Coedlas' }],
  ['iwrwyn', { birthName: 'Llechwen' }],
  ['brenor', { birthName: 'Talwrn' }],
  ['nerys', { birthName: 'Ffynnonlas' }],
  ['angharad', { birthName: 'Glanfaen' }],
  ['sioned-ehemann', { birthName: 'Rhoslan', given: 'Dyren' }],
  ['rhunedd-ehefrau', { birthName: 'Maesren', given: 'Maelin' }],
  ['llinos', { birthName: 'Brynlaeth' }],
  ['perdwen', { birthName: 'Nanthelyn', personId: 'perdwen-nanthelyn', previousName: 'Perdwen Nanthelyn' }],
]);
const surnames = new Map(households.flatMap(([surname, keys]) => keys.map(key => [key, surname])));
export const householdId = key => 'haus-' + surnames.get(key).toLowerCase();
export const birthName = key => origin.get(key)?.birthName || '';
export const previousResidentName = key => origin.get(key)?.previousName || '';
export const townPersonId = key => origin.get(key)?.personId || key + '-' + householdId(key).slice(5);
export const birthHouseId = key => birthName(key) ? 'house-' + birthName(key).toLowerCase() : '';

// Dieselbe Hauskennung und dasselbe Wappen wie im Herkunftsbaum. Die Projektion
// benötigt keine Rückimporte der miteinander verheirateten Familien.
export function birthHouses(people) {
  const sources = new Set(people.filter(p => p.familyRole === 'married').map(p => p.extensions?.birthFamilyId).filter(Boolean));
  return [...sources].map(id => {
    const slug = id.slice('haus-'.length);
    const surname = slug[0].toUpperCase() + slug.slice(1);
    return { id: 'house-' + slug, name: 'Familie ' + surname, motto: '', status: 'active',
      emblem: '/AleriaAlmanach/assets/caer-ysgellfor/icons/' + slug + '-wappen.webp' };
  });
}
export function residentName(key, given) {
  const surname = surnames.get(key);
  if (!surname) throw new Error('Unbekannte Ysgellfor-Person ' + key);
  return (origin.get(key)?.given || given) + ' ' + surname;
}

// Nur alte, bekannte Werte ersetzen. Abweichende lokale Namen bleiben erhalten.
export function nameInTree(person, key, revision) {
  const birth = birthName(key);
  const fields = { name: residentName(key, person.name) };
  if (birth) fields.houseId = birthHouseId(key);
  if (birth) fields.notes = person.notes.replace(' Ihre Herkunftsfamilie ist nicht überliefert.', '')
    .replace('Sioneds Ehemann nimmt', 'Dyren nimmt').replace('Rhunedds Ehefrau prüft', 'Maelin prüft')
    + ' Geburtsfamilie ' + birth + '.';
  const named = replaceSourceManagedFieldValues(person, fields, revision);
  if (birth) named.extensions.birthFamilyId = 'haus-' + birth.toLowerCase();
  return named;
}
