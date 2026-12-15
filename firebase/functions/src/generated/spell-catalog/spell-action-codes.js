const codes = Object.freeze({ A: 'action', B: 'bonus-action', R: 'reaction', S: 'special-action' });

export function decodeSpellActions(value) {
  const ids = value.split('+').map(code => codes[code]);
  if (ids.includes(undefined) || new Set(ids).size !== ids.length) {
    throw new Error(`Ungültiges Aktionspaket im Zauberkatalog (${value})`);
  }
  return ids;
}
