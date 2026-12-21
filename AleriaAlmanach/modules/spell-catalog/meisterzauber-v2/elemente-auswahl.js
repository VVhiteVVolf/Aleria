// These revision-2 spells remain resolvable by saved character references.
// See Magie/docs/meisterzauber-20261221/pruefung.json for each decision.
const retired = new Set([
  'elementarismus-funkenlanze',
  'elementarismus-aschenacker',
  'elementarismus-wellenritt',
  'elemente-wassersteg',
  'elementarismus-luftlanze',
  'elemente-windsichel',
  'elemente-windtritt',
  'elemente-luftkorridor',
  'elemente-resonanzton',
  'elemente-schallbrecher',
  'elemente-ladungsgriff',
  'elementarismus-steinfaust',
  'elemente-felslanze',
  'elemente-steintritt',
  'elementarismus-taunetz',
  'elementarismus-bund-der-jahreszeiten',
]);

export function isRetiredSpell(entry) {
  return entry.revision === 2 && retired.has(entry.id);
}
