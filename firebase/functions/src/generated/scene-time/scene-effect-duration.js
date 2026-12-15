// Read the action's duration field only. Do not infer a runtime from its
// description, casting time, cooldown or recharge instructions.
const day = 86400;
// The classic calendar script is not a module on the server. Its lengths are
// checked against core/aleria-calendar.js in the contract test.
const units = [
  [/^(s|sek|sekunde(?:n)?)$/, 1], [/^(min|minute(?:n)?)$/, 60], [/^(h|std|stunde(?:n)?)$/, 3600],
  [/^tage?n?$/, day], [/^wochen?$/, 9 * day], [/^monate?n?$/, 36 * day], [/^jahre?n?$/, 468 * day]
];
const smallNumbers = ['null','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn',
  'elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn']
  .map((word, index) => [word, index]);
const numbers = new Map(smallNumbers);
for (const [index, tens] of ['zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'].entries()) {
  numbers.set(tens, (index + 2) * 10);
  for (const [word, digit] of smallNumbers) {
    if (digit > 0 && digit < 10) numbers.set(word + 'und' + tens, (index + 2) * 10 + digit);
  }
}

function timePart(text) {
  const match = /^(\d+(?:[,.]\d+)?|[a-zäöüß]+)\s*(?:erzählerischen?\s+)?([a-z]+)\.?$/.exec(text);
  if (!match) return 0;
  const unit = units.find(([pattern]) => pattern.test(match[2]))?.[1];
  const word = match[1].replace(/^ein(?:e|em|en|er|s)$/, 'ein');
  const amount = numbers.get(word) ?? Number(word.replace(',', '.'));
  return unit && amount > 0 ? Math.round(amount * unit) : 0;
}

export function parseSceneEffectSeconds(value) {
  const text = String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!text || text.length > 180 || /beitr[äa]g|runden?|\bpost\b/.test(text)) return 0;
  // Some older rituals explicitly separate "Wirkung" from "Ritual".
  const phases = text.split(/\s*;\s*/);
  const phase = phases.find(part => /^(wirkung|konzentration bis)\s+/.test(part)) || phases[0];
  const duration = phase
    .replace(/^(wirkung|wirkungsdauer|konzentration)\s*[:,]?\s+/, '')
    .replace(/\s*(?:,\s*(?:ohne )?konzentration|\((?:ohne )?konzentration\))\.?$/, '')
    .replace(/^(?:bis [^,]+|einmalig), höchstens /, '')
    .replace(/^(bis zu|bis|höchstens|maximal|max\.|für) /, '')
    .replace(/, begrenzt auf .+$/, '')
    .replace(/ formbar, danach fest\.?$/, '')
    .replace(/\.$/, '');
  const [limit, ...alternatives] = duration.split(' oder ');
  if (alternatives.some(other => timePart(other))) return 0;
  const parts = limit.replace(/\beine? halbe stunde\b/g, '30 minuten')
    .replace(/\beine viertelstunde\b/g, '15 minuten').split(' und ').map(timePart);
  const total = parts.reduce((sum, part) => sum + part, 0);
  return parts.every(Boolean) && Number.isSafeInteger(total) ? total : 0;
}

export function sceneEffectDuration(label, { sceneId, sceneClockSeconds: start } = {}) {
  if (!sceneId || !Number.isSafeInteger(start) || start < 0) return null;
  const seconds = parseSceneEffectSeconds(label);
  if (!seconds || !Number.isSafeInteger(start + seconds)) return null;
  return { kind: 'scene-time', sceneId: String(sceneId), startedAtSeconds: start,
    expiresAtSeconds: start + seconds, remainingSeconds: seconds, label };
}
