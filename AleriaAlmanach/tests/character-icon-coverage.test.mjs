import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { getBuiltinCreatureTemplates } from '../modules/creatures/creature-catalog.js';
import { getDevelopmentAbilityCatalog, getDevelopmentSpellCatalog } from '../modules/character-development/development-learning.js';
import { getDevelopmentAttackCatalog } from '../modules/character-development/development-purchases.js';
import { loadBuiltinCharacterArchiveEntries } from '../modules/character-archive/character-archive-catalog.js';
import { createCharacterArchiveProfileItem } from '../modules/character-archive/character-archive-model.js';
import { getCharacterArchiveEntryIconPresentation as archiveIcon,
  getCharacterSheetEntryIconPresentation as sheetIcon } from '../modules/character-archive/character-archive-icons.js';
import { characterIconThumbnail } from '../modules/combat/character-icon-art.js';
import { getCombatEntryIconPresentation } from '../modules/combat/combat-entry-icons.js';
import { renderCombatChoiceIcon } from '../modules/combat/ui/combat-presentation-icons.js';
import { ATTRIBUTE_ICON_DEFINITIONS } from '../modules/skill-checks/attribute-icon-registry.js';
import { SKILL_ICON_DEFINITIONS } from '../modules/skill-checks/skill-icon-registry.js';

const root = new URL('../../', import.meta.url);
const json = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const manifest = await json('AleriaAlmanach/docs/art/character-icons-20261222/manifest.json');
const digest = async path => createHash('sha256').update(await readFile(new URL(path, root))).digest('hex');
const originalFetch = globalThis.fetch;
let catalog;
try {
  globalThis.fetch = async url => ({ ok: true, json: () => json(url) });
  catalog = await loadBuiltinCharacterArchiveEntries();
} finally {
  globalThis.fetch = originalFetch;
}

test('published pairs match the reviewed original sheets, including thumbnails', async () => {
  const expected = new Set();
  const unique = new Set();
  for (const sheet of manifest.sheets) {
    assert.equal(await digest(sheet.source), sheet.sourceSha256);
    assert.equal(sheet.entries.length, sheet.cols * sheet.rows);
    for (const ref of sheet.references) assert.equal(await digest(ref.file), ref.sha256);
  }
  for (const item of manifest.reused) assert.equal(await digest(item.source), item.sourceSha256);
  const items = [...manifest.sheets.flatMap(sheet => sheet.entries.filter(item => item.path)), ...manifest.reused];
  for (const item of items) {
    for (const [file, hash] of [[item.path + '.webp', item.full], [item.path + '-thumb.webp', item.thumbnail]]) {
      assert(!unique.has(hash), file);
      unique.add(hash);
      expected.add(file);
      assert.equal(await digest(manifest.output + '/' + file), hash, file);
    }
    const full = '/' + manifest.output + '/' + item.path + '.webp';
    const thumb = characterIconThumbnail(full);
    assert.equal(thumb, full.replace('.webp', '-thumb.webp'));
    assert.equal(characterIconThumbnail(thumb), thumb);
  }
  const files = await readdir(new URL(manifest.output + '/', root), { recursive: true });
  assert.deepEqual(new Set(files.filter(f => f.endsWith('.webp')).map(f => f.replaceAll('\\', '/'))), expected);
});

