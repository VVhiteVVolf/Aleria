import test from 'node:test';
import assert from 'node:assert/strict';
import { applyFamilyChartBranchCompaction } from '../assets/js/adapters/family-chart-branch-compaction.js';
import { applyFamilyChartSpacingGuard, collectFamilyChartCardCollisions } from '../assets/js/adapters/family-chart-spacing-guard.js';
import { compactFamilyChartGaps } from '../assets/js/adapters/family-chart-gap-compaction.js';
import { alignFamilyChartSerialOrigin } from '../assets/js/adapters/family-chart-serial-origin-alignment.js';

function fixture() {
  const node = (id, x, y, parents = []) => ({ x, y, sx: x,
    data: { id, rels: { parents }, data: {} } });
  const tree = { data: [node('p', 0, 0), node('q', 352, 0),
    node('c', -3000, 326, ['p', 'q']), node('w', -2648, 326),
    node('kid', -2824, 652, ['c', 'w']), node('ward', -2472, 652, ['c']),
    node('__cadet-knot', -2824, 978, ['c', 'w'])] };
  const family = {
    persons: ['p', 'q', 'c', 'w', 'kid', 'ward'].map(id => ({ id })),
    partnerships: [{ id: 'parents', participantIds: ['p', 'q'] }, { id: 'couple', participantIds: ['c', 'w'] }],
    parentages: [{ childId: 'c', parentIds: ['p', 'q'], partnershipId: 'parents', type: 'biological' },
      { childId: 'kid', parentIds: ['c', 'w'], partnershipId: 'couple', type: 'biological' },
      { childId: 'ward', parentIds: ['c'], partnershipId: '', type: 'foster' }]
  };
  return { tree, family };
}
const span = (tree, axis = 'x') => Math.max(...tree.data.map(n => n[axis])) - Math.min(...tree.data.map(n => n[axis]));

test('a distant descendant branch compacts with partner, children, ward and house knot as one unit', () => {
  const { tree, family } = fixture(), before = structuredClone(tree), genealogy = structuredClone(family);
  const result = applyFamilyChartBranchCompaction({ tree, family });
  assert.ok(result.resolutions.some(r => r.rootPersonId === 'c'));
  const rootShift = tree.data.find(n => n.data.id === 'c').x + 3000;
  for (const id of ['c', 'w', 'kid', 'ward', '__cadet-knot']) {
    const node = tree.data.find(n => n.data.id === id), old = before.data.find(n => n.data.id === id);
    assert.equal(node.x - old.x, rootShift, id);
    assert.equal(node.y, old.y, id);
  }
  assert.ok(span(tree) < span(before) / 2);
  assert.equal(collectFamilyChartCardCollisions(tree.data).length, 0);
  assert.deepEqual(family, genealogy);
  assert.deepEqual(applyFamilyChartBranchCompaction({ tree, family }).resolutions, []);
});

test('a blocking sibling retains its order and required card spacing', () => {
  const { tree, family } = fixture();
  tree.data.push({ x: 600, y: 326, data: { id: 'sibling', rels: { parents: ['p', 'q'] } } });
  family.persons.push({ id: 'sibling' });
  family.parentages.push({ childId: 'sibling', parentIds: ['p', 'q'], partnershipId: 'parents' });
  const beforeWidth = span(tree);
  applyFamilyChartBranchCompaction({ tree, family });
  const child = tree.data.find(n => n.data.id === 'c'), partner = tree.data.find(n => n.data.id === 'w');
  assert.ok(child.x < 600 && partner.x <= 248);
  assert.equal(collectFamilyChartCardCollisions(tree.data).length, 0);
  assert.ok(span(tree) < beforeWidth);
});

test('a free slot on the other side of an older sibling shortens a long branch', () => {
  const personNode = (id, x, y, parents = []) => ({ x, y, data: { id, rels: { parents } } });
  const parentIds = ['p', 'q'];
  const tree = { data: [personNode('p', 0, 0), personNode('q', 352, 0),
    personNode('older', 690, 326, parentIds), personNode('younger', 1760, 326, parentIds)] };
  const family = { persons: tree.data.map(node => ({ id: node.data.id })),
    partnerships: [{ id: 'parents', participantIds: parentIds }],
    parentages: ['older', 'younger'].map(childId => ({ childId, parentIds, partnershipId: 'parents', type: 'biological' })) };
  const before = structuredClone(family);
  const { resolutions } = applyFamilyChartBranchCompaction({ tree, family });
  assert.equal(resolutions.find(resolution => resolution.rootPersonId === 'younger').reordered, true);
  assert.equal(tree.data.at(-1).x, 176);
  assert.equal(tree.data.at(-2).x, 690);
  assert.equal(collectFamilyChartCardCollisions(tree.data).length, 0);
  assert.deepEqual(family, before);
});

test('a spouse with a separate ancestry keeps the cross-family branch intact', () => {
  const { tree, family } = fixture();
  tree.data.push({ x: -5000, y: 0, data: { id: 'outside' } });
  family.persons.push({ id: 'outside' });
  family.parentages.push({ childId: 'w', parentIds: ['outside'], partnershipId: '' });
  applyFamilyChartBranchCompaction({ tree, family });
  assert.equal(tree.data.find(n => n.data.id === 'c').x, -3000);
  assert.equal(tree.data.find(n => n.data.id === 'w').x, -2648);
});

