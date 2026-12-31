import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';
import { isAuthoringArchive } from '../../netlify/build/publication-policy.mjs';
import { buildShipRegistrations, shipEdition } from '../modules/bordorte/bordorte-module.mjs';
import { crewOf } from '../modules/bordorte/besatzung.mjs';
import { buildArianShipHierarchy } from '../modules/group-adventures/anaraut-content.mjs';
import { buildTiefenwyrmRegistrations } from '../modules/tiefenwyrm/tiefenwyrm-module.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const readJSON = async file => JSON.parse(await read(file));
const docs = 'docs/art/bordorte-20261230/';
const modulesOf = rows => rows.filter(row => row.entry).map(row => row.entry);
const digest = async path => createHash('sha256').update(await readFile(new URL('../' + path, root))).digest('hex');
const projectPath = src => src.replace(/^\.\//, 'AleriaAlmanach/');
const ships = [
  { id: 'leere-flasche', title: 'Die Leere Flasche', pages: [3, 1, 3, 4, 2], people: 18 },
  { id: 'arians-schiff', title: 'Adroddwr Straeon', pages: [3, 1, 2, 3, 2], people: 5 },
  { id: 'seebaer', title: 'Der Seebär', pages: [3, 1, 3, 4, 2], people: 28 }
].map(ship => {
  const entries = modulesOf(buildShipRegistrations(ship.id));
  const [book, ...decks] = entries;
  const scenes = decks.flatMap(entry => entry.pages.map(page => ({
    page, thread: `${entry.id}::session:${page.commentThreadKey}`
  })));
  return { ...ship, entries, book, decks, scenes };
});

test('Alle vier Schiffe teilen eine Registerwurzel und wiederholtes Laden erhält alle Einträge', async () => {
  const sections = [];
  const scripts = await Promise.all(['tiefenwyrm', 'bordorte'].map(key => read(`modules/${key}/${key}-data.js`)));
  const context = vm.createContext({ SECTIONS: sections });
  for (const script of [...scripts, ...scripts]) vm.runInContext(script, context);
  const [mobile, shipsRoot, ...folders] = structuredClone(sections);
  assert.deepEqual([mobile.path, shipsRoot.path], [['Mobile Orte'], ['Mobile Orte', 'Schiff']]);
  assert.ok(sections.every(section => section.tab === 'Völker & Kulturen' && section.iconUrl && !section.placeHref));
  assert.equal(mobile.entries.length + shipsRoot.entries.length, 0);
  assert.equal(folders.length, 4);
  const all = [...ships, { title: 'Tiefenwyrm', entries: modulesOf(buildTiefenwyrmRegistrations()) }];
  for (const { title, entries } of all) {
    const folder = folders.find(section => section.key === title);
    assert.deepEqual(folder?.path, [...shipsRoot.path, title]);
    assert.deepEqual(folder.entries, entries);
  }
  assert.match(await read('AleriaAlmanach.html'), /src="\.\/modules\/bordorte\/bordorte-data\.js\?/);
});

test('Adroddwr Straeon erhält alte Ordnerlinks, gespeicherte Unterordner und alle Szenenkennungen', async () => {
  const { title, entries } = ships.find(ship => ship.id === 'arians-schiff');
  const oldFolder = (await readJSON(docs + 'arians-schiff/module-import-20261230.json')).customSections.at(-1);
  const keys = items => items.map(entry => [entry.id, ...entry.pages.map(page => page.commentThreadKey)]);
  assert.deepEqual(keys(entries), keys(oldFolder.entries));
  const saved = { ...oldFolder, nodeId: 'original-ship', entries: [{ id: 'eigene-notizen' }] };
  const priorPath = ['Mobile Orte', 'Schiff', 'Adroddwr straeon'];
  const savedChild = { tab: oldFolder.tab, key: 'Reisen', path: [...priorPath, 'Reisen'],
    nodeId: 'prior-child', entries: [{ id: 'bordtagebuch' }] };
  const context = vm.createContext({
    SECTIONS: [saved, savedChild], window: { addEventListener() {} }, normalizeSearchText: text => text.toLowerCase(),
    getModuleNodePathParts: id => id === savedChild.nodeId ? savedChild.path : oldFolder.path,
    findModuleSectionNodeById: () => ({ title: oldFolder.key })
  });
  for (const script of ['core/app-core', 'archive/archive-register-split', 'bordorte/bordorte-data']) {
    vm.runInContext(await read('modules/' + script + '.js'), context);
  }
  const api = vm.runInContext('AleriaArchiveRegisterSplit', context);
  const path = ['Mobile Orte', 'Schiff', title];
  assert.deepEqual(Array.from(api.resolvePath('Spielbereich', oldFolder.path)), path);
  assert.deepEqual(Array.from(api.resolvePath('Spielbereich', [...oldFolder.path, 'Reisen'])), [...path, 'Reisen']);
  assert.deepEqual(Array.from(api.resolvePath('Spielbereich', priorPath)), path);
  assert.deepEqual(Array.from(api.resolvePath('Spielbereich', savedChild.path)), [...path, 'Reisen']);
  const projected = api.projectSections(context.SECTIONS);
  const display = projected.find(section => api.getStoredSection(section) === saved);
  const child = projected.find(section => api.getStoredSection(section) === savedChild);
  assert.deepEqual(Array.from(context.getSectionPathParts(child)), [...path, 'Reisen']);
  assert.equal(child.entries[0].id, 'bordtagebuch');
  assert.deepEqual(savedChild.path, [...priorPath, 'Reisen']);
  assert.deepEqual(Array.from(context.getSectionPathParts(display)), path);
  assert.equal(context.getSectionLeafLabel(display), title);
  assert.equal(display.entries[0].id, 'eigene-notizen');
  assert.equal(context.getSectionLeafLabel(saved), 'Arians Schiff');
});

test('Alle 15 Einzelpakete und drei Schiffsimporte entsprechen den eingebauten Modulen', async () => {
  for (const { id, title, entries } of ships) {
    const store = await readJSON(docs + id + '/module-import.json');
    const folder = store.customSections.at(-1);
    assert.deepEqual(folder.path, ['Mobile Orte', 'Schiff', title]);
    assert.deepEqual(folder.entries, entries);
    const { edition, exportedAt } = shipEdition(id);
    for (const entry of entries) {
      const file = `../Charakter Archiv Exporte/Module/Bordorte/${edition}/${entry.id}-${edition}.json`;
      const bundle = await readJSON(file);
      assert.equal(bundle.type, 'aleria-module-package');
      assert.equal(bundle.exportedAt, exportedAt);
      assert.deepEqual(bundle.module.section.path, folder.path);
      assert.deepEqual(bundle.module.entry, entry);
    }
  }
});

function destinations(html, bookId) {
  return [...html.matchAll(/href="([^"]+)"/g)].map(([, href]) => {
    const { searchParams } = new URL(href.replaceAll('&amp;', '&'), 'https://aleria.invalid/');
    const thread = searchParams.get('thread');
    assert.equal(searchParams.get('entry'), thread ? thread.split('::')[0] : bookId, href);
    return thread;
  });
}

