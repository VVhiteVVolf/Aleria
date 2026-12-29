import { uniqueProduct } from './catalog-purchase-model.js';
import { escape as html, safeImage } from '../item-register/item-register-markup.js';
import { renderSceneTradeActorPicker } from '../scene-trade/scene-trade-actor-picker.js';

export function renderBasketReceipt(lines, accounts, money) {
  const names = new Map(accounts.map(account => [account.key,account.name]));
  return lines.map(line => `<article class="catalog-basket-row" data-basket-receipt>
    <div class="catalog-purchase-product">
      <div><strong>${html(line.quantity)} × ${html(line.name)}</strong>
        <span>Für ${html(names.get(line.recipientKey) || 'die gewählte Figur')}</span></div>
      <strong>${html(money(line.totalMinor))}</strong>
    </div>
  </article>`).join('');
}

export function renderBasketRows(rows, preview, accounts, locked, money) {
  if (!rows.length) return '<p>Dein Warenkorb ist leer. Wähle im Laden eine Ware und dann „In den Warenkorb“.</p>';
  return rows.map((row, i) => {
    const line = preview.lines[i], product = line?.product;
    const image = safeImage(product?.image);
    const total = row.expectedTotalMinor ?? line?.totalMinor;
    return `<article class="catalog-basket-row">
      <div class="catalog-purchase-product">${image ? `<img src="${html(image)}" alt="">` : ''}
        <div><strong>${html(product?.title || row.title)}</strong><span>${html(product?.hiddenMeta?.unit || '')}</span></div>
        <strong data-basket-total="${i}">${Number.isSafeInteger(total) ? html(money(total)) : '–'}</strong>
      </div>
      <div class="catalog-basket-fields">
        <label class="catalog-purchase-field">Menge<input data-basket-quantity="${i}" type="number" min="1" max="9999" step="1" inputmode="numeric" value="${html(row.quantity)}"${locked || uniqueProduct(product) ? ' disabled' : ''}></label>
        ${renderSceneTradeActorPicker({ accounts, label:'Empfänger', field:'basketRecipient', actor:true,
          lineId:String(i), selectedKey:row.recipientKey.replace(/^character:/,''), disabled:locked })}
        <div class="catalog-basket-actions">
          ${uniqueProduct(product) ? '' : `<button type="button" class="catalog-basket-button" data-basket-split="${i}"${locked || Number(row.quantity) < 2 ? ' disabled' : ''}>Aufteilen</button>`}
          <button type="button" class="catalog-basket-button" data-basket-remove="${i}" aria-label="${html(row.title)} entfernen"${locked ? ' disabled' : ''}>Entfernen</button>
        </div>
      </div>
    </article>`;
  }).join('');
}