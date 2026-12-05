import test from 'node:test';
import assert from 'node:assert/strict';
import {
  planFamilyChartConnectionReferences,
  findFamilyChartConnectionReference,
  familyChartReferenceParentAnchor
} from '../assets/js/adapters/family-chart-connection-references.js';
import { collectFamilyChartJunctions } from '../assets/js/adapters/family-chart-junction-renderer.js';
import { createFamilyChartCardHtml } from '../assets/js/adapters/family-chart-card-renderer.js';
import {
  createFamilyChartNativeLinkRoute,
  selectFamilyChartNativeLinkRoute,
  createFamilyChartParentageGroupRoutes,
  createFamilyChartLinkRenderer,
  isFamilyChartNativeLinkActive
} from '../assets/js/adapters/family-chart-link-renderer.js';
import { countOrthogonalRouteCardIntersections } from '../assets/js/adapters/family-chart-route-geometry.js';
import { changeFamilyChartZoom } from '../assets/js/adapters/family-chart-zoom.js';
import { createFamilyChartRelationshipFocus } from '../assets/js/adapters/family-chart-relationship-focus.js';
import { createFamilyChartCardImageLoader } from '../assets/js/adapters/family-chart-card-images.js';
import { updateFamilyChartLayoutBounds } from '../assets/js/adapters/family-chart-layout-bounds.js';
import { applyFamilyChartSpacingGuard } from '../assets/js/adapters/family-chart-spacing-guard.js';
import { applyFamilyChartReferenceSpacing } from '../assets/js/adapters/family-chart-reference-spacing.js';
import { createFamilyChartSession, toFamilyChartData } from '../assets/js/adapters/family-chart-adapter.js';
import { loadWorkspaceScript } from '../assets/js/services/workspace-script-loader.js';
import { exportChartAsPng } from '../assets/js/services/chart-png-export.js';

test('PNG-Export lädt zurückgestellte Bilder nur in der Kopie und wartet auf sie', async () => {
  const liveImage = { dataset: { chartImageSource: 'portrait.webp' } };
  const element = { images: [liveImage], getBoundingClientRect: () => ({ width: 900, height: 600 }) };
  const heading = { textContent: 'Stammbaum bearbeiten' };
  const links = { style: { transform: 'matrix(0.9, 0, 0, 0.9, 400, 200)' } };
  const cards = { style: { transform: 'translate(50px, 30px) scale(0.2)' } };
  let finishPortrait;
  const portrait = {
    dataset: { ...liveImage.dataset },
    decode() {
      assert.equal(this.src, 'portrait.webp');
      return new Promise(resolve => { finishPortrait = resolve; });
    }
  };
  const missingImage = {
    dataset: { chartImageSource: 'fehlendes-wappen.webp' },
    decode() { return Promise.reject(new Error('Bild nicht erreichbar')); }
  };
  const clonedPanel = {
    classList: new Set(),
    querySelector(selector) {
      return new Map([
        ['#chart-heading', heading], ['svg.main_svg .view', links], ['#htmlSvg .cards_view', cards]
      ]).get(selector);
    },
    querySelectorAll(selector) {
      assert.equal(selector, '[data-chart-image-source]');
      return [portrait, missingImage];
    }
  };
  let downloadedFile;
  const documentRef = {
    fonts: { ready: Promise.resolve() },
    createElement(tagName) {
      assert.equal(tagName, 'a');
      return { click() { downloadedFile = this.download; } };
    }
  };
  const result = await exportChartAsPng({
    element,
    title: 'Haus Clawdd',
    documentRef,
    runtime: {
      async html2canvas(target, options) {
        assert.equal(target, element);
        assert.equal(options.scale, 4);
        assert.equal(options.imageTimeout, 20000);
        let cloneReady = false;
        const clone = options.onclone({}, clonedPanel).then(() => { cloneReady = true; });
        await Promise.resolve();
        assert.equal(cloneReady, false);
        assert.equal(portrait.src, 'portrait.webp');
        assert.deepEqual(portrait.dataset, {});
        assert.equal(missingImage.src, 'fehlendes-wappen.webp');
        assert.deepEqual(liveImage, { dataset: { chartImageSource: 'portrait.webp' } });
        finishPortrait();
        await clone;
        assert.equal(cloneReady, true);
        assert.equal(clonedPanel.classList.has('is-exporting-png'), true);
        assert.equal(heading.textContent, 'Haus Clawdd');
        assert.equal(links.style.transform, cards.style.transform);
        return {
          width: 3600,
          height: 2400,
          toBlob(accept, type) {
            assert.equal(type, 'image/png');
            accept(new Blob(['test'], { type }));
          }
        };
      }
    }
  });
  assert.equal(downloadedFile, 'haus-clawdd-3600x2400.png');
  assert.deepEqual(result, { width: 3600, height: 2400, scale: 4 });
});

