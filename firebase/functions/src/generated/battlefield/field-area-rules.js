import { hostile } from './field-tactics.js';

// Target ownership is explicit. A radius alone does not grant permission to hit every creature.
const all = new Set([
  'elementarismus-flammenwall','elementarismus-magmabett','elementarismus-schlammbrand','elementarismus-eisgleit',
  'beschwoerung-klingenkranz','elementarismus-aschennebel','elementarismus-blitzruf',
  'elementarismus-grosser-brandkreis','elemente-grosser-resonanzbruch','elemente-gewittersturz',
  'elemente-feuerball','elemente-brandgasse','elemente-flammenkrone','elementarismus-brandgasse',
  'elementarismus-feuerball','elementarismus-flammenkrone','elemente-flutstoss','elementarismus-flutstoss','elemente-hagelschauer',
  'elemente-frostfaecher','elementarismus-sturmstoss','elemente-druckstoss','elemente-sturmfront',
  'elementarismus-donnerstoss','elemente-donnerkuppel','elemente-halllinie','elementarismus-donnerkuppel',
  'elemente-donnerkranz','elemente-blitzbahn','elemente-funkenkreis','elemente-blitzruf',
  'elementarismus-blitzbahn','elemente-splitterfaecher','elemente-geroellsturz','elementarismus-dampfstoss',
  'elementarismus-hagelsturm','elementarismus-sturmfront'
]);
const nearest = new Set([
  'celestial-flammensaeule','celestial-sonnenstrahl','infernal-wolke-des-todes','celestial-sturm-der-vergeltung',
  'verzauberung-reaktive-ruestung','elemente-brennende-haende','elemente-blitzbluete','elemente-frostkugel','elemente-sonnenfeuer',
  'elemente-erdstoss','elemente-schneeballschwarm','elemente-sturmkugel','elemente-kaeltekegel',
  'elemente-eisbluete','elemente-entfesselter-frost','elemente-regen','elemente-fossilienschlag',
  'elemente-druckspitze','verzauberung-tanzende-geschosse','toene-grosser-schrei','toene-schallstoss',
  'toene-stummheit-der-gruppe','toene-unerbittliche-macht','toene-donnerklatschen','bezauberung-harmonie'
]);
const enemies = new Set([
  'celestial-strahlenwort','celestial-goettliches-wort',
  'schwarze-magie-totensturm','toene-wort-der-ordnung','toene-trauerlied',
  'toene-todeszeichen','toene-entsetzensschrei','bezauberung-hysterie','bezauberung-chaos'
]);

export const affectsAll = spec => all.has(spec.id);
export const automaticArea = spec => spec.pattern ? !!spec.pattern.automatic : affectsAll(spec) || nearest.has(spec.id);

export function eligible(spec, from, token) {
  if (token.extra) return false;
  if ((spec.self && spec.shape === 'circle') && from.id === token.id &&
      !['celestial-heilige-aura','restitution-starke-heilung','verzauberung-reaktive-ruestung'].includes(spec.id)) return false;
  if (spec.id === 'bezauberung-sammeln') return token.id !== from.id &&
    !!from.partyId && from.partyId !== 'neutral' && token.partyId === from.partyId;
  if (spec.hostileSweep || enemies.has(spec.id)) return hostile(from,token);
  return true;
}
