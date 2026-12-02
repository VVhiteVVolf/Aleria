// Rangfolge in Cenyr: König > Graf > Baron > Ritterfürst > niederes Rittergeschlecht > Bürger.
// Albische Clans verwenden eigene Titel: Ri Tiarna=König/Kaiser, Ard Tiarna=Fürst,
// Mor Tiarna=Graf, Dún Tiarna=Baron und Laird=Ritterfürst. Unter einem Laird stehen
// keine Ritter- oder Huskarlherren, sondern Septen. Deren Septherren und zivile
// Septoberhäupter teilen sich jeweils die Rangstufe ihres funktionalen Äquivalents.
const RANK_DEFINITIONS = Object.freeze({
  unknown: Object.freeze({ id: 'unknown', label: 'Nicht vermerkt', order: 99 }),
  royal: Object.freeze({ id: 'royal', label: 'Königsgeschlecht', order: 10 }),
  'ri-tiarna': Object.freeze({ id: 'ri-tiarna', label: 'Ri Tiarna (König/Kaiser)', order: 10 }),
  patrician: Object.freeze({ id: 'patrician', label: 'Patrizierhaus', order: 15 }),
  ducal: Object.freeze({ id: 'ducal', label: 'Herzogsgeschlecht', order: 20 }),
  'ard-tiarna': Object.freeze({ id: 'ard-tiarna', label: 'Ard Tiarna (Fürst)', order: 20 }),
  county: Object.freeze({ id: 'county', label: 'Grafengeschlecht', order: 30 }),
  jarl: Object.freeze({ id: 'jarl', label: 'Jarlsclan', order: 30 }),
  'mor-tiarna': Object.freeze({ id: 'mor-tiarna', label: 'Mor Tiarna (Graf)', order: 30 }),
  barony: Object.freeze({ id: 'barony', label: 'Baronengeschlecht', order: 40 }),
  brenor: Object.freeze({ id: 'brenor', label: 'Brenor (Baron)', order: 40 }),
  freiherr: Object.freeze({ id: 'freiherr', label: 'Freiherrengeschlecht', order: 40 }),
  thane: Object.freeze({ id: 'thane', label: 'Thanenclan', order: 40 }),
  'dun-tiarna': Object.freeze({ id: 'dun-tiarna', label: 'Dún Tiarna (Baron)', order: 40 }),
  'knight-prince': Object.freeze({ id: 'knight-prince', label: 'Ritterfürstengeschlecht', order: 50 }),
  junker: Object.freeze({ id: 'junker', label: 'Junkerhaus', order: 50 }),
  laird: Object.freeze({ id: 'laird', label: 'Laird (Ritterfürst)', order: 50 }),
  hesire: Object.freeze({ id: 'hesire', label: 'Hesire-Clan', order: 50 }),
  huskarl: Object.freeze({ id: 'huskarl', label: 'Huskarlclan', order: 60 }),
  knight: Object.freeze({ id: 'knight', label: 'Niederes Rittergeschlecht', order: 60 }),
  ministerial: Object.freeze({ id: 'ministerial', label: 'Ministerialenhaus', order: 60 }),
  'knightly-order': Object.freeze({ id: 'knightly-order', label: 'Geistlicher Ritterorden', order: 50 }),
  'sept-lord': Object.freeze({ id: 'sept-lord', label: 'Septherr (Ritterherrenrang)', order: 60 }),
  magnarian: Object.freeze({ id: 'magnarian', label: 'Magnarierhaus', order: 60 }),
  commoner: Object.freeze({ id: 'commoner', label: 'Bürgerfamilie', order: 80 }),
  'sept-head': Object.freeze({ id: 'sept-head', label: 'Septoberhaupt (bürgerlicher Rang)', order: 80 }),
  mercantian: Object.freeze({ id: 'mercantian', label: 'Mercantierhaus', order: 80 }),
  plebeian: Object.freeze({ id: 'plebeian', label: 'Plebejerfamilie', order: 90 })
});

export const HOUSE_RANKS = RANK_DEFINITIONS;

const KNIGHT_RANK_NAMES = Object.freeze([
  'Niederes Rittergeschlecht', 'Niederes Ritterhaus', 'Einfaches Ritterhaus',
  'Einfache Ritterfamilie'
]);
const KNIGHT_RANK_ALIASES = new Set([
  'knight-simple', ...KNIGHT_RANK_NAMES.map(name => name.toLocaleLowerCase('de'))
]);

