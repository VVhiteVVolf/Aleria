import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { iconFor, iconIdForSource } from '../icons.mjs';
import { iconCategories, iconPage, PAGE_SIZE } from '../icon-catalog.mjs';
import { listSpellCatalogEntries } from '../../../AleriaAlmanach/modules/spell-catalog/spell-catalog.js';
import { listSpellCatalogSchools } from '../../../AleriaAlmanach/modules/spell-catalog/spell-catalog-schools.js';
import { DEVELOPMENT_TRAITS } from '../../../AleriaAlmanach/modules/character-development/development-traits.js';

test('Platzhalter bleiben lokal und typgebunden, auch bei unbekannten Importwerten', () => {
  const sources = new Set();
  for (const kind of ['spell', 'attack', 'ability', 'trait']) {
    const defaultIcon = iconFor(kind);
    assert.equal(defaultIcon.id, '');
    assert.ok(iconIdForSource(defaultIcon.src));
    for (const unknown of ['unknown', '__proto__', 'https://example.org/a.png', 'javascript:1', {}]) {
      assert.deepEqual(iconFor(kind, unknown), defaultIcon);
    }
    sources.add(defaultIcon.src);
  }
  assert.equal(sources.size, 4);
  assert.equal(iconIdForSource('https://example.org/icon.png'), '');
  assert.equal(iconIdForSource('%zz'), '');
});

test('Alle öffentlichen Zauber und Merkmale haben ihre eigene Katalogzuordnung', () => {
  for (const { id } of listSpellCatalogSchools()) {
    for (const spell of listSpellCatalogEntries({ catalog: id })) {
      const key = iconIdForSource('../' + spell.iconPath);
      assert.ok(key, spell.name);
      assert.equal(iconFor('spell', key).label, spell.name);
    }
  }
  for (const trait of DEVELOPMENT_TRAITS) assert.ok(iconIdForSource(trait.icon), trait.name);
});

test('Suche, Sammlungen und typübergreifende Auswahl funktionieren zusammen', () => {
  const choice = iconPage({ kind: 'attack', category: 'Zauber', search: 'tone TO01 Kehlenol' });
  assert.equal(choice.total, 1);
  assert.equal(choice.entries[0].label, 'Kehlenöl');
  assert.equal(iconFor('trait', choice.entries[0].id).label, 'Kehlenöl');
  assert.equal(iconPage({ category: 'Schadensarten', search: 'Blitz' }).total, 1);
  assert.equal(iconPage({ category: 'Fähigkeiten', search: 'TO01' }).total, 0);
  assert.equal(iconPage({ kind: 'attack' }).entries[0].group, 'Attacken');
});

test('Alte Ressourcenzeichen in Entwürfen zeigen dieselben Bilder wie die neue Auswahl', () => {
  const category = 'Aktionen & Ressourcen';
  assert.equal(iconPage({ category, search: 'Reaktion' }).total, 1);
  assert.ok(iconIdForSource('IconOrdner/Zauber Icons/Baldurs Gate/Ressourcen/Reaction_Icon.png'));
  for (const name of ['action', 'bonus-action', 'reaction', 'special-action', 'aura-focus', 'mana']) {
    const id = iconIdForSource('AleriaAlmanach/public/assets/combat-profile-icons/' + name + '.png');
    const modern = iconIdForSource('Magie/assets/zauberzeichen/zeichen/' + name + '-v1.webp');
    assert.ok(id && modern);
    assert.deepEqual(iconFor('attack', id), iconFor('attack', modern));
    assert.equal(iconPage({ category, search: name }).entries.filter(icon => icon.id === modern).length, 1);
  }
  for (const name of ['Paktpunkte', 'Inspiration', 'Celestiale Punkte', 'Infernale Punkte', 'Zaubergrad']) {
    assert.ok(iconPage({ category, search: name }).entries.some(icon => icon.label === name));
  }
});

test('Die Seiten decken den gesamten Katalog mit eindeutigen lokalen Bildquellen ab', () => {
  const ids = new Set();
  const total = iconCategories().reduce((sum, item) => sum + item.count, 0);
  const pages = Math.ceil(total / PAGE_SIZE);
  assert.equal(iconPage({ page: -1 }).page, 1);
  assert.equal(iconPage({ page: pages + 1 }).page, pages);
  for (let page = 1; page <= pages; page++) {
    const result = iconPage({ page });
    assert.ok(result.entries.length > 0 && result.entries.length <= PAGE_SIZE);
    for (const { id, src, label } of result.entries) {
      assert.ok(label, src);
      assert.match(id, /^ic-[0-9a-f]{16}$/);
      assert.match(src, /^\.\.\/\.\.\/(?:IconOrdner|Magie|AleriaAlmanach|Klassenordner)\//);
      assert.equal(iconIdForSource(src), id);
      assert.ok(statSync(new URL(src, new URL('../', import.meta.url))).size > 0, src);
      assert.ok(!ids.has(id));
      ids.add(id);
    }
  }
  assert.equal(ids.size, total);
});
