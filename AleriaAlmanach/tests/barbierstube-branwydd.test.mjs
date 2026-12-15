import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { buildBranwyddRegistrations } from '../modules/barbierstube-branwydd/barbierstube-module.mjs';
import { buildBarberEconomyPage } from '../modules/barbierstube-branwydd/barbierstube-economy.mjs';
import { BARBER_STAFF } from '../modules/barbierstube-branwydd/barbierstube-staff.mjs';
import { createLocalCharacterDirectory } from '../modules/characters/character-directory-local.mjs';
import { calculateBusiness } from '../modules/economy-calculator/economy-engine.mjs';
import { readEconomyCalendar } from '../modules/economy-calculator/economy-source-venues.mjs';
import { evaluateVenueScope } from '../modules/economy-calculator/economy-venue-scope.mjs';
import { GWYNTHOR_CITY_PATH, sidebarEntryIcon } from '../modules/gwynthor-geography/gwynthor-section-layout.mjs';

const root = new URL('../../', import.meta.url);
const almanach = new URL('AleriaAlmanach/', root);
const readJson = async url => JSON.parse(await readFile(url, 'utf8'));
const registrations = buildBranwyddRegistrations();
const [{ entry, ...section }] = registrations;
const [story, guild, family, hierarchy, services] = entry.pages;
const scenes = entry.pages.filter(page => page.sessionPage);
const scenario = entry.pages.at(-1).economyCalculation.scenario;
const byWorldId = new Map(BARBER_STAFF.map(post => [post.person.worldPersonId, post]));
const hrefs = html => Array.from(html.matchAll(/href="([^"]+)"/g), ([, href]) =>
  new URL(href.replaceAll('&amp;', '&'), almanach));

test('Zum langen Kamm steht einmal in Gwynthor-Stadt und entspricht dem Importpaket', async () => {
  assert.equal(registrations.length, 1);
  assert.equal(entry.id, 'branwydd-barbierstube');
  assert.equal(entry.title, 'Zum langen Kamm');
  assert.equal(section.tab, 'Völker & Kulturen');
  assert.deepEqual(section.path, GWYNTHOR_CITY_PATH);
  assert.equal(sidebarEntryIcon(entry, section.path, section.tab), entry.symbol);
  const source = 'modules/barbierstube-branwydd/barbierstube-data.js';
  const html = await readFile(new URL('AleriaAlmanach.html', almanach), 'utf8');
  assert.equal(html.split(source).length - 1, 1);

  const script = await readFile(new URL(source, almanach), 'utf8');
  const context = { SECTIONS: [] };
  runInNewContext(script, context);
  runInNewContext(script, context);
  const pack = await readJson(new URL('Charakter Archiv Exporte/Module/Barbierstube Branwydd/branwydd-barbierstube-2026-12-15.json', root));
  assert.equal(pack.type, 'aleria-module-package');
  assert.equal(pack.version, 1);
  assert.equal(pack.module.type, 'aleria-module');
  assert.equal(pack.module.version, 1);
  assert.deepEqual(pack.module.entry, JSON.parse(JSON.stringify(entry)));
  assert.deepEqual(pack.module.section, {
    key: section.key, path: section.path, tab: section.tab, iconUrl: section.icon, desc: section.description
  });
  assert.deepEqual(structuredClone(context.SECTIONS), [{ ...pack.module.section, entries: [pack.module.entry] }]);
});

