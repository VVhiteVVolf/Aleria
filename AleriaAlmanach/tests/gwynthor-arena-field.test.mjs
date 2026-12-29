import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { buildGwynthorArena } from '../modules/gwynthor-arena/arena-module.mjs';
import { TEAM_NAME } from '../modules/gwynthor-arena/guild-identity.js';
import { fieldButtons } from '../modules/battlefield/field-encounter.js';
import { createSceneField, isScenePlan } from '../modules/battlefield/field-scene-templates.js';
import { assignRoster, createField, fieldFromHistory, readField } from '../modules/battlefield/field-state.js';
import { freeCell } from '../modules/battlefield/field-geometry.js';
import { imagePosition, metricSize } from '../modules/battlefield/field-hex.js';
import { metricTrace } from '../modules/battlefield/field-metric.js';

const arena = buildGwynthorArena();
const sessions = arena.pages.filter(page => page.sessionPage)
  .map(page => `${arena.id}::session:${page.commentThreadKey}`);
const sand = sessions[0];

test('The combined archive keeps the original arena threads followed by nine guild pages', () => {
  assert.equal(arena.id, 'gwynthor-kampfarena');
  assert.equal(arena.title, 'Kampfarena und Kämpfergilde von Gwynthor');
  assert.equal(arena.pages.length, 13);
  const keys = arena.pages.map(page => page.commentThreadKey);
  assert.deepEqual(keys.slice(0, 4), [
    'gwynthor-arena-einordnung', 'gwynthor-arena-kampfflaeche',
    'gwynthor-arena-tribuenen', 'gwynthor-arena-kaempferraeume',
  ]);
  assert.deepEqual(keys.slice(4).sort(), [
    'gwynthor-gilde-farben', 'gwynthor-gilde-kader', 'gwynthor-gilde-liga', 'gwynthor-gilde-ligakader', 'gwynthor-gilde-pokal',
    'gwynthor-gilde-raenge', 'gwynthor-gilde-verein', 'gwynthor-gilde-vereine', 'gwynthor-gilde-verwaltung',
  ]);
  assert.equal(sessions.length, 3);
  assert.ok(arena.pages.slice(1, 4).every(page => page.sessionPage));
  assert.ok(!arena.pages.some(page => page.mapTemplatePage));
  const { description } = arena.pages[0];
  assert.ok(description.includes(TEAM_NAME));
  assert.doesNotMatch(description, /\/Karten\/|entry=gwynthor-kaempfergilde/);
});

test('The battlefield retains its scene name and documented artwork', async () => {
  const receipt = new URL('../docs/art/gwynthor-arena-20261228/generation-receipts.json', import.meta.url);
  const { active } = JSON.parse(await readFile(receipt, 'utf8'));
  const { name, background } = createSceneField(sand);
  assert.equal(name, 'Kampfarena von Gwynthor');
  assert.equal(background, './assets/kampfkarte/gwynthor-arena-v2.webp');
  assert.equal(active.threadId, sand);
  const image = new URL(background, new URL('../', import.meta.url));
  assert.equal(new URL(active.destination, new URL('../../', import.meta.url)).href, image.href);
  assert.equal(createHash('sha256').update(await readFile(image)).digest('hex'), active.sha256);
});

test('Spectators see only a preview on empty sand, while saved and disabled fields retain precedence', () => {
  const history = Object.freeze([{ id: 'intro', text: 'Der Sand ist leer.' }]);
  const preview = fieldButtons(history, null, sand);
  assert.match(preview, /data-combat-encounter-action="view-field"/);
  assert.ok(preview.includes(`data-thread-id="${sand}"`));
  assert.ok(preview.includes('Kampfkarte ansehen'));
  assert.doesNotMatch(preview, /data-distribute-loot|edit-field|session-access/);
  assert.equal(fieldFromHistory(history), null);
  for (const id of [...sessions.slice(1), sand + '-andere-szene']) assert.equal(fieldButtons(history, null, id), '');
  const saved = { id: 'plan', serverValidatedMechanics: true, battlefield: createField() };
  const active = fieldButtons([saved], null, sand);
  assert.match(active, /Schlachtfeld/);
  assert.match(active, /data-distribute-loot/);
  assert.doesNotMatch(active, /Kampfkarte ansehen/);
  const disabled = { ...saved, battlefield: { ...saved.battlefield, enabled: false } };
  assert.doesNotMatch(fieldButtons([disabled], null, sand), /view-field|Kampfkarte ansehen/);
});

test('Only the sand scene proposes the illustrated arena when setting up a field', () => {
  const map = readField(createSceneField(sand));
  assert.ok(isScenePlan(sand, map));
  assert.equal(map.movement, 'free');
  const { width, height } = metricSize(map);
  assert.ok(Math.abs(width / height - 1.5) < 1e-8);
  assert.equal(fieldFromHistory([]), null);
  const old = { ...createField(), enabled: false, name: 'Alter Entwurf' };
  const existing = fieldFromHistory([{ id: 'vorher', battlefield: old, serverValidatedMechanics: true }]);
  assert.equal(existing.enabled, false);
  assert.equal(existing.name, old.name);
  assert.equal(isScenePlan(sand, existing), false);
  for (const id of [...sessions.slice(1), sand + '-andere-szene', undefined]) {
    assert.equal(isScenePlan(id, map), false);
    assert.deepEqual(createSceneField(id), { ...createField(), movement: 'free' });
  }
});

test('Home fighters enter on the right and visitors on the left in their own club gear', () => {
  const map = readField(createSceneField(sand));
  const intro = arena.pages.find(page => page.sessionPage).sessionIntro;
  assert.match(intro, /Gwynthors Kämpfer.*rechte Tor/);
  assert.match(intro, /Gäste.*linke.*Wappenröcken/);
  assert.deepEqual(map.entries.map(p => p.side), ['party', 'enemy']);
  assert.ok(map.entries[0].u > .85 && map.entries[1].u < .15);
  assert.ok(map.entries.every(p => freeCell(map, p)));
  const roster = ['heim', 'gast', 'heim', 'gast'].map((partyId, i) => ({ actorId: String(i), partyId }));
  const deployed = readField(assignRoster(map, roster));
  for (const t of deployed.tokens) {
    assert.ok(t.partyId === 'gast' ? t.u < .15 : t.u > .85);
  }
  assert.equal(metricTrace(map, map.entries[0], map.entries[1]).blocked, false);
  assert.equal(createSceneField(sand).tokens.length, 0);
});

test('The sand is traversable and the retaining wall blocks the stands, gates and gallery', () => {
  const map = readField(createSceneField(sand));
  const pixel = (x, y) => imagePosition(map, x / 1536, y / 1024);
  const center = pixel(768, 512);
  for (const [x, y] of [[768, 512], [768, 238], [768, 792], [252, 300], [1270, 715]]) {
    assert.ok(freeCell(map, pixel(x, y)), `${x},${y}`);
  }
  for (const [x, y] of [[768, 195], [768, 930], [85, 505], [1450, 505], [180, 218], [1290, 815]]) {
    const pos = pixel(x, y);
    assert.equal(freeCell(map, pos), false, `${x},${y}`);
    assert.equal(metricTrace(map, center, pos).blocked, true);
  }
});
