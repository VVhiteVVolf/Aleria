import {distance,isFree} from './field-hex.js';
import {reachMetres} from './field-metric.js';
import { getCombatAttackRange } from '../combat/combat-attack-range.js';
import { elevation, hexSteps, unit } from './field-hex.js';

// Aleria uses weapon families for contact, and metres for projectiles and effects.
// A throwing distance printed alongside melee statistics never extends a thrust.
const extended = new Set(['spear','polearm','lance','trident','harpoon','pike','glaive','halberd','partisan','whip']);
const projectileDefaults = {
  longbow:[45,180], shortbow:[24,96], bow:[24,96], 'heavy-crossbow':[30,120],
  'hand-crossbow':[9,36], crossbow:[24,96], sling:[9,36], javelin:[9,36], firearm:[12,36]
};
export const measure = /(\d+(?:[,.]\d+)?)\s*(km|m|meter[n]?)\b/i;
export const number = v => Number(String(v || 0).replace(',', '.'));
export const metresOf = match => match ? number(match[1]) * (match[2].toLowerCase() === 'km' ? 1000 : 1) : 0;

export function contact(map, a, b, rings = 1) {
  if(isFree(map))return distance(a,b,map)<=reachMetres(map,a,b,rings)+1e-7;
  return hexSteps(a,b) <= rings && Math.abs(elevation(map,a)-elevation(map,b)) <= unit(map)*rings;
}

function projectileLimits(weapon, raw) {
  // Bestiary throws print the two range bands with a dash instead of a slash.
  const bands = /^wurf\b/i.test(raw) ? raw.replace(/(\d)\s*[–-]\s*(?=\d)/,'$1/') : raw;
  const pair = bands.match(/(\d+(?:[,.]\d+)?)\s*(?:m\s*)?\/\s*(\d+(?:[,.]\d+)?)\s*(?:m|Meter)\b/i);
  if (pair) return [number(pair[1]), number(pair[2])];
  // A throwing technique can also be attached to a melee-only print of the same family.
  if (/^nahkampf\b/i.test(raw) && !/wurf\b/i.test(raw) && ['spear','axe','dagger'].includes(weapon.weaponType)) return [6,18];
  const explicit = metresOf(raw.match(measure));
  if (explicit) return [explicit, explicit];
  const key = weapon.weaponProfileId || weapon.weaponType;
  if (/langbogen/i.test(weapon.name || '')) return projectileDefaults.longbow;
  return projectileDefaults[key] || projectileDefaults[weapon.weaponType] || [18,18];
}

export function spatialReach(action, raw, shape, magic) {
  const weapon = action.weapon || {};
  const declared = action.attackRange || weapon.attackRange;
  const touch = /berührung|berühren/i.test(raw);
  const own = /^selbst/i.test(raw);
  const increment = magic && raw.match(/\+\s*(\d+(?:[,.]\d+)?)\s*(m)\s+je zwei Stufen/i);
  const metres = metresOf(raw.match(measure)) + metresOf(increment) * Math.floor((action.casterLevel || 1)/2);
  const physical = !magic && ['weapon','technique','ability','creature'].includes(action.kind);
  const projectile = physical && (getCombatAttackRange({weapon:{...weapon,range:raw,attackRange:declared}}) === 'ranged' ||
    !declared && !!projectileDefaults[weapon.weaponProfileId || weapon.weaponType] && !/^nahkampf/i.test(raw));
  const melee = physical && !projectile && (['weapon','technique'].includes(action.kind) ||
    declared === 'melee' || /nahkampf|waffenreichweite/i.test(raw) || action.holdAction || action.requiresOwnHold);
  if (own && shape === 'single') return { reach:0 };
  if (shape === 'single' && (touch || melee)) {
    const source = raw.split(/wurf|fernkampf/i)[0];
    const native = metresOf(source.match(measure));
    const long = extended.has(weapon.weaponType) || extended.has(weapon.weaponProfileId);
    if (!touch && native > 3) return { reach:native, melee:true };
    const rings = !touch && (long || native === 3) ? 2 : 1;
    return { rings, reach:rings*1.5, melee:true };
  }
  if (shape === 'single' && projectile) {
    const [normal,reach] = projectileLimits(weapon,raw);
    return { normal, reach, ranged:true };
  }
  const ranged = (action.resolutionMode || action.resolutionType) === 'spell-attack' && !touch && !/nahkampf/i.test(raw);
  return { reach:metres || (own ? 0 : null), ranged };
}
