import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';
import vm from 'node:vm';
import { buildWindreiter } from '../modules/windreiter/windreiter-model.mjs';
import { renderArchiveSectionRegistration } from '../modules/archive/archive-section-registration.mjs';

const root = new URL('../modules/windreiter/', import.meta.url);
const source = JSON.parse(readFileSync(new URL('sources/windreiter.json', root), 'utf8'));
const entries = [buildWindreiter(source)];
const strings = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];

test('Windreiter retains the original source and uses its historical and service text', () => {
  assert.equal(createHash('sha256').update(readFileSync(new URL('sources/windreiter.html', root))).digest('hex'), source.sha256);
  const content = strings(entries[0]).join('\n');
  for (const block of source.blocks.slice(0, 15)) assert(content.includes(block.html), block.text.slice(0, 80));
  for (const block of source.blocks.slice(15)) assert(!content.includes(block.html), block.text.slice(0, 80));
  assert.equal(source.images.length, 17);
  for (const item of source.images) {
    const file = new URL(`../../${item.file}`, root);
    assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'), item.sha256);
  }
});

test('all four layouts retain page order and keep duties separate from military ranks', () => {
  const pages = entries[0].pages;
  assert.equal(pages.length, 11);
  assert.equal(pages.filter(page => page.guildPage).length, 1);
  assert.equal(pages.filter(page => page.guildServicesPage).length, 1);
  assert.equal(pages.filter(page => page.hierarchyPage).length, 0);
  assert.deepEqual(pages.flatMap((page, index) => page.rankDirectoryPage ? [[index, page.rankDirectory.layout]] : []),
    [[4, 'list'], [5, 'hierarchy'], [6, 'pyramid'], [8, 'parallel']]);
  assert.deepEqual(pages.map((page, index) => page.commentThreadKey || String(index)),
    Array.from({ length: 11 }, (_, index) => String(index)));

  const directory = pages[6].rankDirectory;
  assert.deepEqual(directory.ranks.map(rank => rank.title), [
    'Gildenoberhaupt und Oberkommandant', 'Kommandant eines Gebiets', 'Hauptmann', 'Linke und Rechte Hand',
    'Bannerführer', 'Kernmitglied', 'Windreiter', 'Rekrut'
  ]);
  const rank = id => directory.ranks.find(item => item.id === id);
  assert.equal(rank('haende').parentId, rank('hauptmann').parentId);
  assert.equal(rank('haende').parentId, 'kommandant');
  assert.match(rank('haende').description, /kein eigenes Banner/);
  assert.match(rank('kernmitglied').description, /Staffeln anführen/);
  assert.deepEqual(pages[4].rankDirectory.ranks
    .filter(item => item.groupId === 'fachrollen').map(item => item.title), ['Heiler', 'Kleriker', 'Kundschafter']);

  for (const page of pages.filter(page => page.rankDirectoryPage)) {
    const { groups, ranks } = page.rankDirectory;
    assert.equal(new Set(ranks.map(item => item.id)).size, ranks.length);
    for (const rank of ranks) {
      if (rank.groupId) assert(groups.some(group => group.id === rank.groupId));
      const seen = new Set([rank.id]);
      let parent = rank.parentId;
      while (parent) {
        assert(!seen.has(parent)); seen.add(parent);
        const ancestor = ranks.find(candidate => candidate.id === parent);
        assert(ancestor); parent = ancestor.parentId;
      }
    }
  }
});

test('authority, territorial banners, offices and bannerless members follow the latest instructions', () => {
  const pages = entries[0].pages;
  const authority = pages[5].rankDirectory.ranks;
  const command = authority.find(item => item.id === 'oberkommando');
  assert.match(command.description, /weltweit.*Blutstadt.*Lothir.*regionale Führung/);
  assert.equal(authority.find(item => item.id === 'hauptbanner').parentId, command.id);
  const regional = pages[8].rankDirectory.ranks;
  assert.deepEqual(regional.filter(item => item.groupId === 'gebiete').map(item => item.id),
    ['estryll', 'lothir', 'aldervan-nord', 'aldervan-sued', 'tirnara']);
  assert.match(regional.find(item => item.id === 'cynwrig').description, /Kettensprengern.*anerkann.*gründete.*später/);
  assert.match(pages[7].description, /Nesseltal als fiktives Beispiel/);
  assert.match(pages[7].description, /Banner.*Verwaltung diesem Banner an/);
  assert.match(pages[7].description, /Lone Wolves.*registriert.*keinem Banner.*Verträge/);
});