function pair(first, second, options = {}) {
  return { firstId: 'a', secondId: 'b', first, second, type: 'affair', ...options };
}

test('Hausdetails lösen Registerabfragen nur bei fehlendem Namen oder Wappen aus', () => {
  const lookedUp = [];
  const chart = toFamilyChartData({
    persons: [{ id: 'a', name: 'Alwen', houseId: 'local' }, { id: 'b', name: 'Bera', houseId: 'incomplete' }],
    houses: [
      { id: 'local', name: 'Lokales Haus', emblem: 'local.webp' },
      { id: 'incomplete', name: 'Anderes Haus' }
    ]
  }, { resolveHouse(id) {
    lookedUp.push(id);
    return { name: 'Registername', emblem: 'registry.webp' };
  } });
  assert.deepEqual(lookedUp, ['incomplete']);
  const cards = new Map(chart.data.map(card => [card.id, card.data]));
  assert.equal(cards.get('a').house, 'Lokales Haus');
  assert.equal(cards.get('b').house, 'Anderes Haus');
  assert.equal(cards.get('b').crest, 'registry.webp');
});

test('Optionale Werkzeuge teilen einen Scriptdownload und können nach einem Fehler neu laden', async () => {
  const scripts = [];
  const documentRef = {
    head: { appendChild: script => scripts.push(script) },
    createElement() {
      return Object.assign(new EventTarget(), { remove() { this.removed = true; } });
    }
  };
  const source = '/test-only.js';
  const first = loadWorkspaceScript(source, documentRef);
  assert.equal(loadWorkspaceScript(source, documentRef), first);
  assert.equal(scripts.length, 1);
  scripts[0].dispatchEvent(new Event('error'));
  await assert.rejects(first, /erneut versuchen/);
  assert.equal(scripts[0].removed, true);
  const second = loadWorkspaceScript(source, documentRef);
  assert.equal(scripts.length, 2);
  scripts[1].dispatchEvent(new Event('load'));
  await second;
  assert.equal(loadWorkspaceScript(source, documentRef), second);
});

test('Fernbeziehungen erhalten genau zwei benannte Verweise und behalten die Personen-IDs', () => {
  const partnership = pair({ x: 0, y: 0 }, { x: 2300, y: 0 }, { firstName: 'Vater', secondName: 'Mutter' });
  const before = structuredClone(partnership);
  const references = planFamilyChartConnectionReferences({ partnerships: [partnership, partnership], cardPositions: new Map() });
  assert.equal(references.length, 1);
  assert.equal(references[0].code, 'V1');
  assert.deepEqual(references[0].badges.map(badge => badge.personId), ['a', 'b']);
  assert.equal(references[0].firstName, 'Vater');
  assert.equal(references[0].secondName, 'Mutter');
  assert.deepEqual(partnership, before);
  assert.equal(findFamilyChartConnectionReference(references, ['b', 'a'], [partnership.second, partnership.first]), references[0]);
  assert.deepEqual(familyChartReferenceParentAnchor(references[0], { x: 2300, y: 326 }), references[0].badges[1].exit);
});

