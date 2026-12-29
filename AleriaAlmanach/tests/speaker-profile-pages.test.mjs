import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { renderSpeakerArsenal } from '../modules/speaker-profile/speaker-arsenal.js';
import { renderSpeakerInventory } from '../modules/speaker-profile/speaker-inventory.js';
import { renderMiniCombatProfile } from '../modules/comments/comments-combat-mini-profile-view.js';

const text = html => html.replace(/<span class="combat-status-icon-fallback"[^>]*>[^<]*<\/span>/g, '')
  .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('Nur Zauberwirker zeigen im Szenenbogen eine Manaleiste, auch bei leerem Vorrat', () => {
  const profile = resolveCombatProfile({ id: 'test-mage', name: 'Wache', combatProfile: { magic: { enabled: true } } });
  const mana = profile.resources.find(resource => resource.id === profile.magic.manaResourceId);
  mana.current = 0;
  const options = { wide: true, speaker: { profileKind: 'character' } };
  const caster = renderMiniCombatProfile(profile, 'Wache', options);
  assert.match(caster, /meter min="0" max="14" value="0" aria-label="Mana"/);
  assert.doesNotMatch(caster, /title="Mana"/);
  const inline = renderMiniCombatProfile(profile, 'Wache', { wide: true });
  assert.match(inline, /title="Mana"/);
  assert.doesNotMatch(inline, /speaker-profile-mana|open-speaker-character/);
  const ordinary = resolveCombatProfile({ id: 'test-guard', name: 'Wache', combatProfile: {} });
  assert.doesNotMatch(renderMiniCombatProfile(ordinary, 'Wache', options), /speaker-profile-mana/);
});

test('Das Inventar übernimmt Geld, Ausrüstung und Gefährten ohne Schreibzugriff', () => {
  const inventory = {
    moneyState: { totalCopper: 1347.06 }, money: '5 Gold',
    items: [
      { id: 'notes', name: 'Wachbuch <neu>', category: 'equipment', quantity: 2, description: '<script>alt</script>' },
      { id: 'cloak', name: 'Mantel', equipped: true },
      { id: 'equine', creatureId: 'horse', name: 'Hengst' },
      { id: 'placeholder', name: 'Hauptwaffe', category: 'weapon', type: 'Waffe',
        description: 'Beschreibe Material, Zustand und besondere Merkmale.' }
    ],
    companions: [{ id: 'companion', creatureId: 'horse', inventoryItemId: 'equine', name: 'Donn' }]
  };
  const saved = structuredClone(inventory);
  const html = renderSpeakerInventory({ inventory }, '" onfocus="evil');
  assert.deepEqual(inventory, saved);
  assert.match(text(html), /Gold 1 Silber 3 Kupfer 47 Eisenpfennig 6/);
  assert.match(text(html), /Ausgerüstet 1 Mantel.*Gepäck 1 Wachbuch &lt;neu&gt;.*× 2.*Gefährten 1 Donn/);
  assert.doesNotMatch(html, /<script>|" onfocus=|Hengst|Hauptwaffe/);
});

test('Leere und fehlerhafte Bestände sind von einem leeren Geldbeutel unterscheidbar', () => {
  const render = money => text(renderSpeakerInventory({ inventory: { money } }, ''));
  assert.match(render(), /Keine Gegenstände/);
  assert.doesNotMatch(render(), /Gold 0/);
  assert.match(render('unbekannt'), /Geldbestand konnte nicht gelesen/);
  assert.match(render({ totalCopper: 0 }), /Gold 0 Silber 0 Kupfer 0 Eisenpfennig 0/);
});

test('Das Arsenal trennt gleichnamige Quell-IDs, passive Fähigkeiten und nicht vorbereitete Zauber', () => {
  const profile = resolveCombatProfile({
    id: 'test-actor', name: 'Stadtwache',
    combatProfile: {
      abilities: [
        { id: 'guard', name: 'Wachruf', active: true, activationType: 'action', combatUsable: true,
          usesCurrent: 0, usesMaximum: 2, effects: [{ type: 'temporary-hit-points', amount: 2, target: 'self', on: 'always' }] },
        { id: 'observer', name: 'Beobachter', activationType: 'passive', active: true, combatUsable: false, description: 'Prüft die Wache.' }
      ],
      magic: { enabled: true, spells: [
        { id: 'guard', name: 'Klingenfunke', level: 0, prepared: true, resolutionType: 'automatic',
          effects: [{ type: 'damage', amount: 2, target: 'target', on: 'always' }] },
        { id: 'storm', name: 'Sturmruf', level: 1, prepared: false, description: 'Ruft den Wind.' }
      ] }
    }
  });
  const saved = structuredClone(profile);
  const result = text(renderSpeakerArsenal(profile, ''));
  assert.deepEqual(profile, saved);
  assert.match(result, /Attacken .*Nahkampf.*Fähigkeiten 2 .*Wachruf.*0 \/ 2.*Beobachter.*Passiv/);
  assert.match(result, /Zauber 2 Klingenfunke.*1 Aktion \+ 2 Mana.*Schaden 2.*Sturmruf.*Nicht vorbereitet.*Grundaktionen/);
  assert.doesNotMatch(result, /undefined|\[object Object\]/);
});
