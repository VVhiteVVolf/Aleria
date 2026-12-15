import { sceneEffectDuration } from '../scene-time/scene-effect-duration.js';
import { normalizeRuntimeCondition } from './combat-condition-duration.js';
import { advanceSubstanceStateMap } from '../character-health/substance-state.js';
import { getConditionConcentrationOwnerId, reconcileConcentrationConditions } from './combat-condition-lifecycle.js';

export function appliesCondition(effect) {
  return Boolean(effect.condition && ['apply-condition', 'buff', 'debuff'].includes(effect.type));
}

// Bind only the action's own effects. Counterattacks, item effects and
// consequences from other rules keep their own clocks.
export function bindActionDuration(action, effects, options) {
  if (!/^(ability|spell):/.test(action?.id) || !options.sceneId) return { effects };
  const duration = sceneEffectDuration(action.duration, options);
  if (!effects.some(appliesCondition)) return { effects, markerDuration: duration };
  const boundEffects = effects.map(effect => {
    if (!appliesCondition(effect)) return effect;
    const { condition } = effect;
    const model = condition.durationModel;
    // Explicit turn, rest, usage and encounter rules take precedence.
    if (model.expiresAt || model.expiresOnDayChange) return effect;
    if (!model.presetDefault && !['permanent', 'concentration'].includes(model.kind)) return effect;
    const ownLabel = condition.duration || model.label;
    const focusOnly = model.kind === 'concentration' && /^konzentration\.?$/i.test(ownLabel);
    const clock = ownLabel && !focusOnly ? sceneEffectDuration(ownLabel, options) : duration;
    if (!clock) return effect;
    return { ...effect, condition: normalizeRuntimeCondition({
      ...condition, durationModel: { ...model, ...clock, remainingActorComments: 0 }
    }) };
  });
  return { effects: boundEffects };
}

// A guided effect gets a removable reminder, without generating a second
// mechanical effect or firing "condition applied" rules.
export function createTimedActionMarker(actor, durationModel, id, concentrationInstanceId) {
  const action = actor.selectedAction;
  return normalizeRuntimeCondition({
    id: 'timed-' + id,
    sourceConditionId: 'timed:' + action.id, sourceActorId: actor.characterId,
    name: action.name, source: [actor.name, action.school || action.kindLabel].filter(Boolean).join(' · '),
    icon: action.icon || '', timedAction: true, durationModel,
    description: 'Dauer laut Eintrag: ' + action.duration,
    ...(concentrationInstanceId ? { concentrationOwnerId: actor.characterId, concentrationInstanceId } : {})
  });
}

// The existing scene clock expires every scene-time condition and also
// handles intoxication transitions. Release focus when its last target expires.
export function advanceTimedCombatState(states, seconds, sceneId) {
  if (!Number.isFinite(seconds)) return states;
  const focusedEffectEnded = [...states.values()].some(state => state.temporaryConditions?.some(condition => {
    const clock = condition.durationModel;
    return clock?.kind === 'scene-time' && getConditionConcentrationOwnerId(condition)
      && (!clock.sceneId || !sceneId || clock.sceneId === sceneId) && clock.expiresAtSeconds <= seconds;
  }));
  advanceSubstanceStateMap(states, seconds, sceneId);
  return focusedEffectEnded ? reconcileConcentrationConditions(states, { pruneEmpty: true }) : states;
}
