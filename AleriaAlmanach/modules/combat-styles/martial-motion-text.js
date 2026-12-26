import { compatibleManeuver, motionFor } from './martial-motion-catalog.js';
import { measuredManeuver, withoutPositionFallback } from './martial-field-effects.js';

// The learning and sheet views have no encounter. Present both modes, but
// never store display text in an acquired technique or a linked archive item.
export function maneuverDescription(source) {
  const entry = compatibleManeuver(source);
  const { fieldMotion } = motionFor(entry);
  if (!fieldMotion) return source;
  const action = measuredManeuver({ kind:'technique', sourceId:entry.id, fieldMotion,
    effects:entry.effects, secondarySave:entry.secondarySave });
  if (!action.fieldRule) return source;
  const fallback = fieldMotion.effectId ? entry.effects?.find(e => e.id === fieldMotion.effectId)?.condition
    : entry.secondarySave?.failureCondition;
  const mapless = fieldMotion.push ? 'Misslingt die Rettung, erhält das Ziel −1 auf Angriff und RK für einen eigenen Beitrag.'
    : fallback?.description;
  return { ...source, description: withoutPositionFallback(entry.description),
    effect: withoutPositionFallback(entry.effect), mapRule:action.fieldRule, maplessRule:mapless };
}
