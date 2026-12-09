import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { collectProjectFamilyPayloads } from '../tools/build-project-family-payloads.mjs';
import { createRegistryBrowserIndex, groupRegistryFamilies, registryPathKey, resolveRegistryLocation, searchRegistry } from '../assets/js/modules/family-registry/registry-browser-model.js';
import { renderRegistryContent, renderRegistryNavigation } from '../assets/js/modules/family-registry/registry-browser-view.js';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';
import { FAMILY_REGISTRY_FOLDERS } from '../assets/js/data/family-registry-folders.js';
import { listFamilyRecords, loadFamilyById, saveFamilyToLibrary } from '../assets/js/services/family-library.js';
import { buildProjectFamilyNavigationIndex, createLocalFamilyLinkResolver } from '../assets/js/modules/family-registry/family-navigation.js';
import { createProjectFamilyLinkResolver } from '../assets/js/modules/family-registry/project-family-payload.js';
import { loadProjectBrowsingCatalog, loadProjectLandingFacts } from '../assets/js/modules/family-registry/project-browsing-catalog.js';
import { createLatestLocalFamilySource } from '../assets/js/modules/family-sync/latest-local-family-source.js';
import { createLocalFamilyRepository } from '../assets/js/modules/family-sync/local-family-repository.js';
import { DRAFTS_STORAGE_KEY, hasLocalFamilyWork, persistFamily, saveFamilyRecord } from '../assets/js/services/family-persistence.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';
import { mergePublishedRegistryRecords } from '../assets/js/modules/family-registry/published-registry-merge.js';
import { normalizeFamily } from '../assets/js/domain/family-schema.js';
import { createEmptyFamily, createFamilyProfileDraft, createFoundingFamily } from '../assets/js/domain/family-factory.js';
import { getHouseRank, getHouseRankIcon, listHouseRanks } from '../assets/js/domain/house-profile.js';
import { assertValidHousePlacement } from '../assets/js/modules/family-registry/house-placement-policy.js';
import { collectBiographyPreviews } from '../assets/js/services/dashboard-bio-preview.js';
import { collectHouseFacts } from '../assets/js/services/dashboard-facts.js';
import { getRegistryAdditionDate } from '../assets/js/data/family-registry-additions.js';
import { FAMILY_TRIVIA, NEW_FAMILY_TRIVIA } from '../assets/js/data/family-trivia.js';

const record = (id, path, extra = {}) => ({ id, title: `Haus ${id}`, folderPath: path, rankId: 'commoner', ...extra });
const records = [
  record('Bradrhith', ['Cenyr', 'Gwynthor', 'Bradrhith Hof'], { houseProfile: { liegeHouseName: 'Haus Awenydd' } }),
  record('Draig', ['Cenyr', 'Gwynthor'], { rankId: 'county', additionalPlacements: [
    { folderPath: ['Cenyr', 'Gwynthor', 'Bradrhith Hof'] }, { folderPath: ['Aldrimar', 'Ährental'] }
  ] }),
  record('hidden', ['Versteckt'], { listing: 'linked-only' }),
  record('Ungeordnet', [])
];

const gwynthorPath = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'];
const legacyGwynthorPath = [...gwynthorPath.slice(0, -1), 'Bannkreis Gwynthor'];
const formerValerusPath = [...gwynthorPath.slice(0, -1), 'Bürgerliche', 'Gwynthor'];
const registeredFamily = id => FAMILY_REGISTRY.find(record => record.id === id);
const publishedRegistry = new URL('../assets/data/published-families/registry.json', import.meta.url);
let browsingPayloads;

async function getBrowsingPayloads() {
  browsingPayloads ||= collectProjectFamilyPayloads().then(files => new Map(files.map(file => [file.file.split('/').at(-1), file.contents])));
  return browsingPayloads;
}

test('bekannte Registerpfade bleiben in Gründung und Bearbeitung auch ohne Ortswappen vollständig nutzbar', () => {
  const index = createRegistryBrowserIndex(listFamilyRecords(null), FAMILY_REGISTRY_FOLDERS);
  const folderPath = ['Cenyr', 'Sonnenküste', 'Löwenberg', 'Caer Llew'];
  const folderIcons = folderPath.map((_, depth) => index.nodes.get(registryPathKey(folderPath.slice(0, depth + 1))).icon);
  assert.equal(folderIcons.at(-1), '');
  const values = { documentTitle: 'Haus Beispiel', rankId: 'knight', folderPath, folderIcons, knownFolderPath: folderPath };

  for (const family of [createFamilyProfileDraft(values), createFoundingFamily(values), createEmptyFamily('testakte', values)]) {
    assert.deepEqual(family.extensions.registry.folderPath, folderPath);
    assert.deepEqual(family.document.houseProfile.folderIcons, folderIcons);
    assert.equal(family.document.houseProfile.seat, 'Caer Llew');
    assert.equal(family.document.houseProfile.regionEmblems.seat, '');
    assert.equal(Object.hasOwn(family.extensions.registry, 'knownFolderPath'), false);
    const saved = saveFamilyToLibrary({ ...values, family, id: family.document.id }, null);
    assert.deepEqual(saved.family.document.houseProfile.folderIcons, folderIcons);
  }

  assert.throws(() => assertValidHousePlacement({ ...values, knownFolderPath: [] }), /Icon für „Caer Llew“/);
  assert.throws(() => assertValidHousePlacement({ ...values, folderPath: [...folderPath, 'Neuer Hof'] }), /Icon für „Neuer Hof“/);
  assert.throws(() => assertValidHousePlacement({ ...values, folderPath: [...folderPath.slice(0, 3), 'Neuer Sitz'] }), /Icon für „Neuer Sitz“/);
});