test('Elf Seiten führen zur Zunft, zum Haus, zu beiden Stammbäumen und direkt in die fünf Szenen', () => {
  assert.equal(entry.pages.length, 11);
  assert.equal(new Set(entry.pages.map(page => page.commentThreadKey)).size, 11);
  assert.ok(entry.multipage && entry.enablePageComments && !entry.appendCommentsPage);
  assert.ok(guild.guildPage && family.biographyPage && hierarchy.hierarchyPage && services.guildServicesPage);
  assert.ok(entry.pages.at(-1).economyCalculationPage);
  const house = new URL('Familien Häuser und Clans/kleinehaeuser.html?haus=haus-branwydd', root);
  const tree = new URL('Stammbäume/Stammbaum.html?family=haus-branwydd&mode=view', root);
  const gwyllach = new URL('Stammbäume/Stammbaum.html?family=haus-gwyllach&mode=view', root);
  const links = content => content.documents.map(doc => new URL(doc.link, almanach).href);
  assert.deepEqual(links(guild.guild), [house.href, tree.href]);
  assert.deepEqual(links(family.biography), [house.href, tree.href, gwyllach.href]);
  const jumps = hrefs(story.description);
  assert.equal(jumps.length, 5);
  for (const [index, scene] of scenes.entries()) {
    const link = jumps[index];
    assert.equal(link.pathname, new URL('AleriaAlmanach.html', almanach).pathname);
    assert.equal(link.searchParams.get('entry'), entry.id);
    assert.equal(link.searchParams.get('thread'), entry.id + '::session:' + scene.commentThreadKey);
  }
});

test('Vier Personalreiter bilden dieselben 20 Personen mit öffentlichen Aufgaben und Stammbaumlinks ab', () => {
  const { trees } = hierarchy.hierarchy;
  assert.deepEqual(trees.map(tree => tree.id), ['leitung', 'markt', 'fuhrhoefe', 'besuche']);
  assert.ok(trees.slice(1).every(tree => tree.parentTreeId === 'leitung'));
  assert.equal(BARBER_STAFF.length, 20);
  assert.equal(byWorldId.size, 20);
  const posts = new Map(BARBER_STAFF.map(post => [post.key, post]));
  const nodes = trees.flatMap(tree => tree.levels.flatMap(level => level.nodes));
  assert.deepEqual(new Set(nodes.map(node => node.id)), new Set(posts.keys()));
  for (const node of nodes) {
    const { person, role } = posts.get(node.id);
    assert.equal(node.title, person.name);
    assert.equal(node.subtitle, role);
    assert.equal(node.portrait, '../Stammbäume/' + person.portrait);
    const [link] = hrefs(node.text);
    assert.equal(link.searchParams.get('family'), 'haus-branwydd');
    assert.equal(link.searchParams.get('person'), person.id);
  }
  assert.doesNotMatch(JSON.stringify([trees, scenes, scenario.workers]), /Agentin|Spionage|Schattenfamilie/i);
});

test('Alle Rollen der fünf Szenen sind mit Bild und öffentlicher Akte in Gwynthor auswählbar', async () => {
  assert.deepEqual(scenes.map(page => page.commentThreadKey),
    ['branwydd-bank', 'branwydd-fenster', 'branwydd-rosenhof', 'branwydd-fuhrhof', 'branwydd-hinterstube']);
  assert.equal(new Set(scenes.map(page => page.image)).size, 5);
  assert.deepEqual(new Set(scenes.flatMap(page => page.sessionCast)), new Set(byWorldId.keys()));
  for (const page of scenes) {
    assert.ok(page.image && page.sessionIntro && page.sessionHint);
    assert.equal(new Set(page.sessionCast).size, page.sessionCast.length);
    assert.deepEqual(page.sessionCastDetails.map(row => row.id), page.sessionCast);
    for (const { id, role } of page.sessionCastDetails) {
      const post = byWorldId.get(id);
      assert.equal(role, post.role);
      assert.ok(page.sessionIntro.includes(post.person.name));
    }
  }

  const directory = createLocalCharacterDirectory({
    fetch: async url => ({ ok: true, json: () => readJson(url) })
  });
  const register = (await directory.loadPackagedSummaries()).project([]);
  const tabs = await directory.loadTabConfig();
  for (const [id, { person, role, detail }] of byWorldId) {
    assert.equal(tabs.map.Gwynthor.filter(value => value === id).length, 1, id);
    const matches = register.filter(row => row.id === id);
    assert.equal(matches.length, 1, id);
    assert.equal(matches[0].portrait, '../Stammbäume/' + person.portrait);
    const character = await directory.loadFull(id);
    assert.equal(character.identity.worldPersonId, id);
    assert.equal(character.name, person.name);
    assert.equal(character.role, role);
    assert.equal(character.bio, detail);
    assert.doesNotMatch(JSON.stringify(character), /Agentin|Spionage|Schattenfamilie/i);
  }
});

