import { inventoryCardModel } from '../character-inventory/character-inventory-card-model.js';
import { inventoryCompanionViews, isInventoryCompanion } from '../character-inventory/character-inventory-identity.js';
import { isInventoryPlaceholder } from '../character-inventory/inventory-placeholders.js';
import { resolveEquipmentImage } from '../character-equipment/equipment-artwork.js';
import { materializeInventoryItem } from '../item-definitions/item-definition-resolver.js';
import { SCENE_MONEY_UNITS, sceneMoneyBreakdown, sceneMoneyMinor } from '../scene-inventory/scene-inventory-money.js';
import { renderCombatIcon } from '../combat-status/combat-status-view.js';
import { renderRegister } from './speaker-register.js';

function renderWallet(raw) {
  if (raw == null || raw === '') return '';
  let coins;
  try {
    coins = sceneMoneyBreakdown(sceneMoneyMinor(raw));
  } catch {
    return '<p class="speaker-empty">Der Geldbestand konnte nicht gelesen werden.</p>';
  }
  return `<dl class="speaker-wallet" aria-label="Geldbeutel">${SCENE_MONEY_UNITS.map(({ id, label }) =>
    `<div><dt>${renderCombatIcon(globalThis.AleriaCurrencyArt?.icon?.(id), '●')}${label}</dt>
      <dd>${coins[id].toLocaleString('de')}</dd></div>`).join('')}</dl>`;
}

function itemEntry(item, card, characterId, index) {
  const facts = [...card.effects, ...card.facts];
  if (card.valuationNote) facts.push({ label: 'Preisgrundlage', value: card.valuationNote });
  return {
    key: 'item-' + (item.id || index), name: item.name || card.label,
    icon: renderCombatIcon(resolveEquipmentImage(item, { characterId }), card.symbol),
    subtitle: item.type || card.label, badge: '× ' + (item.quantity ?? 1),
    description: card.description, facts
  };
}

function companionEntry(companion, index) {
  return {
    key: 'companion-' + (companion.id || index), name: companion.name || 'Gefährte',
    icon: renderCombatIcon(companion.image, '♞'), subtitle: companion.species || companion.role,
    description: companion.summary, facts: companion.infoRows
  };
}

export function renderSpeakerInventory(profile, query) {
  const inventory = profile.inventory || {};
  const items = (inventory.items || []).filter(item => item && !isInventoryPlaceholder(item))
    .map(item => materializeInventoryItem(item));
  const equipped = [], baggage = [];
  items.forEach((item, index) => {
    if (isInventoryCompanion(item)) return;
    const card = inventoryCardModel(item);
    const group = card.equipped ? equipped : baggage;
    group.push(itemEntry(item, card, profile.characterId, index));
  });
  const companions = inventoryCompanionViews({ items, companions: inventory.companions });
  return renderWallet(inventory.moneyState ?? inventory.money) + renderRegister({
    query, label: 'Inventar durchsuchen', placeholder: 'Inventar durchsuchen …',
    empty: 'Keine Gegenstände oder Gefährten eingetragen.',
    groups: [
      { title: 'Ausgerüstet', entries: equipped },
      { title: 'Gepäck', entries: baggage },
      { title: 'Gefährten', entries: companions.map(companionEntry) }
    ]
  });
}
