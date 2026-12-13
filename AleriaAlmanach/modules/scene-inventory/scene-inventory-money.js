import { moneyStateFromMinor as sceneMoneyBreakdown, formatMoney } from '../item-register/item-register-money.js';
import { WALLET_UNITS as SCENE_MONEY_UNITS, safeMinor, walletMinor as sceneMoneyMinor } from '../item-register/item-wallet.js';

export { SCENE_MONEY_UNITS, sceneMoneyMinor, sceneMoneyBreakdown };
const clone = value => value === undefined ? undefined : structuredClone(value);

export function sceneMoneyAmountMinor({ currency, quantity } = {}) {
  const unit = SCENE_MONEY_UNITS.find(value => value.id === currency);
  if (!unit) throw Error('Unbekannte Währung.');
  const text = String(quantity ?? '').trim();
  if (!/^\d+$/.test(text) || text.length > 80 || BigInt(text) < 1n) throw Error('Die Menge muss eine positive ganze Zahl sein.');
  return safeMinor(BigInt(text) * BigInt(unit.minorValue));
}

function walletMinor(record) {
  return sceneMoneyMinor(record?.inventory?.moneyState || record?.inventory?.money);
}

export function previewSceneMoneyTransfer(giverRecord, receiverRecord, transfer = {}) {
  const targetKind = transfer.targetKind ?? 'character';
  if (!['character', 'sink'].includes(targetKind)) throw Error('Unbekanntes Ziel der Geldbewegung.');
  if (targetKind === 'character' && !receiverRecord) throw Error('Bitte einen Empfänger wählen.');
  if (targetKind === 'character' && giverRecord?.id && giverRecord.id === receiverRecord.id) throw Error('Geber und Empfänger müssen verschieden sein.');
  const amountMinor = sceneMoneyAmountMinor(transfer), giverBeforeMinor = walletMinor(giverRecord);
  if (giverBeforeMinor < amountMinor) throw Error(`${giverRecord?.name || 'Der Geber'} besitzt nicht genug Geld.`);
  const giverAfterMinor = giverBeforeMinor - amountMinor;
  const receiverBeforeMinor = targetKind === 'character' ? walletMinor(receiverRecord) : null;
  const receiverAfterMinor = targetKind === 'character' ? safeMinor(BigInt(receiverBeforeMinor) + BigInt(amountMinor)) : null;
  sceneMoneyBreakdown(giverAfterMinor);
  if (receiverAfterMinor !== null) sceneMoneyBreakdown(receiverAfterMinor);
  return { targetKind, amountMinor, giverBeforeMinor, giverAfterMinor, receiverBeforeMinor, receiverAfterMinor };
}

function inventoryWithMoney(record, minor) {
  const original = record?.inventory;
  if (original != null && (typeof original !== 'object' || Array.isArray(original))) throw Error('Das gespeicherte Inventar ist ungültig.');
  const inventory = clone(original || {});
  inventory.moneyState = sceneMoneyBreakdown(minor);
  inventory.money = formatMoney(inventory.moneyState);
  return inventory;
}

/** Pure money movement: no item normalization, definitions or equipment sync. */
export function applySceneMoneyTransfer(giverRecord, receiverRecord, transfer = {}) {
  const preview = previewSceneMoneyTransfer(giverRecord, receiverRecord, transfer);
  const unit = SCENE_MONEY_UNITS.find(value => value.id === transfer.currency);
  const quantity = Number(transfer.quantity), name = `${quantity} ${unit.label}`;
  return {
    giverInventory: inventoryWithMoney(giverRecord, preview.giverAfterMinor),
    receiverInventory: preview.targetKind === 'character' ? inventoryWithMoney(receiverRecord, preview.receiverAfterMinor) : null,
    object: { kind: 'money', targetKind: preview.targetKind, currency: unit.id, quantity,
      amountMinor: preview.amountMinor, totalCopper: preview.amountMinor / 100, name, description: name },
    preview
  };
}
