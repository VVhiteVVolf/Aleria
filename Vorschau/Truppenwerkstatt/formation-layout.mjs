// Coordinates are in the unscaled drawing plane. Changing a coordinate never changes a command.
export const CARD = Object.freeze({ width: 208, height: 100 });
export const ROW_STEP = CARD.height + 62;
export const COLUMN_STEP = CARD.width + 26;
export const CARD_SPACING = Object.freeze({ x: CARD.width + 12, y: CARD.height + 12 });
export const touchesCard = (a, b) => Math.abs(a.x - b.x) < CARD_SPACING.x && Math.abs(a.y - b.y) < CARD_SPACING.y;

export function branches(posts) {
  const groups = new Map([['', []]]);
  for (const post of posts) groups.set(post.id, []);
  for (const post of posts) groups.get(post.parentId).push(post);
  return groups;
}

// A new link into a folded branch is visible without opening any of its siblings.
export function visibleChildren(post, children) {
  return post.collapsed ? children.filter(child => child.shownWhileCollapsed) : children;
}

export function setFolded(post, children, folded) {
  post.collapsed = folded && children.length > 0;
  for (const child of children) delete child.shownWhileCollapsed;
}

export function foldAll(posts, folded) {
  const groups = branches(posts);
  for (const post of posts) setFolded(post, groups.get(post.id), folded);
}

export function descendants(groups, parentId, visibleOnly = false) {
  const queue = [...(groups.get(parentId) ?? [])];
  for (const item of queue) {
    const children = groups.get(item.id);
    queue.push(...(visibleOnly ? visibleChildren(item, children) : children));
  }
  return queue;
}

export function subtreeIds(posts, id) {
  return new Set([id, ...descendants(branches(posts), id).map(p => p.id)]);
}

export function reveal(posts, id) {
  const index = new Map(posts.map(p => [p.id, p]));
  const path = [];
  for (let post = index.get(id); post; post = index.get(post.parentId)) path.push(post);
  let groups;
  // Reveal one path to an off-screen post without also expanding its hidden descendants.
  for (const post of path.reverse()) {
    if (index.get(post.parentId)?.collapsed && !post.shownWhileCollapsed) {
      groups ??= branches(posts);
      post.shownWhileCollapsed = true;
      setFolded(post, groups.get(post.id), true);
    }
  }
}

// Work from the leaves upwards so even very deep imports don't exhaust the stack.
export function arrange(formation, orientation = formation.orientation) {
  formation.orientation = orientation;
  const sideways = orientation === 'horizontal';
  const groups = branches(formation.posts);
  const visible = descendants(groups, '', true);
  const widths = new Map();
  for (const p of [...visible].reverse()) {
    const children = visibleChildren(p, groups.get(p.id));
    widths.set(p.id, children.reduce((n, child) => n + widths.get(child.id), 0) || 1);
  }
  const parents = [{ id: '', depth: -1, start: 0 }];
  for (const { id, depth, start } of parents) {
    let edge = start;
    for (const p of groups.get(id)) {
      const size = widths.get(p.id);
      if (size === undefined) continue;
      const middle = edge + (size - 1) / 2;
      p.x = sideways ? (depth + 1) * (CARD.width + 80) : middle * COLUMN_STEP;
      p.y = sideways ? middle * (CARD.height + 26) : (depth + 1) * ROW_STEP;
      parents.push({ id: p.id, depth: depth + 1, start: edge });
      edge += size;
    }
  }
}

export function movePosts(formation, ids, dx, dy) {
  for (const post of formation.posts) if (ids.has(post.id)) {
    post.x += dx;
    post.y += dy;
  }
}

// Hidden cards can lose a remembered position when a visible card takes it,
// or when a whole branch is moved onto an existing card. Keep stationary cards in place.
export function releaseCoveredSlots(posts, ids) {
  const tree = branches(posts);
  const shown = new Set(descendants(tree, '', true));
  if (shown.size === posts.length) return;
  const moved = [...shown].filter(p => ids.has(p.id));
  const stationary = posts.filter(p => p.placed && !ids.has(p.id));
  const displaced = new Set();
  for (const p of descendants(tree, '')) {
    if (shown.has(p)) continue;
    const obstacles = ids.has(p.id) ? stationary : moved;
    if (displaced.has(p.parentId) || (p.placed && obstacles.some(card => touchesCard(p, card)))) {
      p.placed = false;
      displaced.add(p.id);
    }
  }
}

export function childPosition(head, sideways, offset = 0) {
  const x = head ? head.x + (sideways ? CARD.width + 80 : 0) : 0;
  const y = head ? head.y + (sideways ? 0 : ROW_STEP) : 0;
  return sideways ? { x, y: y + offset * (CARD.height + 26) } : { x: x + offset * COLUMN_STEP, y };
}

// Place additional posts close to their superior without rearranging an existing drawing.
export function placeNew(formation, posts, visible = descendants(branches(formation.posts), '', true)) {
  const sideways = formation.orientation === 'horizontal';
  const head = formation.posts.find(p => p.id === posts[0].parentId);
  let slot = 0;
  for (const post of posts) {
    let point;
    do { point = childPosition(head, sideways, slot++); } while (visible.some(p => touchesCard(p, point)));
    Object.assign(post, point);
  }
  formation.posts.push(...posts);
}
