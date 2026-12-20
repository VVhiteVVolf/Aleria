import { createParentages } from '../family-record-builders.js';
import { createGwynthorRuralFamily } from '../gwynthor-fleischsammler/family-foundation.js';
import { birthHouses } from './resident-names.js';
import { couple, relative } from './generation-records.js';
import { priorBirthRecord, revisedGenerations } from './generation-revision.js';
import { birthBranch, externalMarriage } from './family-links.js';
import { townPerson } from './town-residents.js';
import { FAMILY_STORIES } from './family-stories.js';

const gwynthor = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'];
const emblemRoot = '/AleriaAlmanach/assets/caer-ysgellfor/icons';

function profile(seat) {
  const local = !['Cenyr', 'Aldrimar'].includes(seat);
  const folderPath = local ? gwynthor : [seat];
  return { rankId: 'commoner', kingdom: folderPath[0], county: folderPath[1] || '', barony: folderPath[2] || '',
    seat: local ? seat : '', folderPath };
}

// Schlüssel in einer späteren Zeile greifen auf bereits erfasste Kinder zurück.
function generationGraph(surname, rows, departure) {
  const persons = new Map(), partnerships = [], parentages = [], external = [];
  function resolve(value, spouseOf) {
    if (value === 'away') return departure.people.find(p => p.id === departure.child);
    const key = typeof value === 'string' ? value : spouseOf ? 'partner-' + spouseOf.id : value.name;
    if (persons.has(key)) return persons.get(key);
    const row = typeof value === 'string' ? townPerson(value) : relative(surname, value, spouseOf);
    if (row.familyRole !== 'married' && row.houseId !== 'house-' + surname.toLowerCase()) {
      throw Error('Familienbezug prüfen für ' + row.name);
    }
    persons.set(key, row);
    return row;
  }

  for (const [first, second, children, wedding, leaves] of rows) {
    const parent = resolve(first);
    const spouse = resolve(second, parent);
    const childIds = children.map(child => resolve(child).id);
    const pair = couple(parent, spouse, childIds, wedding);
    partnerships.push(pair);
    parentages.push(...createParentages(childIds, pair.participantIds, pair.id));
    if (leaves === 'away') external.push(externalMarriage(parent, pair));
  }
  if (departure) {
    for (const p of departure.people) persons.set(p.worldPersonId, priorBirthRecord(p));
    partnerships.push(departure.marriage);
    external.push(departure);
  }
  return { people: [...persons.values()], partnerships, parentages, external };
}

export function makeTownFamily(surname, seat, generations, { away, elders } = {}) {
  const slug = surname.toLowerCase();
  const id = 'haus-' + slug;
  const departure = away && birthBranch(id, away.family, away.marriage);
  const [originalRoot] = generations[0];
  const rows = elders ? [[elders[0], elders[1], [originalRoot], elders[2]], ...generations] : generations;
  const { people, partnerships, parentages, external } = generationGraph(surname, rows, departure);
  const focus = people.find(p => p.worldPersonId.startsWith('caer-ysgellfor-') && p.familyRole === 'core')
    || people.find(p => p.id === departure?.child);
  const { description, history, arms } = FAMILY_STORIES[surname];
  const locality = {
    familyId: id, surname, placeName: seat, emblem: `${emblemRoot}/${slug}-wappen.webp`,
    description: 'Familienmitglieder und Verbindungen im Stammbaum',
    href: `../Stammb%C3%A4ume/Stammbaum.html?family=${id}&mode=view`
  };
  const family = createGwynthorRuralFamily({
    locality, houseProfile: profile(seat), description, people, partnerships, parentages,
    focusPersonId: focus.id, extraHouses: [...birthHouses(people), ...external.map(item => item.house)],
    cadetBranches: external.map(item => item.branch),
    biographyText: `<p>${description}</p><p>${arms}</p>`, historyText: `<p>${history}</p>`,
    works: people.filter(p => p.status === 'alive' && p.familyRole === 'core' && p.title && !/^(Tochter|Sohn) von /.test(p.title))
      .map(p => p.name + ' · ' + p.title),
    continuation: {
      people: [], partnerships: [], parentages: [], lineageChildIds: [people[0].id], alignLineageOrigin: true,
      sourceNote: 'Familienvorschlag vom 20. Dezember 2026. Überlieferte Ortsfiguren behalten ihre Kennungen. Die zusätzlichen Verwandten, Ehen, Lebensjahre und auswärtigen Wohnorte sind Entwürfe für 1740. Der Einsatzort begründet keinen Stammsitz.'
        + (surname === 'Penllan' ? ' Eigenständige Familie Penllan, zu unterscheiden von Perllan in Gwynthor, Pellan in Cerrigarth und dem Ortsnamen Penllyn.' : '')
    }
  });
  const earlierRoot = elders && people.find(p => p.name === originalRoot.name + ' ' + surname);
  return revisedGenerations(family, earlierRoot);
}
