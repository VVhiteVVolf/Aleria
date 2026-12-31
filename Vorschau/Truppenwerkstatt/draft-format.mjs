import { ships } from './ship-templates.generated.mjs';
import { isLocalPortrait } from './candidates.mjs';
import { branches, descendants } from './formation-layout.mjs';

const format = 'aleria-truppenwerkstatt';
export const draftFile = formation => ({ format, version: 1, formation });

function check(valid, error = 'Der Entwurf ist unvollständig oder ungültig.') {
  if (!valid) throw Error(error);
}
function text(value, required = false) {
  check(typeof value === 'string' && (!required || value.trim().length));
  return value.trim();
}
function keys(rows) {
  check(Array.isArray(rows));
  const ids = new Set(rows.map(row => text(row?.id, true)));
  check(ids.size === rows.length && [...ids].every(id => /^[A-Za-z0-9_-]+$/.test(id)), 'Ungültige oder doppelte Kennung.');
  return ids;
}
function readIcon(value) {
  const icon = text(value);
  check(!icon || /^shared\/cenyr-administration\/assets\/icons\/[a-z0-9-]+\.webp$/.test(icon), 'Unbekannter Pfad für das Rangzeichen.');
  return icon;
}
function readRole(r) {
  return {
    id: text(r.id), title: text(r.title, true), description: text(r.description), icon: readIcon(r.icon),
    rank: text(r.rank), division: text(r.division), requirements: text(r.requirements)
  };
}
function readMember(person) {
  if (person === null) return null;
  const portrait = text(person?.portrait);
  check(!portrait || isLocalPortrait(portrait), 'Ungültiger Porträtpfad im Entwurf.');
  return { id: text(person.id, true), name: text(person.name, true), portrait };
}

// Correct the old template name and its automatic copy suffixes without renaming custom plans.
export function draftName(value) {
  const name = text(value, true);
  const title = ships.find(ship => ship.id === 'arians-schiff').name;
  return name.replace(/^Adroddwr straeon(?=(?: · Kopie| \(\d+\))*$)/, title);
}

export function readFormation(raw) {
  const roles = keys(raw?.roles);
  const ids = keys(raw.posts);
  check(['vertical', 'horizontal'].includes(raw.orientation));
  const posts = raw.posts.map(p => {
    check(roles.has(p.roleId) && (p.parentId === '' || ids.has(p.parentId)), 'Eine Rolle oder übergeordnete Stelle fehlt.');
    check([p.x, p.y].every(n => Number.isFinite(n) && Math.abs(n) < 1e8));
    return { id: text(p.id), roleId: p.roleId, parentId: p.parentId, person: readMember(p.person),
      ...(p.badge === undefined ? {} : { badge: readIcon(p.badge) }),
      ...(p.parentId && p.shownWhileCollapsed === true ? { shownWhileCollapsed: true } : {}),
      x: p.x, y: p.y, collapsed: Boolean(p.collapsed), placed: p.placed !== false };
  });
  // A cyclic component cannot be reached from any root.
  check(descendants(branches(posts), '').length === posts.length, 'Die Befehlskette enthält einen Kreis.');
  return { id: text(raw.id, true), name: draftName(raw.name), orientation: raw.orientation,
    manual: Boolean(raw.manual), roles: raw.roles.map(readRole), posts };
}

export function importDraft(file) {
  check(file?.format === format && file.version === 1,
    'Bitte einen JSON-Entwurf der Truppenwerkstatt auswählen. Almanach-Module sind zum Einlesen im Almanach bestimmt.');
  const draft = readFormation(file.formation);
  // Match the editor's one-post-per-person rule without hiding old local drafts.
  const assigned = new Set();
  for (const { person } of draft.posts) {
    if (!person) continue;
    check(!assigned.has(person.id), `„${person.name}“ ist mehreren Posten zugeordnet.`);
    assigned.add(person.id);
  }
  return draft;
}