test('Verweise gehören zur konkreten Kartenerscheinung und veröffentlichen keine verborgene Beziehung', () => {
  const first = pair({ x: 0, y: 0 }, { x: 2000, y: 0 });
  const references = planFamilyChartConnectionReferences({ partnerships: [first, { ...first, hidden: true }], cardPositions: new Map() });
  assert.equal(references.length, 1);
  assert.equal(findFamilyChartConnectionReference(references, ['a', 'b'], [{ x: 50, y: 326 }, first.second]), undefined);
  assert.equal(planFamilyChartConnectionReferences({ partnerships: [{ ...first, hidden: true }], cardPositions: new Map() }).length, 0);
});

test('Normale Paare und örtliche Dreiergruppen behalten ihre Linien', () => {
  const positions = new Map([['inner', { x: 352, y: 0 }]]);
  assert.equal(planFamilyChartConnectionReferences({ partnerships: [pair({ x: 0, y: 0 }, { x: 704, y: 0 })], cardPositions: positions }).length, 0);
  positions.set('other', { x: 704, y: 0 });
  assert.equal(planFamilyChartConnectionReferences({ partnerships: [pair({ x: 0, y: 0 }, { x: 1056, y: 0 })], cardPositions: positions }).length, 1);
});

test('Mehrere Fernpartner bekommen getrennte Anschlussstellen an derselben Karte', () => {
  const references = planFamilyChartConnectionReferences({ partnerships: [
    pair({ x: 0, y: 0 }, { x: 2000, y: 0 }),
    pair({ x: 0, y: 0 }, { x: -2000, y: 0 }, { secondId: 'c' })
  ], cardPositions: new Map() });
  const centers = references.flatMap(reference => reference.badges).filter(badge => badge.personId === 'a').map(badge => badge.center.y);
  assert.equal(new Set(centers).size, 2);
  assert.ok(Math.abs(centers[0] - centers[1]) >= 28);
});

test('Kinder einer örtlichen Mehrpartnerbeziehung beginnen an der tatsächlichen Paarspur', () => {
  const positions = new Map([
    ['a', { x: 0, y: 0 }], ['inner', { x: 352, y: 0 }],
    ['b', { x: 704, y: 0 }], ['child', { x: 704, y: 326 }]
  ]);
  const result = createFamilyChartNativeLinkRoute({ source: [{ data: { id: 'a' } }, { data: { id: 'b' } }], target: { data: { id: 'child' } } }, positions);
  assert.ok(result.route[0].y > 106.5, 'Der Ursprung liegt auf der Paarspur unter den Karten, nicht in der fremden Partnerkarte.');
  assert.equal(countOrthogonalRouteCardIntersections([result.route], positions, result.relatedCardIds).length, 0);
});

test('Kinder einer Fernbeziehung schließen zusammenhängend an den passenden Elternverweis an', () => {
  const positions = new Map([['a', { x: 0, y: 0 }], ['b', { x: 2300, y: 0 }], ['child', { x: 2300, y: 326 }]]);
  const references = planFamilyChartConnectionReferences({ partnerships: [pair(positions.get('a'), positions.get('b'))], cardPositions: positions });
  const routes = createFamilyChartParentageGroupRoutes({ parentIds: ['a', 'b'], childIds: ['child'] }, positions, 'vertical', references);
  assert.deepEqual(routes[0][0], references[0].badges[1].exit);
  assert.equal(routes[0].at(-1).x, routes[1][0].x);
  assert.deepEqual(routes.at(-1).at(-1), positions.get('child'));
});

