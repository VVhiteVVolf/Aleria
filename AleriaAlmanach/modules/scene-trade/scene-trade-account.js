import { walletMinor } from '../item-register/item-wallet.js';

// A malformed legacy balance affects only transactions touching that wallet.
// The owner remains selectable for receiving items and ordering for a group.
export function tradeAccount(record, kind, signedIn) {
  const account = { key: `${kind}:${record.id}`, id: record.id, kind, name: record.name || record.title || record.id,
    record, canDebit: signedIn, revision: Number(kind === 'group' ? record.revision || 0 : record.inventory?.revision || 0) };
  try {
    return { ...account, minor: walletMinor(record.inventory?.moneyState ?? record.inventory?.money) };
  } catch {
    return { ...account, minor: null, walletError: `Geldbeutel von ${account.name} prüfen. Das Guthaben ist ungültig.` };
  }
}