test('an explicit generation-edge placement is not silently moved', () => {
  const { tree, family } = fixture();
  family.partnerships[1].extensions = { chartPlacePairAtGenerationEdge: { side: 'before' } };
  const before = structuredClone(tree);
  applyFamilyChartBranchCompaction({ tree, family });
  assert.deepEqual(tree, before);
});

test('the same compaction works horizontally without changing generation coordinates', () => {
  const { tree, family } = fixture();
  tree.data.forEach(node => { [node.x, node.y] = [node.y * 2, node.x]; });
  const before = structuredClone(tree);
  const result = applyFamilyChartBranchCompaction({ tree, family, orientation: 'horizontal' });
  assert.ok(result.resolutions.length);
  assert.ok(span(tree, 'y') < span(before, 'y'));
  tree.data.forEach((node, i) => assert.equal(node.x, before.data[i].x));
  assert.equal(collectFamilyChartCardCollisions(tree.data).length, 0);
});

test('small distances and multiple parentage origins are preserved', () => {
  const { tree, family } = fixture();
  family.parentages.push({ childId: 'c', parentIds: ['q'], partnershipId: '', type: 'adoptive' });
  assert.deepEqual(applyFamilyChartBranchCompaction({ tree, family }).resolutions, []);
  const empty = applyFamilyChartBranchCompaction({ tree: { data: [] }, family: {} });
  assert.deepEqual(empty.resolutions, []);
});

test('empty strips contract across all generations without stretching or reordering local pairs', () => {
  const tree = { data: [
    { x: 0, y: 0, sx: 0 }, { x: 430, y: 0, sx: 430 },
    { x: 1800, y: 326, sx: 1800 }, { x: 2230, y: 326, sx: 2230 }, { x: 2015, y: 652, sx: 2015 }
  ] };
  const before = structuredClone(tree.data);
  assert.equal(compactFamilyChartGaps({ tree }).length, 1);
  const shift = tree.data[2].x - before[2].x;
  assert.ok(shift < -600);
  assert.deepEqual(tree.data.map(node => node.x), [0, 430, 1800 + shift, 2230 + shift, 2015 + shift]);
  assert.ok(tree.data.every((node, index) => node.y === before[index].y && node.sx === node.x));
  assert.equal(collectFamilyChartCardCollisions(tree.data).length, 0);
  assert.deepEqual(compactFamilyChartGaps({ tree }), []);
});

test('a centered partner group protects its span and stale centering does not reserve a gap', () => {
  const tree = { data: ['a', 'hub', 'b'].map((id, index) => ({ x: 0, y: index * 1100, data: { id } })) };
  const alignedGroups = [[['hub'], ['a', 'b']]];
  const config = { tree, alignedGroups, orientation: 'horizontal' };
  assert.deepEqual(compactFamilyChartGaps(config), []);
  tree.data[1].y += 50;
  assert.equal(compactFamilyChartGaps(config).length, 2);
  assert.ok(span(tree, 'y') < 1000);
  assert.equal(span(tree), 0);
});

test('collision repair uses the nearest available clearance without a whole-card jump', () => {
  const tree = { data: ['a', 'b'].map((id, index) => ({ x: index * 350, y: 0, data: { id } })) };
  const family = { persons: tree.data.map(node => ({ id: node.data.id })) };
  const result = applyFamilyChartSpacingGuard({ tree, family, maximumScale: 1 });
  assert.equal(Math.abs(result.localResolutions[0].delta), 2);
  assert.equal(result.remainingCollisions.length, 0);
  assert.equal(span(tree), 352);
});

function originFixture() {
  const node = (id, x, y, nodeKind, parents = [], children = [], spouses = []) => ({
    x, y, sx: x, data: { id, data: { nodeKind }, rels: { parents, children, spouses } }
  });
  return { data: [
    node('a', 2500, 0, 'person', [], ['crest'], ['b']), node('b', 2930, 0, 'person', [], ['crest'], ['a']),
    node('crest', 2715, 326, 'house-crest', ['a', 'b'], ['jump']),
    node('jump', 3200, 652, 'time-jump', ['crest'], ['late-a', 'late-b']),
    node('late-a', 0, 978, 'person', ['jump']), node('late-b', 2000, 978, 'person', ['jump'])
  ] };
}

test('a freestanding founding block centers over the visible continuation', () => {
  const tree = originFixture();
  const before = structuredClone(tree.data);
  alignFamilyChartSerialOrigin({ tree });
  assert.deepEqual(tree.data.map(node => node.x), [785, 1215, 1000, 1000, 0, 2000]);
  assert.deepEqual(tree.data.map(node => node.y), before.map(node => node.y));
  assert.deepEqual(tree.data.map(node => node.data), before.map(node => node.data));
  assert.equal(collectFamilyChartCardCollisions(tree.data).length, 0);
});

test('a founders’ branch with another child or a blocked target retains its position', () => {
  const branched = originFixture();
  branched.data[0].data.rels.children.push('another-line');
  const blocked = originFixture();
  blocked.data.push({ x: 950, y: 326, data: { id: 'outside-crest' } });
  for (const tree of [branched, blocked]) {
    const before = structuredClone(tree);
    alignFamilyChartSerialOrigin({ tree });
    assert.deepEqual(tree, before);
  }
});
