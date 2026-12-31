import { CARD, COLUMN_STEP as column, ROW_STEP as step, branches, descendants, foldAll } from './formation-layout.mjs';

const half = CARD.width / 2;

export function visiblePosts(draft) {
  return descendants(branches(draft.posts), '', true);
}

// Read the visible geometry, never the reporting order. This also handles a freehand drawing.
export function readRows(posts) {
  const rows = [];
  for (const p of [...posts].sort((a, b) => a.y - b.y || a.x - b.x)) {
    if (!rows.length || p.y - rows.at(-1).top > CARD.height * .25) rows.push({ top: p.y, posts: [] });
    rows.at(-1).posts.push(p);
  }
  for (const row of rows) row.posts.sort((a, b) => a.x - b.x);
  return rows;
}

function pack(rows, center, top) {
  const places = new Map();
  rows.forEach((items, r) => items.forEach((p, i) => {
    places.set(p.id, { x: center + (i - (items.length - 1) / 2) * column, y: top + step * r });
  }));
  return places;
}

export function rowSizes(input, count) {
  const parts = input.trim().split(/[\s,;/·–-]+/u);
  if (!parts.every(s => /^\d+$/.test(s) && Number.isSafeInteger(Number(s)) && Number(s) > 0)) {
    throw Error('Gib die Anzahl je Reihe in ganzen Zahlen ab 1 ein.');
  }
  const sizes = [];
  while (count > 0) {
    const n = Math.min(count, Number(parts[Math.min(sizes.length, parts.length - 1)]));
    sizes.push(n);
    count -= n;
  }
  return sizes;
}

export function applyRows(draft, places) {
  for (const post of draft.posts) {
    const point = places.get(post.id);
    // Folded branches get space beside the new rows when they are next revealed.
    post.placed = Boolean(point);
    if (point) Object.assign(post, point);
  }
  draft.orientation = 'vertical';
  draft.manual = true;
}

export function arrangeRows(draft, pattern, allPosts = false) {
  const visible = visiblePosts(draft);
  const sizes = rowSizes(pattern, allPosts ? draft.posts.length : visible.length);
  // Read a horizontal command tree by columns so leaders come before their subordinates.
  const ordered = draft.orientation === 'horizontal' && !draft.manual
    ? visible.sort((a, b) => a.x - b.x || a.y - b.y)
    : readRows(visible).flatMap(row => row.posts);
  if (allPosts) {
    const present = new Set(ordered.map(p => p.id));
    foldAll(draft.posts, false);
    ordered.push(...visiblePosts(draft).filter(p => !present.has(p.id)));
  }
  let index = 0;
  const rows = sizes.map(n => {
    const start = index;
    index += n;
    return ordered.slice(start, index);
  });
  applyRows(draft, pack(rows, 0, 0));
}

// The drop targets stay anchored to the drawing at pointerdown, even as the preview moves.
export function rowDropPlanner(posts, id) {
  const source = posts.find(p => p.id === id);
  const original = readRows(posts);
  const left = Math.min(...posts.map(p => p.x)), right = Math.max(...posts.map(p => p.x));
  const baseline = original.map(row => ({ top: row.top, posts: row.posts.filter(p => p.id !== id) }));
  const remaining = baseline.filter(row => row.posts.length);
  const from = original.findIndex(row => row.posts.includes(source));
  const fromIndex = original[from].posts.indexOf(source);
  return (dx, dy) => {
    const x = source.x + dx, y = source.y + dy;
    const rows = remaining.map(row => row.posts.slice());
    const hit = remaining.findIndex(row => Math.abs(row.top - y) < CARD.height * .55);
    let r = hit, i = 0;
    if (hit < 0) {
      r = remaining.filter(row => row.top < y).length;
      rows.splice(r, 0, [source]);
    } else {
      const row = rows[r];
      const hovered = row.findIndex(p => Math.abs(p.x - x) <= half);
      i = row.filter(p => p.x < x).length;
      if (hovered >= 0 && Math.abs(row[hovered].x - x) < CARD.width * .2) {
        i = hovered + (row[hovered].x > source.x ? 1 : 0);
      }
      row.splice(i, 0, source);
    }
    const unchanged = r === from && i === fromIndex && rows.length === original.length;
    const above = r === 0 && rows.length > original.length && y < original[0].top;
    const top = original[0].top - (above ? step : 0);
    return { row: r + 1, index: i + 1, created: hit < 0 && !unchanged,
      places: unchanged ? null : pack(rows, (left + right) / 2, top) };
  };
}
