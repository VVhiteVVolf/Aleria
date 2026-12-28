import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { WAISENHAUS_CHILDREN } from '../modules/gwynthor-waisenhaus/waisenhaus-children.mjs';
import { createWaisenhausModule } from '../modules/gwynthor-waisenhaus/waisenhaus-module.mjs';

const entry = createWaisenhausModule();
const { trees } = entry.pages.find(page => page.hierarchyPage).hierarchy;
const places = trees.find(tree => tree.id === 'waisenkinder').levels.flatMap(level => level.nodes);
const children = WAISENHAUS_CHILDREN.map(child => ({ ...child, characterId: `person--gwynthor-waisenhaus--${child.id}` }));

test('Jedes Kind hat einen eigenen Aktenlink, freie Plätze bleiben ohne Zuordnung', () => {
  assert.equal(places.length, 20);
  assert.equal(new Set(children.map(child => child.characterId)).size, 10);
  for (const { id, name, age, characterId } of children) {
    const node = places.find(place => place.id === `waise-${id}`);
    assert.equal(node.title, name);
    assert.equal(node.subtitle, `${age} Jahre`);
    assert.equal(node.portrait, `./assets/gwynthor-waisenhaus/portraits/${id}-v2.webp`);
    assert.deepEqual([...node.text.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
      [`./AleriaAlmanach.html?character=${characterId}`]);
  }
  const vacancies = places.filter(place => place.id.startsWith('freier-waisenplatz-'));
  assert.equal(vacancies.length, 10);
  for (const place of vacancies) assert.doesNotMatch(place.text, /href=|character=/);
});

test('Die Besetzung des Hauses ist in drei unveränderten Szenen frei wählbar', () => {
  assert.deepEqual(entry.sessionCast, children.map(child => child.characterId));
  const scenes = entry.pages.filter(page => page.sessionPage);
  assert.deepEqual(scenes.map(page => page.commentThreadKey),
    ['waisenhaus-pforte-hof', 'waisenhaus-lehrstube', 'waisenhaus-schreibstube']);
  for (const scene of scenes) {
    assert.deepEqual(scene.sessionParticipants, []);
    assert.ok(!scene.sessionCast?.length);
  }
});

test('Das Importpaket enthält dieselben Figurenverweise wie die Modulquelle', async () => {
  const url = new URL(`../../Charakter Archiv Exporte/Module/Rhoslyn-Draig-Haus/${entry.id}-2026-12-06.json`, import.meta.url);
  const exported = JSON.parse(await readFile(url, 'utf8'));
  assert.deepEqual(exported.module.entry, entry);
});
