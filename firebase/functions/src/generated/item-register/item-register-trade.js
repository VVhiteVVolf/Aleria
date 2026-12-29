import { createOwnedItem } from './item-register-model.js?v=20261006-regional-equipment-v2';
import { moneyStateFromMinor, toMinor, formatMoney } from './item-register-money.js?v=20260919-shop-v1';
import { walletMinor } from './item-wallet.js?v=20260919-shop-v1';
import { revisedResaleCeiling } from '../economy-pricing/resale-reference.mjs';
import { synchronizeEquipmentFromInventory } from '../character-equipment/character-equipment-sync.js';

import { attachInventoryEquipment } from '../character-equipment/character-equipment-registration.js';
import { itemDefinitionFromTemplate, assertItemQuantity } from '../item-definitions/item-definition-model.js';

const copy = value => JSON.parse(JSON.stringify(value));
const requireQuantity = value => {
  const quantity = Number(value);
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 9999) throw new Error('Die Menge muss zwischen 1 und 9.999 liegen.');
  return quantity;
};

function resaleBasisMinor(item, allowValuation) {
  const purchase = item?.purchase?.sourceKind === 'challenge-reward' ? null : item?.purchase;
  if (purchase?.unitCopper != null) return toMinor(purchase.unitCopper);
  if (!allowValuation) return null;
  // Scene bundles can have a total that does not divide into whole Pfennige.
  // Base each sale on the original quantity, even after a partial sale.
  if (Number.isSafeInteger(purchase?.totalMinor) && purchase.totalMinor >= 0
    && Number.isSafeInteger(purchase.quantity) && purchase.quantity > 1) {
    return Math.floor(purchase.totalMinor / purchase.quantity);
  }
  return item?.valuation?.minCopper == null ? null : toMinor(item.valuation.minCopper);
}

export function resalePriceMinor(item, product = null, { allowValuation = false } = {}) {
  if (product?.section === 'offer' && product.buybackCopper != null) return toMinor(product.buybackCopper);
  const unitMinor = resaleBasisMinor(item, allowValuation);
  if (unitMinor == null) return null;
  // Apply the revision only to the automatic quote. Keep the original receipt intact.
  const ceiling = revisedResaleCeiling(item);
  return Math.floor((ceiling == null ? unitMinor : Math.min(unitMinor, toMinor(ceiling))) / 2);
}

export function resalePrice(item, product = null) {
  const price = resalePriceMinor(item, product);
  return price == null ? null : price / 100;
}

