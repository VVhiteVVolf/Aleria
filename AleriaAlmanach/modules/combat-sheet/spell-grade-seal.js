import { getSpellLevelLabel, ROMAN_SPELL_LEVELS } from '../combat/combat-spell-slots.js?v=20261218-siegel-v1';

// Der Rahmen bleibt gleich groß. Den längeren Ziffernfolgen gehört ein kleinerer Schriftgrad.
export function renderSpellGradeSeal(level) {
  const known = Number.isInteger(level) && level >= 0 && level < ROMAN_SPELL_LEVELS.length;
  const label = known ? getSpellLevelLabel(level) : 'Zaubergrad unbekannt';
  const numeral = known ? (ROMAN_SPELL_LEVELS[level] || '∞') : '?';
  return `<span class="spell-grade-seal" data-digits="${numeral.length}" role="img" aria-label="${label}" title="${label}">${numeral}</span>`;
}
