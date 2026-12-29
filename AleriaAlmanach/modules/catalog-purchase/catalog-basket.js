import { MAX_TRADE_LINES } from '../scene-trade/scene-trade-state.js';
import { uniqueProduct, catalogPurchasePreview, catalogPurchaseAccounts, checkoutFromPreview } from './catalog-purchase-model.js';

export function requireBasketSpace(rows) {
  if (rows.length >= MAX_TRADE_LINES) throw Error(`Der Warenkorb enthält bereits ${MAX_TRADE_LINES} Positionen.`);
}

export function basketDraft(selection, data) {
  const { product, quantity, recipient } = catalogPurchasePreview(selection, data);
  if (!product || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 9999) throw Error('Bitte Menge und Ware prüfen.');
  return { pageIndex: data.pageIndex, productId: product.id, title: product.title, quantity,
    recipientKey: recipient?.key || '', sourceRevision: product.sourceRevision || '', offerRevision: Number(product.revision || 0) };
}

function rowInput(selection, row) {
  return { ...selection, productId: row.productId, quantity: row.quantity, buyForOther: true, recipientKey: row.recipientKey };
}

function pageData(data, row) {
  return { ...data, pageIndex: row.pageIndex, offers: data.moduleOffers || data.offers };
}

export function previewBasket(rows, selection, data) {
  const errors = [], unique = new Set();
  if (!rows.length) errors.push('Lege eine Ware in den Warenkorb.');
  if (rows.length > MAX_TRADE_LINES) errors.push(`Bis zu ${MAX_TRADE_LINES} Positionen pro Bestellung.`);
  const accounts = catalogPurchaseAccounts(data, selection.actorCharacterId);
  const lines = rows.map(row => {
    const preview = catalogPurchasePreview(rowInput(selection, row), pageData(data, row), accounts);
    const { product } = preview;
    if (product && (row.sourceRevision !== (product.sourceRevision || '') || row.offerRevision !== Number(product.revision || 0))) {
      errors.push(`${row.title} wurde geändert. Bitte entferne die Position und füge sie erneut hinzu.`);
    }
    if (uniqueProduct(product)) {
      const key = product.definitionRef?.id || product.id;
      if (unique.has(key)) errors.push(`${product.title} gibt es nur einmal.`);
      unique.add(key);
    }
    errors.push(...preview.errors);
    return preview;
  });
  const totalMinor = lines.every(line => Number.isSafeInteger(line.totalMinor))
    ? lines.reduce((sum, line) => sum + line.totalMinor, 0) : null;
  const payer = lines[0]?.payer;
  if (!Number.isSafeInteger(totalMinor)) errors.push('Der Gesamtpreis ist nicht verfügbar.');
  if (payer && totalMinor > payer.minor) errors.push(`${payer.name} besitzt nicht genug Geld für die gesamte Bestellung.`);
  return { lines, payer, errors: [...new Set(errors)], totalMinor };
}

export function buildBasketCheckout(rows, selection, data) {
  const { errors, lines } = previewBasket(rows, selection, data);
  if (errors.length) throw Error(errors[0]);
  const orders = rows.map((row, i) => checkoutFromPreview(
    { ...rowInput(selection, row), lineId: `basket-${i + 1}` }, pageData(data, row), lines[i]));
  return { ...orders[0], catalogBasket: true, catalogPageIndex: data.pageIndex,
    expectedRevisions: Object.assign({}, ...orders.map(order => order.expectedRevisions)),
    lines: orders.flatMap(order => order.lines) };
}

export function splitBasketRow(rows, index) {
  const row = rows[index], quantity = Number(row.quantity);
  if (!Number.isSafeInteger(quantity) || quantity < 2) throw Error('Zum Aufteilen mindestens zwei Stück wählen.');
  requireBasketSpace(rows);
  row.quantity = Math.ceil(quantity / 2);
  rows.splice(index + 1, 0, { ...row, quantity: quantity - row.quantity, recipientKey: '', chooseRecipient:true });
}

export function basketFromPending(pending, data) {
  return pending.lines.map(line => ({
    ...line, title: (data.moduleOffers || data.offers).find(p => p.id === line.productId)?.title || line.productId,
    pageIndex: pending.catalogPageIndex
  }));
}