test('Eine verschobene Karte darf auch bei einer neuen Kollision keinen alten freien Linienanker behalten', () => {
  const positions = new Map([['parent', { x: 200, y: 0 }], ['child', { x: 200, y: 652 }], ['obstacle', { x: 200, y: 326 }]]);
  const result = selectFamilyChartNativeLinkRoute({ d: [[-800, 0], [-800, 652]], source: { data: { id: 'parent' }, x: 200, y: 0 }, target: { data: { id: 'child' }, x: 200, y: 652 } }, positions);
  assert.equal(result.route[0].x, 200);
  assert.equal(result.route.at(-1).x, 200);
  assert.notEqual(result.strategy, 'native-valid');
  assert.equal(countOrthogonalRouteCardIntersections([result.route], positions, result.relatedCardIds).length, 0);
});

test('Einpassen umfasst die endgültigen Kartenpositionen einschließlich Rand und Kartenmaßen', () => {
  const tree = { dim: { width: 10, height: 10 }, data: [
    { x: -2000, y: 300, data: { id: 'a' } }, { x: 3000, y: 900, data: { id: 'b' } },
    { x: -99999, y: -99999, data: { data: { aleria: { virtualType: 'overview-root' } } } }
  ] };
  const originalDimensions = tree.dim;
  const bounds = updateFamilyChartLayoutBounds(tree);
  assert.equal(tree.dim, originalDimensions);
  assert.equal(bounds.width, 5000 + 320 + 128);
  assert.equal(bounds.height, 600 + 213 + 128);
  assert.equal(bounds.x_off, 2000 + 160 + 64);
  assert.deepEqual(tree.dim, bounds);
});

test('Kollidierende Kinder verschiedener Partnerschaften werden innerhalb ihres gemeinsamen Vorfahren getrennt', () => {
  const family = {
    persons: ['father', 'mother-a', 'mother-b', 'child-a', 'child-b'].map(id => ({ id })),
    partnerships: [{ id: 'pair-a', participantIds: ['father', 'mother-a'] }, { id: 'pair-b', participantIds: ['father', 'mother-b'] }],
    parentages: [
      { childId: 'child-a', partnershipId: 'pair-a', parentIds: ['father', 'mother-a'] },
      { childId: 'child-b', partnershipId: 'pair-b', parentIds: ['father', 'mother-b'] }
    ]
  };
  const tree = { data: [
    { x: 0, y: 0, data: { id: 'father' } }, { x: -430, y: 0, data: { id: 'mother-a' } }, { x: 430, y: 0, data: { id: 'mother-b' } },
    { x: 0, y: 326, data: { id: 'child-a' } }, { x: 176, y: 326, data: { id: 'child-b' } }
  ] };
  const result = applyFamilyChartSpacingGuard({ tree, family, maximumScale: 1 });
  assert.equal(result.remainingCollisions.length, 0);
  assert.equal(result.scale, 1);
  assert.ok(result.localResolutions.every(resolution => resolution.movedNodeIds.length === 1));
});

test('Nur wirkliche Abzweige innerhalb derselben Abstammungsgruppe erhalten einen Knotenpunkt', () => {
  const records = [
    { groupId: 'parents', points: [{ x: 0, y: 0 }, { x: 0, y: 100 }], relatedCardIds: ['a'] },
    { groupId: 'parents', points: [{ x: -100, y: 100 }, { x: 100, y: 100 }], relatedCardIds: ['b'] },
    { groupId: 'unrelated', points: [{ x: 50, y: 0 }, { x: 50, y: 200 }], relatedCardIds: ['c'] }
  ];
  assert.deepEqual(collectFamilyChartJunctions(records).map(junction => junction.point), [{ x: 0, y: 100 }]);
});

test('Uneheliche und legitimierte Herkunft sind lesbar und die Karte ist per Tastatur erreichbar', () => {
  const html = createFamilyChartCardHtml({ data: { data: { name: '<Name>', role: 'bastard', roleLabel: 'Außerhalb der Ehe', legitimacy: 'legitimized' } } });
  assert.match(html, /<button class="aleria-person-card__relations" type="button" aria-label="&lt;Name&gt; · Legitimiert · Beziehungen öffnen"><\/button>/);
  assert.doesNotMatch(html, /role="button"|tabindex=|aleria-person-card__portrait-action/);
});

