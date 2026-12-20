import { resolveCombatImageSource } from './combat-image-sources.js?v=20261218-zauberzeichen-v1';
import { getSpellSlotLevel } from './combat-spell-slots.js?v=20261218-siegel-v1';

// Dieselben Originale wie auf den Zauberkarten. Gespeicherte Bögen behalten ihre Bildpfade.
function spellSign(key, fallback) {
  return { file: `../Magie/assets/zauberzeichen/zeichen/${key}-v1.webp`, fallback };
}

export const COMBAT_RESOURCE_ICON_PRESENTATION = Object.freeze({
  action: spellSign('action', '●'),
  'bonus-action': spellSign('bonus-action', '▲'),
  reaction: spellSign('reaction', '◆'),
  'special-action': spellSign('special-action', '★'),
  'aura-focus': spellSign('aura-focus', '◎'),
  inspiration: spellSign('inspiration', '✦'),
  'mana-focus': spellSign('mana', '✦'),
  focus: spellSign('focus', '◇'),
  'celestial-points': spellSign('celestial-points', '☼'),
  'infernal-points': spellSign('infernal-points', '♨'),
  'pact-points': spellSign('pact-points', '✧')
});

const aliases = new Map([
  ['mana', 'mana-focus'], ['aura', 'aura-focus'], ['bonusaction', 'bonus-action'],
  ['specialaction', 'special-action'], ['aurafocus', 'aura-focus']
]);

// Die Regelwerkstatt und importierte Figuren können noch auf die früheren PNGs und Rauten verweisen.
export function getLegacyResourceSign(path) {
  const legacy = String(path || '').match(/(?:^|\/)(?:combat-profile-icons|combat-status\/diamonds-v2)\/([a-z-]+)\.(?:png|webp)(?:[?#].*)?$/i);
  if (!legacy) return;
  const id = legacy[1].toLowerCase();
  const key = aliases.get(id) || id;
  if (Object.hasOwn(COMBAT_RESOURCE_ICON_PRESENTATION, key)) return COMBAT_RESOURCE_ICON_PRESENTATION[key];
}

function resourcePresentation(resource) {
  const id = String(resource.id || '').trim().toLowerCase();
  const key = aliases.get(id) || id;
  if (Object.hasOwn(COMBAT_RESOURCE_ICON_PRESENTATION, key)) return COMBAT_RESOURCE_ICON_PRESENTATION[key];
  const text = `${key} ${resource.name || ''}`.toLocaleLowerCase('de');
  if (resource.category === 'spell-slot' || /zauber.?platz|spell.?slot/.test(text)) {
    return { ...spellSign('spell-grade', '◆'), spellLevel: getSpellSlotLevel(resource) };
  }
  if (resource.icon) return getLegacyResourceSign(resource.icon) || { file: resource.icon };
  if (text.includes('mana')) return COMBAT_RESOURCE_ICON_PRESENTATION['mana-focus'];
  if (/fokus|focus/.test(text)) return COMBAT_RESOURCE_ICON_PRESENTATION.focus;
}

export function getCombatResourceIconPresentation(resource = {}, baseUrl = globalThis.document?.baseURI || '') {
  const definition = resourcePresentation(resource);
  let source = resolveCombatImageSource(definition?.file);
  if (source && baseUrl) {
    try {
      source = new URL(source, baseUrl).href;
    } catch {
      // Retain the validated, relative image path when the base URL is invalid.
    }
  }
  return {
    source,
    ...(definition && 'spellLevel' in definition ? { spellLevel: definition.spellLevel } : {}),
    fallback: definition?.fallback || '✦',
    kind: String(resource.id || 'custom')
  };
}
