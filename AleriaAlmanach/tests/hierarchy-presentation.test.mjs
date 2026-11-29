import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const context = vm.createContext({
  addEventListener() {},
  document: { addEventListener() {} },
  sanitizeModulePageImagePosition: () => '',
  sanitizeModuleCastDetails: () => [],
  sanitizeSceneBlocks: () => []
});
context.window = context;

for (const path of [
  'module-editor/module-editor-data.js',
  'module-editor/module-editor-templates.js',
  'module-editor/module-editor-template-transfer.js',
  'core/app-core.js'
]) {
  const filename = new URL(`../modules/${path}`, import.meta.url);
  vm.runInContext(await readFile(filename, 'utf8'), context, { filename: filename.pathname });
}

const roundTrip = value => JSON.parse(JSON.stringify(value));

test('avatar mode and node details survive page sanitation and template transfer', () => {
  const page = {
    pageTitle: 'Wache',
    commentThreadKey: 'wache',
    hierarchyPage: true,
    hierarchy: {
      nodeDisplayMode: 'avatars',
      details: [{ label: 'Hauptsitz', value: 'Hafen' }],
      trees: [{
        id: 'wache', label: 'Wache',
        levels: [{
          label: 'Führung', columns: 2, startsGroup: true,
          nodes: [{
            portrait: 'img/haupt.jpg', title: 'Hauptmann', subtitle: 'Bren', text: 'Leitet die Wache.',
            details: [{ icon: ' ✦ ', label: ' Dienst ', value: ' Nacht ' }, { label: ' ' }]
          }]
        }]
      }]
    }
  };
  const config = context.getModuleTemplateTransferConfig('hierarchy');
  const clean = roundTrip(context.sanitizeModulePage(page));
  const exported = context.extractModuleTemplateTransferData(clean, config);
  const transfer = context.parseModuleTemplateTransferBundle(JSON.stringify({
    type: 'aleria-template-transfer', version: 1, kind: 'hierarchy', data: exported
  }), config);
  const imported = roundTrip(context.buildModuleTemplateTransferPage(clean, config, 0, transfer.data));

  assert.deepEqual(imported.hierarchy, clean.hierarchy);
  assert.equal(imported.commentThreadKey, 'wache');
  assert.equal(imported.hierarchy.nodeDisplayMode, 'avatars');
  assert.deepEqual(imported.hierarchy.details, [{ icon: '', label: 'Hauptsitz', value: 'Hafen' }]);
  const [level] = imported.hierarchy.trees[0].levels;
  assert.equal(level.startsGroup, true);
  assert.equal(level.columns, 2);
  assert.deepEqual(level.nodes[0], {
    portrait: 'img/haupt.jpg', title: 'Hauptmann', subtitle: 'Bren', text: 'Leitet die Wache.',
    details: [{ icon: '✦', label: 'Dienst', value: 'Nacht' }]
  });
  assert.deepEqual(imported.hierarchy.levels, imported.hierarchy.trees[0].levels);
});

test('card mode is the default and old nodes keep their shape', () => {
  const legacy = { levels: [{ nodes: [{ name: 'Wächter', role: 'Bren', description: 'Mitglied der Wache.' }] }] };
  const clean = roundTrip(context.sanitizeHierarchyData(legacy));
  assert.equal(clean.nodeDisplayMode, undefined);
  assert.deepEqual(clean.levels[0].nodes[0], {
    portrait: '', title: 'Wächter', subtitle: 'Bren', text: 'Mitglied der Wache.'
  });
  for (const nodeDisplayMode of ['cards', 'unknown']) {
    assert.deepEqual(roundTrip(context.sanitizeHierarchyData({ ...legacy, nodeDisplayMode })), clean);
  }
  assert.equal(context.sanitizeHierarchyData(null).nodeDisplayMode, undefined);
});

test('node details use the existing row limit and preserve a details-only node', () => {
  const clean = roundTrip(context.sanitizeHierarchyData({
    levels: [{ nodes: [{ title: '  ', details: Array.from({ length: 14 }, (_, index) => ({
      label: `Eintrag ${index + 1}`, value: 'Erfasst'
    })) }] }]
  }));
  const [node] = clean.levels[0].nodes;
  assert.equal(node.title, 'Rang 1');
  assert.equal(node.details.length, 12);
  assert.equal(node.details.at(-1).label, 'Eintrag 12');
  assert.deepEqual(roundTrip(context.sanitizeHierarchyData(clean)), clean);
});

test('cyclic tree branches become visible without changing valid parent relationships', () => {
  const input = { trees: [
    { id: 'a', label: 'A', parentTreeId: 'b' },
    { id: 'b', label: 'B', parentTreeId: 'a' },
    { id: 'c', label: 'C', parentTreeId: 'b' },
    { id: 'd', label: 'D' },
    { id: 'e', label: 'E', parentTreeId: 'd' },
    { id: 'f', label: 'F', parentTreeId: 'f' },
    { id: 'g', label: 'G', parentTreeId: 'missing' }
  ] };
  const clean = roundTrip(context.sanitizeHierarchyData(input));
  assert.deepEqual(clean.trees.map(tree => [tree.id, tree.parentTreeId]), [
    ['a', ''], ['b', 'a'], ['c', 'b'], ['d', ''], ['e', 'd'], ['f', ''], ['g', '']
  ]);
  assert.equal(input.trees[0].parentTreeId, 'b');
  assert.deepEqual(roundTrip(context.sanitizeHierarchyData(clean)), clean);
});