test('Öffentliche Karten behalten Porträtfläche und Wappenlink bei verzögerten Bildern', () => {
  const person = { data: { data: { name: 'Alwen', portrait: 'portrait.webp?a=1&b=2', crest: 'wappen.webp' } } };
  const eager = createFamilyChartCardHtml(person);
  const deferred = createFamilyChartCardHtml(person, { deferImages: true });
  assert.match(eager, /<button class="aleria-person-card__portrait-action" type="button" aria-label="Alwen · Biografie öffnen"><img class="aleria-person-card__portrait" src="portrait\.webp\?a=1&amp;b=2"/);
  assert.match(deferred, /class="aleria-person-card__portrait" data-chart-image-source="portrait\.webp\?a=1&amp;b=2" decoding="async"/);
  assert.doesNotMatch(deferred, /class="aleria-person-card__portrait"[^>]*\ssrc=/);
  assert.match(deferred, /<button class="aleria-person-card__crest-link" type="button"/);
  assert.match(deferred, /class="aleria-person-card__crest" data-chart-image-source="wappen\.webp"/);
  const crest = { data: { data: { nodeKind: 'house-crest', portrait: 'wappen.webp' } } };
  assert.match(createFamilyChartCardHtml(crest, { deferImages: true }),
    /class="aleria-crest-node__emblem" data-chart-image-source="wappen\.webp"/);
  assert.match(createFamilyChartCardHtml(person, { portraitActionLabel: 'Personenaktionen öffnen' }),
    /Alwen · Personenaktionen öffnen/);
});

test('Kartenbilder laden bei lesbarer Kartenansicht und sichtbarer Bildfläche', () => {
  const visible = {
    dataset: { chartImageSource: 'visible.webp' },
    getBoundingClientRect: () => ({ left: 40, right: 80, top: 20, bottom: 60 })
  };
  let outsideLeft = 240;
  const outside = {
    dataset: { chartImageSource: 'outside.webp' },
    getBoundingClientRect: () => ({ left: outsideLeft, right: outsideLeft + 40, top: 20, bottom: 60 })
  };
  const images = [visible, outside];
  const observed = new Set();
  const frames = new Map();
  let scale = 1;
  let visibleCardWidth = 12;
  let onZoomEnd;
  let deliverIntersections;
  const canvas = { __zoomObj: { on: (event, listener) => { onZoomEnd = listener; } } };
  const container = {
    querySelector: selector => selector === '#f3Canvas' ? canvas : {
      getBoundingClientRect: () => ({ width: visibleCardWidth })
    },
    querySelectorAll: () => images.filter(image => image.dataset.chartImageSource),
    contains: image => images.includes(image),
    getBoundingClientRect: () => ({ left: 0, right: 200, top: 0, bottom: 100 })
  };
  const runtime = {
    d3: { zoomTransform: () => ({ k: scale }) },
    performance: { now: () => 0 },
    requestAnimationFrame(callback) {
      const handle = frames.size + 1;
      frames.set(handle, callback);
      return handle;
    },
    cancelAnimationFrame(handle) { frames.delete(handle); },
    IntersectionObserver: class {
      constructor(callback) { deliverIntersections = callback; }
      observe(image) { observed.add(image); }
      unobserve(image) { observed.delete(image); }
      disconnect() { observed.clear(); }
    }
  };
  const loader = createFamilyChartCardImageLoader({ container, runtime });
  loader.refresh();
  assert.equal(observed.size, 0, 'temporary initial transform must not load portraits');
  scale = 0.08;
  onZoomEnd();
  assert.equal(observed.size, 0);

  scale = 0.8;
  onZoomEnd();
  assert.equal(observed.size, 2);
  deliverIntersections(images.map(target => ({ target, isIntersecting: true })));
  assert.equal(visible.src, undefined, 'an intersection from the still tiny rendered overview must not load');
  assert.equal(outside.src, undefined);
  assert.equal(frames.size, 1);

  visibleCardWidth = 256;
  const [waitId, retry] = [...frames][0];
  frames.delete(waitId);
  retry(120);
  deliverIntersections([
    { target: visible, isIntersecting: true },
    { target: outside, isIntersecting: true }
  ]);
  assert.equal(visible.src, 'visible.webp');
  assert.equal(visible.dataset.chartImageSource, undefined);
  assert.equal(outside.src, undefined);
  assert.deepEqual([...observed], [outside]);

  outsideLeft = 190;
  onZoomEnd();
  deliverIntersections([{ target: outside, isIntersecting: true }]);
  assert.equal(outside.src, 'outside.webp');

  scale = 0.08;
  onZoomEnd();
  assert.equal(observed.size, 0);
  loader.destroy();
  assert.equal(onZoomEnd, null);
});

