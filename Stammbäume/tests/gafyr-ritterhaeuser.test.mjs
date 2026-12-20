import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { FAMILY_REGISTRY, getRegisteredFamily } from '../assets/js/data/families.registry.js';
import { FAMILY_TRIVIA } from '../assets/js/data/family-trivia.js';
import { getRegistryAdditionDate } from '../assets/js/data/family-registry-additions.js';
import { resolveCanonicalFamilyId } from '../assets/js/modules/family-registry/family-id-aliases.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { HOUSE_CRAIG_PORTRAITS } from '../assets/js/data/house-craig-portraits.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';
import { validateWorkspaceForPublishing } from '../../firebase/functions/src/families/family-validation.js';
import { createHouseholdIndex, residentsForPin } from '../../Karten/modules/households/household-model.mjs';

const root = new URL('../../', import.meta.url);
const data = path => readFileSync(new URL(path, root));
const json = path => JSON.parse(data(path));
const hash = path => createHash('sha256').update(data(path)).digest('hex');
const sources = 'Stammbäume/assets/data/source-inventories/gafyr-ritterhaeuser-20261219/';
const houses = [
  { name: 'Carn', people: 24, pairs: 7, children: 16, portraits: 17, away: ['Gwenabwy Carn'] },
  { name: 'Clogwyn', people: 22, pairs: 7, children: 14, portraits: 15, away: [], home: 'Morddwr', seat: 'Gwynthor',
    sourceDir: 'Stammbäume/assets/data/source-inventories/clogwyn-20261220/', sharedCastle: 'muos7vubkfbt' },
  { name: 'Corn', people: 12, pairs: 4, children: 7, portraits: 7, away: [], seat: 'Mwyncairn' },
  { name: 'Craig', people: 35, pairs: 12, children: 22, portraits: 22, away: ['Iudith Craig', 'Nia Craig'], seat: 'Carregfael' }
];

function checkChronology(family) {
  const people = new Map(family.persons.map(person => [person.id, person]));
  const couples = new Map(family.partnerships.map(pair => [pair.id, pair]));
  const [gap] = family.timeJumps;
  assert.equal(family.timeJumps.length, 1);
  assert.equal(gap.years, Number(gap.toYear) - Number(gap.fromYear));
  for (const pair of family.partnerships) {
    const partners = pair.participantIds.map(id => people.get(id));
    if (pair.id === family.lineage.founderPartnershipId) {
      assert.ok(partners.every(person => person.status === 'dead'));
      assert.equal(pair.status, 'ended');
      continue;
    }
    for (const person of partners) {
      assert.ok(person.birth && pair.start - person.birth >= 26, person.name);
      assert.ok(Number(pair.start) <= 1740 && (!person.death || pair.start < person.death), person.name);
    }
    assert.equal(pair.end, partners.map(p => p.death).filter(Boolean).sort()[0] || '');
    assert.equal(pair.status, pair.end ? 'ended' : 'active');
  }
  assert.equal(new Set(family.parentages.map(row => row.childId)).size, family.parentages.length);
  for (const row of family.parentages) {
    const child = people.get(row.childId);
    const pair = couples.get(row.partnershipId);
    assert.deepEqual(row.parentIds, pair.participantIds, child.name);
    if (gap.childIds.includes(child.id)) {
      assert.equal(row.type, 'claimed');
      assert.equal(row.extensions.timeJumpId, gap.id);
      continue;
    }
    assert.equal(row.type, 'biological');
    assert.ok(pair.start <= child.birth && (!pair.end || child.birth <= pair.end), child.name);
    for (const id of row.parentIds) {
      const parent = people.get(id);
      assert.ok(child.birth - parent.birth >= 26, child.name);
      if (parent.sex === 'female') assert.ok(child.birth - parent.birth <= 50, child.name);
    }
  }
}

