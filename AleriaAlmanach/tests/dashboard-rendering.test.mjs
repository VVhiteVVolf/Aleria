import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'modules/archive/archive-dashboard.js'), 'utf8');

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function createContext() {
  const sections = [{
    key: 'Chroniken',
    tab: 'Chroniken',
    entries: [{
      id: 'scene-court',
      title: 'Der Hof von Celtigerns Wacht',
      pages: [{
        pageTitle: 'Die Anhörung',
        sessionPage: true,
        description: 'Im großen Saal versammelt sich der Hof, während die Banner über den Reihen der Gäste ruhen.'
      }]
    }, {
      id: 'lore-cenyr',
      title: 'Die Chronik von Cenyr',
      pages: [{
        description: 'Die Chronik verzeichnet Herrscherhäuser, Bündnisse und Wendepunkte des Königreichs über mehrere Zeitalter.'
      }]
    }]
  }];
  const context = vm.createContext({
    archiveThumbnailUrl: value => value,
    console,
    Date,
    Intl,
    document: { addEventListener() {}, querySelector() { return null; } },
    escapeHtml,
    getArchiveEntryPageCount(entry) { return entry.pages.length; },
    getArchiveEntryScenePreviewImage(entry) { return entry.id === 'lore-cenyr' ? 'chronik.png' : 'court.png'; },
    getSectionOptionLabel(section) { return section.tab || section.key; },
    getSectionPathParts(section) { return section.path || []; },
    getThemeMetaForSection() { return { slug: 'chroniken' }; },
    getArchiveSectionStats(_section, entries) {
      return { moduleCount: entries.length, pageCount: entries.reduce((sum, entry) => sum + entry.pages.length, 0) };
    },
    sanitizeImageSrc(value) { return String(value || ''); },
    getInitialChar(value) { return String(value || '?').charAt(0); },
    getAlmanachDashboardRecentEntries() { return []; },
    getAlmanachDashboardContinuation() { return null; },
    getArchiveDashboardInsights() { return []; },
    renderArchiveDashboardInsightCards() { return ''; },
    getArchiveDisplaySections() { return sections; }
  });
  vm.runInContext(source, context, { filename: 'archive-dashboard.js' });
  return { context, sections };
}

test('Dashboard rendert echte Archivdaten ohne leere Platzhaltertexte', () => {
  const { context, sections } = createContext();
  const html = context.renderArchiveDashboard(sections);

  assert.match(html, /Fundstück des Tages/);
  assert.match(html, /Die Chronik von Cenyr/);
  assert.match(html, /Zuletzt kommentiert/);
  assert.match(html, /Der Hof von Celtigerns Wacht/);
  assert.match(html, /src="chronik\.png"/);
  assert.match(html, /src="court\.png"/);
  assert.match(html, /Wusstest du schon\?/);
  assert.doesNotMatch(html, /Noch keine|Keine interaktiven Szenen|Lorem ipsum|Platzhalter|Placeholder/i);
});

test('Die Szenenchronik zeigt zwölf aktive Einträge mit ihrer zuletzt kommentierten Seite', () => {
  const { context } = createContext();
  const entries = Array.from({ length: 15 }, (_, index) => ({
    id: `scene-${index}`, title: `Szene ${index}`,
    pages: [{ sessionPage: true }, { sessionPage: true }]
  }));
  context.getAlmanachDashboardSceneActivity = id => id === 'scene-14' ? null : {
    pageIndex: 1, commentCount: 2, activityAt: 1760000000000, authorName: 'Ifor'
  };
  context.sortAlmanachDashboardScenesByActivity = scenes => [...scenes].reverse();
  const html = context.buildArchiveDashboardSceneCards([{ key: 'Chroniken', entries }], { activityOnly: true });
  const cards = [...html.matchAll(/data-entry-id="(scene-\d+)" data-page-index="(\d+)"/g)];
  assert.deepEqual(cards.map(card => card[1]), entries.slice(2, 14).reverse().map(entry => entry.id));
  assert(cards.every(card => card[2] === '1'));
});

