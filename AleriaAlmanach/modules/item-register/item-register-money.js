import { walletMinor } from './item-wallet.js';

// Money is calculated in integer Pfennige (1/100 Kupfertaler). Public inventory
// records keep totalCopper for compatibility with existing character sheets.
const UNITS = Object.freeze({ g: 1000, gt: 1000, gold: 1000, goldtaler: 1000, goldstück: 1000,
  s: 100, st: 100, silber: 100, silbertaler: 100, silberstück: 100, k: 1, kt: 1, ks: 1,
  kupfer: 1, kupfertaler: 1, kupferstück: 1, taler: 1, p: 0.01, pf: 0.01, pfennig: 0.01, eisenpfennig: 0.01 });

export function localizedNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  let input = String(value ?? '').trim().replace(/\s/g, '');
  if (!input) return null;
  if (input.includes(',')) input = input.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(input)) input = input.replace(/\./g, '');
  if (!/^\d+(?:\.\d+)?$/.test(input)) return null;
  return Number(input);
}

export function toMinor(copper) {
  const amount = Number(copper);
  if (!Number.isFinite(amount) || amount < 0 || !Number.isSafeInteger(Math.round(amount * 100))) {
    throw new Error('Der Geldbetrag ist ungültig.');
  }
  return Math.round(amount * 100);
}

export function moneyState(copper = 0) {
  return moneyStateFromMinor(toMinor(copper));
}

export function moneyStateFromMinor(minor) {
  if (!Number.isSafeInteger(minor) || minor < 0) throw Error('Der Geldbetrag ist ungültig.');
  // The persisted compatibility value must round-trip down to the last Pfennig.
  if (walletMinor({ totalCopper: minor / 100 }) !== minor) throw Error('Der Geldbetrag ist zu groß.');
  const gold = Math.floor(minor / 100000);
  const silver = Math.floor((minor % 100000) / 10000);
  return { gold, silver, copper: Math.floor((minor % 10000) / 100), pfennig: minor % 100, totalCopper: minor / 100 };
}

export function moneyTotal(value = {}) {
  const minor = walletMinor(value);
  if (toMinor(minor / 100) !== minor) throw Error('Das Guthaben ist zu groß, um es genau zu speichern.');
  return minor / 100;
}

export function formatMoney(value = {}) {
  const money = moneyState(moneyTotal(value));
  return `${money.gold} Gold, ${money.silver} Silber, ${money.copper} Kupfer, ${money.pfennig} Eisenpfennig`;
}

export function formatCopper(value) {
  return `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(Number(value) || 0)} KT`;
}

export function parsePrice(price, currency = '') {
  const source = String(price ?? '').replace(/[\u200b-\u200d\ufeff]/g, '').trim();
  if (!source || /unbekannt|unbezahlbar|ausgestorben|nicht.*(?:handel|käuflich)/i.test(source)) return null;
  // Module menus also use mixed denominations, e.g. "1 KT 10 Pfennig".
  // Require the entire expression to match; never invent a price from prose.
  const parts = [...source.matchAll(/(\d[\d.,]*)\s*([a-zäöü]+)/gi)];
  if (parts.length > 1 && /^(?:\s*(?:&|\+|und)?\s*)*$/.test(source.replace(/\d[\d.,]*\s*[a-zäöü]+/gi, ''))) {
    let minor = 0;
    for (const [, value, label] of parts) {
      const unit = label.toLowerCase();
      const amount = localizedNumber(value);
      if (!Object.hasOwn(UNITS, unit) || amount == null) return null;
      minor += toMinor(amount * UNITS[unit]);
    }
    if (!Number.isSafeInteger(minor)) return null;
    return { minCopper: minor / 100, maxCopper: minor / 100 };
  }
  const match = source.match(/^(\d[\d.,]*)(?:\s*[-–—]\s*(\d[\d.,]*))?\s*([a-zäöü]+)?$/i);
  if (!match) return null;
  const unit = String(match[3] || currency || 'K').trim().toLowerCase();
  if (!Object.hasOwn(UNITS, unit)) return null;
  const first = localizedNumber(match[1]);
  const second = localizedNumber(match[2] || match[1]);
  if (first == null || second == null || first > second) return null;
  return { minCopper: toMinor(first * UNITS[unit]) / 100, maxCopper: toMinor(second * UNITS[unit]) / 100 };
}

export function formatPrice(price) {
  if (!price) return 'Preis offen';
  return price.minCopper === price.maxCopper ? formatCopper(price.minCopper)
    : `${formatCopper(price.minCopper)} – ${formatCopper(price.maxCopper)}`;
}
