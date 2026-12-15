import test from 'node:test';
import assert from 'node:assert/strict';
import { toFamilyChartData } from '../assets/js/adapters/family-chart-adapter.js';
import { applyFamilyChartLayoutPipeline } from '../assets/js/adapters/family-chart-layout-pipeline.js';
import { alignFamilyChartFounderOriginHouse } from '../assets/js/adapters/family-chart-serial-origin-alignment.js';
import { createFamilyPerson, createMarriage, createParentages } from '../assets/js/data/family-record-builders.js';

function fixture(orientation = 'vertical') {
  const marriage = createMarriage('pair', 'first', 'second');
  const family = {
    schema: 'aleria.family-tree', schemaVersion: 1, document: { id: 'test', title: 'Test' },
    houses: [{ id: 'new', name: 'New' }, { id: 'old', name: 'Old' }],
    persons: ['first', 'second', 'later'].map(id => createFamilyPerson({ id, name: id, houseId: 'new' })),
    partnerships: [marriage],
    parentages: createParentages(['later'], marriage.participantIds, marriage.id, {
      type: 'claimed', extensions: { timeJumpId: 'gap' }
    }),
    lineage: {
      houseId: 'new', founderPartnershipId: marriage.id,
      originHouse: { enabled: true, id: 'origin', houseId: 'old', childIds: ['second'] }
    },
    timeJumps: [{ id: 'gap', parentPartnershipId: marriage.id, childIds: ['later'] }],
    cadetBranches: [], extensions: { chartAlignLineageOriginOverPersonId: 'later' }
  };
  const positions = {
    'house-origin': [0, 0], first: [-215, 500], second: [215, 500],
    'house-crest': [0, 1000], 'time-jump': [0, 1500], later: [600, 2000]
  };
  const tree = { data: toFamilyChartData(family).data.map(data => {
    const [cross, depth] = positions[data.id] || positions[data.data.nodeKind];
    const [x, y] = orientation === 'horizontal' ? [depth, cross] : [cross, depth];
    return { x, y, sx: x, data };
  }) };
  return { family, tree, orientation };
}

for (const orientation of ['vertical', 'horizontal']) {
  test(`single origin crest follows its founder while the pair stays centered (${orientation})`, () => {
    const input = fixture(orientation);
    const before = structuredClone(input.family);
    const { lineageOriginAlignment } = applyFamilyChartLayoutPipeline(input);
    assert.notEqual(lineageOriginAlignment.delta, 0);
    const axis = orientation === 'horizontal' ? 'y' : 'x';
    const value = id => input.tree.data.find(node => node.data.id === id)[axis];
    assert.equal(value('__origin-house-test-origin'), value('second'));
    assert.equal(value('__lineage-crest-test'), (value('first') + value('second')) / 2);
    assert.equal(value('__lineage-crest-test'), value('__time-jump-gap'));
    assert.equal(value('__time-jump-gap'), value('later'));
    assert.deepEqual(input.family, before);
  });
}

test('the origin crest does not move without explicit founder alignment', () => {
  const input = fixture();
  delete input.family.extensions.chartAlignLineageOriginOverPersonId;
  applyFamilyChartLayoutPipeline(input);
  assert.equal(input.tree.data.find(node => node.data.data.nodeKind === 'house-origin').x, 0);
});

test('shared, indirect and obstructed origin crests retain their positions', () => {
  const shared = fixture();
  shared.family.lineage.originHouse.childIds.push('first');
  const indirect = fixture();
  indirect.family.lineage.originHouse.timeGap = { enabled: true };
  const blocked = fixture();
  blocked.tree.data.push({ x: 430, y: 0, data: { id: 'outside-crest' } });
  for (const input of [shared, indirect, blocked]) {
    const before = structuredClone(input.tree);
    alignFamilyChartFounderOriginHouse(input);
    assert.deepEqual(input.tree, before);
  }
});