for (const house of houses) {
  const slug = house.name.toLowerCase();
  const id = 'haus-' + slug;
  const dir = house.sourceDir || sources + slug + '/';
  const inventory = json(dir + 'inventory.json');
  const raw = json(inventory.family.path);
  const { family } = getRegisteredFamily(id);

  test(id + ' erhält Patricks Identitäten, volle Geburtsnamen und bekannte Partner', () => {
    assertValidFamily(family);
    const checked = validateWorkspaceForPublishing({ root: { ...family, familyId: id }, collections: family });
    assert.deepEqual(checked.diagnostics, []);
    assert.equal(family.persons.length, house.people);
    assert.deepEqual(family.persons.map(p => [p.id, p.worldPersonId]), raw.persons.map(p => [p.id, p.worldPersonId]));
    assert.equal(resolveCanonicalFamilyId(raw.document.id), id);
    assert.equal(resolveCanonicalFamilyId(slug), id);
    assert.equal(getRegistryAdditionDate(id), '2026-12-20');
    assert.ok(FAMILY_TRIVIA.some(row => row.houseId === id));
    for (const person of family.persons) {
      assert.ok(person.worldPersonId && !person.name.includes('?') && !person.birth.includes('?'));
      assert.ok(!person.birth || Number(person.birth) <= 1740);
      if (person.death) assert.ok(person.status === 'dead' && person.birth < person.death && Number(person.death) <= 1740);
      const original = raw.persons.find(p => p.id === person.id);
      if (original.familyRole === 'married') {
        const label = person.sex === 'female' ? 'Unbekannte Ehefrau' : 'Unbekannter Ehemann';
        assert.equal(person.familyRole, 'married');
        assert.equal(person.name, inventory.unnamed.includes(person.id) ? label : original.name);
        assert.equal(person.houseId, '');
      } else {
        assert.ok(person.name.endsWith(' ' + house.name) && !person.name.startsWith('Unbekannt'), person.name);
        assert.ok(!person.name.endsWith(' ' + house.name + ' ' + house.name), person.name);
        assert.equal(person.houseId, 'house-' + slug);
      }
    }
  });

  test(id + ' verknüpft Eltern, Ehen, Zeitsprung und ausgehende Zweige widerspruchsfrei', () => {
    assert.equal(family.partnerships.length, house.pairs);
    assert.equal(family.parentages.length, house.children);
    assert.deepEqual(family.partnerships.map(p => [p.id, p.participantIds]), raw.partnerships.map(p => [p.id, p.participantIds]));
    checkChronology(family);
    assert.equal(family.cadetBranches.length, house.away.length);
    for (const name of house.away) {
      const wife = family.persons.find(person => person.name === name);
      const couple = family.partnerships.find(pair => pair.participantIds.includes(wife.id));
      const link = family.cadetBranches.find(branch => branch.parentPartnershipId === couple.id);
      assert.equal(link.targetFamilyId, 'haus-unbekannt');
      assert.equal(link.name, 'Unbekanntes Haus');
    }
  });

  test(id + ' verknüpft Hausseite, Biografie, Wappen, Rüstung und Karten über dieselbe Akte', async () => {
    const source = new URL('Familien Häuser und Clans/Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_' + house.name + '/haus.content.mjs', root);
    const { HOUSE_CONTENT: page } = await import(source);
    const biography = family.extensions.houseBiographyModule;
    const [warrior] = page.warriorGallery.entries;
    assert.equal(page.id, id);
    assert.equal(page.warriorGallery.entries.length, 1);
    assert.ok(family.persons.some(person => person.name === warrior.name && person.portrait));
    assert.deepEqual(page.figures.map(p => p.name), family.persons.filter(p => p.portrait).map(p => p.name));
    assert.ok(page.figures.every(p => p.role && p.familyId === id));
    assert.equal(biography.pageTitle, family.document.title);
    assert.equal(biography.quote, family.document.motto);
    assert.equal(biography.house.crestImage, '../Stammbäume/' + family.document.emblem);
    assert.equal(biography.image, warrior.image);
    assert.equal(data(warrior.image.slice(3))[25], 6);
    const links = biography.house.documents.map(doc => new URL(doc.link, new URL('Stammbäume/', root)));
    assert.ok(links.some(link => link.pathname.endsWith('/kleinehaeuser.html') && link.searchParams.get('haus') === id));
    const maps = links.filter(link => link.pathname.endsWith('/karte.html'));
    assert.equal(maps.length, house.seat ? 2 : 1);
    assert.ok(maps.some(link => link.searchParams.get('pin') === family.extensions.seatPinId));
  });

  test(id + ' erhält alle gelieferten Porträts und das freigestellte Wappen', () => {
    const portraits = json(dir + 'active-portraits.json');
    assert.equal(portraits.length, house.portraits);
    assert.equal(inventory.images.filter(img => img.kind === 'person.portrait').length, slug === 'craig' ? 17 : house.portraits);
    assert.equal(family.persons.filter(p => p.portrait).length, house.portraits);
    assert.equal(hash(inventory.family.path), inventory.family.sha256);
    for (const source of inventory.images.filter(img => img.kind === 'person.portrait')) {
      const person = family.persons.find(p => p.id === source.ownerId);
      const record = portraits.find(p => p.id === source.ownerId);
      assert.equal('Stammbäume/' + person.portrait, record.path);
      assert.equal(hash(record.path), record.sha256);
      assert.equal(record.sha256, source.corrected ? inventory.correctedPortrait.sha256 : source.sha256);
      if (source.corrected) {
        assert.equal(person.name, 'Efrddyl Corn');
        assert.equal(hash(dir + 'efrddyl-v1.jpg'), source.sha256);
      }
    }
    const crest = json(dir + 'crests-alpha.json');
    assert.equal('Stammbäume/' + family.document.emblem, crest.active);
    assert.equal(hash(crest.active), crest.activeSha256);
    assert.equal(data(crest.active)[25], 6, 'PNG mit Alphakanal');
  });
}