test('Nur belegte Figurenakten sind verknüpft und alle 51 Menschen haben lokale Porträts', async () => {
  const { records } = await readJSON('../CharakterDatenbank/registry.json');
  const registry = new Map(records.map(row => [row.firestoreDocumentId, row.name]));
  const members = ships.flatMap(ship => crewOf(ship.id).members);
  assert.equal(members.length, 51);
  assert.equal(members.filter(member => member.characterId).length, 2);
  for (const { name, characterId, portrait } of members) {
    if (characterId) assert.equal(registry.get(characterId), name);
    assert.match(portrait, /^(?:\.\.)?\/(?:AleriaAlmanach|Stammbäume)\//);
    const file = await stat(new URL(portrait.startsWith('/') ? '..' + portrait : portrait, root));
    assert.ok(file.isFile() && file.size, name);
  }
});

for (const { id, title, entries, book, decks, scenes, pages, people } of ships) {
  test(title + ' hat ein zusammenhängendes Oberdeck und durchgehend beidseitige Wege', () => {
    const suffixes = ['', '-oberdeck', '-kajueten', '-zwischendeck', '-unterraum'];
    assert.deepEqual(entries.map(entry => entry.id), suffixes.map(suffix => id + suffix));
    assert.deepEqual(entries.map(entry => entry.pages.length), pages);
    assert.deepEqual(book.pages.map(page => page.commentThreadKey), ['deckplan', 'kojenplan', 'mannschaft']);
    assert.ok(book.pages.every(page => page.enableComments === false && !page.sessionPage));
    const [upper] = decks[0].pages;
    assert.equal(upper.commentThreadKey, 'oberdeck');
    assert.ok(upper.imageTabLabel);
    assert.ok(scenes.every(({ page }) => page === upper || !page.imageTabs?.length));
    assert.deepEqual(upper.imageTabs.map(tab => tab.label), ['Krähennest', id === 'seebaer' ? 'Steuerstand' : 'Fallreep']);
    const routes = new Map();
    for (const { page, thread } of scenes) {
      assert.ok(page.sessionPage && page.sessionLocation.includes(title) && page.enableComments, thread);
      assert.ok(page.sessionHint && page.sessionEmptyText && page.commentThreadKey, thread);
      const links = destinations(page.sessionIntro, id);
      assert.equal(links.filter(link => link === null).length, 1, 'Rückweg zum Deckplan ' + thread);
      assert.equal(new Set(links).size, links.length, 'Doppelter Weg ' + thread);
      assert.ok(!links.includes(thread), thread);
      routes.set(thread, links.filter(Boolean));
    }
    assert.equal(routes.size, scenes.length);
    assert.deepEqual(destinations(book.pages[0].sceneBlocks.map(block => block.text).join(''), id), [...routes.keys()]);
    const reached = new Set([id + '-oberdeck::session:oberdeck']);
    for (const here of reached) for (const there of routes.get(here)) {
      assert.ok(routes.get(there)?.includes(here), here + ' ↔ ' + there);
      reached.add(there);
    }
    assert.deepEqual(reached, new Set(routes.keys()));
  });

  test(title + ' besetzt jede Szene mit Personen aus der eigenen Mannschaft', async () => {
    const { members, hierarchyPage } = crewOf(id);
    assert.deepEqual(book.pages[2].hierarchy, hierarchyPage.hierarchy);
    assert.equal(members.length, people);
    const receipt = id === 'arians-schiff' ? await readJSON(docs + 'arians-schiff/besatzung-20261231.json')
      : (await readJSON(docs + 'besatzung.json')).ships.find(ship => ship.id === id);
    assert.deepEqual(members, receipt.members.map(({ name, role, portrait, characterId }) => ({ name, role, portrait, characterId })));
    const byName = new Map(members.map(member => [member.name, member]));
    const assigned = new Set();
    for (const { page, thread } of scenes) {
      const cast = page.sessionCastDetails ?? [];
      assert.deepEqual(page.sessionCast ?? [], cast.map(person => person.id), thread);
      const names = cast.map(({ id: actorId, role }) => {
        const member = members.find(person => actorId && person.characterId === actorId);
        assert.ok(member && member.role === role, thread + ' / ' + actorId);
        return member.name;
      });
      for (const guest of page.sessionGuests ?? []) {
        const member = byName.get(guest.name);
        assert.ok(member && !member.characterId, thread + ' / ' + guest.name);
        assert.deepEqual(guest, { name: member.name, role: member.role, portrait: member.portrait });
        names.push(guest.name);
      }
      assert.ok(names.length && new Set(names).size === names.length, thread);
      for (const name of names) {
        assert.ok(page.sessionIntro.includes(name), thread + ' / ' + name);
        assigned.add(name);
      }
    }
    assert.deepEqual(assigned, new Set(byName.keys()));
  });
}

test('Arians Schiffsbuch und Anarauts Gruppe zeigen dieselben fünf Stammbaumporträts und Posten', async () => {
  const { book } = ships.find(ship => ship.id === 'arians-schiff');
  const group = buildArianShipHierarchy();
  const crew = book.pages[2];
  assert.notEqual(group.commentThreadKey, crew.commentThreadKey);
  assert.deepEqual(group.hierarchy, crew.hierarchy);
  assert.notStrictEqual(group.hierarchy, crew.hierarchy);
  const { members } = await readJSON(docs + 'arians-schiff/besatzung-20261231.json');
  for (const { portrait, portraitSha256 } of members) {
    assert.equal(await digest(portrait.slice(3)), portraitSha256);
  }
  const nodes = crew.hierarchy.trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));
  assert.equal(nodes.filter(node => node.portrait).length, 5);
  assert.equal(nodes.find(node => node.title === 'Steuermann').subtitle, 'VAKANT');
  assert.ok(!nodes.some(node => node.title === 'Bordposten offen'));
});