test('Zoom verwendet die bestehende Chart-Kamera und verändert keine Person oder Wurzel', () => {
  const calls = [];
  const canvas = { __zoomObj: { scaleBy: () => {} } };
  const selection = { interrupt() { return this; }, call(...args) { calls.push(args); } };
  const runtime = { d3: { zoomTransform: () => ({ k: 0.5 }), select: element => { assert.equal(element, canvas); return selection; } } };
  assert.equal(changeFamilyChartZoom({ querySelector: () => canvas }, runtime, 1.3), true);
  assert.equal(calls[0][1], 1.3);
  assert.equal(changeFamilyChartZoom({ querySelector: () => canvas }, runtime, -1), false);
});

test('Einpassen und Gesamtansicht verwenden den bestehenden Baum ohne neuen Layoutlauf', () => {
  const treeDimensions = { width: 1100, height: 800, x_off: 100, y_off: 50 };
  const viewport = { width: 660, height: 500 };
  const svg = { parentNode: { __zoomObj: {} }, getBoundingClientRect: () => viewport };
  const container = {
    classList: { add() {}, remove() {} },
    addEventListener() {}, removeEventListener() {}, replaceChildren() {},
    querySelector: selector => selector === 'svg.main_svg' ? svg : null,
    querySelectorAll: () => []
  };
  const treeUpdates = [];
  const mainUpdates = [];
  const fits = [];
  const runtime = {
    d3: {},
    f3: {
      createChart: () => ({
        store: { getTree: () => ({ dim: treeDimensions }) },
        updateMainId: id => mainUpdates.push(id),
        updateTree: options => treeUpdates.push(options)
      }),
      handlers: { treeFit: options => fits.push(options) }
    }
  };
  const session = createFamilyChartSession({ container, runtime, family: { persons: [{ id: 'a', name: 'Alwen' }] } });
  session.fit();
  assert.equal(session.reset(), true);
  assert.equal(treeUpdates.length, 1);
  assert.deepEqual(mainUpdates, [session.getState().rootPersonId]);
  assert.equal(fits.length, 2);
  assert.deepEqual(fits[0], { svg, svg_dim: viewport, tree_dim: treeDimensions, transition_time: 260 });

  delete runtime.f3.handlers.treeFit;
  session.fit();
  assert.deepEqual(treeUpdates[1], { initial: false, tree_position: 'fit' });
  session.destroy();
});

