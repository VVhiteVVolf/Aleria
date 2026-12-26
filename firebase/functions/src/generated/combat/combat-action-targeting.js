// Structured effects own targeting for abilities, techniques, spells and creatures.
// A self component on an otherwise targeted action must not hide its other targets.
export function isSelfTargetAction(action = {}) {
  if (action?.kind === 'equipment-switch') return true;
  const effects = Array.isArray(action?.effects) ? action.effects : [];
  return effects.length > 0 && effects.every(effect => effect.target === 'self');
}

export function actionAllowsSelfTarget(action = {}) {
  if (['base','torch'].includes(action?.kind)) return isSelfTargetAction(action);
  if (isSelfTargetAction(action)) return true;
  const effects = Array.isArray(action?.effects) ? action.effects : [];
  return effects.length > 0 && !effects.some(effect => effect.target !== 'self' && ['damage', 'debuff'].includes(effect.type));
}

export function getCombatTargetSelection(action, actorId, selectedIds = []) {
  const ownId = String(actorId || '');
  if (isSelfTargetAction(action)) return ownId ? [ownId] : [];
  return [...new Set(selectedIds.map(id => String(id || '')).filter(Boolean))]
    .filter(id => id !== ownId || actionAllowsSelfTarget(action));
}

export function combatTargetLimit(action = {}) {
  const broad = (action?.effects || []).some(effect => ['selected', 'allies', 'enemies', 'all'].includes(effect?.target));
  return Math.max(1, Number(action?.maximumTargets) || (broad ? 20 : 1));
}

// Preparation consumes one contribution. Only the final contribution rolls per target.
export function nextChannelProgress(actor, requiredComments) {
  const prior = actor.channeling?.actionId === actor.profileActionId ? actor.channeling.progress : 0;
  return Math.min(requiredComments, Math.max(0,Number(prior) || 0) + 1);
}
