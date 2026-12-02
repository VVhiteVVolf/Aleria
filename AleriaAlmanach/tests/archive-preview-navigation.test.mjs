import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';

const root = new URL('../modules/archive/', import.meta.url);
const sources = await Promise.all(['../module-editor/module-editor-templates.js', '../comments/comments-routing.js',
  'archive-card-meta.js', 'archive-scene-preview-art.js', 'archive-scene-preview.js',
  'archive-register-split.js', 'archive-entry-card.js', 'archive-hierarchy-browser.js'].map(file => readFile(new URL(file, root), 'utf8')));
function createContext() {
  const context = vm.createContext({
    URL,
    document: { addEventListener() {} },
    escapeHtml: value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;'),
    sanitizeImageSrc: value => String(value || ''),
    getSectionOptionLabel: section => [section.tab, ...(section.path || [])].join(' › '),
    getSectionPathParts: section => section.path || [],
    getSectionLeafLabel: section => section.path?.at(-1) || section.key,
    normalizeArchivePathPart: value => String(value || '').toLowerCase(),
    archivePathsEqual: (a, b) => JSON.stringify(a) === JSON.stringify(b),
    encodeArchivePathData: value => encodeURIComponent(JSON.stringify(value)),
    getArchiveRootSection: (sections, tab) => sections.find(section => !section.path?.length) || {key:tab,tab},
    getThemeMetaForTab: () => ({note:'Überlieferungen aus dem Archiv.'}),
    getArchiveDashboardTabIcon: (tab, icon) => icon || 'parchment-category.png'
  });
  sources.forEach(source => vm.runInContext(source, context));
  return context;
}

test('a module card uses the guild scene and reports actual page and comment capabilities', () => {
  const context = createContext();
  const entry = {
    id: 'guild', title: 'Eine sehr lange Gildenüberlieferung & ihre Geschichte', subtitle: 'Schreiber und Boten',
    appendCommentsPage: false, enablePageComments: true,
    image: 'scene.png',
    pages: [{image:'scene.png'}, {guildPage:true,guild:{crestImage:'crest.png'}}, {_commentsPage:true}]
  };
  assert.equal(context.getArchiveEntryPreviewImage(entry), 'crest.png');
  const html = context.renderArchiveEntryCard(entry, {tab:'Gilden & Zünfte',path:['Nachrichten']});
  assert.match(html, /src="scene.png"/);
  assert.doesNotMatch(html, /src="crest.png"/);
  assert.match(html, /Gildenüberlieferung &amp; ihre Geschichte/);
  assert.match(html, /2 Seiten/);
  assert.match(html, /Kommentare möglich/);
  assert.doesNotMatch(html, /entry-card-meta-chip|card-image-overlay/);
  assert.doesNotMatch(context.renderArchiveEntryMeta({appendCommentsPage:false,pages:[{}]}), /Kommentare/);
  assert.match(context.renderArchiveEntryMeta({appendCommentsPage:false,pages:[{sessionPage:true}]}), /Kommentare möglich/);
  assert.doesNotMatch(context.renderArchiveEntryMeta({enablePageComments:true,pages:[{familyDirectoryPage:true}]}), /Kommentare möglich/);
  assert.match(context.renderArchiveEntryMeta({pages:[{familyDirectoryPage:true,enableComments:true}]}), /Kommentare möglich/);
});

test('explicit preview artwork is shown when it is a scene', () => {
  const context = createContext();
  const entry = {id:'shop',title:'Göttliche Eleganz',previewImage:'shop-exterior.png',
    pages:[{image:'shop-exterior.png'},{guildPage:true,guild:{crestImage:'shop-sign.png'}}]};
  assert.equal(context.getArchiveEntryPreviewImage(entry),'shop-exterior.png');
  const markup=context.renderArchiveEntryCard(entry,{tab:'Gwynthor'});
  assert.match(markup,/src="shop-exterior.png"/);
  assert.doesNotMatch(markup,/src="shop-sign.png"/);
});

test('a map, portrait, banner or wanted poster never becomes the module card', () => {
  const context = createContext();
  const entry = {
    id: 'legacy-location', previewImage: '/Karten/stadtplan.webp', image: '/assets/portraits/master.png',
    pages: [{ sessionPage: true, image: '/Karten/stadtplan.webp' }, { sessionPage: true, image: '/assets/banners/flag.png' },
      { wanted: [{ img: '/portraits/wanted.png' }] }, { sessionPage: true, image: './assets/scenes/courtyard.webp' }]
  };
  assert.match(context.renderArchiveEntryCard(entry, { tab: 'Gwynthor' }), /src="\.\/assets\/scenes\/courtyard\.webp"/);
  entry.pages.pop();
  assert.doesNotMatch(context.renderArchiveEntryCard(entry, { tab: 'Gwynthor' }), /<img|card-placeholder-inner/);
});

test('reviewed scene art covers catalog-only and placeholder-cover modules', () => {
  const context = createContext();
  assert.match(context.getArchiveEntryScenePreviewImage({ id: 'ogham' }), /ogham-v1\.webp$/);
  assert.match(context.getArchiveEntryScenePreviewImage({ id: 'zitteraale-gruppe-vi', previewImage: '/assets/banner-blank.png' }), /zitteraale-gruppe-vi-v1\.webp$/);
  assert.match(context.getArchiveEntryScenePreviewImage({ id: 'draig-leibgarde' }), /steffan-burghof-v1\.png$/);
});

