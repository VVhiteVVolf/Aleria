import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { moneyTotal, moneyState } from '../modules/item-register/item-register-money.js';
import { applySceneMoneyTransfer } from '../modules/scene-inventory/scene-inventory-money.js';
import { applySceneTradeOrder } from '../modules/scene-trade/scene-trade-model.js';
import { sceneTradeAccounts, sceneTradeSummary } from '../modules/scene-trade/scene-trade-state.js';
import { catalogPurchasePayerOptions } from '../modules/catalog-purchase/catalog-purchase-model.js';
import { applySceneMoneyTransfer as serverTransfer } from '../../firebase/functions/src/generated/scene-inventory/scene-inventory-money.js';
import { applySceneTradeOrder as serverTrade } from '../../firebase/functions/src/generated/scene-trade/scene-trade-model.js';

const character = (id, moneyState) => ({ id, key: 'character:' + id, name: id, kind: 'character',
  inventory: { moneyState, items: [{ id: 'fruit', name: 'Apfel', quantity: 1, purchase: { unitCopper: 2 } }] } });
const buy = { direction: 'buy', id: 'buy', quantity: 1, payerKey: 'character:a', recipientKey: 'character:a', priceMode: 'standard',
  product: { id: 'meal', title: 'Brot', category: 'sonstiges', priceRange: { minCopper: .2, maxCopper: .2 } } };
const sell = { direction: 'sell', id: 'sell', quantity: 1, itemId: 'fruit', sellerKey: 'character:a', priceMode: 'standard' };
const order = (trade, actor, line) => trade({ records: [actor], merchant: { id: 'shop', name: 'Laden' },
  lines: [line], operationId: 'op' }).records[0].inventory.moneyState.totalCopper;

test('legacy wallets retain every Pfennig across purchases, sales, transfers and classic inventory edits', async () => {
  const context = vm.createContext({ window: { AleriaItemRegister: { moneyState, moneyTotal } }, document: { addEventListener() {} } });
  vm.runInContext(await readFile(new URL('../modules/module-editor/module-editor-character-inventory.js', import.meta.url), 'utf8'), context);
  for (const [balance, before] of [[{ copper: '0,90' }, 90], [{ totalCopper: '1.234,56', copper: 0 }, 123456], ['1 GT 5 Pf', 100005]]) {
    const actor = character('a', balance);
    assert.equal(moneyTotal(balance), before / 100);
    context.balance = balance;
    assert.equal(vm.runInContext('sanitizeCharacterInventoryMoney(balance).totalCopper', context), before / 100);
    for (const trade of [applySceneTradeOrder, serverTrade]) {
      assert.equal(order(trade, actor, buy), (before - 20) / 100);
      assert.equal(order(trade, actor, sell), (before + 100) / 100);
    }
    for (const transfer of [applySceneMoneyTransfer, serverTransfer]) {
      const result = transfer(actor, null, { currency: 'pfennig', quantity: 20, targetKind: 'sink' });
      assert.equal(result.giverInventory.moneyState.totalCopper, (before - 20) / 100);
    }
  }
});

test('one invalid balance blocks only that wallet and never becomes a zero balance', () => {
  const actor = character('a', { copper: '0,001' });
  const data = { access: { uid: 'user' }, characters: [actor, character('b', { totalCopper: '1.234,56' })] };
  for (const options of [sceneTradeAccounts, catalogPurchasePayerOptions]) {
    const [invalid, valid] = options(data);
    assert.equal(invalid.minor, null);
    assert.match(invalid.walletError, /Geldbeutel/);
    assert.equal(valid.minor, 123456);
  }
  const line = { ...sell, title: 'Apfel', referenceUnitMinor: 100, maxQuantity: 1, recipientKey: actor.key };
  assert.match(sceneTradeSummary({ lines: [line], actorCharacterId: 'a' }, data).errors[0], /Geldbeutel/);
  for (const trade of [applySceneTradeOrder, serverTrade]) assert.throws(() => order(trade, actor, sell));
  for (const invalid of [{ copper: '1.2,34' }, { pfennig: -1 }, { totalCopper: '1,234' }]) assert.throws(() => moneyTotal(invalid));
});