test('activity refresh reuses the current section projection while standalone history events read a fresh one', () => {
  const { context, sections } = createContext();
  const targets = { '[data-dashboard-hero-actions]': {}, '[data-dashboard-recent]': {} };
  context.document.querySelector = selector => targets[selector] || null;
  let reads = 0;
  context.getArchiveDisplaySections = () => { reads++; return sections; };
  context.refreshArchiveDashboardHeroActions(sections);
  assert.equal(reads, 0);
  assert.match(targets['[data-dashboard-hero-actions]'].outerHTML, /Der Hof von Celtigerns Wacht/);
  context.refreshArchiveDashboardHeroActions({ type: 'almanach:dashboard-history-changed' });
  assert.equal(reads, 1);
});

test('Platzhalterbilder und Platzhaltertexte werden nicht als Fundstück verwendet', () => {
  const { context } = createContext();
  context.getArchiveEntryPreviewImage = () => 'assets/Platzhalter.png';
  context.getArchiveEntryScenePreviewImage = () => '';
  assert.equal(context.getArchiveDashboardEntryImage({ id: 'x', pages: [] }), '');
  assert.equal(context.isArchiveDashboardPlaceholderText('TODO: Noch ausfüllen'), true);
  assert.equal(context.isArchiveDashboardPlaceholderText('Ein belegter Satz aus der Chronik.'), false);
});

test('Der Magie-Weltpfad öffnet den Codex, andere Bereiche bleiben Archiv-Reiter', () => {
  const { context } = createContext();
  const html = context.buildArchiveDashboardSectionCards([
    { key: 'Magie', tab: 'Magie', entries: [] },
    { key: 'Chroniken', tab: 'Chroniken', entries: [] }
  ]);
  assert.match(html, /<a class="archive-dashboard-section" href="\.\.\/Magie\/index\.html"/);
  assert.match(html, /<button class="archive-dashboard-section" type="button" data-archive-action="switch-tab" data-tab="Chroniken"/);
  assert.doesNotMatch(html, /data-archive-action="switch-tab" data-tab="Magie"/);
  assert.match(html, /Schulen, Druidenkunst &amp; göttliche Magie/);
});

test('Unterbereichssymbole ersetzen kein Hauptsymbol; ein eigenes Wurzelsymbol bleibt erhalten', () => {
  const { context } = createContext();
  const children = ['Brauer & Brenner', 'Handwerk & Kulturbünde', 'Nachrichten und Schreibergilden'].map((key, index) => ({
    key, tab: 'Gilden & Zünfte', path: [key], iconUrl: `child-${index}.png`, entries: []
  }));
  for (const sections of [children, [...children].reverse()]) {
    const html = context.buildArchiveDashboardSectionCards(sections);
    assert.match(html, /Weltpfade\/gilden-zuenfte\.png/);
    assert.doesNotMatch(html, /child-\d\.png/);
  }
  const root = { key: 'Gilden & Zünfte', tab: 'Gilden & Zünfte', path: [], iconUrl: 'custom-root.png', entries: [] };
  for (const sections of [[root, ...children], [...children, root]]) {
    assert.match(context.buildArchiveDashboardSectionCards(sections), /src="custom-root\.png"/);
  }
});

test('Fundstücke bevorzugen echte Illustrationen und erhalten einen Rückfall auf Text', () => {
  const { context, sections } = createContext();
  const textEntry = {
    id: 'text-only', title: 'Notizen aus dem Archiv',
    pages: [{ description: 'Ein ausführlicher Bericht ohne Illustration bewahrt das Wissen der Reisenden für kommende Generationen.' }]
  };
  sections[0].entries.push(textEntry);
  context.getArchiveEntryScenePreviewImage = entry => entry.id === 'lore-cenyr' ? 'chronik.png' : '';
  const date = new Date('2026-09-10T12:00:00Z');
  assert.equal(context.getArchiveDashboardDailyDiscovery(sections, date).entry.id, 'lore-cenyr');
  context.getArchiveEntryScenePreviewImage = () => '';
  const discovery = context.getArchiveDashboardDailyDiscovery([{ ...sections[0], entries: [textEntry] }], date);
  assert.equal(discovery.entry.id, 'text-only');
  assert.equal(context.getArchiveDashboardDailyDiscovery([], date), null);
});
