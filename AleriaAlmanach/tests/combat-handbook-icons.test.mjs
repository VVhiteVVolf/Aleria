import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { renderCombatStatIcon, renderCombatEffectIcon } from '../modules/combat/ui/combat-presentation-icons.js';
import { renderCombatCondition } from '../modules/combat-status/combat-status-view.js';
import { COMBAT_STATUS_PRESETS } from '../modules/combat-status/combat-status-catalog.js';
import { getCombatConditionIconSource } from '../modules/combat-status/combat-condition-icons.js';
import { withHandbookIcons } from '../tools/handbook-icon-directory.mjs';

const root = new URL('../../', import.meta.url);

test('Das Verzeichnis führt jedes Handbuchzeichen einmal und lässt eigene Einträge unverändert', () => {
  const custom = { path: '../IconOrdner/Eigenes/Siegel.png', name: 'Persönliches Siegel' };
  const duplicate = { path: '../IconOrdner/IconsCharakterbogen/BG Icons/W20.png' };
  const catalog = withHandbookIcons([duplicate, custom]);
  assert.deepEqual(withHandbookIcons(catalog), catalog);
  assert.equal(new Set(catalog.map(item => item.path)).size, catalog.length);
  assert.ok(catalog.includes(custom));
  assert.ok(!catalog.includes(duplicate));
  assert.ok(catalog.some(item => item.name.includes('Trefferwurf') && item.path.endsWith('/roll-d20.png')));
});

test('Ein Wurf, eine Abwehr und ein Rettungswurf haben jeweils ein eigenes Zeichen', async () => {
  const sources = ['attack', 'damage', 'defense', 'hp', 'save', 'counter', 'effect', 'duration']
    .map(kind => /src="([^"]+)"/.exec(renderCombatStatIcon(kind))[1]);
  assert.equal(new Set(sources).size, sources.length);
  for (const url of sources) {
    assert.match(url, /combat-arsenal-icons\//);
    await readFile(new URL(url));
  }
});

test('Zustände zeigen in Kommentaren, Szenen und Auswertungen dasselbe Motiv', () => {
  for (const preset of COMBAT_STATUS_PRESETS) {
    const condition = { name: preset.name, presetId: preset.id };
    const source = getCombatConditionIconSource(condition);
    for (const temporary of [true, false]) {
      assert.ok(renderCombatCondition(condition, { temporary }).includes(source), preset.id);
    }
    assert.ok(renderCombatEffectIcon({ condition }).includes(source), preset.id);
  }
  assert.match(renderCombatEffectIcon({ counter: true }), /counter\.webp/);
  assert.match(renderCombatCondition({ name: 'Eigenes Zeichen', icon: './eigenes.webp' }), /eigenes\.webp/);
});

test('Die hinterlegten Bildbelege passen auch zu den älteren Adressen der Figuren und Regelwerkstatt', async () => {
  const catalog = JSON.parse(await readFile(new URL('Magie/docs/zauberzeichen-20261220/verzeichnis.json', root), 'utf8'));
  const names = [...catalog.map(group => group.receipt), 'karten-bestand'];
  const paths = new Set();
  for (const name of names) {
    const url = new URL(`Magie/docs/zauberzeichen-20261220/${name}.json`, root);
    const record = JSON.parse(await readFile(url, 'utf8'));
    const files = record.files || record.reused.flatMap(item => item.files);
    if (record.files) assert.equal(new Set(files.map(item => item.id)).size, record.rows * record.cols);
    for (const { file, sha256 } of files) {
      assert.ok(!paths.has(file), file);
      paths.add(file);
      const bytes = await readFile(new URL(file, root));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, file);
    }
  }
});
