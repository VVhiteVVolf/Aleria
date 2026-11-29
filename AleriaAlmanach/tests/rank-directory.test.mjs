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
  'rank-directory/rank-directory-data.js',
  'module-editor/module-editor-template-transfer.js',
  'core/app-core.js'
]) {
  const file = new URL(`../modules/${path}`, import.meta.url);
  vm.runInContext(await readFile(file, 'utf8'), context, { filename: file.pathname });
}

const plain = value => JSON.parse(JSON.stringify(value));
const reference = {
  title: 'Dienstgrade der Gilde',
  introduction: '<p>Leitung und Zuständigkeiten.</p>',
  groups: [{ id: 'wache', title: 'Wache', description: 'Örtlicher Dienst' }],
  ranks: [
    { id: 'leitung', title: 'Leitung', groupId: 'wache', icon: '../IconOrdner/Organisationsicons/Militär.png' },
    { id: 'wache', title: 'Wächter', groupId: 'wache', parentId: 'leitung', description: '<p>Übernimmt die <strong>Wache</strong>.</p>' }
  ],
  footer: 'Gildenordnung'
};

test('every rank presentation survives module page sanitation and template transfer', () => {
  const config = context.getModuleTemplateTransferConfig('rank-directory');
  const template = context.getModuleTemplateDefinition('rank-directory');
  assert.equal(template.label, 'Dienstgrade');
  assert.equal(template.createPage(0).rankDirectoryPage, true);
  for (const layout of ['list', 'pyramid', 'hierarchy', 'parallel']) {
    const source = {
      pageTitle: 'Gildenränge',
      commentThreadKey: '6',
      enableComments: true,
      rankDirectoryPage: true,
      rankDirectory: { ...reference, layout }
    };
    const page = plain(context.sanitizeModulePage(source));
    const data = context.extractModuleTemplateTransferData(page, config);
    const transfer = context.parseModuleTemplateTransferBundle(JSON.stringify({
      type: 'aleria-template-transfer', version: 1, kind: 'rank-directory', data
    }), config);
    const imported = plain(context.buildModuleTemplateTransferPage(page, config, 0, transfer.data));
    assert.equal(imported.rankDirectory.layout, layout);
    assert.deepEqual(imported.rankDirectory, page.rankDirectory);
    assert.equal(imported.rankDirectory.ranks[1].description, reference.ranks[1].description);
    assert.equal(imported.rankDirectory.ranks[1].parentId, 'leitung');
    assert.equal(imported.commentThreadKey, '6');
    assert.equal(imported.enableComments, true);
    assert.equal(imported.hierarchyPage, undefined);
    assert.equal(context.getModuleTemplateForPage(imported).id, 'rank-directory');
  }
});

test('imported cycles and missing references preserve all authored entries', () => {
  const input = {
    groups: reference.groups,
    layout: 'unknown',
    ranks: [
      { id: 'a', title: 'A', groupId: 'wache', parentId: 'b' },
      { id: 'b', title: 'B', parentId: 'a' },
      { id: 'c', title: 'C', groupId: 'missing', parentId: 'missing' },
      { id: 'd', title: 'D', parentId: 'd' },
      { id: 'e', title: 'E', parentId: 'a' },
      { id: 'a', title: 'Weitere Stelle' }
    ]
  };
  const result = plain(context.sanitizeRankDirectoryData(input));
  assert.equal(result.layout, 'list');
  assert.equal(result.ranks.length, 6);
  assert.equal(new Set(result.ranks.map(rank => rank.id)).size, 6);
  assert.equal(result.ranks[0].groupId, 'wache');
  assert.equal(result.ranks[2].groupId, '');
  assert.equal(result.ranks[2].parentId, '');
  assert.equal(result.ranks[3].parentId, '');
  assert.equal(result.ranks[4].parentId, 'a');
  assert.equal(result.ranks.slice(0, 2).filter(rank => rank.parentId).length, 1);
  assert.deepEqual(plain(context.sanitizeRankDirectoryData(result)), result);
  assert.equal(input.ranks[0].parentId, 'b');
});