test('builtin categories relocate existing entries without replacing edits or duplicating IDs', () => {
  const old = { id: 'drakenschluck-soeldner', title: 'Edited Drakenschluck', pages: [{ description: 'Existing user content' }] };
  const schwarzfische = { id: 'schwarzfische-windreiter', title: 'Die Schwarzen Fische', pages: [{ description: 'Existing Cynwrig lore', commentThreadKey: 'existing-comments' }] };
  const context = vm.createContext({ SECTIONS: [{ key: 'Söldner', tab: 'Söldner', entries: [old, schwarzfische, { id: 'unrelated' }] }] });
  const retinues = readFileSync(new URL('../modules/house-retinues/house-retinues-data.js', import.meta.url), 'utf8');
  const windreiter = readFileSync(new URL('windreiter-data.js', root), 'utf8');
  for (let repeat = 0; repeat < 2; repeat++) { vm.runInContext(retinues, context); vm.runInContext(windreiter, context); }
  const location = id => context.SECTIONS.find(section => section.entries.some(entry => entry.id === id));
  assert.equal(location(old.id).entries[0], old);
  assert.deepEqual(Array.from(location(old.id).path), ['Drakenschluck Söldner']);
  assert.deepEqual(Array.from(location('windreiter').path), ['Die Windreiter']);
  assert.deepEqual(Array.from(location('schwarzfische-windreiter').path), ['Die Windreiter', 'Estryll Banden', 'Die Schwarzen Fische']);
  assert.equal(location('schwarzfische-windreiter').entries[0], schwarzfische);
  assert.equal(location('unrelated').entries.length, 1);
  const ids = context.SECTIONS.flatMap(section => section.entries.map(entry => entry.id));
  assert.equal(new Set(ids).size, ids.length);
  const futurePath = ['Windreiter', 'Schwarzfische', 'Stollenbrüder', 'Spätere kleine Bande'];
  vm.runInContext(renderArchiveSectionRegistration('registerFutureBand', [{ tab: 'Söldner', path: futurePath, entry: { id: 'future-band' } }], 'test'), context);
  assert.deepEqual(Array.from(location('future-band').path), futurePath);
});

test('service data survives sanitation and ignores malformed or empty rows', () => {
  const context = vm.createContext({});
  vm.runInContext(readFileSync(new URL('../modules/guild-services/guild-services-data.js', import.meta.url), 'utf8'), context);
  context.input = entries[0].pages.find(page => page.guildServicesPage).guildServices;
  const clean = JSON.parse(JSON.stringify(vm.runInContext('sanitizeGuildServicesData(input)', context)));
  assert.deepEqual(clean, context.input);
  assert.equal(clean.services.length, 5);
  context.input = { services: [null, {}, { title: '  Dienst  ' }], title: null };
  const malformed = JSON.parse(JSON.stringify(vm.runInContext('sanitizeGuildServicesData(input)', context)));
  assert.equal(malformed.services.length, 1);
  assert.equal(malformed.services[0].title, 'Dienst');
  assert.equal(malformed.title, '');
});

test('all module image references exist and generated artwork has the requested format', () => {
  const base = new URL('../AleriaAlmanach.html', import.meta.url);
  const project = new URL('../../', import.meta.url);
  for (const ref of strings(entries).filter(value => /^(?:\.\.?\/|\/shared\/)/.test(value))) {
    const file = ref.startsWith('/') ? new URL(ref.slice(1), project) : new URL(ref, base);
    assert(existsSync(file), ref);
  }
  const manifest = JSON.parse(readFileSync(new URL('image-prompts.json', root), 'utf8'));
  assert.equal(manifest.mode, 'built-in image_gen');
  assert.equal(manifest.images.length, 8);
  for (const item of manifest.images) {
    const png = readFileSync(new URL(item.file, base));
    const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
    assert.equal(width * (item.id.startsWith('service-') ? 1 : 3), height * (item.id.startsWith('service-') ? 1 : 2));
    if (item.id.startsWith('service-')) assert.equal(png[25], 6, 'Service icon must have PNG alpha');
  }
});

test('Windreiter hierarchies use their own square alpha badges and retain historic banner crests', () => {
  const base = new URL('../AleriaAlmanach.html', import.meta.url);
  const directions = entries[0].pages.filter(page => page.rankDirectoryPage);
  const ranks = directions.flatMap(page => page.rankDirectory.ranks);
  const crest = file => `./public/assets/windreiter/references/${file}.png`;
  const historicIcons = {
    oberkommando: crest('hYDXEHa'), estryll: crest('xYZyjk3'), lothir: crest('j7kdWaF'),
    'aldervan-nord': crest('QAH2omf'), 'aldervan-sued': crest('sgOHGlu'),
    tirnara: crest('iKmfEUQ'), cynwrig: crest('xYZyjk3')
  };
  const badges = new Set();
  for (const rank of ranks) {
    if (Object.hasOwn(historicIcons, rank.id)) {
      assert.equal(rank.icon, historicIcons[rank.id]);
    } else {
      assert.match(rank.icon, /^\.\/public\/assets\/windreiter\/hierarchy-icons\/[a-z0-9-]+-v[1-9]\d*\.png$/);
      badges.add(rank.icon);
    }
  }
  assert.ok(badges.size > 0);
  for (const badge of badges) {
    const png = readFileSync(new URL(badge, base));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[25]], [256, 256, 6]);
  }
});