test('Die Adroddwr Straeon hat Idwals 54 Einzelstellen mit 49 unabhängig besetzbaren Vakanzen', async () => {
  const [idwal] = modulesOf(buildTiefenwyrmRegistrations());
  const { hierarchyPage, members } = crewOf('arians-schiff');
  const { hierarchy } = hierarchyPage;
  const posts = tree => tree.levels.flatMap(level => level.nodes);
  const roles = tree => [tree.label, posts(tree).map(({ title }) =>
    title.replace('Schiffskapitänin', 'Schiffskapitän').replace('im Krähennest', 'auf dem Krähennest')).sort()];
  assert.deepEqual(hierarchy.trees.map(roles), idwal.pages[2].hierarchy.trees.slice(0, 3).map(roles));
  assert.deepEqual(hierarchy.trees.map(tree => posts(tree).length), [16, 16, 22]);
  assert.equal(members.length, 5);
  const sailors = data => data.trees.flatMap(posts).filter(node => node.title === 'Matrose');
  const row = sailors(hierarchy);
  assert.equal(new Set(row).size, 6);
  row[2].subtitle = 'Prüfperson';
  const context = vm.createContext({ document: { addEventListener() {} }, sanitizeImageSrc: String, sanitizeContentHtml: String });
  vm.runInContext(await read('modules/module-editor/module-editor-data.js'), context);
  const saved = structuredClone(context.sanitizeHierarchyData(JSON.parse(JSON.stringify(hierarchy))));
  assert.deepEqual(sailors(saved).map(node => node.subtitle), ['VAKANT', 'VAKANT', 'Prüfperson', 'VAKANT', 'VAKANT', 'VAKANT']);
  assert.equal(saved.trees.flatMap(posts).filter(node => node.subtitle === 'VAKANT').length, 48);
  assert.ok(sailors(buildArianShipHierarchy().hierarchy).every(node => node.subtitle === 'VAKANT'));
});

