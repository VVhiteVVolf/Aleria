import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { toFamilyChartData } from '../assets/js/adapters/family-chart-adapter.js';
import { auditFamilyChartLayoutPolicy } from '../assets/js/adapters/family-chart-layout-policy.js';
import { FAMILY_REGISTRY, getRegisteredFamily } from '../assets/js/data/families.registry.js';
import { CLAWDD_EMBLEM, CLAWDD_FAMILY_ID, HOUSE_CLAWDD_FAMILY as family } from '../assets/js/data/house-clawdd-family.js';
import { CLAWDD_PERSON_PORTRAITS } from '../assets/js/data/house-clawdd-portraits.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { loadFamilyById } from '../assets/js/services/family-library.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';
import { getPersonBiographyModule } from '../assets/js/modules/person-biography/person-biography-model.js';
import { NERYS_CLAWDD_PREVIOUS_BIOGRAPHY_TEXT } from '../../shared/clawdd/member-biographies.mjs';

const assets = new URL('../', import.meta.url);
const { family: original } = JSON.parse(await readFile(new URL('assets/data/published-families/clawdd.json', assets), 'utf8'));
const people = new Map(family.persons.map(person => [person.id, person]));
const draftedMembers = {
  'person-7e00e3f6': ['Arianwen Clawdd', '1693'],
  'person-293d0591': ['Eleri Clawdd', '1696'],
  'person-ef08df34': ['Mairwen Clawdd', '1700'],
  'person-a4d05d31': ['Nerys Clawdd', '1715'],
  'person-bbd054b9': ['Idwal Clawdd', '1736'],
  'person-aedc3048': ['Anwen Clawdd', '1716'],
  'person-1c7e0f80': ['Elinor Clawdd', '1727']
};

test('Clawdd keeps all source identities, dates and genealogical relations', () => {
  assert.deepEqual(assertValidFamily(family).diagnostics, []);
  assert.deepEqual(auditFamilyChartLayoutPolicy(family), { strict: true, issues: [] });
  assert.equal(people.size, 28);
  assert.equal(new Set(family.persons.map(person => person.worldPersonId)).size, people.size);
  assert.equal(family.partnerships.length, 11);
  assert.equal(family.parentages.length, 16);
  for (const source of original.persons) {
    const person = people.get(source.id);
    for (const field of ['id', 'worldPersonId', 'sex', 'houseId', 'familyRole']) assert.equal(person[field], source[field], `${source.id}/${field}`);
    if (source.birth || !draftedMembers[source.id]) assert.equal(person.birth, source.birth, `${source.id}/birth`);
    if (source.portrait) assert.equal(person.name, `${source.name} Clawdd`);
  }
  const pairIds = pair => [pair.id, pair.participantIds, pair.type];
  assert.deepEqual(family.partnerships.map(pairIds), original.partnerships.map(pairIds));
  const byId = (first, second) => first.id.localeCompare(second.id);
  assert.deepEqual([...family.parentages].sort(byId), [...original.parentages].sort(byId));
  assert.equal(people.get('person-c1f3fd6a').status, 'dead');
  assert.equal(people.get('person-c1f3fd6a').death, '');
  assert.match(people.get('person-a569353f').title, /Craithllyn\?$/);
  assert(family.partnerships.every(pair => !pair.start));
});

test('only the seven existing bloodline placeholders receive drafted names and previously missing dates', () => {
  const expectedIds = original.persons.filter(person => person.name === '??' && person.houseId === 'house-clawdd').map(person => person.id);
  assert.deepEqual(Object.keys(draftedMembers).sort(), expectedIds.sort());
  for (const [id, [name, birth]] of Object.entries(draftedMembers)) {
    const person = people.get(id);
    assert.equal(person.name, name);
    assert.equal(person.birth, birth);
    assert.equal(person.status, 'alive');
    assert.match(person.notes, /redaktionelle/);
    const { parentIds } = family.parentages.find(parentage => parentage.childId === id);
    const knownParents = parentIds.map(parentId => people.get(parentId)).filter(parent => parent.birth);
    for (const parent of knownParents) assert(Number(birth) - Number(parent.birth) >= 26, id);
  }
  const founders = family.partnerships.find(pair => pair.id === family.lineage.founderPartnershipId).participantIds;
  assert(founders.every(id => /^Unbekannt/.test(people.get(id).name)));
  for (const person of family.persons.filter(person => person.familyRole === 'married')) {
    assert.match(person.name, /^Unbekannt/);
    assert.equal(person.portrait, '');
  }
});