test('each authored trait, background, ability, attack, technique and spell uses existing Aleria art', async () => {
  const sources = new Set();
  function verify(label, src) {
    assert.match(src, /\/(?:development-traits\/web|character-icons\/(?:traits|attacks|spells)|combat-technique-icons|ability-icons|zauberzeichen\/[^/]+)\/[^/]+\.(?:png|webp)$/, label + ' / ' + src);
    sources.add(src);
  }
  for (const icon of [...ATTRIBUTE_ICON_DEFINITIONS, ...SKILL_ICON_DEFINITIONS]) await access(new URL(icon.src));
  const kinds = new Set(['trait', 'background', 'ability', 'attack', 'technique', 'spell']);
  for (const entry of catalog.filter(entry => kinds.has(entry.kind))) {
    const source = archiveIcon(entry).source;
    verify(entry.kind + ' ' + entry.name, source);
    if (['attack', 'technique'].includes(entry.kind)) assert.match(source, /\/(?:attacks|combat-technique-icons)\//);
    if (entry.kind === 'spell' && !entry.data.catalogReference) {
      const item = createCharacterArchiveProfileItem(entry, 'magic.spells');
      assert.equal(sheetIcon('spell', item, []).source, source, item.name);
    }
  }
  for (const entry of [...getDevelopmentAbilityCatalog(), ...getDevelopmentSpellCatalog()]) verify(entry.name, entry.icon);
  for (const { technique } of getDevelopmentAttackCatalog()) {
    verify(technique.name, getCombatEntryIconPresentation('technique', technique).source);
  }
  for (const creature of getBuiltinCreatureTemplates()) {
    const profile = creature.combatProfile;
    for (const [kind, items] of Object.entries({ quirk: profile.quirks, technique: profile.techniques,
      weapon: profile.weapons, ability: profile.abilities, spell: profile.magic?.spells })) {
      for (const item of items || []) verify(creature.name + ' ' + item.name, sheetIcon(kind, item, [], creature).source);
    }
  }
  for (const src of sources) await access(new URL(src.replace(/^(?:\.\.\/|\/)/, ''), root));
});

test('legacy crests and automatic trait icons resolve before and after the archive loads', () => {
  const crest = '/Stammbäume/assets/images/regions/koenigreich-cenyr.png';
  const cases = [
    ['Cenyri Kultur', crest],
    ['Höfische und religiöse Prägung', crest],
    ['Bühnenerfahrung und Publikumsgespür', '../IconOrdner/Traits Icon/Infirm.png']
  ];
  const sources = new Set();
  for (const [name, icon] of cases) {
    const item = { name, icon };
    const before = sheetIcon('quirk', item, []).source;
    const after = sheetIcon('quirk', item, catalog).source;
    assert.equal(after, before);
    assert.equal(sheetIcon('quirk', { name, icon: '/personal.png' }, catalog).source, '/personal.png');
    assert.match(after, /\/character-icons\/traits\//);
    assert.equal(archiveIcon({ kind: 'trait', name, data: item, iconOverride: '/chosen.webp' }).source, '/chosen.webp');
    sources.add(before);
  }
  assert.equal(sources.size, cases.length);
  assert.equal(characterIconThumbnail('/chosen.webp'), '/chosen.webp');
});

test('inventory images remain intact while attack choices use a square thumbnail and detail', () => {
  const weapon = { name: 'Wurfstern', weaponType: 'dagger', image: '/equipment/star.png' };
  const choice = { action: { kind: 'weapon' }, entry: weapon };
  assert.match(renderCombatChoiceIcon(choice), /attacks\/wurfstern-thumb\.webp/);
  assert.match(renderCombatChoiceIcon(choice, { detail: true }), /attacks\/wurfstern\.webp/);
  assert.equal(weapon.image, '/equipment/star.png');
  assert.match(getCombatEntryIconPresentation('weapon', { ...weapon, icon: weapon.image }).source, /attacks\/wurfstern\.webp$/);
  assert.match(getCombatEntryIconPresentation('weapon', { id: 'default-unarmed-melee' }).source, /faustschlag\.webp$/);
  const soldier = { id: 'draig-lehensritter-schutzpflicht', name: 'Schutzpflicht' };
  assert.match(sheetIcon('ability', soldier, []).source, /traits\/schutzpflicht\.webp$/);
  const knight = { id: 'gildas-schutzpflicht', name: soldier.name };
  assert.match(sheetIcon('ability', knight, [], { name: 'Gildas Gafyr' }).source, /ability-icons\/gildas-schutzpflicht\.png$/);
});

test('retired text-only traits and custom spell suggestions use the new frames', () => {
  const cases = manifest.sheets.filter(sheet => sheet.key.startsWith('charakterzuege-'));
  for (const { entries } of cases) {
    for (const { name, path } of entries.filter(item => item.path)) {
      const expected = '/' + manifest.output + '/' + path + '.webp';
      const legacy = { name, icon: '../IconOrdner/Traits Icon/Conscientious.png' };
      assert.equal(sheetIcon('quirk', legacy, []).source, expected, name);
      assert.equal(archiveIcon({ kind: 'trait', name, data: legacy }).source, expected, name);
    }
  }
  assert.match(getCombatEntryIconPresentation('spell', { name: 'Neue Formel' }).source, /zauberbuch\.webp$/);
  assert.match(getCombatEntryIconPresentation('ability', { name: 'Arkane Resonanz des Stabs' }).source, /arkaner-impuls\.webp$/);
  assert.match(getCombatEntryIconPresentation('quirk', { name: 'Tapfer' }).source, /mutig\.webp$/);
});
