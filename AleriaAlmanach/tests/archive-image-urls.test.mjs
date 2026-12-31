import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const files = ['core/content-safety.js', 'comments/comments-routing.js', 'archive/archive-card-meta.js', 'archive/archive-thumbnails.generated.js', 'archive/archive-scene-preview.js', 'archive/archive-entry-card.js',
  'archive/archive-register-split.js', 'archive/archive-section-icons.js', 'archive/archive-hierarchy-browser.js', 'archive/archive-dashboard.js'];
const sources = await Promise.all(files.map(file => readFile(new URL('modules/' + file, root), 'utf8')));

function createContext() {
  const context = vm.createContext({
    URL, window: { location: { href: 'https://example.test/AleriaAlmanach/AleriaAlmanach.html' } },
    document: { addEventListener() {}, querySelector() { return null; } },
    getSectionOptionLabel: section => section.tab || section.key || '',
    getSectionPathParts: section => section.path || [],
    encodeArchivePathData: value => encodeURIComponent(JSON.stringify(value)),
    getArchiveSectionStats: (_section, entries) => ({ moduleCount: entries.length, pageCount: entries.reduce((sum, entry) => sum + entry.pages.length, 0) }),
    getThemeMetaForSection: () => ({ slug: 'kultur' }),
    getThemeMetaForTab: () => ({ note: '' })
  });
  sources.forEach((source, index) => vm.runInContext(source, context, { filename: files[index] }));
  return context;
}

function imageAttributes(html) {
  return [...html.matchAll(/<img\b[^>]*\bsrc="([^"]*)"/g)].map(match => match[1]);
}

test('only registered local tile sources use the web previews', () => {
  const { archiveThumbnailUrl } = createContext();
  assert.match(archiveThumbnailUrl('../IconOrdner/ReiterIcons/Charakterbogen%20Archiv.png?v=3'),
    /^\.\/modules\/archive\/thumbnails\/charakterbogen-archiv\.webp\?v=/);
  for (const path of ['https://example.test/IconOrdner/ReiterIcons/Markt.png?token=a',
    '//example.test/IconOrdner/ReiterIcons/Markt.png', './assets/unknown.png', '%broken']) {
    assert.equal(archiveThumbnailUrl(path), path);
  }
});

