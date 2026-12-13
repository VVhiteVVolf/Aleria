export const WALLET_UNITS = Object.freeze([
  { id: 'gold', label: 'Gold', minorValue: 100000 },
  { id: 'silver', label: 'Silber', minorValue: 10000 },
  { id: 'copper', label: 'Kupfer', minorValue: 100 },
  { id: 'pfennig', label: 'Eisenpfennig', minorValue: 1 }
].map(Object.freeze));

const maximum = BigInt(Number.MAX_SAFE_INTEGER);
const invalidMoney = () => Error('Der Geldbetrag muss aus ganzen Eisenpfennigen bestehen und darf nicht negativ sein.');

export function safeMinor(value) {
  if (value < 0n || value > maximum) throw Error('Der Geldbetrag ist zu groß.');
  return Number(value);
}

// Read existing localized balances exactly, without rounding a partial Pfennig.
function decimalMinor(value, factor) {
  let text = String(value ?? '').trim().replace(/\s/g, '');
  if (!text || text.length > 80) throw invalidMoney();
  if (text.includes(',')) {
    if (!/^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+),\d+$/.test(text)) throw invalidMoney();
    text = text.replace(/\./g, '').replace(',', '.');
  }
  else if (typeof value === 'string' && /^[1-9]\d{0,2}(\.\d{3})+$/.test(text)) text = text.replace(/\./g, '');
  if (!/^\d+(?:\.\d+)?$/.test(text)) throw invalidMoney();
  const [whole, fraction = ''] = text.split('.');
  const divisor = 10n ** BigInt(fraction.length);
  const scaled = BigInt(whole + fraction) * BigInt(factor);
  if (scaled % divisor) throw invalidMoney();
  return safeMinor(scaled / divisor);
}

const abbreviations = { gt: 'gold', gm: 'gold', st: 'silber', sm: 'silber', kt: 'kupfer', km: 'kupfer', pf: 'eisenpfennig', pfennig: 'eisenpfennig' };
function legacyMoneyMinor(value) {
  const text = value.trim();
  if (!text) return 0;
  const pattern = /(\d[\d.,]*)\s*(Gold(?:taler)?|Silber(?:taler)?|Kupfer(?:taler)?|(?:Eisen)?Pfennig|GT|GM|ST|SM|KT|KM|Pf)/gi;
  const parts = [...text.matchAll(pattern)];
  if (!parts.length || !/^(?:\s|[,;+&]|und)*$/i.test(text.replace(pattern, ''))) throw invalidMoney();
  let total = 0n;
  for (const [, amount, label] of parts) {
    const normalizedLabel = abbreviations[label.toLowerCase()] || label.replace(/taler$/i, '').toLowerCase();
    const unit = WALLET_UNITS.find(value => value.label.toLowerCase() === normalizedLabel);
    total += BigInt(decimalMinor(amount, unit.minorValue));
  }
  return safeMinor(total);
}

/** Existing wallet formats remain readable; totalCopper stays authoritative. */
export function walletMinor(value) {
  if (value == null) return 0;
  if (typeof value === 'string') return legacyMoneyMinor(value);
  if (typeof value !== 'object' || Array.isArray(value)) throw invalidMoney();
  if (value.totalCopper != null) return decimalMinor(value.totalCopper, 100);
  let total = 0n;
  for (const unit of WALLET_UNITS) if (value[unit.id] != null) total += BigInt(decimalMinor(value[unit.id], unit.minorValue));
  return safeMinor(total);
}
