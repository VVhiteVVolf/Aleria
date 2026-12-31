import { CARD } from './formation-layout.mjs';

const { width, height } = CARD;

// Adjacent children share a bus halfway through the gap between the two levels.
function direct(a, b, horizontal) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const ax = a.x + width / 2, ay = a.y + height / 2;
  const bx = b.x + width / 2, by = b.y + height / 2;
  if (Math.abs(dx) > width && (horizontal || Math.abs(dy) < height + 12)) {
    const x = a.x + (dx > 0 ? width : 0), end = b.x + (dx > 0 ? 0 : width);
    if (!dy) return [[x, ay], [end, by]];
    const mid = (x + end) / 2;
    return [[x, ay], [mid, ay], [mid, by], [end, by]];
  }
  if (Math.abs(dy) > height) {
    const y = a.y + (dy > 0 ? height : 0), end = b.y + (dy > 0 ? 0 : height);
    if (!dx) return [[ax, y], [bx, end]];
    const mid = (y + end) / 2;
    return [[ax, y], [ax, mid], [bx, mid], [bx, end]];
  }
  // Two overlapping cards during a free drag still have two exposed faces.
  const y = a.y + (dy >= 0 ? 0 : height), x = b.x + (dx >= 0 ? width : 0);
  const outY = y + (dy >= 0 ? -28 : 28), outX = x + (dx >= 0 ? 28 : -28);
  return [[ax, y], [ax, outY], [outX, outY], [outX, by], [x, by]];
}

// Give each card its own clearance rectangle. Neighbours split small gaps, so a
// detour along one boundary cannot cross the neighbouring card, even off-grid.
function clearances(places, horizontal) {
  const boxes = Array.from(places.values(), card => ({ card, mx: horizontal ? 34 : 13, my: horizontal ? 13 : 28 }));
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    for (let j = 0; j < i; j++) {
      const b = boxes[j];
      const x = Math.abs(b.card.x - a.card.x) - width;
      const y = Math.abs(b.card.y - a.card.y) - height;
      if (x >= y) {
        const half = Math.max(0, x / 2);
        a.mx = Math.min(a.mx, half);
        b.mx = Math.min(b.mx, half);
      } else {
        const half = Math.max(0, y / 2);
        a.my = Math.min(a.my, half);
        b.my = Math.min(b.my, half);
      }
    }
  }
  return boxes.map(({ card, mx, my }) => ({
    card, left: card.x - mx, right: card.x + width + mx, top: card.y - my, bottom: card.y + height + my
  }));
}

function intersects(box, a, b) {
  return Math.max(a[0], b[0]) > box.left && Math.min(a[0], b[0]) < box.right
    && Math.max(a[1], b[1]) > box.top && Math.min(a[1], b[1]) < box.bottom;
}

function clamp(box, [x, y]) {
  return [Math.max(box.left, Math.min(box.right, x)), Math.max(box.top, Math.min(box.bottom, y))];
}

// Measure clockwise from the top left. An elbow inside a rectangle is bypassed
// in the same step as the segments that enter and leave it.
function skirt({ left, right, top, bottom }, entry, exit) {
  const w = right - left, h = bottom - top, perimeter = 2 * (w + h);
  function offset([x, y]) {
    if (y === top) return x - left;
    if (x === right) return w + y - top;
    if (y === bottom) return w + h + right - x;
    return perimeter - (y - top);
  }
  const start = offset(entry), end = offset(exit);
  const clockwise = (end - start + perimeter) % perimeter;
  const forward = clockwise <= perimeter / 2;
  const corners = [[left, top], [right, top], [right, bottom], [left, bottom]];
  const distance = point => ((forward ? offset(point) - start : start - offset(point)) + perimeter) % perimeter;
  const turns = corners.filter(p => distance(p) < (forward ? clockwise : perimeter - clockwise));
  turns.sort((a, b) => distance(a) - distance(b));
  return [entry, ...turns, exit];
}

function bypass(points, boxes, source, target) {
  const hits = [];
  for (const box of boxes) {
    if (box.card === source || box.card === target) continue;
    let hit;
    for (let i = 0; i < points.length - 1; i++) {
      if (!intersects(box, points[i], points[i + 1])) continue;
      if (!hit) {
        const entry = clamp(box, points[i]);
        const distance = Math.abs(entry[0] - points[i][0]) + Math.abs(entry[1] - points[i][1]);
        hit = { box, first: i, entry, distance };
        hits.push(hit);
      }
      hit.last = i;
      hit.exit = clamp(box, points[i + 1]);
    }
  }
  if (!hits.length) return points;
  hits.sort((a, b) => a.first - b.first || a.distance - b.distance);
  const path = [];
  let start = 0;
  for (const hit of hits) {
    path.push(...points.slice(start, hit.first + 1), ...skirt(hit.box, hit.entry, hit.exit));
    start = hit.last + 1;
  }
  return path.concat(points.slice(start));
}

// Stay in one lane across several obstacles instead of weaving back to the
// centre after every card. Only use shortcuts with an unobstructed line of sight.
function pathData(points, boxes) {
  const [x, y] = points[0];
  let d = 'M' + x + ' ' + y;
  for (let i = 0; i < points.length - 1;) {
    const from = points[i];
    let j = points.length - 1;
    while (j > i + 1) {
      const to = points[j];
      if ((from[0] === to[0] || from[1] === to[1]) && !boxes.some(box => intersects(box, from, to))) break;
      j--;
    }
    const [u, v] = points[j];
    if (from[0] !== u) d += ' H' + u;
    if (from[1] !== v) d += ' V' + v;
    i = j;
  }
  return d;
}

export function connectionRoutes(places, horizontal = false) {
  const boxes = clearances(places, horizontal);
  return (a, b) => pathData(bypass(direct(a, b, horizontal), boxes, a, b), boxes);
}
