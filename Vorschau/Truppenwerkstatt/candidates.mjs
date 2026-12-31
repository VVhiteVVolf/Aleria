import { normalizePersonName } from '../../js/world-identity/person-identity.js';
import { filterCandidates } from '../Herrschaftsverwaltung/candidate-filters.mjs';

const portraitRoots = [
  'Stammbäume/assets/images/', 'Kontinente/modules/administration/assets/',
  ...[
    'biographies', 'caer-ysgellfor', 'gestiefelte-muschi', 'goettliche-eleganz', 'gofrann-schmiede',
    'gwregysdu-harbor', 'gwynthor-bathhouse', 'gwynthor-erbstreit', 'gwynthor-formlingssache',
    'gwynthor-heime', 'gwynthor-horse-resale', 'gwynthor-horse-studs', 'gwynthor-landfamilien',
    'gwynthor-reisegeleit', 'gwynthor-troetzli', 'gwynthor-waisenhaus', 'herluin-lothaire',
    'kleiner-durst', 'klingende-krone', 'krumme-kanne', 'lachende-nixe', 'letzte-rast',
    'letzter-heller', 'pendrwn-general-store', 'rote-klaue', 'rotes-tor', 'schwarze-zitteraale', 'ship-crews'
  ].map(collection => 'AleriaAlmanach/assets/' + collection + '/'),
  'Kontinente/assets/images/', 'Orte/Koenigreich_Cenyr/', 'Familien Häuser und Clans/Estryll/',
  'Vorschau/Truppenwerkstatt/assets/',
];

export function isLocalPortrait(path) {
  return typeof path === 'string' && portraitRoots.some(root => path.startsWith(root))
    && !/(?:private|\.{2}|\/[. /])/iu.test(path)
    && /^[\p{L}\p{M}\d .,()'’/_-]+\.(?:png|webp|jpe?g)$/iu.test(path);
}

export async function loadCandidates() {
  const response = await fetch(new URL('./candidates.generated.json', import.meta.url));
  if (!response.ok) throw new Error('Das Personenverzeichnis konnte nicht geladen werden.');
  return readCandidates(await response.json());
}

// Only the workshop projection is sent to the browser. Appointments belong to the active draft.
export function readCandidates(rows) {
  const byId = new Map(rows.map(({ kinds, ...person }) => [
    person.id, { ...person, kinds: new Set(kinds), appointments: [] }
  ]));
  return candidateDirectory(byId);
}

function collectAffiliations(roster, kingdom) {
  const associations = new Map();
  function add({ id, kind, family, detail }, sources = []) {
    if (!associations.has(id)) associations.set(id, { kinds: new Set(), terms: new Set(), family });
    const entry = associations.get(id);
    entry.kinds.add(kind);
    for (const term of [family, detail, ...sources]) if (term) entry.terms.add(term);
  }
  for (const row of roster.tree) {
    add({ ...row, kind: 'tree' }, [...(row.families || []), ...(row.regions || [])]);
  }
  for (const source of [roster, kingdom]) {
    for (const house of source.houses) {
      for (const member of house.candidates) add(member, [house.name]);
    }
    for (const member of source.free) add(member);
  }
  return associations;
}

export function buildCandidates(roster, kingdom, shipOnlyPeople = []) {
  const associations = collectAffiliations(roster, kingdom);
  const byId = new Map();
  function add(person, crew = false) {
    const { id, name, sex = 'unknown', age = null, approximate, relationship = 'unknown', alias } = person;
    const portrait = (person.portrait || '').replace(/^\//u, '');
    if (portrait && !isLocalPortrait(portrait)) return;
    const entry = associations.get(id);
    const family = entry?.family || (crew ? 'Schiffsmannschaft' : 'Hof');
    byId.set(id, {
      id, name, portrait, sex, age, approximate, relationship, family,
      kinds: entry?.kinds || new Set(crew ? ['crew'] : []),
      searchText: normalizePersonName([name, alias, family, ...(entry?.terms || [])].join(' ')),
      searchName: normalizePersonName(name),
      appointments: [],
    });
  }
  for (const person of [...roster.people, ...kingdom.people]) add(person);
  for (const person of shipOnlyPeople) if (!byId.has(person.id)) add(person, true);
  return candidateDirectory(byId);
}

function candidateDirectory(byId) {
  const collator = new Intl.Collator('de', { ignorePunctuation: true });
  const all = [...byId.values()].sort((a, b) => collator.compare(a.name, b.name));
  return {
    all,
    getPerson(id) {
      const row = byId.get(id);
      return row ? { id, name: row.name, portrait: row.portrait } : null;
    },
  };
}

export function formationAppointments({ roles, posts }) {
  const titles = new Map(roles.map(role => [role.id, role.title]));
  const byPerson = new Map();
  for (const { id, roleId, person } of posts) {
    if (!person) continue;
    if (!byPerson.has(person.id)) byPerson.set(person.id, []);
    byPerson.get(person.id).push({ id, title: titles.get(roleId) || 'Posten' });
  }
  return byPerson;
}

export function searchCandidates(all, assignments, filters = {}) {
  const { query, kind, withPortrait, minAge = null, maxAge = null, ...criteria } = filters;
  const terms = normalizePersonName(query).split(' ').filter(Boolean);
  // Eine Weltperson kann zugleich in mehreren Hof- und Familienlisten stehen.
  const primary = [];
  const related = [];
  for (const row of all) {
    if ((kind && !row.kinds.has(kind)) || (withPortrait && !row.portrait)) continue;
    const posts = assignments.get(row.id);
    const candidate = posts ? { ...row, appointments: posts } : row;
    if (terms.every(term => row.searchName.includes(term))) {
      primary.push(candidate);
      continue;
    }
    const titles = posts ? normalizePersonName(posts.map(post => post.title).join(' ')) : '';
    if (terms.every(term => row.searchText.includes(term) || titles.includes(term))) related.push(candidate);
  }
  const matches = primary.concat(related);
  if (minAge === null && maxAge === null && !Object.values(criteria).some(Boolean)) return matches;
  return filterCandidates(matches, { ...criteria, minAge, maxAge });
}
