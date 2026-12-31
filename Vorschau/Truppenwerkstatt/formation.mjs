import { arrange, branches, descendants, placeNew, releaseCoveredSlots, reveal, setFolded, subtreeIds } from './formation-layout.mjs';

export const badgePath = name => 'shared/cenyr-administration/assets/icons/' + name + '.webp';
export const badges = {
  coordination: 'Koordination', money: 'Kasse', music: 'Musik', learning: 'Ausbildung',
  quill: 'Schreibdienst', hospitality: 'Verpflegung', territory: 'Gebiet',
  command: 'Kommando', sailing: 'Seefahrt', arms: 'Waffen', watch: 'Wache', horse: 'Reiterei',
  scouting: 'Aufklärung', supplies: 'Versorgung', works: 'Handwerk', records: 'Verwaltung',
  care: 'Heilkunde', faith: 'Glaube', courier: 'Boten', council: 'Rat', court: 'Hof', secrecy: 'Spionage'
};

export const newId = () => 'id-' + crypto.getRandomValues(new Uint32Array(4)).join('-');
export const postById = (formation, id) => formation.posts.find(post => post.id === id);
export const roleOf = (formation, post) => formation.roles.find(role => role.id === post.roleId);
export const postBadge = (post, role) => post.badge ?? role.icon;

export function assignBadge(draft, id, path, single) {
  const post = postById(draft, id);
  const role = roleOf(draft, post);
  if (single) {
    if (path === role.icon) delete post.badge;
    else post.badge = path;
  } else {
    role.icon = path;
    for (const p of draft.posts) if (p.roleId === role.id) delete p.badge;
  }
  return id;
}

export function splitRole(draft, post) {
  const role = roleOf(draft, post);
  const next = { ...role, icon: postBadge(post, role), id: newId() };
  delete post.badge;
  draft.roles.push(next);
  post.roleId = next.id;
}

export function createDraft(template, orientation = 'vertical') {
  const draft = structuredClone(template);
  draft.id = newId();
  for (const p of draft.posts) {
    p.x = p.y = 0;
    p.placed = false;
  }
  align(draft, orientation);
  return draft;
}

export function align(draft, orientation) {
  arrange(draft, orientation);
  const visible = new Set(descendants(branches(draft.posts), '', true));
  for (const p of draft.posts) p.placed = visible.has(p);
  draft.manual = false;
}

export function compactView(draft, selected) {
  const tree = branches(draft.posts);
  for (const p of draft.posts) setFolded(p, tree.get(p.id), Boolean(p.parentId));
  if (selected) reveal(draft.posts, selected);
  refreshBranches(draft);
}

// Newly opened branches get room beside hand-placed cards. Folding a drawn branch keeps its positions.
export function refreshBranches(draft) {
  if (!draft.manual) return align(draft, draft.orientation);
  const visible = descendants(branches(draft.posts), '', true);
  const pending = visible.filter(p => !p.placed);
  if (!pending.length) return;
  const drawn = { ...draft, posts: visible.filter(p => p.placed) };
  for (const p of pending) {
    placeNew(drawn, [p], drawn.posts);
    p.placed = true;
  }
  releaseCoveredSlots(draft.posts, new Set(pending.map(p => p.id)));
}

export function attach(draft, id, parentId) {
  const post = postById(draft, id);
  const parent = postById(draft, parentId);
  if (!post || (parentId && !parent)) throw Error('Dieser Posten fehlt.');
  if (subtreeIds(draft.posts, id).has(parentId)) throw Error('Die Führung kann keinem eigenen Unterposten unterstellt werden.');
  if (parent) reveal(draft.posts, parentId);
  post.parentId = parentId;
  if (parent?.collapsed) post.shownWhileCollapsed = true;
  else delete post.shownWhileCollapsed;
  refreshBranches(draft);
}

export function addPosts(draft, { role, roleId, parentId = '', count }) {
  if (!Number.isInteger(count) || count < 1 || count > 1000) throw Error('Bitte 1 bis 1.000 Posten anlegen.');
  const parent = postById(draft, parentId);
  if (parentId && !parent) throw Error('Die gewählte Führung fehlt.');
  if (role) {
    roleId = newId();
    draft.roles.push({ ...role, id: roleId });
  }
  if (!draft.roles.some(r => r.id === roleId)) throw Error('Bitte eine Rolle auswählen.');
  if (parent) {
    reveal(draft.posts, parentId);
    refreshBranches(draft);
  }
  const created = Array.from({ length: count }, () => ({
    ...(parent?.collapsed ? { shownWhileCollapsed: true } : {}),
    id: newId(), roleId, parentId, person: null, collapsed: false, placed: true
  }));
  placeNew(draft, created);
  if (draft.manual) releaseCoveredSlots(draft.posts, new Set(created.map(p => p.id)));
  else align(draft, draft.orientation);
  return created[0].id;
}

export function removePost(draft, id) {
  const target = postById(draft, id);
  if (!target) throw Error('Dieser Posten fehlt.');
  for (const p of draft.posts) if (p.parentId === id) {
    p.parentId = target.parentId;
    if (target.shownWhileCollapsed && (!target.collapsed || p.shownWhileCollapsed)) p.shownWhileCollapsed = true;
    else delete p.shownWhileCollapsed;
  }
  draft.posts = draft.posts.filter(p => p.id !== id);
  if (!draft.posts.some(p => p.roleId === target.roleId)) draft.roles = draft.roles.filter(r => r.id !== target.roleId);
  refreshBranches(draft);
  return target.parentId || draft.posts.find(p => !p.parentId)?.id || '';
}

export function postNames(draft) {
  const roles = new Map(draft.roles.map(r => [r.id, r.title]));
  const counters = new Map();
  return new Map(draft.posts.map(p => {
    const name = roles.get(p.roleId);
    const count = (counters.get(name) || 0) + 1;
    counters.set(name, count);
    return [p.id, name + (count > 1 ? ' · ' + count : '') + (p.person ? ' — ' + p.person.name : '')];
  }));
}