// Stand-Icons zeigen den Rang eines Hauses; nicht jeder Rang hat bislang ein eigenes Icon.
const RANK_ICONS = Object.freeze({
  county: 'assets/images/ranks/graf.png',
  jarl: 'assets/images/ranks/graf.png',
  'mor-tiarna': 'assets/images/ranks/graf.png',
  barony: 'assets/images/ranks/baron.png',
  brenor: 'assets/images/ranks/baron.png',
  freiherr: 'assets/images/ranks/baron.png',
  thane: 'assets/images/ranks/baron.png',
  // Kein eigenes Albisch-Icon vorhanden; teilt sich das Baron-Icon der gleichen Rangstufe.
  'dun-tiarna': 'assets/images/ranks/baron.png',
  'knight-prince': 'assets/images/ranks/ritterfuerst.png',
  junker: 'assets/images/ranks/ritterfuerst.png',
  laird: 'assets/images/ranks/ritterfuerst.png',
  hesire: 'assets/images/ranks/ritterfuerst.png',
  huskarl: 'assets/images/ranks/ritterherr.png',
  knight: 'assets/images/ranks/ritterherr.png',
  ministerial: 'assets/images/ranks/ritterherr.png',
  'sept-lord': 'assets/images/ranks/ritterherr.png',
  // Platzhalter, bis ein eigenes Bürgerlich-Icon vorliegt.
  commoner: 'assets/images/ranks/page.png',
  'sept-head': 'assets/images/ranks/page.png'
});

export function getHouseRankIcon(rankId) {
  return RANK_ICONS[getHouseRank(rankId).id] || '';
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeRegionEmblems(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    seat: cleanText(source.seat),
    barony: cleanText(source.barony),
    county: cleanText(source.county),
    kingdom: cleanText(source.kingdom)
  };
}

function normalizeTextList(value) {
  return [...new Set((Array.isArray(value) ? value : [])
    .map(cleanText)
    .filter(Boolean))];
}

