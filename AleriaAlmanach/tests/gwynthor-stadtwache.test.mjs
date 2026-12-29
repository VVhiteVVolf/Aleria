import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { buildWatchRegistration } from '../modules/gwynthor-stadtwache/watch-entry.mjs';
import { activeWatch, formerWatchman } from '../modules/gwynthor-stadtwache/watch-roster.mjs';
import { migrateGroupLandingEntry } from '../modules/landing/group-landing-migration.js';
import { resolveGroupRoster } from '../modules/landing/group-landing-roster.js';

const { tab, path, entry } = buildWatchRegistration();
const hierarchy = entry.pages.find(page => page.hierarchyPage).hierarchy;
const { landing } = entry.pages.find(page => page.landingPage);

test('Dienstgrade und unbenannte Ämter bleiben von den Personenakten getrennt', () => {
  const [current, former] = hierarchy.trees;
  assert.deepEqual(current.levels.map(level => level.nodes.length), [1, 2, 4, 1, 1, 3]);
  for (const index of [1, 2, 4]) {
    assert.ok(current.levels[index].nodes.every(node => node.subtitle === 'Nicht benannt' && !node.portrait));
  }
  assert.equal(current.levels[3].nodes[0].title, 'Leutnant');
  assert.equal(current.levels[3].nodes[0].subtitle, 'Edric Brynfael');
  assert.equal(former.levels[0].nodes[0].subtitle, 'Idwalladr Arwydd');
  assert.equal(formerWatchman.status, 'dead');
  assert.ok(!entry.sessionCast.includes(formerWatchman.id));
});

test('Nur die aktiven Cochllamwyr stehen in Besetzung und Gruppenübersicht', () => {
  const roster = resolveGroupRoster(entry, landing.group, activeWatch);
  assert.deepEqual(roster.map(member => member.name), [
    'Ferydnand Gafyr', 'Edric Brynfael', 'Ilar Glynmor', 'Mabli Brynfael', 'Aled Brynfael'
  ]);
  assert.deepEqual(roster.map(member => member.characterId), entry.sessionCast);
  assert.deepEqual(entry.sessionCast, activeWatch.map(person => person.id));
  assert.equal(new Set(entry.sessionCast).size, roster.length);
  assert.ok(roster.every(member => member.assignment === 'active' && member.portrait));
  assert.equal(landing.presentation, 'folio');
  assert.equal(migrateGroupLandingEntry(entry, { tab }), entry);
  assert.equal(new Set(entry.pages.map(page => page.commentThreadKey)).size, 5);
});

test('Archiveintrag und importierbares Paket verwenden dieselbe Akte und dieselben Verweise', async () => {
  const read = file => readFile(new URL(file, import.meta.url), 'utf8');
  const script = await read('../modules/gwynthor-stadtwache/watch-data.js');
  const context = vm.createContext({ SECTIONS: [] });
  vm.runInContext(script, context);
  vm.runInContext(script, context);
  const [section] = context.SECTIONS;
  assert.equal(context.SECTIONS.length, 1);
  assert.equal(section.entries.length, 1);
  assert.equal(section.tab, 'Gruppen');
  assert.deepEqual([...section.path], ['Cenyr', 'Celtigerns Wacht', 'Gwynthor']);
  const data = JSON.parse(await read('../../Charakter Archiv Exporte/Module/Gwynthor Stadtwache/gwynthor-stadtwache-2026-12-28.json'));
  assert.deepEqual(data.module.section.path, path);
  assert.equal(JSON.stringify(section.entries[0]), JSON.stringify(entry));
  assert.equal(JSON.stringify(data.module.entry), JSON.stringify(entry));
});