test('Vier Corn-Enkel folgen dem richtigen Elternpaar, Meical und Iudith leben zur Hochzeit', () => {
  const corn = getRegisteredFamily('haus-corn').family;
  const byName = name => corn.persons.find(p => p.name === name + ' Corn');
  for (const [child, father] of [['Cynwal', 'Maelgwn'], ['Efrddyl', 'Maelgwn'], ['Morfydd', 'Ceredig'], ['Cwrgi', 'Ceredig']]) {
    const row = corn.parentages.find(row => row.childId === byName(child).id);
    assert.ok(row.parentIds.includes(byName(father).id));
    assert.equal(row.certainty, 'probable');
  }
  const craig = getRegisteredFamily('haus-craig').family;
  const meical = craig.persons.find(p => p.name === 'Meical');
  const iudith = craig.persons.find(p => p.name === 'Iudith Craig');
  const couple = craig.partnerships.find(pair => pair.participantIds.includes(iudith.id));
  assert.ok(couple.participantIds.includes(meical.id));
  assert.deepEqual([meical.birth, couple.start, meical.death], ['1686', '1716', '1738']);
});

test('Gwynthor, Stadtanwesen und alte Sitze öffnen die richtigen Akten ohne doppelte Identitäten', () => {
  const index = createHouseholdIndex(json('Karten/modules/households/households.generated.json'));
  const county = { id: 'cenyr-celtigerns-wacht', hierarchy: [{ level: 'kingdom', title: 'Cenyr' }, { level: 'county', title: 'Celtigerns Wacht' }] };
  const path = 'Karten/Cenyr/celtigerns-wacht/';
  const pins = json(path + 'data.json').state.pins;
  const city = { ...county, id: county.id + '-llamrais-ankunft-gwynthor-bannkreis' };
  const local = json(path + 'llamrais-ankunft/gwynthor-bannkreis/data.json').state.pins;
  const persons = new Set();
  for (const house of houses) {
    const id = 'haus-' + house.name.toLowerCase();
    const [entry] = FAMILY_REGISTRY.filter(record => record.id === id);
    const primary = house.home || 'Gwynthor';
    assert.deepEqual(entry.folderPath, ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', primary]);
    assert.equal(entry.houseProfile.liegeHouseId, 'house-gafyr');
    for (const person of entry.family.persons) persons.add(person.worldPersonId);
    for (const seat of [primary, house.seat].filter(Boolean)) {
      const pin = pins.find(p => p.title === seat);
      assert.equal(residentsForPin(pin, county, index).filter(row => row.id === id).length, 1, seat);
    }
    const town = primary === 'Gwynthor' && Boolean(house.seat);
    if (house.sharedCastle) {
      const castle = local.find(pin => pin.id === house.sharedCastle);
      assert.equal(castle.crestLink, '/Familien Häuser und Clans/haus.html?haus=haus-gafyr');
      assert.deepEqual(residentsForPin(castle, city, index).map(row => row.id), ['haus-gafyr', id]);
    }
    const residence = (town ? local : pins).find(p => p.id === entry.family.extensions.seatPinId);
    assert.ok(residentsForPin(residence, town ? city : county, index).some(row => row.id === id));
    if (town) assert.equal(residence.crestLink, '/Familien Häuser und Clans/kleinehaeuser.html?haus=' + id);
  }
  assert.equal(persons.size, houses.reduce((count, house) => count + house.people, 0));
});

const craigAdditions = new Map([
  ['person-1181e2c1', 'Prys Craig'],
  ['person-d5d7ade1', 'Delyth Craig'],
  ['person-b04a2496', 'Iago Craig'],
  ['person-e7aa7bd0', 'Bryn Craig'],
  ['person-f075c54a', 'Alun Craig']
]);

test('Fünf ergänzte Craig-Porträts gehören zur richtigen Person und zur dokumentierten Fassung', () => {
  const { family } = getRegisteredFamily('haus-craig');
  const folder = 'Stammbäume/assets/images/portraits/haus-craig/';
  const active = json(sources + 'craig/active-portraits.json');
  const links = json(folder + 'portrait-sources.json');
  const series = json('Stammbäume/' + family.extensions.craigPortraitInventory);
  assert.deepEqual(Object.keys(links).sort(), Object.keys(HOUSE_CRAIG_PORTRAITS).sort());
  assert.equal(series.images.length, craigAdditions.size);
  assert.equal(family.persons.filter(p => p.familyRole === 'core' && p.status === 'alive').length, 22);
  for (const [id, name] of craigAdditions) {
    const member = family.persons.find(p => p.id === id);
    const image = series.images.find(p => p.id === id);
    const record = active.find(p => p.id === id);
    assert.equal(member.worldPersonId, 'person--craig--' + id);
    assert.equal(member.name, name);
    assert.equal(member.familyRole, 'core');
    assert.equal(member.extensions.portraitIntentionallyAbsent, false);
    assert.equal(member.portrait, HOUSE_CRAIG_PORTRAITS[id]);
    assert.equal(image.person, name);
    assert.equal(image.age, 1740 - Number(member.birth));
    assert.equal(image.active.path, 'Stammbäume/' + member.portrait);
    assert.deepEqual(image.active.dimensions, [960, 1440]);
    assert.equal(record.path, image.active.path);
    assert.equal(hash(record.path), record.sha256);
    assert.equal(record.sha256, image.active.sha256);
    assert.equal(new URL(folder + links[id], root).href, new URL(image.original.path, root).href);
    assert.equal(hash(image.original.path), image.original.sha256);
    for (const reference of image.references) assert.equal(hash(reference.path), reference.sha256);
  }
  for (const member of family.persons) {
    assert.equal(Boolean(member.portrait), member.familyRole === 'core' && member.status === 'alive', member.name);
  }
});

test('Craig-Revision 2 füllt nur leere Porträts und bewahrt eigene Bilder und Notizen', () => {
  const { family } = getRegisteredFamily('haus-craig');
  const saved = structuredClone(family);
  saved.extensions.sourceRevision = 1;
  delete saved.extensions.craigPortraitInventory;
  for (const member of saved.persons.filter(p => craigAdditions.has(p.id))) {
    member.portrait = '';
    member.extensions = { portraitIntentionallyAbsent: true };
  }
  const prys = saved.persons.find(p => p.name === 'Prys Craig');
  prys.portrait = 'assets/images/portraits/haus-craig/lokales-bild.webp';
  prys.notes = 'Eigene Notiz';
  const restored = resolveRegisteredFamilyUpgrade(family, saved);
  assert.equal(restored.extensions.sourceRevision, 2);
  for (const member of restored.persons) {
    const before = saved.persons.find(p => p.id === member.id);
    assert.equal(member.portrait, before.portrait || HOUSE_CRAIG_PORTRAITS[member.id] || '', member.name);
    assert.equal(member.notes, before.notes);
    if (craigAdditions.has(member.id)) assert.equal(member.extensions.portraitIntentionallyAbsent, false);
  }
  for (const key of ['parentages', 'partnerships', 'timeJumps', 'cadetBranches']) assert.deepEqual(restored[key], saved[key]);
  assert.deepEqual(resolveRegisteredFamilyUpgrade(family, restored), restored);
});