test('Kojenpläne führen zur richtigen Szene und lassen Arians Schiffsgröße offen', () => {
  const capacity = new Map([['leere-flasche', 50], ['seebaer', 60]]);
  for (const { id, book, scenes } of ships) {
    const [deck, quarters] = book.pages;
    const rooms = quarters.sceneBlocks.map(block => block.text);
    const links = destinations(rooms.join(''), id);
    assert.equal(new Set(links).size, rooms.length);
    for (const link of links) assert.ok(scenes.some(scene => scene.thread === link), link);
    for (const { name } of crewOf(id).members) {
      assert.equal(rooms.filter(room => room.includes(name)).length, 1, name);
    }
    if (capacity.has(id)) {
      const fixed = capacity.get(id);
      assert.deepEqual(quarters.stats.map(([, value]) => value), [String(fixed), '10 Hängematten', String(fixed + 10)]);
    } else {
      assert.doesNotMatch(JSON.stringify([deck.stats, quarters.stats]), /\d/);
      assert.doesNotMatch(rooms.join(''), /\d+ (?:Koje|Hängematte)/);
    }
  }
});

test('28 Szenen, sechs weitere Ansichten und drei Schiffsansichten haben eigene aktive Bilder', async () => {
  const { active, images } = await readJSON('assets/bordorte/manifest.json');
  assert.ok(isAuthoringArchive('AleriaAlmanach/assets/bordorte/manifest.json'));
  assert.ok(isAuthoringArchive('Charakter Archiv Exporte/Module/Bordorte/2026-12-31/arians-schiff-2026-12-31.json'));
  for (const { original, path } of images) {
    assert.ok(isAuthoringArchive(original), original);
    assert.equal(isAuthoringArchive(path), false, path);
  }
  const paths = new Map(active.map(item => [item.key, item.path]));
  const scenes = ships.flatMap(ship => ship.scenes);
  assert.equal(new Set(scenes.map(scene => scene.thread)).size, 28);
  const used = new Set();
  for (const { id, book, scenes } of ships) {
    const views = ['ausguck', id === 'seebaer' ? 'steuerstand' : 'fallreep'];
    const expected = [[id, book.image]];
    for (const { page } of scenes) {
      expected.push([id + '-' + page.commentThreadKey, page.image]);
      page.imageTabs?.forEach((tab, index) => expected.push([id + '-' + views[index], tab.image]));
    }
    for (const [key, src] of expected) {
      const path = projectPath(src);
      assert.equal(path, paths.get(key), key);
      const meta = images.find(item => item.path === path);
      assert.equal(meta.width * 1.5, meta.height, path);
      assert.equal(await digest(path), meta.sha256, path);
      used.add(path);
    }
  }
  assert.equal(used.size, 37);
  assert.deepEqual(used, new Set([...paths.values()].filter(path => path.includes('/scenes/'))));
});