test('selecting parent areas includes their descendants and the root remains selectable', () => {
  const context = createContext();
  const model = context.buildArchiveHierarchyModel([
    {key:'Kultur',tab:'Kultur',path:[],entries:[{id:'root',pages:[{}]}]},
    {key:'Cenyr',tab:'Kultur',path:['Cenyr'],entries:[{id:'cenyr',pages:[{}]}]},
    {key:'Bräuche',tab:'Kultur',path:['Cenyr','Bräuche'],entries:[{id:'dance',pages:[{},{}]}]}
  ], 'Kultur');
  assert.deepEqual(Array.from(context.getArchiveHierarchySection(model.root, 'Kultur').entries, entry => entry.id), ['root','cenyr','dance']);
  const selected = context.findArchiveHierarchyNode(model.root, ['Cenyr','Bräuche']);
  assert.deepEqual(Array.from(selected.entries, entry => entry.id), ['dance']);
  const heading = context.renderArchiveHierarchyContentHeading(selected, model);
  assert.match(heading, /Aktueller Archivpfad/);
  assert.match(heading, /data-section-path="%5B%5D"/);
  assert.match(heading, /1 Modul · 2 Seiten/);
  assert.doesNotMatch(heading, /Inhalte anzeigen|archive-hierarchy-preview/);
  assert.match(context.renderArchiveHierarchyContentHeading(model.root, model), /src="parchment-category.png"/);
});

test('a registered category preview belongs only to its own selected node', () => {
  const context = createContext();
  const tab = 'Spielbereich';
  const path = ['Cenyr', 'Abergwint-Stadt'];
  const previewImage = './public/assets/abergwint-panorama.webp';
  const entry = { id: 'castell-gwyvern', pages: [{ image: './assets/scenes/courtyard.webp' }] };
  const existing = { key: path.at(-1), tab, path, iconUrl: './assets/crest.png', entries: [] };
  context.SECTIONS = [existing];
  vm.runInContext(renderArchiveSectionRegistration('registerCityPreview', [
    { sectionOnly: true, tab, path, previewImage },
    { tab, path: [...path, 'Castell Gwyvern'], entry }
  ], 'city-fixture'), context);
  const model = context.buildArchiveHierarchyModel(context.SECTIONS, tab);
  const parent = context.findArchiveHierarchyNode(model.root, path.slice(0, 1));
  const city = context.findArchiveHierarchyNode(model.root, path);
  const castle = context.findArchiveHierarchyNode(model.root, [...path, 'Castell Gwyvern']);
  const cityHeading = context.renderArchiveHierarchyContentHeading(city, model);
  assert.match(cityHeading, /class="archive-hierarchy-heading-image is-emblem" src="\.\/assets\/crest\.png"/);
  assert.match(cityHeading, /class="archive-hierarchy-section-preview" src="\.\/public\/assets\/abergwint-panorama\.webp"/);
  for (const other of [model.root, parent, castle]) {
    assert.doesNotMatch(context.renderArchiveHierarchyContentHeading(other, model), /archive-hierarchy-section-preview|abergwint-panorama/);
  }
});

test('a selected folder stays collapsed while its ancestors remain reachable', () => {
  const context = createContext();
  const model = context.buildArchiveHierarchyModel([
    {key:'Bräuche',tab:'Kultur',path:['Cenyr','Bräuche'],entries:[{id:'dance',pages:[{}]}]}
  ], 'Kultur');
  const path = ['Cenyr','Bräuche'];
  context.expandArchiveHierarchyPath('Kultur', path);
  context.renderArchiveHierarchyBrowser(model, path, {navigationOpen:true});
  context.toggleArchiveHierarchyNode('Kultur', path);
  context.renderArchiveHierarchyBrowser(model, path, {navigationOpen:true});
  const node = context.findArchiveHierarchyNode(model.root, path);
  const html = context.renderArchiveHierarchyNode(node, model, path);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /data-entry-id="dance"/);
});

test('folders start closed and rendering never reopens an explicitly collapsed parent', () => {
  const context = createContext();
  const model = context.buildArchiveHierarchyModel([
    { key: 'Brauer', tab: 'Gilden', path: ['Brauer'], entries: [{ id: 'brewery', pages: [{}] }] },
    { key: 'Cenyr', tab: 'Gilden', path: ['Brauer', 'Cenyr'], entries: [{ id: 'cenyr', pages: [{}] }] }
  ], 'Gilden');
  const first = context.renderArchiveHierarchyBrowser(model, [], { navigationOpen: true });
  assert.match(first, /aria-expanded="false"/);
  assert.doesNotMatch(first, /data-entry-id="brewery"/);
  context.expandArchiveHierarchyPath('Gilden', ['Brauer', 'Cenyr']);
  context.toggleArchiveHierarchyNode('Gilden', ['Brauer']);
  const closed = context.renderArchiveHierarchyBrowser(model, ['Brauer', 'Cenyr'], { navigationOpen: true });
  assert.doesNotMatch(closed, /data-entry-id="brewery"|data-entry-id="cenyr"/);
  context.toggleArchiveHierarchyNode('Gilden', ['Brauer']);
  const opened = context.renderArchiveHierarchyBrowser(model, ['Brauer', 'Cenyr'], { navigationOpen: true });
  assert.match(opened, /data-entry-id="brewery"/);
  assert.match(opened, /data-entry-id="cenyr"/);
});