test('Die sechs Preise bleiben bei vertauschten Karten mit dem richtigen Dienst verbunden', () => {
  const prices = { rasur: 2, bartschnitt: 3, haarschnitt: 3, rosenpflege: 4, hausbesuch: 6, rosenwasser: 1 };
  const costs = model => Object.fromEntries(model.channels.map(row => [row.id.slice('service-'.length), row.unitCopper]));
  assert.equal(services.guildServices.services.length, 6);
  assert.equal(scenario.channels.length, 6);
  assert.deepEqual(costs(scenario), prices);
  const copy = structuredClone(entry);
  const cards = copy.pages.find(page => page.guildServicesPage).guildServices.services;
  cards.reverse();
  const cut = cards.find(card => card.id === 'haarschnitt');
  cut.terms = '7 Kupfertaler';
  const updated = buildBarberEconomyPage(copy).economyCalculation.scenario;
  assert.deepEqual(costs(updated), { ...prices, haarschnitt: 7 });
  cut.terms = '';
  assert.throws(() => buildBarberEconomyPage(copy), /Preis/);
});

test('Die Wochenrechnung zählt jeden Beschäftigten einmal und trennt Zusatzfüllungen von Besuchen', async () => {
  const calendar = await readEconomyCalendar();
  const result = calculateBusiness(scenario, calendar);
  assert.equal(result.activeCount, 20);
  assert.deepEqual(result.owners.map(owner => owner.name), ['Haus Brânwydd']);
  const paid = scenario.workers.filter(worker => worker.kind !== 'owner');
  assert.deepEqual(paid.map(worker => worker.name).sort(), BARBER_STAFF.map(post => post.person.name).sort());
  assert.equal(result.visits, 360);
  const refill = result.channels.find(channel => channel.id === 'service-rosenwasser');
  assert.equal(refill.quantity, 36);
  assert.equal(result.channels.filter(channel => channel !== refill).reduce((sum, channel) => sum + channel.quantity, 0), result.visits);
  // Die Rechenengine liefert Hundertstel Kupfertaler.
  assert.equal(result.totals.gross, 108000);
  assert.equal(result.totals.payroll, 74100);
  assert.equal(result.totals.levy, 2160);
  assert.equal(result.totals.freeCash, 2256);
});

test('Die Betriebskalkulation braucht eine Szene, bepreiste Dienste und ein eigenes Modell', () => {
  const eligible = (changes = {}) => evaluateVenueScope({ ...entry, ...changes }, section).eligible;
  const noModel = entry.pages.filter(page => !page.economyCalculationPage);
  assert.ok(eligible());
  assert.equal(eligible({ pages: noModel }), false);
  assert.equal(eligible({ pages: entry.pages.filter(page => !page.sessionPage) }), false);
  assert.equal(eligible({ pages: entry.pages.filter(page => !page.guildServicesPage) }), false);
  assert.equal(eligible({ economyCalculationDeferred: true }), false);
  assert.equal(eligible({ id: 'gwynthorer-theater' }), false);
  assert.equal(evaluateVenueScope(entry, { ...section, tab: 'Figuren' }).eligible, false);
  assert.ok(eligible({ title: 'Badehaus', pages: noModel }));
});

test('Alle 14 im Modul verwendeten WebP-Dateien entsprechen dem Bildmanifest', async () => {
  const { images } = await readJson(new URL('assets/barbierstube-branwydd/manifest.json', almanach));
  const paths = new Set([entry.symbol, story.image, guild.image, ...scenes.map(scene => scene.image),
    ...services.guildServices.services.map(card => card.icon)].map(path => new URL(path, almanach).href));
  assert.equal(images.length, 14);
  assert.equal(paths.size, 14);
  assert.deepEqual(new Set(images.map(image => new URL(image.path, root).href)), paths);
  for (const image of images) {
    const bytes = await readFile(new URL(image.path, root));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', image.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), image.sha256, image.path);
  }
});