test('Beziehungsmarkierung bündelt Zeigerwechsel und reagiert sofort auf Tastaturfokus', () => {
  const listeners = new Map();
  const scheduled = new Map();
  let frameId = 0;
  let queries = 0;
  function makeCard(id) {
    const classes = new Set();
    return {
      classes,
      __data__: { data: { id } },
      closest(selector) { return selector === '.card_cont' ? this : null; },
      classList: { toggle: (name, value) => value ? classes.add(name) : classes.delete(name) }
    };
  }
  const cards = ['a', 'b'].map(makeCard);
  const container = {
    classList: { toggle() {} },
    addEventListener: (type, listener) => listeners.set(type, listener),
    removeEventListener: type => listeners.delete(type),
    contains: target => cards.includes(target),
    querySelectorAll(selector) {
      queries += 1;
      return selector === '.card_cont' ? cards : [];
    }
  };
  const focus = createFamilyChartRelationshipFocus({
    container,
    scheduleFrame(callback) {
      scheduled.set(++frameId, callback);
      return frameId;
    },
    cancelFrame: id => scheduled.delete(id)
  });

  focus.refresh();
  listeners.get('pointerover')({ target: cards[0] });
  listeners.get('pointerout')({ relatedTarget: cards[1] });
  listeners.get('pointerover')({ target: cards[1] });
  assert.equal(queries, 0);
  assert.equal(scheduled.size, 1);
  const runFrame = scheduled.get(1);
  scheduled.clear();
  runFrame();
  assert.equal(cards[0].classes.has('is-relationship-origin'), false);
  assert.equal(cards[1].classes.has('is-relationship-origin'), true);
  assert.equal(queries, 3);

  listeners.get('pointerover')({ target: cards[0] });
  listeners.get('focusin')({ target: cards[0] });
  assert.equal(scheduled.size, 0);
  assert.equal(cards[0].classes.has('is-relationship-origin'), true);

  listeners.get('pointerout')({ relatedTarget: null });
  focus.destroy();
  assert.equal(scheduled.size, 0);
  assert.equal(cards[0].classes.has('is-relationship-origin'), false);
});

test('Vor einem Bibliotheksupdate verlassen nur die eigenen Zusatzlinien den nativen Daten-Join', () => {
  const extra = { removed: false, remove() { this.removed = true; } };
  const native = { dataset: {}, removed: false, remove() { this.removed = true; } };
  const container = {
    dataset: {},
    querySelectorAll(selector) {
      if (selector === '.aleria-extra-link, .aleria-line-junction') return [extra];
      if (selector.includes('path.link:not')) return [native];
      return [];
    }
  };
  const renderer = createFamilyChartLinkRenderer({ container, resolveMetadata: () => null });
  renderer.prepareUpdate();
  assert.equal(extra.removed, true);
  assert.equal(native.removed, false);
  renderer.destroy();
});

test('Viele benannte Fernpartner bekommen Platz über der nächsten Generation, ohne die Zweige auseinanderzuziehen', () => {
  const core = { x: 0, y: 0, data: { id: 'core' } };
  const partners = [1, 2, 3, 4, 5].map(index => ({ x: index * 2000, y: 0, data: { id: `partner-${index}` } }));
  const child = { x: 0, y: 326, data: { id: 'child' } };
  const tree = { data: [core, ...partners, child] };
  const family = { partnerships: partners.map(partner => ({ participantIds: ['core', partner.data.id], type: 'affair' })) };
  const reservations = applyFamilyChartReferenceSpacing({ tree, family });
  assert.equal(reservations.length, 1);
  assert.equal(core.y, 0);
  assert.ok(child.y > 326);
  assert.equal(child.x, 0);
  const references = planFamilyChartConnectionReferences({ partnerships: partners.map(partner => pair(core, partner, { firstId: 'core', secondId: partner.data.id })), cardPositions: new Map() });
  const lastBadge = Math.max(...references.flatMap(reference => reference.badges).filter(badge => badge.personId === 'core').map(badge => badge.exit.y));
  assert.ok(child.y - 106.5 >= lastBadge + 16);
});

test('Auslaufende Linien werden anhand ihrer konkreten Hierarchieknoten erkannt, auch bei gleichen Personen-IDs', () => {
  const parent = { data: { id: 'parent' } }, child = { data: { id: 'child' } };
  const nodes = new Set([parent, child]);
  assert.equal(isFamilyChartNativeLinkActive({ source: [parent, parent], target: child }, nodes), true);
  assert.equal(isFamilyChartNativeLinkActive({ source: { data: { id: 'parent' } }, target: child }, nodes), false);
});