test('Jedes Modul verwendet ein eigenes Sidebar-Icon und einen Ausschnitt seines Titelbilds', async () => {
  const script = await read('modules/archive/archive-scene-preview-art.js');
  const previews = vm.runInNewContext(script + '\nARCHIVE_SCENE_PREVIEW_ART');
  const { images } = await readJSON(docs + 'card-previews.json');
  const { active } = await readJSON('assets/bordorte/manifest.json');
  const thumbnails = await readJSON('modules/archive/thumbnails/manifest.json');
  const entries = ships.flatMap(ship => ship.entries);
  assert.equal(new Set(entries.map(entry => entry.previewImage)).size, 15);
  for (const entry of entries) {
    const key = 'sidebar-' + entry.id + (entry.pages[0].sessionPage ? '' : '-schiffsbuch');
    const icon = active.find(item => item.key === key);
    const thumb = thumbnails[entry.previewImage.replace('./modules/archive/', '')];
    assert.ok(icon && thumb, key);
    assert.equal(thumb.path, icon.path);
    assert.equal(await digest(icon.path), thumb.original, key);
    assert.equal(await digest(projectPath(entry.previewImage)), thumb.thumbnail, key);
    const crop = images.find(image => image.moduleId === entry.id);
    assert.equal(entry.image, entry.pages[0].image);
    assert.equal(crop.source, projectPath(entry.image));
    assert.equal(projectPath(previews[entry.id]), crop.target);
    assert.equal(await digest(crop.source), crop.sourceSha256);
    assert.equal(await digest(crop.target), crop.sha256);
  }
});