test('the three imported branches remain visible behind one serial gap and each outbound marriage has one terminal node', () => {
  assert.equal(family.timeJumps.length, 1);
  const [gap] = family.timeJumps;
  assert.equal(gap.parentPartnershipId, family.lineage.founderPartnershipId);
  assert.deepEqual(gap.childIds, original.timeJumps[0].childIds);
  const chart = toFamilyChartData(family);
  assert.deepEqual(chart.diagnostics.filter(({ severity }) => severity !== 'info'), []);
  const nodes = new Map(chart.data.map(node => [node.id, node]));
  assert.equal(nodes.size, chart.data.length);
  const reached = new Set([family.view.focusPersonId]);
  for (const id of reached) {
    const { children = [], spouses = [] } = nodes.get(id)?.rels || {};
    for (const next of [...children, ...spouses]) reached.add(next);
  }
  for (const person of people.keys()) assert.ok(reached.has(person), person);
  assert.equal(family.cadetBranches.length, 3);
  for (const branch of family.cadetBranches) {
    const marriage = family.partnerships.find(pair => pair.id === branch.parentPartnershipId);
    assert.equal(branch.linkType, 'married-away');
    assert.equal(branch.targetFamilyId, 'haus-unbekannt');
    assert.deepEqual(nodes.get(`__cadet-${branch.id}`).rels.parents, marriage.participantIds);
    assert.deepEqual(branch.childIds, []);
    assert(!family.parentages.some(parentage => parentage.partnershipId === marriage.id));
  }
});

test('the registry has one Clawdd record at its main residence, retaining the separate Saethwyr affiliation', () => {
  const record = getRegisteredFamily(CLAWDD_FAMILY_ID);
  assert.equal(FAMILY_REGISTRY.filter(entry => entry.family.lineage?.houseId === 'house-clawdd').length, 1);
  assert.equal(record.houseProfile.rankId, 'knight');
  assert.equal(record.houseProfile.liegeHouseId, 'house-saethwyr');
  assert.deepEqual(record.folderPath, ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor']);
  assert.equal(loadFamilyById(original.document.id, null).id, CLAWDD_FAMILY_ID);
  const worldIds = new Set(family.persons.map(person => person.worldPersonId));
  for (const entry of FAMILY_REGISTRY.filter(entry => entry.id !== CLAWDD_FAMILY_ID)) {
    for (const person of entry.family.persons) assert(!worldIds.has(person.worldPersonId), `${entry.id}/${person.id}`);
  }
});

test('Clawdd serves nine reviewed original JPEGs through local portrait paths', async () => {
  const manifestUrl = new URL('assets/images/portraits/haus-clawdd/portrait-sources.json', assets);
  const manifest = JSON.parse(await readFile(manifestUrl, 'utf8'));
  assert.equal(Object.keys(manifest).length, 9);
  assert.deepEqual(Object.keys(manifest), Object.keys(CLAWDD_PERSON_PORTRAITS).filter(id => CLAWDD_PERSON_PORTRAITS[id].source));
  for (const [id, sourceUrl] of Object.entries(manifest)) {
    assert.equal(sourceUrl, original.persons.find(person => person.id === id).portrait);
    assert.equal(sourceUrl, CLAWDD_PERSON_PORTRAITS[id].source);
    const bytes = await readFile(new URL(people.get(id).portrait, assets));
    assert.ok(bytes.length > 1024, id);
    assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff], id);
  }
});

