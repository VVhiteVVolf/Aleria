import { getDevelopmentTechniqueId } from '../character-development/development-entry-reference.js';
import { reviseMartialPositionEntry } from './martial-position-effects.js';
import { listCombatTechniqueCatalog } from './combat-technique-catalog.js';
import { FREKI_ACTIVE_ABILITIES, FREKI_TECHNIQUES } from '../creatures/catalog/freki-actions.js';

// Old sheets retain the fallback condition but no longer contain the distance.
// Read it from the factory that owns the technique. Only a matching source,
// condition and effect are eligible, never an arbitrary name or player input.
let catalog;
function motionCatalog() {
  if (!catalog) {
    const entries = [...listCombatTechniqueCatalog(), ...FREKI_TECHNIQUES, ...FREKI_ACTIVE_ABILITIES];
    catalog = new Map(entries.filter(entry => entry.fieldMotion).map(entry => [entry.id, entry]));
  }
  return catalog;
}

// Sanitized sheets fill in zeroes, neutral modes and empty arrays. Reject
// additional mechanical effects instead of dropping a custom house rule.
function hasExtraModifiers(actual = {}, expected = {}) {
  return Object.entries(actual).some(([key,value]) => {
    if (Array.isArray(value)) return value.length !== 0;
    return !!value && !['normal','none'].includes(value) && value !== expected[key];
  });
}

function matches(condition, reference) {
  const rule = condition?.triggerRules?.[0], expected = reference?.triggerRules?.[0];
  return !!rule && !!expected && condition.stanceGroup === reference.stanceGroup
    && condition.id === reference.id && condition.description === reference.description
    && !hasExtraModifiers(condition.mechanics, reference.mechanics)
    && !hasExtraModifiers(rule.effects, expected.effects)
    && condition.triggerRules.length === 1 && rule.id === expected.id
    && rule.effects?.attackModifier === expected.effects.attackModifier;
}

// Some sheets predate the no-map rules and still contain explicit metres.
// Adapt only the original authored step or slow, without touching unrelated
// effects or persisting the derived action back into the character sheet.
export function compatibleManeuver(entry) {
  const raw = entry.effects?.find(e => e.target === 'self'
    && (e.type === 'move' && e.movementKind === 'move' && e.movementMeters > 0
      || e.condition?.mechanics?.movement > 0));
  const slow = entry.secondarySave?.failureCondition?.mechanics?.movement;
  if (!raw && !(slow < 0)) return entry;
  const ref = motionCatalog().get(getDevelopmentTechniqueId(entry));
  if (!ref) return entry;
  const motion = ref.fieldMotion;
  if (raw && (raw.id !== motion.effectId || raw.magical
    || (raw.movementMeters || raw.condition?.mechanics?.movement) !== motion.metres)) return entry;
  const source = raw?.condition || (slow < 0 && entry.secondarySave.failureCondition);
  if (source && (source.triggerRules?.length || hasExtraModifiers(source.mechanics, { movement:motion.metres }))) return entry;
  if (slow < 0 && slow !== motion.metres) return entry;
  if (entry.effects?.some(e => e !== raw && (e.type === 'move' || e.condition?.mechanics?.movement))) return entry;
  const candidate = reviseMartialPositionEntry(entry);
  return motionFor(candidate).fieldMotion ? candidate : entry;
}

export function motionFor(entry, bonus = 0) {
  const failed = entry.secondarySave?.failureCondition;
  const step = entry.effects?.find(e => e.condition?.stanceGroup === 'martial-position-guard');
  if (!step && !failed) return {};
  const authored = motionCatalog().get(getDevelopmentTechniqueId(entry));
  if (!authored) return {};
  const motion = authored.fieldMotion;
  if (motion.effectId) {
    const original = authored.effects.find(e => e.id === motion.effectId);
    if (!step || step.id !== original.id || step.target !== original.target || step.on !== original.on
      || !matches(step.condition, original.condition)) return {};
    return { fieldMotion: { ...motion, metres: motion.metres + bonus } };
  }
  const source = authored.secondarySave?.failureCondition;
  if (motion.push) {
    // Sturmpranke used a pair of fixed penalties instead of a triggered one.
    if (!source || failed?.id !== source.id || failed.description !== source.description
      || failed.triggerRules?.length || hasExtraModifiers(failed.mechanics, source.mechanics)
      || failed.mechanics?.attack !== source.mechanics.attack || failed.mechanics?.armorClass !== source.mechanics.armorClass) return {};
    return { fieldMotion: { ...motion } };
  }
  return matches(failed, source) ? { fieldMotion: { ...motion } } : {};
}