function normalizeLiegeHouses(value) {
  const seen = new Set();
  return (Array.isArray(value) ? value : [])
    .map(entry => ({
      id: cleanText(entry?.id),
      name: cleanText(entry?.name)
    }))
    .filter(entry => entry.id || entry.name)
    .filter(entry => {
      const key = `${entry.id}\u0000${entry.name}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function normalizeFolderPath(value) {
  return (Array.isArray(value) ? value : [])
    .map(cleanText)
    .filter(Boolean);
}

// Tief verschachtelte Registerpfade können mehr als die vier historischen
// Ebenen (Königreich/Jarltum/Herrschaft/Sitz) besitzen. Die Icons bleiben
// deshalb positionsgebunden; leere Einträge dürfen hier nicht herausgefiltert
// werden, weil sich sonst alle nachfolgenden Ebenen verschieben würden.
function normalizeFolderIcons(value) {
  return (Array.isArray(value) ? value : []).map(cleanText);
}

export function listHouseRanks() {
  return Object.values(RANK_DEFINITIONS).sort((first, second) => first.order - second.order);
}

export function getHouseRank(rankId) {
  const key = cleanText(rankId).toLocaleLowerCase('de');
  if (KNIGHT_RANK_ALIASES.has(key)) return RANK_DEFINITIONS.knight;
  return Object.hasOwn(RANK_DEFINITIONS, key) ? RANK_DEFINITIONS[key] : RANK_DEFINITIONS.unknown;
}

export function normalizeHouseProfile(profile = {}) {
  const source = profile && typeof profile === 'object' ? profile : {};
  const folderPath = normalizeFolderPath(source.folderPath);
  const folderIcons = normalizeFolderIcons(source.folderIcons);
  const liegeHouses = normalizeLiegeHouses(source.liegeHouses);
  return {
    rankId: getHouseRank(cleanText(source.rankId)).id,
    seat: cleanText(source.seat),
    barony: cleanText(source.barony),
    county: cleanText(source.county),
    kingdom: cleanText(source.kingdom),
    secondarySeats: normalizeTextList(source.secondarySeats),
    liegeHouseId: cleanText(source.liegeHouseId),
    liegeHouseName: cleanText(source.liegeHouseName),
    ...(liegeHouses.length ? { liegeHouses } : {}),
    // An explicit register path owns its hierarchy even with fewer than four levels.
    ...(folderPath.length ? { folderPath } : {}),
    ...(folderIcons.some(Boolean) ? { folderIcons } : {}),
    regionEmblems: normalizeRegionEmblems(source.regionEmblems)
  };
}

export function createHouseProfileFromFolderPath(folderPath = [], overrides = {}) {
  const path = Array.isArray(folderPath) ? folderPath.map(cleanText).filter(Boolean) : [];
  const current = normalizeHouseProfile(overrides);
  const nextKingdom = path[0] || current.kingdom;
  const nextCounty = path[1] || current.county;
  const nextBarony = path[2] || current.barony;
  const nextSeat = path.length > 3 ? path[path.length - 1] : current.seat;
  return normalizeHouseProfile({
    ...current,
    ...(path.length && (path.length > 4 || current.folderPath?.length) ? { folderPath: path } : {}),
    kingdom: nextKingdom,
    county: nextCounty,
    barony: nextBarony,
    seat: nextSeat,
    regionEmblems: {
      seat: current.seat && current.seat !== nextSeat ? '' : current.regionEmblems.seat,
      kingdom: current.kingdom && current.kingdom !== nextKingdom ? '' : current.regionEmblems.kingdom,
      county: current.county && current.county !== nextCounty ? '' : current.regionEmblems.county,
      barony: current.barony && current.barony !== nextBarony ? '' : current.regionEmblems.barony
    }
  });
}

export function createFolderPathFromHouseProfile(profile = {}) {
  const normalized = normalizeHouseProfile(profile);
  return Array.isArray(normalized.folderPath) && normalized.folderPath.length
    ? [...normalized.folderPath]
    : [normalized.kingdom, normalized.county, normalized.barony, normalized.seat].filter(Boolean);
}

export function isHouseProfileEmpty(profile = {}) {
  const normalized = normalizeHouseProfile(profile);
  return normalized.rankId === 'unknown'
    && !normalized.seat
    && !normalized.barony
    && !normalized.county
    && !normalized.kingdom
    && !normalized.secondarySeats.length
    && !normalized.liegeHouseId
    && !normalized.liegeHouseName
    && !(Array.isArray(normalized.liegeHouses) && normalized.liegeHouses.length)
    && !(Array.isArray(normalized.folderIcons) && normalized.folderIcons.some(Boolean))
    && !(Array.isArray(normalized.folderPath) && normalized.folderPath.length);
}

export function formatHouseProfile(profile = {}, separator = ' · ') {
  const normalized = normalizeHouseProfile(profile);
  const liegeHouseNames = normalized.liegeHouses?.map(entry => entry.name).filter(Boolean) || [];
  const venalysRank = ['patrician', 'magnarian', 'mercantian', 'plebeian'].includes(normalized.rankId);
  const aldrimarClan = normalized.kingdom === 'Aldrimar';
  const labels = venalysRank
    ? {
        seat: 'Sitz',
        barony: 'Stadtbezirk',
        county: 'Region',
        kingdom: 'Stadtrepublik',
        secondarySeats: 'Weitere Sitze',
        liegeHouse: 'Patrizierhaus',
        liegeHouses: 'Patrizierhäuser'
      }
    : aldrimarClan
      ? {
          seat: 'Stammsitz',
          barony: 'Thaintum',
          county: 'Jarltum',
          kingdom: 'Königreich',
          secondarySeats: 'Weitere Sitze',
          liegeHouse: 'Königsclan',
          liegeHouses: 'Lehnshäuser'
        }
    : {
        seat: 'Stammsitz',
        barony: 'Baronie',
        county: 'Grafschaft',
        kingdom: 'Königreich',
        secondarySeats: 'Weitere Sitze',
        liegeHouse: 'Lehnshaus',
        liegeHouses: 'Lehnshäuser'
      };
  const location = [
    normalized.seat ? `${labels.seat}: ${normalized.seat}` : '',
    normalized.barony ? `${labels.barony}: ${normalized.barony}` : '',
    normalized.county ? `${labels.county}: ${normalized.county}` : '',
    normalized.kingdom ? `${labels.kingdom}: ${normalized.kingdom}` : '',
    normalized.secondarySeats.length ? `${labels.secondarySeats}: ${normalized.secondarySeats.join(', ')}` : '',
    liegeHouseNames.length
      ? `${liegeHouseNames.length > 1 ? labels.liegeHouses : labels.liegeHouse}: ${liegeHouseNames.join(' & ')}`
      : normalized.liegeHouseName
        ? `${labels.liegeHouse}: ${normalized.liegeHouseName}`
        : ''
  ].filter(Boolean);
  const rank = getHouseRank(normalized.rankId);
  return [rank.id === 'unknown' ? '' : rank.label, ...location].filter(Boolean).join(separator);
}

export function getHouseProfileSearchTerms(profile = {}) {
  const normalized = normalizeHouseProfile(profile);
  return [...new Set([
    getHouseRank(normalized.rankId).label,
    ...(normalized.rankId === 'knight' ? KNIGHT_RANK_NAMES : []),
    normalized.seat,
    normalized.barony,
    normalized.county,
    normalized.kingdom,
    ...(normalized.folderPath || []),
    ...normalized.secondarySeats,
    normalized.liegeHouseName,
    ...(normalized.liegeHouses?.flatMap(entry => [entry.id, entry.name]) || [])
  ].filter(Boolean))];
}
