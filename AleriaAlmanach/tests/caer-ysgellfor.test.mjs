import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';
import { buildYsgellforMap } from '../../Karten/modules/caer-ysgellfor/ysgellfor-map.mjs';
import { GWENITHEN_FAMILY, GWENITHEN_LOCALITY, GWENITHEN_LOCAL_PERSONS } from '../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { YSGELLFOR_ANIMALS, ysgellforAnimalsForScene } from '../modules/caer-ysgellfor/ysgellfor-animals.mjs';
import { YSGELLFOR_ASSIGNED_SERVICES, YSGELLFOR_MILITARY_INVESTIGATOR } from '../modules/caer-ysgellfor/ysgellfor-assigned-services.mjs';
import { YSGELLFOR_ARREST_RESIDENTS, YSGELLFOR_CASTLE_STAFF } from '../modules/caer-ysgellfor/ysgellfor-castle-staff.mjs';
import { buildYsgellforRegistrations, YSGELLFOR_SECTION_PATH } from '../modules/caer-ysgellfor/ysgellfor-modules.mjs';
import { YSGELLFOR_LOCAL_FIGURES, YSGELLFOR_STAFF } from '../modules/caer-ysgellfor/ysgellfor-people.mjs';
import { ysgellforSceneDestination, YSGELLFOR_MAP, YSGELLFOR_SCENES } from '../modules/caer-ysgellfor/ysgellfor-scenes.mjs';

