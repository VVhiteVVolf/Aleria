import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD, arrange, childPosition } from '../Truppenwerkstatt/formation-layout.mjs';
import { connectionRoutes } from '../Truppenwerkstatt/connection-routes.mjs';
import { createFormation, templates } from '../Truppenwerkstatt/formation-templates.mjs';
import { arrangeRows, visiblePosts } from '../Truppenwerkstatt/row-layout.mjs';

const { width, height } = CARD;
const places = cards => new Map(cards.entries());

function readPath(path) {
  const values = path.split(/[MHV ]+/).slice(1).map(Number);
  assert(values.every(Number.isFinite), path);
  const [x, y] = values;
  const points = [[x, y]];
  for (const [i, command] of path.match(/[HV]/g).entries()) {
    const next = points.at(-1).slice();
    next[command === 'H' ? 0 : 1] = values[i + 2];
    points.push(next);
  }
  return points;
}

function isPort({ x, y }, [u, v]) {
  return ((u === x || u === x + width) && v === y + height / 2)
    || ((v === y || v === y + height) && u === x + width / 2);
}

function check(path, start, end, obstacles) {
  const points = readPath(path);
  assert(isPort(start, points[0]), path);
  assert(isPort(end, points.at(-1)), path);
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1], [u, v] = points[i];
    assert((x === u) !== (y === v), path);
    for (const card of obstacles) {
      const intersects = x === u
        ? x > card.x && x < card.x + width && Math.max(y, v) > card.y && Math.min(y, v) < card.y + height
        : y > card.y && y < card.y + height && Math.max(x, u) > card.x && Math.min(x, u) < card.x + width;
      if (intersects) assert.fail(path + ' schneidet die Karte bei ' + card.x + ', ' + card.y);
    }
  }
}

function allPairs(cards) {
  for (const horizontal of [false, true]) {
    const route = connectionRoutes(places(cards), horizontal);
    for (const start of cards) for (const end of cards) {
      if (start !== end) check(route(start, end), start, end, cards);
    }
  }
}

test('Direkte Kinder treffen die Mitte der zugewandten Kartenränder und teilen sich eine Sammellinie', () => {
  for (const horizontal of [false, true]) {
    const head = { x: -180, y: -130 };
    const children = [-1, 0, 1].map(n => childPosition(head, horizontal, n));
    const cards = [head, ...children];
    const route = connectionRoutes(places(cards), horizontal);
    for (const child of children) {
      const path = route(head, child);
      check(path, head, child, cards);
      const points = readPath(path);
      assert.deepEqual(points[0], horizontal ? [head.x + width, head.y + height / 2] : [head.x + width / 2, head.y + height]);
      assert.deepEqual(points.at(-1), horizontal ? [child.x, child.y + height / 2] : [child.x + width / 2, child.y]);
      const mid = horizontal ? (head.x + width + child.x) / 2 : (head.y + height + child.y) / 2;
      for (const point of points.slice(1, -1)) assert.equal(point[horizontal ? 0 : 1], mid);
    }
  }
});

test('Über mehrere Ebenen und in einer Reihe bleibt die Leitung im freien Korridor', () => {
  const cards = [];
  for (const y of [0, 162, 324, 486, 648]) {
    for (const x of [0, 234, 468, 702, 936]) cards.push({ x, y });
  }
  allPairs(cards);
  const route = connectionRoutes(places(cards));
  assert(readPath(route(cards[0], cards[20])).length <= 6);
  assert(readPath(route(cards[0], cards[4])).length <= 6);
});

test('Alle Mannschaftsvorlagen in beiden Ausrichtungen und in frei gewählten Reihen', async () => {
  for (const { id } of templates) {
    const draft = await createFormation(id);
    for (const layout of ['vertical', 'horizontal', '2 1 4 8', '5 3 2 7', '1', '12']) {
      if (layout === 'vertical' || layout === 'horizontal') arrange(draft, layout);
      else arrangeRows(draft, layout, true);
      const visible = visiblePosts(draft);
      const positions = new Map(visible.map(p => [p.id, p]));
      const route = connectionRoutes(positions, draft.orientation === 'horizontal');
      for (const child of visible) {
        if (!child.parentId) continue;
        const head = positions.get(child.parentId);
        check(route(head, child), head, child, visible);
      }
    }
  }
});

test('Schmale und versetzte Lücken, negative und gebrochene Kartenkoordinaten', () => {
  allPairs([
    { x: 0, y: 0 }, { x: -209, y: 0 }, { x: 10, y: 101 }, { x: 99.5, y: -184 },
    { x: -210, y: 175 }, { x: -92, y: 281.5 }, { x: 122, y: 285.5 }, { x: 283, y: -18 }
  ]);
});

test('Auch beim Übereinanderziehen bleiben die sichtbaren Kanten beider Karten erreichbar', () => {
  const fixed = { x: 0, y: 0 };
  for (const dx of [-width, -180, -15, 0, 15, 180, width]) {
    for (const dy of [-height, -90, -10, 0, 10, 90, height]) allPairs([fixed, { x: dx, y: dy }]);
  }
});

test('Unregelmäßige freie Aufstellungen und gedrehte Teilbäume', () => {
  let seed = 43;
  const random = n => (seed = seed * 16807 % 2147483647) % n;
  for (let sample = 0; sample < 8; sample++) {
    const cards = [];
    while (cards.length < 25) {
      const x = random(1600) - 800, y = random(960) - 480;
      if (cards.every(p => Math.abs(p.x - x) > width || Math.abs(p.y - y) > height)) cards.push({ x, y });
    }
    allPairs(cards);
    const posts = cards.map((p, i) => ({ ...p, id: String(i), parentId: i ? String(random(i)) : '' }));
    arrange({ posts }, sample % 2 ? 'vertical' : 'horizontal');
    allPairs(posts);
  }
});
