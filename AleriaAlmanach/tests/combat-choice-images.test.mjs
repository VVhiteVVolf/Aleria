import test from 'node:test';
import assert from 'node:assert/strict';
import { getCombatStyle } from '../modules/combat-styles/combat-style-registry.js';
import { getCombatTechniqueIconSource } from '../modules/combat-styles/combat-technique-icons.js';
import { renderActionChoice } from '../modules/combat/ui/combat-action-choice.js';
import { renderArsenalCard, renderArsenalDetail } from '../modules/combat/ui/combat-arsenal-view.js';
import { handleCombatImageError, renderCombatChoiceIcon } from '../modules/combat/ui/combat-presentation-icons.js';
import { resolveCombatImageSource } from '../modules/combat/combat-image-sources.js';

const techniques = getCombatStyle('drachentanz').forms.flatMap(form => form.techniques);

function techniqueChoice(name) {
  const entry = techniques.find(item => item.name === name);
  return {
    entry, label: name, weaponCategory: { icon: 'one-handed' },
    action: { id: 'technique:' + entry.id, kind: 'technique', compatible: false }
  };
}

test('Barddwyr zeigt in Liste, Karte und Detail dieselbe Technik ohne Änderung am Eintrag', () => {
  for (const name of ['Auftaktstich', 'Vershieb', 'Antwortvers', 'Synkope der Klinge']) {
    const choice = techniqueChoice(name);
    const original = structuredClone(choice);
    const source = getCombatTechniqueIconSource(choice.entry);
    assert.ok(source, name);
    for (const render of [renderActionChoice, renderArsenalCard, renderArsenalDetail]) {
      const html = render({}, choice, '');
      assert.ok(html.includes('src="' + source + '"'), name);
      assert.doesNotMatch(html, /onerror=/i);
    }
    assert.deepEqual(choice, original);
  }
});

test('Ältere Bildangaben behalten eigene Motive und bekommen höchstens einen Ersatzversuch', () => {
  const choice = techniqueChoice('Antwortvers');
  const fallback = getCombatTechniqueIconSource(choice.entry);
  choice.entry = { ...choice.entry, icon: '../custom.png' };
  const markup = renderCombatChoiceIcon(choice);
  assert.match(markup, /src="\.\.\/custom\.png"/);
  assert.ok(markup.includes('data-combat-fallback="' + fallback + '"'));
  let removed = false;
  const target = {
    src: choice.entry.icon, dataset: { combatFallback: fallback },
    matches: () => true, remove() { removed = true; }
  };
  handleCombatImageError({ target });
  assert.equal(target.src, fallback);
  assert.equal(removed, false);
  handleCombatImageError({ target });
  assert.equal(removed, true);
});

test('Textzeichen lösen keinen Bildabruf aus und individuelle Bildadressen bleiben erhalten', () => {
  for (const value of ['⚔', '', null, '//example.invalid/a.png', 'data:text/html,hi', '<b>']) {
    assert.equal(resolveCombatImageSource(value), '');
  }
  for (const value of ['../custom.webp', 'https://example.invalid/a.png?v=2']) {
    assert.equal(resolveCombatImageSource(value), value);
  }
  const spell = { action: { kind: 'spell' }, entry: {}, weaponCategory: { icon: 'magic' } };
  assert.match(renderCombatChoiceIcon(spell), /combat-arsenal-icons\/magic\.webp/);
});