test('Clawdd serves a transparent PNG as its document and house emblem', async () => {
  const emblem = await readFile(new URL(CLAWDD_EMBLEM, assets));
  assert.deepEqual([...emblem.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(emblem[25], 6);
  assert.equal(family.document.emblem, CLAWDD_EMBLEM);
  assert.equal(family.houses.find(house => house.id === family.lineage.houseId).emblem, CLAWDD_EMBLEM);
});

test('Clawdd upgrades former default emblems while preserving a custom local crest', () => {
  for (const previous of ['assets/images/houses/Llamreis Ankunft/haus-clawdd.jpg', 'https://i.imgur.com/hqWJAfd.jpeg']) {
    const saved = structuredClone(family);
    saved.extensions.sourceRevision = 2;
    saved.document.emblem = previous;
    const house = saved.houses.find(entry => entry.id === saved.lineage.houseId);
    house.emblem = previous;
    const upgraded = resolveRegisteredFamilyUpgrade(family, saved);
    assert.equal(upgraded.document.emblem, CLAWDD_EMBLEM);
    assert.equal(upgraded.houses.find(entry => entry.id === house.id).emblem, CLAWDD_EMBLEM);
    assert.deepEqual(upgraded.persons, saved.persons);

    saved.document.emblem = 'assets/images/custom-clawdd.png';
    house.emblem = saved.document.emblem;
    const customized = resolveRegisteredFamilyUpgrade(family, saved);
    assert.equal(customized.document.emblem, saved.document.emblem);
    assert.equal(customized.houses.find(entry => entry.id === house.id).emblem, house.emblem);
  }
});

test('all seven completed bloodline portraits use local WebP files on their original cards', async () => {
  const generated = Object.entries(CLAWDD_PERSON_PORTRAITS).filter(([, portrait]) => !portrait.source);
  assert.deepEqual(generated.map(([id]) => id).sort(), Object.keys(draftedMembers).sort());
  for (const [id, { path }] of generated) {
    assert.equal(people.get(id).portrait, path);
    if (id === 'person-a4d05d31') assert.equal(path, 'assets/images/portraits/haus-clawdd/nerys-clawdd-v2.webp');
    else assert.match(path, /^assets\/images\/portraits\/haus-clawdd\/[a-z]+-clawdd-v1\.webp$/);
    const bytes = await readFile(new URL(path, assets));
    assert.ok(bytes.length > 1024, id);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
});

test('all sixteen named people have a biography and only the four inferred years are marked as drafts', () => {
  const named = family.persons.filter(person => person.name.endsWith(' Clawdd'));
  assert.equal(named.length, 16);
  for (const person of named) {
    const biography = getPersonBiographyModule(person);
    assert.ok(biography.biography.biographyText, person.id);
    assert.equal(biography.stats.find(([label]) => label.startsWith('Geburtsjahr'))[0],
      person.extensions.sourceBirthInferred ? 'Geburtsjahr (Entwurf)' : 'Geburtsjahr');
    assert.ok(biography.biography.documents.some(({ link }) => link.endsWith(`&person=${person.id}`)));
  }
  assert.equal(named.filter(person => person.extensions.sourceBirthInferred).length, 4);
  for (const person of family.persons.filter(person => !named.includes(person))) assert.equal(getPersonBiographyModule(person), null);
});

test('Nerys receives her knighthood and updated default biography without changing her genealogy or edited drafts', () => {
  const nerysId = 'person-a4d05d31';
  const nerys = people.get(nerysId);
  assert.equal(nerys.worldPersonId, 'person--clawdd--person-a4d05d31');
  assert.equal(nerys.birth, '1715');
  assert.equal(nerys.status, 'alive');
  assert.equal(nerys.title, 'Ritterin');
  assert.match(nerys.extensions.biographyModule.biography.biographyText, /junge Ritterin.*Juwel des Hauses Clawdd/);
  assert.ok(!family.partnerships.some(pair => pair.participantIds.includes(nerysId)));

  const saved = structuredClone(family);
  saved.extensions.sourceRevision = 3;
  const savedNerys = saved.persons.find(person => person.id === nerysId);
  savedNerys.title = '';
  savedNerys.portrait = 'assets/images/portraits/haus-clawdd/nerys-clawdd-v1.webp';
  const savedBio = savedNerys.extensions.biographyModule;
  savedBio.stats = savedBio.stats.filter(({ label }) => label !== 'Einordnung');
  savedBio.biography.biographyTitle = 'Biografie';
  savedBio.biography.biographyText = NERYS_CLAWDD_PREVIOUS_BIOGRAPHY_TEXT;
  savedBio.biography.portrait = `../Stammbäume/${savedNerys.portrait}`;
  const upgraded = resolveRegisteredFamilyUpgrade(family, saved);
  const upgradedNerys = upgraded.persons.find(person => person.id === nerysId);
  assert.equal(upgradedNerys.title, 'Ritterin');
  assert.equal(upgradedNerys.portrait, nerys.portrait);
  assert.deepEqual(upgradedNerys.extensions.biographyModule, nerys.extensions.biographyModule);
  assert.deepEqual(upgraded.persons.filter(person => person.id !== nerysId), saved.persons.filter(person => person.id !== nerysId));
  assert.deepEqual(upgraded.parentages, saved.parentages);
  assert.deepEqual(upgraded.partnerships, saved.partnerships);
  assert.deepEqual(resolveRegisteredFamilyUpgrade(family, upgraded), upgraded);

  savedNerys.title = 'Eigener lokaler Titel';
  savedNerys.notes = 'Eigene Recherche';
  savedNerys.portrait = 'assets/images/eigene-nerys.webp';
  savedBio.biography.biographyText = 'Eigene Biographie';
  savedBio.biography.biographyTitle = 'Eigenes Kapitel';
  savedBio.biography.portrait = 'assets/images/eigene-bio.webp';
  const updatedDraft = resolveRegisteredFamilyUpgrade(family, saved).persons.find(person => person.id === nerysId);
  assert.equal(updatedDraft.title, 'Eigener lokaler Titel');
  assert.equal(updatedDraft.notes, 'Eigene Recherche');
  assert.equal(updatedDraft.portrait, savedNerys.portrait);
  assert.equal(updatedDraft.extensions.biographyModule.biography.biographyText, 'Eigene Biographie');
  assert.equal(updatedDraft.extensions.biographyModule.biography.biographyTitle, 'Eigenes Kapitel');
  assert.equal(updatedDraft.extensions.biographyModule.biography.portrait, savedBio.biography.portrait);
});

test('an earlier imported copy keeps local notes, custom media and view when reviewed defaults are added', () => {
  const local = structuredClone(original);
  local.document.id = CLAWDD_FAMILY_ID;
  local.document.motto = 'Eigener Wahlspruch';
  local.view.focusPersonId = 'person-a569353f';
  local.persons.find(person => person.id === 'person-605e4821').notes = 'Eigene Recherche';
  local.persons.find(person => person.id === 'person-af749a73').portrait = 'assets/images/custom-goronvy.jpeg';
  local.persons.find(person => person.id === 'person-af749a73').extensions.biographyModule = { disabled: true };
  const upgraded = resolveRegisteredFamilyUpgrade(family, local);
  assert.equal(upgraded.document.motto, 'Eigener Wahlspruch');
  assert.equal(upgraded.view.focusPersonId, 'person-a569353f');
  assert.equal(upgraded.persons.find(person => person.id === 'person-605e4821').notes, 'Eigene Recherche');
  assert.equal(upgraded.persons.find(person => person.id === 'person-605e4821').portrait, people.get('person-605e4821').portrait);
  assert.equal(upgraded.persons.find(person => person.id === 'person-af749a73').portrait, 'assets/images/custom-goronvy.jpeg');
  assert.equal(getPersonBiographyModule(upgraded.persons.find(person => person.id === 'person-af749a73')), null);
  assert.equal(upgraded.document.emblem, CLAWDD_EMBLEM);
  assert.equal(upgraded.document.houseProfile.seat, 'Gwynthor');
  assert.equal(upgraded.persons.length, local.persons.length);
  assert.equal(upgraded.partnerships.length, local.partnerships.length);
  assert.equal(upgraded.parentages.length, local.parentages.length);
  assert.equal(upgraded.cadetBranches.length, 3);
  assert.equal(upgraded.persons.find(person => person.id === 'person-bbd054b9').name, 'Idwal Clawdd');
  assert.equal(upgraded.persons.find(person => person.id === 'person-bbd054b9').birth, '1736');
  assert.deepEqual(assertValidFamily(upgraded).diagnostics, []);
  assert.deepEqual(resolveRegisteredFamilyUpgrade(family, upgraded), upgraded);
});
