import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { projectHouseDirectories } from '../../shared/world-directory/house-projection.mjs';
import { getRegisteredFamily } from '../../Stammbäume/assets/js/data/families.registry.js';
import { HOUSE_BIOGRAPHY_DEFAULTS } from '../../Stammbäume/assets/js/data/house-biographies.registry.js';
import { hasNobleCourt } from '../modules/court/house-court-model.mjs';

const root = new URL('../../', import.meta.url);
const houses = new URL('../', import.meta.url);
const id = 'haus-branwydd';

async function loadScript(url) {
  const context = { window: {} };
  runInNewContext(await readFile(url, 'utf8'), context, { filename: url.pathname });
  return context.window;
}

const registry = (await loadScript(new URL('haeuser.registry.js', houses))).HaeuserRegistry;
const page = (await loadScript(new URL(registry.byId(id).data, houses))).HAEUSER_DATA;
const family = getRegisteredFamily(id).family;

test('Haus Brânwydd verbindet die Bürgerhausseite mit der eigenen Kurzbiografie und Familienakte', () => {
  const bio = family.extensions.houseBiographyModule;
  assert.equal(page.meta.id, id);
  assert.equal(page.meta.type, 'Bürgerliches Haus');
  assert.equal(hasNobleCourt(page), false);
  assert.equal(page.profile.liege, 'Haus Draig');
  assert.equal(page.images['haus-wappen'].src, `../Stammbäume/${family.document.emblem}`);
  assert.equal(new URL(page.familyTreeEmbed.src, houses).searchParams.get('family'), id);
  assert.equal(bio.house.crestImage, page.images['haus-wappen'].src);
  assert.equal(bio.stats.find(([label]) => label === 'Oberhaupt')[1], 'Iorath Brânwydd');
  assert.equal(new URL(bio.house.documents[0].link, houses).href, new URL(registry.linkFor(id), houses).href);
  assert.match(page.sections.holdings, /Zunft der Barbiere/);
  assert.match(bio.house.biographyText, /kleinen Gwyllach/);
  assert.match(page.profile.origin, /Artemir Korugan aus Ishtaran/);
  assert.match(page.sections.cultureReligion, /silberne Krähe.*smaragdgrünen Grund/);
  assert.match(JSON.stringify(bio.house), /Artemir Korugan/);
});

test('Hausseite und Kurzbiografie nennen die Agentinnen und die drei Ehen in Llysfaen', () => {
  const { extraSections } = family.extensions.houseBiographyModule.house;
  const summary = extraSections.map(section => section.text).join('\n');
  for (const text of [page.sections.conflictsAlliances, summary]) {
    assert.match(text, /Gwyllach und die Draig.*drei Agentinnen/);
    assert.match(text, /Arianell.*Rosenwasser.*Markt/);
    assert.match(text, /Elenid.*Garan.*Barbiergesellin.*Hausbesuch.*Stimme/);
    assert.match(text, /Alwen.*Schreiberin.*Fuhrhof.*Frachtlisten.*Emlyn und Talaneth.*Beda/);
  }
  for (const text of [page.sections.familyTree, summary]) {
    assert.match(text, /Llysfaen.*Kräutergärtnerin Tangwen.*Elisedd Talfryn/);
    assert.match(text, /Gwenfron.*Sattelnäherin.*Ilar Jernigan/);
    assert.match(text, /Mairwen.*Pferdepflegerin.*Owrell Jernigan/);
  }
  assert.match(page.sections.holdings, /Meinir.*Leinen/);
  const defaults = HOUSE_BIOGRAPHY_DEFAULTS[id];
  assert.ok(defaults.sourceRevision >= 3);
  for (const previous of ['5965:6108fa7a:76b71698', '6080:8912127f:420908d9']) {
    assert.ok(defaults.replacedDefaultFingerprints.includes(previous), previous);
  }
});

test('Porträts und Personenlinks stimmen mit den Ursprungsakten überein', async () => {
  const linked = new Set();
  for (const { src, href } of Object.values(page.images)) {
    await access(new URL(src, houses));
    if (!href) continue;
    const params = new URL(href, houses).searchParams;
    if (!params.has('person')) continue;
    const source = getRegisteredFamily(params.get('family')).family;
    const person = source.persons.find(entry => entry.id === params.get('person'));
    assert.ok(person, href);
    assert.equal(src, `../Stammbäume/${person.portrait}`);
    linked.add(person.id);
  }
  for (const person of ['artemir-branwydd', 'eirlys-gwyllach', 'unknown-mablen-spouse', 'cynog-branwydd', 'merfyn-branwydd', 'myrddin-draig']) {
    assert.ok(linked.has(person), person);
  }
});

test('Stadt und Grafschaft führen Brânwydd einmal im Bürgerregister mit demselben Wappen', async () => {
  const { KONTINENTE_DATA: countySource } = await loadScript(new URL(
    'Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/grafschaft.data.js', root
  ));
  const { ORT_DATA: citySource } = await loadScript(new URL(
    'Orte/Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Gwynthors_Bannkreis/Gwynthor/ort.data.js', root
  ));
  const county = projectHouseDirectories(countySource, countySource.meta.id, 'territories');
  const city = projectHouseDirectories(citySource, citySource.meta.id, 'places');
  const stall = city.merchants.filter(entry => entry.id === 'branwydd-barbierstube');
  assert.equal(stall.length, 1);
  assert.match(stall[0].trade, /Rasur.*Bartpflege.*Hausbesuche/);
  const countyCards = county.view.familySections.filter(group => group.title.startsWith('Bürgerliche Häuser'))
    .flatMap(group => group.cards).filter(card => card.id === id);
  const cityCards = city.houses.filter(group => group.title === 'Bürgerliche Häuser')
    .flatMap(group => group.items).filter(card => card.familyId === id);
  assert.equal(countyCards.length, 1);
  assert.equal(cityCards.length, 1);
  assert.equal(countyCards[0].href, `/Familien%20H%C3%A4user%20und%20Clans/${registry.linkFor(id)}`);
  assert.equal(cityCards[0].href, countyCards[0].href);
  assert.equal(countyCards[0].imageSrc, `/Stammbäume/${family.document.emblem}`);
  assert.equal(decodeURI(cityCards[0].emblem), countyCards[0].imageSrc);
  for (const card of [countyCards[0], cityCards[0]]) {
    assert.equal(card.seat, 'Gwynthor');
    assert.equal(card.rank, 'Bürgerliches Haus');
  }
});
