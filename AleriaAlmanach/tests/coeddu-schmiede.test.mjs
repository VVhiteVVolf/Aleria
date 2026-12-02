import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { buildCoedduForgeRegistration } from '../modules/coeddu-schmiede/coeddu-module.mjs';
import { GWYNTHOR_CITY_PATH } from '../modules/gwynthor-geography/gwynthor-section-layout.mjs';
import { getRegisteredFamily } from '../../Stammbäume/assets/js/data/families.registry.js';

const { entry, ...section } = buildCoedduForgeRegistration();
const almanach = new URL('../', import.meta.url);
const expectedStaff = ['maelyr', 'perdin', 'ellwen', 'cyrban', 'saireth', 'helygeth', 'rhydian', 'thalor']
  .map(name => `person--haus-coeddu--${name}-coeddu`);
const serviceKeys = [
  'schwertauftrag', 'plattenharnisch', 'passform', 'pruefung-instandsetzung',
  'draig-regulaer', 'draig-leibgarde', 'ritterhaus-auftrag', 'abnahme-lieferung'
];

test('the forge has its own Gwynthor-Stadt service entry and no goods or sale payload', () => {
  assert.equal(entry.id, 'coeddu-schmiede');
  assert.deepEqual(section, { tab: 'Völker & Kulturen', path: GWYNTHOR_CITY_PATH });
  assert.equal(entry.pages.length, 8);
  assert.deepEqual(entry.pages.map(page => [
    'guildPage', 'biographyPage', 'hierarchyPage', 'guildServicesPage', 'sessionPage'
  ].find(type => page[type]) || 'overview'), [
    'overview', 'guildPage', 'biographyPage', 'hierarchyPage', 'guildServicesPage',
    'sessionPage', 'sessionPage', 'sessionPage'
  ]);
  assert.equal(entry.pages.some(page => page.tradeCatalogPage || page.goodsTablePage || page.tradeCatalog), false);
  assert.deepEqual(entry.sessionCast, expectedStaff);
});

test('the eight commissioned services preserve two Draig order routes and the house pattern', () => {
  const { guildServices } = entry.pages.find(page => page.guildServicesPage);
  assert.deepEqual(guildServices.services.map(service => service.icon), serviceKeys.map(key => `./assets/coeddu-schmiede/services/${key}.webp`));
  const [regular, garde, guest] = guildServices.services.slice(4, 7);
  assert.match(regular.description, /Waffenknechte und Ritter/);
  assert.match(regular.terms, /eigener Liste/);
  assert.match(garde.description, /eigenen Muster der Leibgarde/);
  assert.match(garde.terms, /gesonderte Freigabe und Abnahme/);
  assert.match(guest.terms, /freier Werkstattzeit und ausdrücklicher Zusage/);
  assert.match(guildServices.conditions, /Coeddu-Hausmuster bleibt dem Eigenbedarf der Familie vorbehalten/);
  assert.match(guildServices.services[3].scope, /Schwertern und Plattenharnischen/);
});

test('hierarchy uses the real family portraits and distinct anonymous order and workshop roles', async () => {
  const { hierarchy } = entry.pages.find(page => page.hierarchyPage);
  assert.deepEqual(hierarchy.trees.map(tree => tree.id), ['werkstatt', 'kontor', 'auftraggeber', 'familienverbindungen']);
  const cards = hierarchy.trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));
  assert.equal(cards.length, 16);
  assert.equal(new Set(cards.map(card => card.id)).size, cards.length);
  const family = getRegisteredFamily('haus-coeddu').family;
  for (const card of cards.filter(card => card.portrait)) {
    const person = family.persons.find(person => card.id === `coeddu-schmiede-person-${person.id}`);
    assert.ok(person, card.title);
    assert.equal(card.title, person.name);
    assert.equal(card.portrait, `../Stammbäume/${person.portrait}`);
    await access(new URL(card.portrait, almanach));
  }
  const customers = hierarchy.trees.find(tree => tree.id === 'auftraggeber').levels.flatMap(level => level.nodes);
  assert.deepEqual(customers.map(card => card.id), [
    'coeddu-schmiede-rolle-draig-regulaer', 'coeddu-schmiede-rolle-draig-leibgarde', 'coeddu-schmiede-rolle-ritterhaus'
  ]);
  assert.ok(customers.every(card => card.portrait === ''));
  const llywelyn = cards.find(card => card.title === 'Llywelyn Coeddu');
  assert.match(llywelyn.subtitle, /Leibgardist der Draig/);
  assert.ok(!entry.sessionCast.includes('person--craigddu--person-d189ca4a'));
});

test('three independent playable scenes resolve through the regular comment router and known cast identities', async () => {
  const context = {};
  vm.runInNewContext(await readFile(new URL('modules/comments/comments-routing.js', almanach), 'utf8'), context);
  const scenes = entry.pages.filter(page => page.sessionPage);
  assert.deepEqual(scenes.map(page => context.getCommentThreadForPage(page, entry, entry.pages.indexOf(page)).threadId), [
    'coeddu-schmiede::session:coeddu-szene-empfang-und-abnahme',
    'coeddu-schmiede::session:coeddu-szene-schmiedewerkstatt',
    'coeddu-schmiede::session:coeddu-szene-kontor-und-ausgabe'
  ]);
  const snapshot = JSON.parse(await readFile(new URL('../../CharakterDatenbank/generated/characters.snapshot.json', import.meta.url), 'utf8'));
  const knownIds = new Set(snapshot.characters.map(person => person.identity?.worldPersonId));
  assert.ok(expectedStaff.every(id => knownIds.has(id)));
  assert.ok(scenes.every(page => page.sessionCast.every(id => expectedStaff.includes(id))));
  assert.ok(scenes.every(page => page.sessionLocation && page.sessionIntro && page.sessionHint));
  assert.equal(new Set(entry.pages.map(page => page.commentThreadKey)).size, entry.pages.length);
});

test('generated archive registration is idempotent and the local export reuses the same pages', async () => {
  const neighbor = { id: 'existing-city-entry' };
  const context = { SECTIONS: [{ ...section, entries: [neighbor] }] };
  const script = await readFile(new URL('modules/coeddu-schmiede/coeddu-data.js', almanach), 'utf8');
  vm.runInNewContext(script, context);
  vm.runInNewContext(script, context);
  assert.equal(context.SECTIONS.length, 1);
  assert.equal(context.SECTIONS[0].entries[0], neighbor);
  assert.equal(context.SECTIONS[0].entries.length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(context.SECTIONS[0].entries[1])), entry);
  const exportUrl = new URL('../../Charakter Archiv Exporte/Module/Coeddu-Auftragsschmiede/coeddu-schmiede-2026-12-02.json', import.meta.url);
  const draft = await readFile(exportUrl, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (draft === null) return;
  const output = JSON.parse(draft);
  assert.equal(output.localDraft, true);
  assert.equal(output.publicationAllowed, false);
  assert.deepEqual(output.module, { type: 'aleria-module', version: 1, section, entry });
});