const registrations = buildYsgellforRegistrations();
const entries = registrations.map(registration => registration.entry);
const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('the built archive contains one Caer Ysgellfor category and its eight buildings', async () => {
  const generated = await read('../modules/caer-ysgellfor/ysgellfor-data.js');
  assert.match(await read('../AleriaAlmanach.html'), /<script src="\.\/modules\/caer-ysgellfor\/ysgellfor-data\.js\?/);
  const context = vm.createContext({ SECTIONS: [] });
  vm.runInContext(generated, context);
  vm.runInContext(generated, context);
  const [section] = structuredClone(context.SECTIONS);
  assert.equal(context.SECTIONS.length, 1);
  assert.deepEqual(section.path, YSGELLFOR_SECTION_PATH);
  assert.equal(section.tab, 'Völker & Kulturen');
  assert.deepEqual(section.entries, entries);
  assert.equal(entries.length, 8);
});

test('castle starts with the interactive map and every building has one local hierarchy', () => {
  assert.equal(entries[0].pages[0].mapTemplatePage, true);
  assert.equal(entries[0].pages[0].mapTemplate.tabs[0].imageLink, YSGELLFOR_MAP);
  assert(entries.every(entry => entry.pages.filter(page => page.hierarchyPage).length === 1));
  const castle = entries[0].pages.find(page => page.hierarchyPage).hierarchy;
  const officeRows = castle.trees.find(tree => tree.id === 'verwaltung').levels;
  assert.deepEqual(officeRows[1].nodes.map(person => person.title), ['Angharad', 'Rhiwallon Ysgellfor']);
  assert.equal(castle.trees[0].levels[0].nodes[0].title, 'Rhydric Argall');
});

test('one family directory in the main module separates four households and five locally posted individuals', async () => {
  const allPages = entries.flatMap(entry => entry.pages);
  assert(!allPages.some(page => page.familyTreePage || page.familyTree));
  const overviews = allPages.filter(page => page.commentThreadKey === 'familien');
  assert.equal(overviews.length, 1);
  const [overview] = overviews;
  assert(entries[0].pages.includes(overview));
  assert.equal(overview.familyDirectoryPage, true);
  const ids = [];
  for (const { name, description, image, href } of overview.familyDirectory.families) {
    assert(name && description && image);
    const target = new URL(href, 'https://aleria.example/AleriaAlmanach/AleriaAlmanach.html');
    assert.equal(decodeURIComponent(target.pathname), '/Stammbäume/Stammbaum.html');
    assert.equal(target.searchParams.get('mode'), 'view');
    assert.equal(target.searchParams.has('embed'), false);
    await access(new URL(image.startsWith('/') ? '../..' + image : '../' + image, import.meta.url));
    ids.push(target.searchParams.get('family'));
  }
  assert.deepEqual(ids, ['haus-ysgellfor', 'haus-maesren', 'haus-gwenithen', 'haus-argall']);
  const postings = overview.familyDirectory.postings;
  assert.deepEqual(postings.map(person => person.name), [
    'Selydr Myrgath', 'Aerwych Brândyddyn', 'Gweirlun Brândyddyn', 'Talyfer Gwyllach', 'Helygae Swyll'
  ]);
  for (const { role, image, href } of postings) {
    assert(role && image);
    const target = new URL(href, 'https://aleria.example');
    assert.equal(target.pathname, '/AleriaAlmanach/AleriaAlmanach.html');
    assert(entries[0].sessionCast.includes(target.searchParams.get('character')));
    await access(new URL('../..' + image, import.meta.url));
  }
});

test('the innkeeper crest and local family tree identify the same residents on the map and in the inn', () => {
  const { state } = buildYsgellforMap();
  const inn = state.pins.find(pin => pin.id === 'ysgellfor-aehrengarbe-schankstube');
  const innEntry = entries.find(entry => entry.id === 'caer-ysgellfor-herberge');
  const rootFamilyId = GWENITHEN_FAMILY.document.id;
  assert.equal(inn.crest, GWENITHEN_LOCALITY.emblem);
  assert.equal(inn.crest, GWENITHEN_FAMILY.document.emblem);
  assert.deepEqual(inn.residentFamilyIds, [rootFamilyId]);
  assert.equal(new URL(inn.crestLink, 'https://aleria.example').searchParams.get('family'), rootFamilyId);
  assert(GWENITHEN_LOCAL_PERSONS.every(person => innEntry.sessionCast.includes(person.worldPersonId)));
  const mother = GWENITHEN_LOCAL_PERSONS.find(person => person.id === 'aderys-gwenithen');
  const siblings = GWENITHEN_LOCAL_PERSONS.filter(person => person.id !== mother.id);
  const father = GWENITHEN_FAMILY.persons.find(person => person.id === 'vater-gwenithen');
  assert.equal(mother.familyRole, 'core');
  assert.equal(father.familyRole, 'married');
  assert.equal(father.worldPersonId, 'person--haus-gwenithen--vater-gwenithen');
  assert.deepEqual(GWENITHEN_FAMILY.timeJumps[0].childIds, [mother.id]);
  const children = GWENITHEN_FAMILY.parentages.filter(parentage => parentage.parentIds.includes(mother.id));
  assert.deepEqual(children.map(parentage => parentage.childId).sort(), siblings.map(person => person.id).sort());
});

test('Maesrens Reisebedarf uses its own scene, service roster and goods register', () => {
  const store = entries.find(entry => entry.id === 'caer-ysgellfor-kraemerladen');
  assert.equal(store.title, 'Maesrens Reisebedarf');
  assert.equal(store.pages.filter(page => page.tradeCatalogPage).length, 1);
  assert.equal(store.pages.find(page => page.tradeCatalogPage).tradeCatalog.items.length, 8);
  const [scene] = store.pages.filter(page => page.sessionPage);
  assert.equal(scene.commentThreadKey, 'caer-ysgellfor-maesren-kraemerladen');
  assert.deepEqual(scene.sessionCast, ['anwen', 'rhufan', 'tegan'].map(firstName => `person--haus-maesren--${firstName}-maesren`));
});

test('the castle places its officers, six arms staff and twenty local guards in the requested rows', () => {
  const castle = entries[0].pages.find(page => page.hierarchyPage).hierarchy;
  assert.deepEqual(castle.trees[0].levels[1].nodes.map(person => person.title), ['Aelwyn', 'Cefin', 'Maeron']);
  const arms = castle.trees.find(tree => tree.id === 'waffenknechte').levels[0];
  const watch = castle.trees.find(tree => tree.id === 'ortswache').levels;
  const guards = watch.flatMap(row => row.nodes);
  assert.equal(arms.columns, 3);
  assert.equal(arms.nodes.length, 6);
  assert.equal(new Set(arms.nodes.map(node => node.portrait)).size, 6);
  assert.deepEqual(watch.map(row => [row.columns, row.nodes.length]), [[5, 5], [5, 5], [5, 5], [5, 5]]);
  assert.deepEqual(watch.map(row => row.label), ['Frühdienst', 'Tagesdienst', 'Spätdienst', 'Nachtdienst']);
  for (const row of watch.slice(1)) {
    assert.deepEqual(row.nodes.map(node => node.title), ['Torwache Südwest', 'Torwache Nordost', 'Burghofwache', 'Straßenstreife', 'Meldedienst']);
  }
  assert.equal(guards.length, 20);
  assert(guards.every(node => node.portrait.endsWith('/ortswache-silhouette.webp')));
  assert.deepEqual(guards.filter(node => node.text.includes('Zur Figurenakte')).map(node => node.title), ['Nerys', 'Idwal']);
  for (const key of ['nerys', 'idwal']) assert(YSGELLFOR_STAFF.find(person => person.key === key).portrait.endsWith(`/${key}.webp`));
});

test('local workshops and yards distinguish on-site staff, contracted help and trade links', () => {
  for (const [location, treeId, role, resident] of [
    ['schmiede', 'werkstatt', 'Hofhilfe', 'celyn'],
    ['vorratshof', 'annahme-lager', 'Ladehilfe', 'briallen'],
    ['ackerhof', 'hofbetrieb', 'Erntehilfe', 'guto'],
    ['viehhof', 'hofbetrieb', 'Stallhilfe', 'mair']
  ]) {
    const entry = entries.find(entry => entry.id === `caer-ysgellfor-${location}`);
    const tree = entry.pages.find(page => page.hierarchyPage).hierarchy.trees.find(tree => tree.id === treeId);
    const staff = tree.levels.flatMap(level => level.nodes);
    assert(staff.find(member => member.title === role && !member.text.includes('Zur Figurenakte')));
    assert(staff.find(member => member.id === `${location}-${resident}` && member.text.includes('Zur Figurenakte')));
    assert(entry.sessionCast.includes(`caer-ysgellfor-${resident}`));
  }
  const inn = entries.find(entry => entry.id === 'caer-ysgellfor-herberge');
  assert.match(inn.pages.find(page => page.commentThreadKey === 'ueberblick').description, /\?entry=marchwern-gestuet/);
});

test('the Ährengarbe has a household of three and two paid employees', async () => {
  const inn = entries.find(({ id }) => id === 'caer-ysgellfor-herberge');
  const actorIds = keys => keys.map(key => `caer-ysgellfor-${key}`);
  assert.deepEqual(inn.sessionCast, actorIds(['sioned', 'rhunedd', 'aderys', 'ifan', 'llinos']));
  const [family, employees] = inn.pages.find(page => page.hierarchyPage).hierarchy.trees;
  assert.equal(family.id, 'betrieb');
  assert.equal(employees.parentTreeId, family.id);
  assert.deepEqual(family.levels.flatMap(level => level.nodes.map(node => node.title)),
    ['Sioned Gwenithen', 'Rhunedd Gwenithen', 'Aderys Gwenithen']);
  assert.deepEqual(employees.levels.flatMap(level => level.nodes.map(node => node.title)), ['Ifan', 'Llinos']);
  assert.deepEqual(inn.pages.filter(page => page.sessionPage).map(page => [page.commentThreadKey, page.sessionCast]), [
    ['caer-ysgellfor-aehrengarbe-schankstube', actorIds(['sioned', 'rhunedd', 'llinos'])],
    ['caer-ysgellfor-aehrengarbe-gaestekammer', actorIds(['rhunedd', 'aderys', 'llinos'])],
    ['caer-ysgellfor-aehrengarbe-stallhof', actorIds(['ifan', 'rhunedd'])]
  ]);
  for (const member of [...family.levels, ...employees.levels].flatMap(level => level.nodes)) {
    await access(new URL('../..' + member.portrait, import.meta.url));
  }
});

test('the lower castle ranks use Rheunwaith names and appear in their work scenes under the existing offices', async () => {
  const names = vm.createContext({});
  vm.runInContext(await read('../modules/name-list/name-list-data.js') + '\nglobalThis.rheunwaith = createRheunwaithNameListData();', names);
  const castle = entries[0].pages.find(page => page.hierarchyPage).hierarchy;
  assert.equal(castle.trees.length, 9);
  const assignments = [
    ['verwaltung', 'obrigkeit', ['iwrwyn', 'rhewella', 'helban']],
    ['haushalt', 'obrigkeit', ['neryn', 'perdwen', 'brenor', 'kyrban', 'cyror']],
    ['kapelle', 'obrigkeit', ['abaelen', 'neddyr', 'saithen', 'kyror', 'uwchban']],
    ['burgdienst', 'ortswache', ['firric', 'abaelor', 'oeneth']]
  ];
  const keys = new Set(YSGELLFOR_CASTLE_STAFF.map(([key]) => 'burg-' + key));
  for (const [treeId, parentTreeId, people] of assignments) {
    const tree = castle.trees.find(candidate => candidate.id === treeId);
    assert.equal(tree.parentTreeId, parentTreeId);
    assert.deepEqual(tree.levels.flatMap(level => level.nodes).map(node => node.id).filter(id => keys.has(id)), people.map(key => 'burg-' + key));
  }
  const active = new Set(YSGELLFOR_SCENES.burg.flatMap(scene => scene.people));
  assert.equal(YSGELLFOR_CASTLE_STAFF.length, 16);
  for (const [key, name, , , gender] of YSGELLFOR_CASTLE_STAFF) {
    assert(names.rheunwaith.groups[gender === 'weiblich' ? 1 : 0].names.includes(name), name);
    assert(active.has(key), key);
  }
});

test('the butcher works with the kitchen and hunter, while the two Aldrimar residents only appear in the arrest', () => {
  const { burg } = YSGELLFOR_SCENES;
  const butcher = burg.find(scene => scene.id === 'burgmetzgerei');
  assert.deepEqual(butcher.people, ['brenor', 'kyrban', 'cyror', 'tegid', 'eluned']);
  const castle = entries[0];
  for (const [key, , , age, , , , origin] of YSGELLFOR_ARREST_RESIDENTS) {
    assert.equal(origin, 'Aldrimar');
    assert(age >= 18);
    assert.deepEqual(burg.filter(scene => scene.people.includes(key)).map(scene => scene.id), ['burgarrest']);
    assert(!castle.sessionCast.includes('caer-ysgellfor-' + key));
    assert(!YSGELLFOR_STAFF.some(person => person.key === key));
  }
});

test('the kitchen and chapel have separate hierarchy tabs with no shared staff', () => {
  const castle = entries[0].pages.find(page => page.hierarchyPage).hierarchy;
  const kitchen = castle.trees.find(tree => tree.id === 'haushalt');
  const chapel = castle.trees.find(tree => tree.id === 'kapelle');
  assert.equal(kitchen.label, 'Burgküche und Metzgerei');
  assert.equal(chapel.label, 'Burgkapelle');
  const names = tree => tree.levels.map(level => level.nodes.map(person => person.title));
  assert.deepEqual(names(kitchen), [['Eluned'], ['Neryn', 'Perdwen'], ['Brenor'], ['Kyrban', 'Cyror']]);
  assert.deepEqual(names(chapel), [['Abaelen'], ['Neddyr', 'Saithen'], ['Kyror', 'Uwchban']]);
  assert.match(chapel.levels[0].nodes[0].text, /blind.*aufrecht/);
  assert.equal(YSGELLFOR_STAFF.find(person => person.key === 'abaelen').age, 96);
  assert.deepEqual(YSGELLFOR_SCENES.burg.find(scene => scene.id === 'burgkapelle').people, ['abaelen', 'neddyr', 'saithen']);
  assert.deepEqual(YSGELLFOR_SCENES.burg.find(scene => scene.id === 'burggrabfeld').people, ['kyror', 'uwchban', 'neddyr', 'saithen']);
});

test('the investigators and envoy reuse existing identities and keep their distinct reporting lines', () => {
  const burg = entries[0];
  const castle = burg.pages.find(page => page.hierarchyPage).hierarchy;
  const investigation = castle.trees.find(tree => tree.id === 'ermittlungen');
  assert.equal(investigation.parentTreeId, 'obrigkeit');
  assert.match(investigation.levels[0].label, /Hauptmann Rhydric Argall/);
  assert.match(investigation.levels[1].label, /Brenric Coeddu/);
  assert.equal(investigation.levels[1].startsGroup, true);
  const military = YSGELLFOR_MILITARY_INVESTIGATOR;
  assert.equal(investigation.levels[1].nodes[0].title, military.name);
  const watchHouse = burg.pages.find(page => page.commentThreadKey === 'caer-ysgellfor-wachstube');
  assert(watchHouse.sessionCast.includes(military.worldPersonId));
  assert(watchHouse.sessionIntro.includes(military.name));
  assert(!burg.sessionCast.includes('jTzoT0bqb2lfmslJ05FJ'));
  assert(!burg.pages.some(page => page.sessionCast?.includes('jTzoT0bqb2lfmslJ05FJ')));
  const familyOverview = burg.pages.find(page => page.commentThreadKey === 'familien');
  const militaryPosting = familyOverview.familyDirectory.postings.find(person => person.name === military.name);
  assert.equal(militaryPosting.role, military.title);
  assert.equal(militaryPosting.image, military.portrait);
  assert(militaryPosting.href.endsWith(`?character=${military.worldPersonId}`));
  const embassy = castle.trees.find(tree => tree.id === 'grenzgesandtschaft');
  assert.match(embassy.levels[0].label, /Gesandtschaftsmeisterin Neala Wyrm/);
  assert.equal(embassy.levels[0].nodes[0].title, 'Helygae Swyll');
  for (const person of YSGELLFOR_ASSIGNED_SERVICES) {
    assert(!YSGELLFOR_LOCAL_FIGURES.some(local => local.key === person.key));
    assert(entries[0].sessionCast.includes(person.profileId || person.worldPersonId));
  }
});

test('all six dogs have a hierarchy card and assigned scene links with their registered creature IDs', () => {
  const castle = entries[0].pages.find(page => page.hierarchyPage).hierarchy;
  const kennels = castle.trees.find(tree => tree.id === 'burgdienst');
  const animalRow = kennels.levels.at(-1);
  assert.equal(animalRow.startsGroup, true);
  assert.deepEqual(animalRow.nodes.map(node => node.id), YSGELLFOR_ANIMALS.map(animal => animal.id));
  for (const animal of YSGELLFOR_ANIMALS) {
    for (const sceneId of animal.sceneIds) {
      const destination = ysgellforSceneDestination(sceneId);
      const page = entries.find(entry => entry.id === destination.entryId).pages.find(page => page.commentThreadKey === destination.commentThreadKey);
      assert(page.sessionCast.includes(animal.id));
      assert(page.sessionIntro.includes(`?creature=${animal.id}`));
    }
  }
});

test('all scene links resolve the same page and thread as the normal comment router', async () => {
  const context = vm.createContext({});
  vm.runInContext(await read('../modules/comments/comments-routing.js'), context);
  const scenes = Object.values(YSGELLFOR_SCENES).flat();
  assert.equal(scenes.length, 29);
  assert.equal(new Set(scenes.map(scene => scene.id)).size, scenes.length);
  for (const scene of scenes) {
    const destination = ysgellforSceneDestination(scene.id);
    const entry = entries.find(entry => entry.id === destination.entryId);
    const index = entry.pages.findIndex(page => page.commentThreadKey === destination.commentThreadKey);
    assert(index >= 0, scene.id);
    assert.equal(context.getCommentThreadForPage(entry.pages[index], entry, index).threadId, destination.threadId);
    const url = new URL(destination.href, 'https://aleria.example');
    assert.equal(url.searchParams.get('entry'), entry.id);
    assert.equal(url.searchParams.get('thread'), destination.threadId);
    assert.equal(entry.pages[index].sessionCast.length, scene.people.length + ysgellforAnimalsForScene(scene.id).length);
    assert.match(entry.pages[index].image, new RegExp(`/scenes/${scene.id}\\.webp$`));
  }
});

test('every scene actor resolves locally and residents with one name stay separate from genealogies', async () => {
  const { characters } = JSON.parse(await read('../../CharakterDatenbank/generated/characters.snapshot.json'));
  const figures = new Map(characters.map(person => [person.id, person]));
  const animals = new Set(YSGELLFOR_ANIMALS.map(animal => animal.id));
  const actorIds = new Set(entries.flatMap(entry => entry.pages.flatMap(page => page.sessionCast || [])).filter(id => !animals.has(id)));
  for (const id of actorIds) assert(figures.has(id), id);
  for (const { worldPersonId, name, familyId } of YSGELLFOR_LOCAL_FIGURES) {
    const character = figures.get(worldPersonId);
    assert.equal(character.name, name);
    assert.equal(character.localRecord.authoredFeature, 'caer-ysgellfor');
    assert.deepEqual(character.genealogy.sources.map(source => source.familyId), familyId ? [familyId] : []);
  }
  for (const person of YSGELLFOR_ASSIGNED_SERVICES) {
    const figure = figures.get(person.profileId || person.worldPersonId);
    assert.equal(figure.name, person.name);
    assert.notEqual(figure.localRecord.authoredFeature, 'caer-ysgellfor');
  }
  for (const id of ['person--haus-myrgath--selydr-myrgath', 'person--haus-brandyddyn--aerwych-brandyddyn']) {
    assert(actorIds.has(id));
    assert.notEqual(figures.get(id).localRecord.authoredFeature, 'caer-ysgellfor');
  }
});