test('compact public listing preserves registry output and publication overrides', async () => {
  const files = await getBrowsingPayloads();
  const listing = JSON.parse(files.get('listing.json'));
  const projectRecords = listFamilyRecords(null);
  const published = JSON.parse(await readFile(publishedRegistry, 'utf8')).families;
  const full = createRegistryBrowserIndex(mergePublishedRegistryRecords(projectRecords, published), FAMILY_REGISTRY_FOLDERS);
  const compact = createRegistryBrowserIndex(mergePublishedRegistryRecords(listing.records, published), listing.folderDefinitions);

  assert.equal(listing.records.length, projectRecords.length);
  assert.deepEqual(listing.registeredIds, FAMILY_REGISTRY.map(record => record.id));
  assert.ok(listing.records.every(record => !record.family));
  assert.equal(compact.root.totalCount, full.root.totalCount);
  assert.deepEqual([...compact.nodes.keys()], [...full.nodes.keys()]);
  for (const [path, query] of [
    [[], ''], [gwynthorPath, ''], [['Cenyr', 'Celtigerns Wacht', 'Herrschaft der Gafyr', 'Gwaulwyn'], ''],
    [[], 'bwach'], [[], 'clawdd'], [[], 'craigddu'], [[], 'Llamreis']
  ]) {
    assert.deepEqual(renderRegistryContent(compact, resolveRegistryLocation(compact, path), query),
      renderRegistryContent(full, resolveRegistryLocation(full, path), query));
  }
});

test('landing packaging serves the complete curated chronicle and biography previews', async () => {
  const files = await getBrowsingPayloads();
  const landing = JSON.parse(files.get('landing.json'));
  const projectRecords = listFamilyRecords(null);
  const factFiles = Array.from({ length: landing.factFiles }, (_, index) => JSON.parse(files.get(`landing-facts-${index}.json`)));
  const sortedFacts = facts => facts.map(fact => JSON.stringify(fact)).sort();

  assert.equal(landing.houses.length, projectRecords.filter(record => record.family.persons.length > 0).length);
  assert.deepEqual(landing.biographies, collectBiographyPreviews(projectRecords).map(({ quote, quoteBy, ...preview }) => preview));
  assert.deepEqual(sortedFacts(factFiles.flat()), sortedFacts(projectRecords.flatMap(collectHouseFacts)));
  assert.ok(NEW_FAMILY_TRIVIA.length >= 100);
  assert.equal(landing.factFiles, 1);
  assert.equal(factFiles[0].length, FAMILY_TRIVIA.length);
  assert.equal(new Set(factFiles[0].map(fact => fact.id)).size, FAMILY_TRIVIA.length);
  assert.equal(new Set(factFiles[0].map(fact => fact.text)).size, FAMILY_TRIVIA.length);
  const llysfaenFamilyIds = ['haus-blevis', 'haus-brogar', 'haus-crewe', 'haus-glyn', 'haus-jernigan', 'haus-talfryn'];
  for (const id of llysfaenFamilyIds) {
    const preview = landing.houses.find(record => record.id === id);
    const note = factFiles[0].find(fact => fact.id === `${id}-chronik-01`);
    assert.equal(getRegistryAdditionDate(id), '2026-12-05');
    assert.equal(note.houseId, id);
    assert.equal(preview.blurb, note.text);
  }
  assert.equal(getRegistryAdditionDate('haus-hyfryd'), '2026-12-06');
  assert.equal(getRegistryAdditionDate('haus-melyn'), '2026-12-06');
  for (const id of ['angor', 'gorwel-1', 'tymestl']) {
    assert.equal(getRegistryAdditionDate(id), '2026-12-08');
    assert.ok(factFiles[0].some(fact => fact.houseId === id));
  }
  assert.deepEqual(landing.recentFamilies.map(record => record.id), ['angor', 'haus-glynnaer', 'gorwel-1', 'haus-llethwyn']);
  for (const record of landing.recentFamilies) {
    assert.ok(factFiles[0].some(fact => fact.houseId === record.id && fact.text === record.blurb));
  }

  const requests = [];
  const fetchRef = async url => {
    requests.push(url);
    return { ok: true, json: async () => JSON.parse(files.get(url.split('/').at(-1))) };
  };
  assert.deepEqual(await loadProjectBrowsingCatalog('landing', { storage: null, fetchRef }), landing);
  assert.deepEqual(await loadProjectLandingFacts(0, fetchRef), factFiles[0]);
  assert.deepEqual(requests, ['assets/data/project-families/v1/landing.json', 'assets/data/project-families/v1/landing-facts-0.json']);
  assert.equal(await loadProjectBrowsingCatalog('landing', {
    storage: null,
    fetchRef: async () => ({ ok: true, json: async () => ({ ...landing, version: 1 }) })
  }), null);
});