test('Schiffsordner zeigen ihre eigenen Wappen auch beim direkten Öffnen der HTML-Datei', async () => {
  const context = createContext();
  const thumbnails = JSON.parse(await readFile(new URL('modules/archive/thumbnails/manifest.json', root), 'utf8'));
  const sections = [];
  for (const key of ['tiefenwyrm', 'bordorte']) {
    const script = await readFile(new URL(`modules/${key}/${key}-data.js`, root), 'utf8');
    vm.runInNewContext(script, { SECTIONS: sections });
  }
  const ships = sections.filter(({ path }) => path.length === 3 && path[1] === 'Schiff');
  assert.equal(ships.length, 4);
  const page = new URL('file:///G:/Projekt/AleriaAlmanach/AleriaAlmanach.html');
  const urls = new Set();
  for (const section of ships) {
    const [src] = imageAttributes(context.renderArchiveHierarchyRowIcon({ section, label: section.key }));
    const url = new URL(src, page);
    assert.ok(url.href.startsWith(new URL('../', page).href), section.key);
    if (section.key === 'Tiefenwyrm') {
      assert.equal(src, section.iconUrl);
    } else {
      const path = src.split('?')[0].replace(/^\.\/modules\/archive\//, '');
      const thumb = thumbnails[path];
      assert.equal('/' + thumb.path, section.iconUrl);
      assert.equal(url.searchParams.get('v'), thumb.thumbnail.slice(0, 12));
      assert.ok((await readFile(new URL('modules/archive/' + path, root))).length);
    }
    urls.add(url.href);
  }
  assert.equal(urls.size, 4);
});

test('Firebase image query parameters survive the scene card and navigation renderers', () => {
  const context = createContext();
  for (const suffix of ['scenes%2Fcover.png', 'scenes%2Froom%2Fentrance.png']) {
    const id = 'scene';
    const url = 'https://firebasestorage.googleapis.com/v0/b/example.firebasestorage.app/o/' + suffix + '?alt=media&token=preview-token';
    const expectedAttribute = url.replaceAll('&', '&amp;');
    const entry = { id, title: 'Interaktive Szene', image: url,
      pages: [{ image: url, sessionPage: true, description: 'Eine ausführliche Ortsbeschreibung für das Archiv und seine täglichen Fundstücke.' }] };
    const section = { tab: 'Kultur', entries: [entry] };
    const node = { label: 'Szenen', path: ['Szenen'], entries: [entry], children: [], section: { ...section, iconUrl: url } };
    const renderings = [
      context.renderArchiveEntryCard(entry, section),
      context.buildArchiveDashboardSceneCards([section]),
      context.renderArchiveHierarchyEntry(entry),
      context.renderArchiveHierarchyContentHeading(node, { tab: 'Kultur', root: { label: 'Kultur' } }),
      context.buildArchiveDashboardDiscoveryPanel([{ ...section, entries: [{ ...entry, pages: [{ image: url, description: entry.pages[0].description }] }] }])
    ];
    for (const html of renderings) {
      assert.deepEqual(imageAttributes(html), [expectedAttribute], id);
      assert.doesNotMatch(html, /&amp;amp;/, id);
    }
  }
});

test('activity portraits and section icons follow the same safe image-source contract', () => {
  const context = createContext();
  const url = 'https://example.test/image.png?size=small&token=preview&download=1';
  const expected = 'https://example.test/image.png?size=small&amp;token=preview&amp;download=1';
  context.getAlmanachDashboardSceneActivity = () => ({ authorPortrait: url, authorName: 'Erzähler', commentCount: 1, activityAt: Date.now() });
  const section = { key: 'Kultur', tab: 'Kultur', path: [], iconUrl: url, entries: [{ id: 'scene', pages: [{ sessionPage: true }] }] };
  assert.deepEqual(imageAttributes(context.buildArchiveDashboardSceneCards([section])), [expected]);
  assert.deepEqual(imageAttributes(context.buildArchiveDashboardSectionCards([section])), [expected]);
  assert.deepEqual(imageAttributes(context.renderArchiveHierarchyRowIcon({ section })), [expected]);
});

test('Gwynthor register rows use the scoped emblem while their archive cards keep the preview', () => {
  const context = createContext();
  const tab = 'Spielbereich';
  const path = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Bannkreis Gwynthor', 'Gwynthor-Stadt'];
  const scene = './assets/scenes/torbruecke.webp';
  const entry = { id: 'gwynthor-osttor', title: 'Gwynthor Osttor', previewImage: './assets/icons/gate-sign.webp',
    pages: [{ image: scene, sessionPage: true }] };
  const emblem = 'https://example.test/gate.png?size=small&v=1';
  context.normalizeArchivePathPart = value => String(value).toLowerCase();
  context.archivePathsEqual = (first, second) => first.join('/') === second.join('/');
  context.AleriaGwynthorGeography = {
    GWYNTHOR_AREA_ICONS: {},
    sidebarEntryIcon: (candidate, actualPath, actualTab) => candidate.id === entry.id && actualTab === 'Völker & Kulturen' && actualPath?.join('/') === path.join('/') ? emblem : ''
  };
  const node = context.createArchiveHierarchyNode('Gwynthor-Stadt', path);
  node.directEntries.push(entry);
  context.expandArchiveHierarchyPath(tab, path);

  const sidebar = context.renderArchiveHierarchyNode(node, { tab });
  assert.match(sidebar, /archive-hierarchy-entry-icon is-emblem/);
  assert.equal(imageAttributes(sidebar).at(-1), 'https://example.test/gate.png?size=small&amp;v=1');
  assert.deepEqual(imageAttributes(context.renderArchiveEntryCard(entry, { tab, path })), [scene]);

  const legacyIcon = '../IconOrdner/Welt Pins/Zoll - Grenzposten.png';
  const unrelated = context.renderArchiveHierarchyEntry(entry, path, 'Gruppen');
  assert.doesNotMatch(unrelated, /is-emblem/);
  assert.deepEqual(imageAttributes(unrelated), [legacyIcon]);

  context.AleriaGwynthorGeography.sidebarEntryIcon = () => 'javascript:alert(1)';
  assert.deepEqual(imageAttributes(context.renderArchiveHierarchyEntry(entry, path, tab)), [legacyIcon]);
});

test('preview URLs remain sanitized and cannot introduce image event handlers', () => {
  const context = createContext();
  for (const image of ['javascript:alert(1)', 'data:image/svg+xml,<svg onload=alert(1)>']) {
    const entry = { id: 'unsafe', title: 'Unsafe', pages: [{ image, sessionPage: true }] };
    assert.equal(context.getArchiveEntryPreviewImage(entry), '');
    assert.equal(context.getArchiveEntryScenePreviewImage(entry), '');
    assert.deepEqual(imageAttributes(context.renderArchiveEntryCard(entry, {})), []);
    assert.deepEqual(imageAttributes(context.buildArchiveDashboardSceneCards([{ entries: [entry] }])), []);
  }
  const image = 'https://example.test/image.png?token=x" onerror="alert(1)';
  const entry = { id: 'quoted', title: 'Quoted', pages: [{ image, sessionPage: true }] };
  const html = context.renderArchiveEntryCard(entry, {});
  assert.deepEqual(imageAttributes(html), ['https://example.test/image.png?token=x&quot; onerror=&quot;alert(1)']);
  assert.doesNotMatch(html, /"\s+onerror=/);
});
