import { GWENITHEN_LOCALITY } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { YSGELLFOR_ASSIGNED_SERVICES } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-assigned-services.mjs';
import { YSGELLFOR_INN_STAFF } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-inn.mjs';
import { ysgellforPerson, ysgellforPersonActorId } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-people.mjs';
import { YSGELLFOR_CABINS, YSGELLFOR_CRAFT_RESIDENTS, ysgellforResidentKeys } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-residences.mjs';
import { YSGELLFOR_ARMS_STAFF } from '../../../AleriaAlmanach/modules/caer-ysgellfor/ysgellfor-watch.mjs';
import { placePinId, planPoint } from './ysgellfor-ortsplan.mjs';

const innFamily = YSGELLFOR_INN_STAFF.filter(person => person.familyId === GWENITHEN_LOCALITY.familyId).map(person => person.key);

// Ein Wohnort je Person. Der Dienstort zählt nur für die hier Stationierten.
// Die Familien und ihre Untermieter bleiben auch bei auswärtiger Arbeit zusammen.
const homesAtPlaces = [
  ...[...new Set(YSGELLFOR_CRAFT_RESIDENTS.map(p => p.residence))].map(key => ({
    key, residents: YSGELLFOR_CRAFT_RESIDENTS.filter(p => p.residence === key).map(p => p.key)
  })),
  { key: 'ysgellfor-wohnstube', residents: ['madog', 'angharad', 'rhiwallon', 'gwenonwy', 'iorwerth'] },
  { key: 'maesren-kraemerladen', residents: ['anwen', 'rhufan', 'tegan'] },
  { key: 'aehrengarbe-schankstube', residents: innFamily },
  { key: 'schmiedewerkstatt', residents: ysgellforResidentKeys('schmiede') },
  { key: 'ackerhof', residents: ysgellforResidentKeys('ackerhof') },
  { key: 'viehhof', residents: ysgellforResidentKeys('viehhof') },
  { key: 'burghof', residents: ['rhydric', 'perwyn'],
    stationed: ['aelwyn', 'firric', ...YSGELLFOR_ASSIGNED_SERVICES.map(person => person.key)] },
  { key: 'mannschaftsstube', stationed: ['maeron', 'cefin', ...YSGELLFOR_ARMS_STAFF, 'idwal'] },
  { key: 'burgkapelle', stationed: ['abaelen', 'neddyr', 'saithen'] }
];

// Nur Porträts. Die Gebäude am Lagerhof und die übrigen Wohnplätze sind
// örtliche Zuordnungen auf dem Plan, keine neuen Akten oder Verwandtschaften.
const cabinPoints = { 'gwaedan-o-cenyr': [3393, 1274], kyror: [3818, 2815], uwchban: [3875, 2934] };
const houses = [
  { key: 'porthonnen', title: 'Wohnhaus der Porthonnen am Lagerhof', at: [1496, 2313],
    category: 'vorraete', residents: ysgellforResidentKeys('vorratshof') },
  { key: 'herbergsweg', title: 'Haus neben der Ährengarbe', at: [1948, 1844],
    category: 'gewerbe', residents: ['ifan', 'llinos'] },
  { key: 'westpalisade', title: 'Haus am westlichen Gehege', at: [1160, 1654],
    category: 'vorraete', residents: ['tegid'] },
  { key: 'nordwesttor', title: 'Wohnhaus am Nordwesttor', at: [1444, 1235],
    category: 'burg', residents: ['rhewella', 'helban'] },
  { key: 'osthof', title: 'Großes Wohnhaus an der Ostpalisade', at: [2952, 1363],
    category: 'burg', residents: ['eluned', 'neryn', 'perdwen'] },
  { key: 'ostweg', title: 'Kleines Haus am östlichen Weg', at: [2846, 1506],
    category: 'burg', residents: ['kyrban', 'cyror'] },
  { key: 'nordmauer', title: 'Haus an der nördlichen Burgmauer', at: [2740, 1606],
    category: 'burg', residents: ['abaelor', 'oeneth'] },
  ...YSGELLFOR_CABINS.map(({ resident, title }) => ({
    key: `huette-${resident}`, title, at: cabinPoints[resident], category: 'burg', residents: [resident]
  }))
];

function portrait(key, stationed) {
  const person = ysgellforPerson(key);
  const id = ysgellforPersonActorId(person);
  return { id, name: person.name, role: stationed ? `${person.title} · hier stationiert` : person.title,
    portrait: person.portrait, href: `/AleriaAlmanach/AleriaAlmanach.html?character=${encodeURIComponent(id)}` };
}

export function buildYsgellforPeopleLayer() {
  const groups = homesAtPlaces.map(({ key, residents = [], stationed = [] }) => ({
    pinId: placePinId(key),
    members: [...residents.map(key => portrait(key, false)), ...stationed.map(key => portrait(key, true))]
  }));
  for (const { key, title, at, category, residents } of houses) {
    groups.push({
      home: { id: `ysgellfor-wohnhaus-${key}`, title, cat: `ysgellfor-${category}`, ...planPoint(at) },
      members: residents.map(key => portrait(key, false))
    });
  }
  const ids = groups.flatMap(group => group.members.map(member => member.id));
  if (new Set(ids).size !== ids.length) throw new Error('Doppelte Wohnortzuordnung in Caer Ysgellfor');
  return { label: 'Bewohner', scope: 'residences', narrowPortraits: { belowWidth: 360, count: 1 }, groups };
}