test('Melyn und Hyfryd teilen Anests Ehe und behalten ältere lokale Bildzuordnungen', () => {
  const record = id => FAMILY_REGISTRY.find(item => item.id === id);
  const melyn = record('haus-melyn');
  const { family: hyfryd } = record('haus-hyfryd');
  assert.deepEqual(melyn.folderPath, ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor']);
  const herkunft = melyn.family;
  const person = (family, id) => family.persons.find(item => item.id === id);
  const marriageId = 'marriage-tegid-hyfryd-anest-melyn';
  const marriage = family => family.partnerships.find(item => item.id === marriageId);
  const outgoing = herkunft.cadetBranches.find(branch => branch.parentPartnershipId === marriageId);

  for (const id of ['anest-melyn', 'tegid-hyfryd']) {
    assert.equal(person(herkunft, id).worldPersonId, person(hyfryd, id).worldPersonId);
    assert.equal(person(herkunft, id).portrait, person(hyfryd, id).portrait);
  }
  assert.equal(person(herkunft, 'anest-melyn').houseId, 'house-melyn');
  assert.deepEqual(marriage(herkunft).participantIds, marriage(hyfryd).participantIds);
  assert.equal(marriage(herkunft).extensions.crossFamilyRelationship.counterpartFamilyId, 'haus-hyfryd');
  assert.equal(marriage(hyfryd).extensions.crossFamilyRelationship.counterpartFamilyId, 'haus-melyn');
  assert.equal(outgoing.targetFamilyId, 'haus-hyfryd');
  assert.equal(outgoing.linkType, 'married-away');
  assert.deepEqual(hyfryd.parentages.filter(parentage => parentage.partnershipId === marriageId)
    .map(parentage => parentage.childId), ['meilyr-hyfryd', 'efa-hyfryd']);
  assert.ok(!herkunft.parentages.some(parentage => parentage.partnershipId === marriageId));

  const old = structuredClone(hyfryd);
  old.extensions.sourceRevision = 5;
  const anest = person(old, 'anest-melyn');
  anest.houseId = '';
  anest.portrait = 'assets/images/portraits/local-anest.webp';
  delete marriage(old).extensions.crossFamilyRelationship;
  old.houses = old.houses.filter(house => house.id !== 'house-melyn');
  const updated = resolveRegisteredFamilyUpgrade(hyfryd, old);
  assert.equal(person(updated, anest.id).houseId, 'house-melyn');
  assert.equal(person(updated, anest.id).portrait, anest.portrait);
  assert.deepEqual(marriage(updated).extensions.crossFamilyRelationship, marriage(hyfryd).extensions.crossFamilyRelationship);
});

test('aktualisiert die ältere Melyn-Akte um Maredudds Zweig und bewahrt eigene Porträts', () => {
  const { family } = FAMILY_REGISTRY.find(record => record.id === 'haus-melyn');
  const existing = structuredClone(family);
  existing.extensions.sourceRevision = 1;
  const ancestor = 'maredudd-melyn';
  const jump = existing.timeJumps[0];
  jump.childIds = ['heddwyn-melyn'];
  existing.extensions.chartAlignLineageOriginOverPersonId = 'heddwyn-melyn';
  existing.persons = existing.persons.filter(person => person.id !== ancestor);
  const spouseId = 'unknown-spouse-iorath-melyn';
  const spouse = existing.persons.find(person => person.id === spouseId);
  spouse.name = 'Unbekannte Ehefrau';
  spouse.portrait = '';
  const customPortrait = 'assets/images/portraits/local-bledri.webp';
  existing.persons.find(person => person.id === 'bledri-melyn').portrait = customPortrait;

  const updated = resolveRegisteredFamilyUpgrade(family, existing);
  const person = id => updated.persons.find(item => item.id === id);
  assert.deepEqual(updated.timeJumps[0].childIds, ['heddwyn-melyn', ancestor]);
  assert.equal(person(ancestor).title, 'Matrose');
  assert.ok(updated.parentages.some(parentage => parentage.childId === ancestor
    && parentage.extensions.timeJumpId === jump.id));
  assert.equal(person(spouseId).name, 'Rhiannon');
  assert.equal(person(spouseId).worldPersonId, spouse.worldPersonId);
  assert.match(person(spouseId).portrait, /-v1\.webp$/);
  assert.equal(person('bledri-melyn').portrait, customPortrait);
});

test('Neddwyns Matrosenzweig übernimmt ältere Standards und erhält eigene Spielrollen', () => {
  const { family } = FAMILY_REGISTRY.find(record => record.id === 'haus-melyn');
  const saved = structuredClone(family);
  saved.extensions.sourceRevision = 3;
  saved.extensions.chartAlignLineageOriginOverPersonId = ['heddwyn-melyn', 'maredudd-melyn'];
  const person = (source, id) => source.persons.find(item => item.id === id);
  const neddwyn = person(saved, 'neddwyn-melyn');
  neddwyn.title = 'Hafentischler';
  neddwyn.portrait = 'assets/images/portraits/haus-melyn/neddwyn-melyn-v1.webp';
  const aeddan = person(saved, 'aeddan-melyn');
  aeddan.title = 'Eigene Spielrolle';

  const current = resolveRegisteredFamilyUpgrade(family, saved);
  assert.equal(current.extensions.chartAlignLineageOriginOverPersonId, undefined);
  assert.equal(person(current, neddwyn.id).title, 'Matrose');
  assert.match(person(current, neddwyn.id).portrait, /neddwyn-melyn-v2\.webp$/);
  assert.equal(person(current, aeddan.id).title, 'Eigene Spielrolle');
  assert.deepEqual(current.parentages.filter(parentage => parentage.parentIds.includes(neddwyn.id))
    .map(parentage => parentage.childId), ['edern-melyn', 'iestyn-melyn']);
  assert.deepEqual(current.parentages.filter(parentage => parentage.parentIds.includes('edern-melyn'))
    .map(parentage => parentage.childId), ['rhodri-melyn', 'idwal-melyn']);
});

test('biography previews keep readable formatting and stop before unknown markup', () => {
  const person = (id, biographyText, quote = '') => ({
    id, name: id, extensions: { biographyModule: { quote, biography: { biographyText } } }
  });
  const previews = collectBiographyPreviews([{
    id: 'preview-fixture', title: 'Prüfakte', family: { persons: [
      person('preview-formatted', '<p><strong>Mara</strong> &amp; Avin.</p><p><em>Zweiter Absatz</em>.</p><span hidden>Verborgen.</span>'),
      person('preview-hidden', '<p><span hidden>Nicht in der Vorschau</span></p>', 'Öffentliches Zitat.'),
      person('preview-plain', 'Freitext mit 2 < 4.')
    ] }
  }]);

  assert.deepEqual(previews.map(preview => preview.excerpt), ['Mara & Avin. Zweiter Absatz.', 'Öffentliches Zitat.', 'Freitext mit 2 < 4.']);
});

test('old deployments can still use the full registry with locally saved records', async () => {
  const records = new Map();
  const storage = { getItem: key => records.get(key), setItem: (key, value) => records.set(key, value) };
  records.set(DRAFTS_STORAGE_KEY, '{}');
  const listing = { records: [], folderDefinitions: [] };
  assert.deepEqual(await loadProjectBrowsingCatalog('listing', { storage, fetchRef: async () => ({ ok: true, json: async () => listing }) }), listing);
  assert.equal(await loadProjectBrowsingCatalog('listing', { storage, fetchRef: async () => ({ ok: false }) }), null);
  assert.equal(await loadProjectBrowsingCatalog('landing', { storage, fetchRef: async () => ({ ok: true, json: async () => ({}) }) }), null);

  const family = normalizeFamily({ document: { id: 'my-local-family', title: 'Meine lokale Familie' } });
  saveFamilyRecord({ id: family.document.id, title: family.document.title, family }, storage);
  let fetches = 0;
  const fetchRef = async () => {
    fetches += 1;
    return { ok: false };
  };
  assert.equal(await loadProjectBrowsingCatalog('listing', { storage, fetchRef }), null);
  assert.equal(fetches, 1);
  assert.equal(await loadProjectBrowsingCatalog('listing', { storage, fetchRef: async () => ({ ok: true, json: async () => listing }) }), null);
  assert.equal(await loadProjectBrowsingCatalog('landing', { storage, fetchRef }), null);
  assert.equal(fetches, 1);
  assert.ok(listFamilyRecords(storage).some(record => record.id === family.document.id));
});

test('compact registry fetches only visible saved overrides and keeps legacy merge semantics', async () => {
  const files = await getBrowsingPayloads();
  const entries = new Map();
  const storage = { getItem: key => entries.get(key), setItem: (key, value) => entries.set(key, value) };
  const project = registeredFamily('haus-clawdd');
  const linked = FAMILY_REGISTRY.find(record => record.listing === 'linked-only');
  const local = normalizeFamily({ document: { id: 'my-local-family', title: 'Ausgedachtes Prüfhaus' } });
  const retired = normalizeFamily({ document: { id: 'haus-vael', title: 'Alte Familienakte' } });
  const old = normalizeFamily({ ...project.family, extensions: { ...project.family.extensions, sourceRevision: 0 } });
  const oldFolder = [...gwynthorPath, 'Prüfbereich'];
  saveFamilyRecord({ family: old, id: project.id, title: 'Lokal bearbeitetes Prüfhaus', folderPath: oldFolder }, storage);
  saveFamilyRecord({ family: linked.family, id: linked.id }, storage);
  saveFamilyRecord({ family: local, folderPath: oldFolder }, storage);
  saveFamilyRecord({ family: retired, folderPath: oldFolder }, storage);
  const initialStorage = [...entries];
  const requests = [];
  const fetchRef = async url => {
    const name = url.split('/').at(-1);
    requests.push(name);
    return files.has(name) ? { ok: true, json: async () => JSON.parse(files.get(name)) } : { ok: false };
  };
  const listing = await loadProjectBrowsingCatalog('listing', { storage, fetchRef });
  assert.deepEqual(requests, ['listing.json', `${project.id}.json`]);
  assert.deepEqual([...entries], initialStorage);

  const full = listFamilyRecords(storage);
  assert.deepEqual(listing.records.map(record => record.id), full.map(record => record.id));
  assert.deepEqual(listing.records.find(record => record.id === project.id), full.find(record => record.id === project.id));
  assert.deepEqual(listing.records.find(record => record.id === local.document.id), full.find(record => record.id === local.document.id));
  assert.ok(listing.records.every(record => record.id !== linked.id && record.id !== retired.document.id));
  const published = JSON.parse(await readFile(publishedRegistry, 'utf8')).families;
  const compact = createRegistryBrowserIndex(mergePublishedRegistryRecords(listing.records, published), listing.folderDefinitions);
  const combined = createRegistryBrowserIndex(mergePublishedRegistryRecords(full, published), FAMILY_REGISTRY_FOLDERS);
  for (const [path, query] of [[[], ''], [gwynthorPath, ''], [oldFolder, ''], [[], 'clawdd'], [[], 'Prüfhaus']]) {
    assert.deepEqual(renderRegistryContent(compact, resolveRegistryLocation(compact, path), query),
      renderRegistryContent(combined, resolveRegistryLocation(combined, path), query));
  }
  const loadWithoutOverride = url => url.endsWith(`${project.id}.json`) ? { ok: false } : fetchRef(url);
  assert.equal(await loadProjectBrowsingCatalog('listing', { storage, fetchRef: loadWithoutOverride }), null);
});

test('empty saved collections keep the quick family payload available while real drafts retain priority', () => {
  const entries = new Map([
    ['aleria.family-tree.saved-families.v1', '[]'],
    [DRAFTS_STORAGE_KEY, '{}']
  ]);
  const storage = { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
  assert.equal(hasLocalFamilyWork(storage), false);

  entries.set(DRAFTS_STORAGE_KEY, '{"draft-family":{"family":{}}}');
  assert.equal(hasLocalFamilyWork(storage), true);
  entries.set(DRAFTS_STORAGE_KEY, 'malformed');
  assert.equal(hasLocalFamilyWork(storage), true);
  entries.set(DRAFTS_STORAGE_KEY, '{}');
  persistFamily(normalizeFamily({ document: { id: 'local-family', title: 'Lokaler Entwurf' } }), storage);
  assert.equal(hasLocalFamilyWork(storage), true);
});

test('links in packaged charts fetch their navigation index once on demand', async () => {
  const firstOwner = { id: 'haus-clawdd', family: { lineage: { houseId: 'house-gate' } } };
  const laterOwner = { id: 'haus-clawdd-gwynthor', family: firstOwner.family };
  const linkedOnly = { id: 'haus-branch', family: { lineage: { houseId: 'house-branch' } } };
  const listed = [firstOwner, laterOwner];
  const index = buildProjectFamilyNavigationIndex([...listed, linkedOnly, { id: 'haus-vael' }], listed);
  const requests = [];
  const resolveLink = createProjectFamilyLinkResolver(() => assert.fail('cached project index expected'), async url => {
    requests.push(url);
    return { ok: true, json: async () => index };
  });
  assert.deepEqual(requests, []);
  assert.deepEqual(await Promise.all([
    resolveLink({ houseId: 'house-gate' }),
    resolveLink({ houseId: 'house-gate', currentFamily: {
      document: { id: laterOwner.id }, lineage: { houseId: 'house-gate' }
    } }),
    resolveLink({ familyId: 'clawdd' }),
    resolveLink({ familyId: linkedOnly.id }),
    resolveLink({ houseId: 'house-branch' }),
    resolveLink({ houseId: 'house-missing' }),
    resolveLink({ familyId: 'haus-vael' })
  ]), [
    firstOwner.id, laterOwner.id, firstOwner.id, linkedOnly.id, linkedOnly.id, '', ''
  ]);
  assert.deepEqual(requests, ['assets/data/project-families/v1/navigation.json']);
});

test('older packages resolve family links through the normal local registry', async () => {
  const draft = { id: 'local-draft', family: { lineage: { houseId: 'house-gate' } } };
  const localResolver = createLocalFamilyLinkResolver({
    loadById: id => id === draft.id ? draft : null,
    listRecords: () => [draft]
  });
  let localLoads = 0;
  const resolveLink = createProjectFamilyLinkResolver(async () => {
    localLoads += 1;
    return localResolver;
  }, async () => ({ ok: false }));
  assert.equal(await resolveLink({ houseId: 'house-gate' }), draft.id);
  assert.equal(await resolveLink({ familyId: draft.id }), draft.id);
  assert.equal(await resolveLink({ familyId: 'missing' }), '');
  assert.equal(localLoads, 1);
});

test('single-family lookup also finds saved legacy entries without a record ID', () => {
  const family = normalizeFamily({ document: { id: 'local-family', title: 'Lokal gespeichert' } });
  family.document.id = ' local-family ';
  const storage = { getItem: () => JSON.stringify([null, { family }, { id: 'unrelated', family: {} }]) };
  const found = loadFamilyById('local-family', storage);
  assert.equal(found.id, 'local-family');
  assert.equal(found.family.document.title, 'Lokal gespeichert');
  assert.equal(found.source, 'local');
});

test('listing local drafts reads one snapshot and preserves the legacy draft order', () => {
  const entries = new Map();
  let draftReads = 0;
  const storage = {
    getItem(key) {
      if (key === DRAFTS_STORAGE_KEY) draftReads += 1;
      return entries.get(key) ?? null;
    },
    setItem: (key, value) => entries.set(key, value)
  };
  const legacy = normalizeFamily({ document: { id: 'legacy', title: 'Alte Fassung' } });
  const current = normalizeFamily({ document: { id: 'legacy', title: 'Neue Fassung' } });
  const other = normalizeFamily({ document: { id: 'other', title: 'Zweite Familie' } });
  const otherDraft = { family: other, baseFamily: legacy, dirty: true };
  const repository = createLocalFamilyRepository(storage);
  persistFamily(legacy, storage);

  entries.set(DRAFTS_STORAGE_KEY, JSON.stringify({
    legacy: { family: current, baseFamily: legacy, baseRevision: 7 },
    invalid: { family: other },
    other: otherDraft
  }));
  const drafts = repository.listDrafts();
  assert.deepEqual(drafts.map(draft => draft.family), [current, other]);
  assert.deepEqual(drafts[0].baseFamily, legacy);
  assert.equal(drafts[0].baseRevision, 7);
  assert.equal(drafts[1].baseFamily, null);
  assert.equal(draftReads, 1);

  entries.set(DRAFTS_STORAGE_KEY, JSON.stringify({ legacy: { family: other }, other: otherDraft }));
  assert.deepEqual(repository.listDrafts().map(draft => draft.family), [legacy, other]);
  assert.equal(draftReads, 2);

  entries.set(DRAFTS_STORAGE_KEY, JSON.stringify({ other: otherDraft }));
  const appended = repository.listDrafts();
  assert.deepEqual(appended.map(draft => draft.family), [other, legacy]);
  assert.equal(appended[1].dirty, true);
  assert.equal(draftReads, 3);

  const untrimmed = { ...current, document: { ...current.document, id: ' legacy ' } };
  entries.set(DRAFTS_STORAGE_KEY, JSON.stringify({ ' legacy ': { family: untrimmed } }));
  assert.deepEqual(repository.listDrafts().map(draft => draft.family), [current]);
  assert.equal(draftReads, 4);
});

test('latest local listings prefer drafts and keep saved family metadata', () => {
  const entries = new Map();
  const storage = { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
  const saved = normalizeFamily({ document: { id: 'local-listing', title: 'Gespeicherte Fassung' } });
  const draft = normalizeFamily({ document: { id: 'local-listing', title: 'Aktueller Entwurf' } });
  const folderPath = ['Cenyr', 'Lokale Familien'];
  saveFamilyRecord({ family: saved, folderPath }, storage);
  const repository = createLocalFamilyRepository(storage);
  const source = createLatestLocalFamilySource({ draftRepository: repository, storage });
  const listSaved = () => source.listRecords().find(record => record.id === saved.document.id);
  assert.equal(listSaved().title, saved.document.title);

  repository.persistDraft(draft, { dirty: true });
  const record = listSaved();
  assert.equal(record.title, draft.document.title);
  assert.equal(record.source, 'local-draft');
  assert.deepEqual(record.folderPath, folderPath);
  assert.deepEqual(record, source.loadById(saved.document.id));
});

test('Valerus shares the canonical Gwynthor location, including links to the old path', () => {
  const index = createRegistryBrowserIndex(FAMILY_REGISTRY, FAMILY_REGISTRY_FOLDERS);
  const gwynthor = resolveRegistryLocation(index, gwynthorPath);
  assert.equal(resolveRegistryLocation(index, formerValerusPath), gwynthor);
  assert.equal(index.nodes.has(registryPathKey(formerValerusPath)), false);
  const gwynthorResults = searchRegistry(index, 'Gwynthor').folders.filter(node => node.name === 'Gwynthor');
  assert.deepEqual(gwynthorResults, [gwynthor]);
  const valerus = gwynthor.records.find(record => record.id === 'haus-valerus');
  assert.equal(valerus.houseProfile.rankId, 'commoner');
  assert.equal(valerus.link, 'Stammbaum.html?family=haus-valerus&mode=view');
  assert.deepEqual(valerus.houseProfile.secondarySeats, ['Die rote Klaue · Marktviertel Gwynthors']);
});

test('older Valerus snapshots use the corrected location and fill Decian’s missing portrait', () => {
  const registered = registeredFamily('haus-valerus');
  const prior = normalizeFamily(structuredClone(registered.family));
  prior.extensions.sourceRevision = 1;
  prior.document.houseProfile.folderPath = formerValerusPath;
  prior.persons.at(-1).notes = 'Lokale Notiz';
  const decian = prior.persons.find(person => person.id === 'klaue-decian');
  const defaultPortrait = decian.portrait;
  decian.portrait = '';
  const upgraded = resolveRegisteredFamilyUpgrade(registered.family, prior);
  assert.deepEqual(upgraded.document.houseProfile.folderPath, gwynthorPath);
  assert.deepEqual(upgraded.persons, prior.persons.map(person => (
    person.id === decian.id ? { ...person, portrait: defaultPortrait } : person
  )));
  decian.portrait = 'assets/images/portraits/custom-decian.png';
  const withLocalPortrait = resolveRegisteredFamilyUpgrade(registered.family, prior);
  for (const collection of ['persons', 'partnerships', 'parentages', 'cadetBranches', 'timeJumps']) {
    assert.deepEqual(withLocalPortrait[collection], prior[collection], collection);
  }
  const [published] = mergePublishedRegistryRecords([registered], [{
    id: registered.id, sourceRevision: 1, folderPath: formerValerusPath, houseProfile: prior.document.houseProfile
  }]);
  assert.deepEqual(published.folderPath, gwynthorPath);
  assert.deepEqual(published.houseProfile.folderPath, gwynthorPath);
});

test('Clawdd’s reviewed crest replaces only older source defaults in the published register', () => {
  const registered = registeredFamily('haus-clawdd');
  const sourceDefault = 'https://i.imgur.com/hqWJAfd.jpeg';
  const onlineRecord = {
    familyId: 'clawdd', id: 'clawdd', title: 'Clawdd', sourceRevision: 0, emblem: sourceDefault
  };
  const [upgraded] = mergePublishedRegistryRecords([registered], [onlineRecord]);
  assert.equal(upgraded.id, registered.id);
  assert.equal(upgraded.emblem, registered.family.document.emblem);
  assert.match(upgraded.emblem, /\.png$/);

  const customEmblem = 'assets/images/custom-clawdd.png';
  const [custom] = mergePublishedRegistryRecords([registered], [{ ...onlineRecord, emblem: customEmblem }]);
  assert.equal(custom.emblem, customEmblem);

  const revision = registered.family.extensions.registryManagedDocumentFieldRevisions.emblem;
  const [upToDate] = mergePublishedRegistryRecords([registered], [{ ...onlineRecord, sourceRevision: revision }]);
  assert.equal(upToDate.emblem, sourceDefault);
});

test('historical simple knight names and IDs share the lower-knight rank and grouping', () => {
  const canonicalRank = getHouseRank('knight');
  for (const oldValue of ['knight-simple', 'Einfaches Ritterhaus', 'Einfache Ritterfamilie', 'Niederes Ritterhaus', 'Niederes Rittergeschlecht']) {
    assert.equal(getHouseRank(oldValue), canonicalRank);
    assert.equal(getHouseRankIcon(oldValue), getHouseRankIcon('knight'));
  }
  assert.ok(!listHouseRanks().some(rank => rank.id === 'knight-simple'));
  const index = createRegistryBrowserIndex(FAMILY_REGISTRY, FAMILY_REGISTRY_FOLDERS);
  const entries = [
    { record: record('legacy-rank', gwynthorPath, { rankId: 'knight-simple' }) },
    ...['haus-chamois', 'haus-macrell'].map(id => ({ record: registeredFamily(id) }))
  ];
  assert.ok(entries.slice(1).every(entry => entry.record.houseProfile.rankId === 'knight'));
  const groups = groupRegistryFamilies(entries);
  assert.deepEqual(groups.map(group => group.rank.id), ['knight']);
  assert.equal(groups[0].entries.length, 3);
  assert.ok(searchRegistry(index, 'Einfaches Ritterhaus Chamois').families.some(entry => entry.record.id === 'haus-chamois'));
});

test('Falto lives under Venalys; Twyllod is filed under its farm in the existing Gwynthor area', () => {
  const index = createRegistryBrowserIndex(FAMILY_REGISTRY, FAMILY_REGISTRY_FOLDERS);
  assert.equal(index.nodes.has(registryPathKey(legacyGwynthorPath)), false);
  const gwynthor = resolveRegistryLocation(index, gwynthorPath);
  const twyllod = resolveRegistryLocation(index, [...gwynthorPath, 'Twyllod-Hof']);
  assert.deepEqual(twyllod.records.map(record => record.id), ['haus-twyllod']);
  assert.ok(gwynthor.records.some(record => record.id === 'haus-penrudd'));
  assert.ok(!gwynthor.familyIds.has('haus-falto'));
  const falto = index.families.get('haus-falto');
  assert.deepEqual(falto.placements.map(({ node }) => node.path), [['Venalys']]);
  assert.equal(falto.record.houseProfile.liegeHouseId, 'haus-vinicius');
  assert.deepEqual(falto.record.houseProfile.secondarySeats, ['Gwynthor']);
  assert.equal(registeredFamily('haus-twyllod').houseProfile.seat, 'Twyllod-Hof');
  assert.equal(registeredFamily('haus-penrudd').houseProfile.seat, 'Gwynthor');
  assert.deepEqual(registeredFamily('haus-falveri').folderPath, ['Venalys']);
});

test('a Lysfaen resident serving Wyrm stays in Lysfaen without a liege location', () => {
  const path = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Lysfaen'];
  const index = createRegistryBrowserIndex([record('lysfaen-resident', path, {
    houseProfile: { rankId: 'commoner', seat: 'Lysfaen', liegeHouseId: 'haus-wyrm', liegeHouseName: 'Haus Wyrm' }
  })]);
  assert.equal(resolveRegistryLocation(index, path).directCount, 1);
  assert.ok(![...index.nodes.values()].some(node => /Wyrm/.test(node.name)));
  assert.equal(searchRegistry(index, 'Wyrm').families[0].record.id, 'lysfaen-resident');
});

test('reviewed locations replace stale local and published paths without changing family history', () => {
  for (const [id, revision] of [['haus-falto', 1], ['haus-twyllod', 2], ['haus-penrudd', 6]]) {
    const registered = registeredFamily(id);
    const prior = normalizeFamily(structuredClone(registered.family));
    prior.extensions.sourceRevision = revision;
    prior.document.motto = 'Eigene Devise erhalten';
    prior.persons.at(-1).notes = 'Persönliche Notiz erhalten';
    prior.view.focusPersonId = prior.persons.at(-1).id;
    prior.view.ancestorDepth = 3;
    prior.partnerships[0].notes = 'Lokale Überlieferung erhalten';
    prior.document.houseProfile.folderPath = id === 'haus-falto' ? gwynthorPath : legacyGwynthorPath;
    if (id === 'haus-penrudd') prior.document.houseProfile.seat = 'Bannkreis Gwynthor';
    if (id === 'haus-falto') {
      Object.assign(prior.document.houseProfile, { kingdom: 'Cenyr', county: 'Celtigerns Wacht', barony: 'Llamreis Ankunft', seat: 'Gwynthor' });
      prior.document.emblem = '';
      prior.houses[0].emblem = '';
      prior.extensions.registryAdditionalPlacements = [{ folderPath: gwynthorPath, houseProfile: prior.document.houseProfile }];
    }
    const upgraded = resolveRegisteredFamilyUpgrade(registered.family, prior);
    assert.deepEqual(upgraded.document.houseProfile, registered.houseProfile, id);
    assert.equal(upgraded.document.motto, prior.document.motto);
    for (const collection of ['persons', 'partnerships', 'parentages', 'cadetBranches', 'timeJumps']) {
      assert.deepEqual(upgraded[collection], prior[collection], `${id}/${collection}`);
    }
    assert.deepEqual(upgraded.view, prior.view);
    assert.deepEqual(resolveRegisteredFamilyUpgrade(registered.family, upgraded), upgraded);
    if (id === 'haus-falto') {
      assert.deepEqual(upgraded.extensions.registryAdditionalPlacements, []);
      assert.equal(upgraded.houses[0].emblem, registered.family.document.emblem);
    }
    const entries = new Map();
    const storage = { getItem: key => entries.get(key) || null, setItem: (key, value) => entries.set(key, value) };
    saveFamilyRecord({ id, family: prior, folderPath: prior.document.houseProfile.folderPath }, storage);
    assert.deepEqual(listFamilyRecords(storage).find(record => record.id === id).folderPath, registered.folderPath);
    const [published] = mergePublishedRegistryRecords([registered], [{ id, sourceRevision: revision,
      folderPath: prior.document.houseProfile.folderPath, houseProfile: prior.document.houseProfile }]);
    assert.deepEqual(published.folderPath, registered.folderPath);
    assert.deepEqual(published.houseProfile, registered.houseProfile);
  }
});

test('counts unique houses and preserves multiple locations without hidden records', () => {
  const index = createRegistryBrowserIndex([...records, records[0]]);
  assert.equal(index.root.totalCount, 3);
  assert.equal(index.families.get('Draig').placements.length, 3);
  assert.deepEqual(index.families.get('Draig').record.folderPath, ['Cenyr', 'Gwynthor']);
  const gwynthor = resolveRegistryLocation(index, ['Cenyr', 'Gwynthor']);
  assert.equal(gwynthor.directCount, 1);
  assert.equal(gwynthor.totalCount, 2);
  assert.equal(index.nodes.has(registryPathKey(['Versteckt'])), false);
  assert.equal(resolveRegistryLocation(index, ['Nicht einsortiert']).directCount, 1);
});

test('multiword search finds alternate locations, rank and liege; handles accents and empty searches', () => {
  const index = createRegistryBrowserIndex(records);
  assert.deepEqual(searchRegistry(index, 'Draig Ahrental').families.map(entry => entry.record.id), ['Draig']);
  assert.deepEqual(searchRegistry(index, 'Bradrhith Awenydd').families.map(entry => entry.record.id), ['Bradrhith']);
  assert.equal(searchRegistry(index, 'nicht vorhanden').families.length, 0);
  assert.deepEqual(searchRegistry(index, '  '), { families: [], folders: [] });
  assert.equal(searchRegistry(index, 'Gwynthor').families.length, 2);
});

test('path identity handles slashes and falls back to nearest surviving parent after updates', () => {
  const index = createRegistryBrowserIndex([record('a', ['A/B']), record('b', ['A', 'B'])]);
  assert.notEqual(registryPathKey(['A/B']), registryPathKey(['A', 'B']));
  assert.deepEqual(resolveRegistryLocation(index, ['A', 'B', 'missing']).path, ['A', 'B']);
  assert.equal(resolveRegistryLocation(index, ['missing']).key, '[]');
});

test('groups direct houses by the existing rank order instead of creating geographical rank folders', () => {
  const index = createRegistryBrowserIndex(records);
  const groups = groupRegistryFamilies([...index.families.values()]);
  assert.deepEqual(groups.map(group => group.rank.id), ['county', 'commoner']);
  assert.equal(index.nodes.has(registryPathKey(['Cenyr', 'Gwynthor', 'Grafenhaus'])), false);
});

test('search renders full clickable placement paths and escapes imported labels', () => {
  const index = createRegistryBrowserIndex([record('<script>alert(1)</script>', ['Land "A"', 'Ort & Hof'])]);
  const { html } = renderRegistryContent(index, index.root, 'alert');
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('Land &quot;A&quot; › Ort &amp; Hof'));
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('onclick='));
  assert.ok(html.includes('data-action="select-region"'));
});

test('navigation exposes expanded branches and selected location independently of search', () => {
  const index = createRegistryBrowserIndex(records);
  const node = resolveRegistryLocation(index, ['Cenyr', 'Gwynthor']);
  const html = renderRegistryNavigation(index, node.key, new Set(['["Cenyr"]']));
  assert.ok(html.includes('aria-expanded="true"'));
  assert.ok(html.includes('aria-current="location"'));
  const result = renderRegistryContent(index, node, '');
  assert.ok(result.status.includes('2 Häuser im Gebiet · 1 direkt hier · 1 weitere in Unterorten'));
  assert.ok(result.html.includes('Bradrhith Hof'));
  assert.ok(result.html.includes('Häuser in Gwynthor'));
});