function setWallet(inventory, minor) {
  inventory.moneyState = moneyStateFromMinor(minor);
  inventory.money = formatMoney(inventory.moneyState);
}
/** Pure, shared validation. The caller must supply authoritative server records. */
export function applyRegisterTrade(character, product, input, { instanceId, now, definition = itemDefinitionFromTemplate(product), definitions } = {}) {
  const inventory = copy(character.inventory || {});
  inventory.items = inventory.items || [];
  const combatProfile = copy(character.combatProfile || {});
  const quantity = requireQuantity(input.quantity);
  const unitMinor = toMinor(input.unitCopper);
  const totalMinor = unitMinor * quantity;
  if (!Number.isSafeInteger(totalMinor)) throw new Error('Der Gesamtpreis ist zu groß.');
  const wallet = walletMinor(inventory.moneyState || inventory.money);
  let stock = product.stock ?? null;
  let item;
  if (product.archived) throw new Error('Dieses Angebot ist nicht mehr verfügbar.');

  if (input.direction === 'buy') {
    if (!product.priceRange) throw new Error('Für diese Ware ist noch kein verbindlicher Preis festgelegt.');
    if (unitMinor < toMinor(product.priceRange.minCopper) || unitMinor > toMinor(product.priceRange.maxCopper)) {
      throw new Error('Der Preis liegt außerhalb der aktuellen Preisspanne. Bitte das Angebot neu öffnen.');
    }
    if (wallet < totalMinor) throw new Error('Die Figur besitzt nicht genug Geld.');
    if (stock != null && stock < quantity) throw new Error('Der verfügbare Bestand reicht nicht aus.');
    assertItemQuantity(definition || product, quantity);
    if (inventory.items.length >= 80) throw new Error('Das Inventar hat bereits 80 Einträge. Bitte zuerst Platz schaffen.');
    item = createOwnedItem(product, { id: instanceId, characterId: character.id, characterName: character.name, quantity, unitCopper: unitMinor / 100, now });
    inventory.items.push(item);
    attachInventoryEquipment(combatProfile, item, { definition });
    setWallet(inventory, wallet - totalMinor);
    if (stock != null) stock -= quantity;
  } else if (input.direction === 'sell') {
    const index = inventory.items.findIndex(entry => entry.id === input.inventoryItemId);
    if (index < 0) throw new Error('Dieser Gegenstand ist nicht mehr im Inventar.');
    item = inventory.items[index];
    const templateId = item.templateId || item.originItemDbKey || item.itemDbKey;
    if (item.offerId !== product.id && product.id !== templateId && !product.aliases?.includes(templateId) && (!product.templateId || product.templateId !== templateId)) {
      throw new Error('Der Gegenstand gehört nicht zu diesem Angebot.');
    }
    const resale = resalePriceMinor(item, product);
    if (resale == null) throw new Error('Für diesen Gegenstand ist kein Kaufpreis gespeichert. Bitte einen Ankaufspreis beim Anbieter festlegen.');
    if (unitMinor !== resale) throw new Error('Der Ankaufspreis hat sich geändert. Bitte das Angebot neu öffnen.');
    const equipped = item.equipped || ['weapons', 'armorItems'].some(key => (combatProfile[key] || []).some(entry => entry.inventoryItemId === item.id && entry.equipped));
    if (equipped) throw new Error('Bitte den Gegenstand zuerst im Charakterbogen ablegen.');
    const available = Number(item.quantity ?? 1);
    if (!Number.isSafeInteger(available) || quantity > available) throw new Error('Diese Menge ist nicht im Inventar vorhanden.');
    if (quantity === available) inventory.items.splice(index, 1);
    else item.quantity = String(available - quantity);
    setWallet(inventory, wallet + totalMinor);
    // A sold, possibly customized instance remains in the receipt. It must not
    // silently become another generic copy in an unrelated provider's stock.
  } else throw new Error('Unbekannter Handelsvorgang.');
  return { ...synchronizeEquipmentFromInventory({ inventory, combatProfile, definitions }), stock,
    receipt: { direction: input.direction, itemId: item.id, name: item.name, productId: product.id, quantity, unitCopper: unitMinor / 100, totalCopper: totalMinor / 100, at: now, itemSnapshot: copy(item) } };
}

export function customizeOwnedItem(character, input, now) {
  const inventory = copy(character.inventory || {});
  const item = (inventory.items || []).find(entry => entry.id === input.inventoryItemId);
  if (!item) throw new Error('Der Gegenstand wurde nicht gefunden.');
  if (!String(input.name || '').trim()) throw new Error('Bitte einen Namen eingeben.');
  for (const [key, limit] of Object.entries({ name: 180, description: 12000, image: 4000, type: 180 })) {
    if (Object.hasOwn(input, key)) item[key] = String(input[key] || '').trim().slice(0, limit);
  }
  if (input.combatDefinition != null) {
    if (item.definitionRef) throw new Error('Gemeinsame Regeln werden im Item-Builder als neue Definitionversion oder Variante bearbeitet.');
    if (!['weapon', 'armor'].includes(item.combatDefinition?.kind)) throw new Error('Dieser Gegenstand hat noch keine Kampfdefinition.');
    item.combatDefinition = { ...item.combatDefinition, ...input.combatDefinition, kind: item.combatDefinition.kind };
  }
  item.instanceId ||= item.id;
  item.templateId ||= item.originItemDbKey || item.itemDbKey || '';
  item.originItemDbKey ||= item.itemDbKey || '';
  item.itemDbKey = '';
  item.itemStorageMode = 'character';
  item.individualizedAt = now;
  return { ...synchronizeEquipmentFromInventory({ inventory, combatProfile: character.combatProfile || {} }), item };
}
