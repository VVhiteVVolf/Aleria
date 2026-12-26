export function getSegmentCombatResolutions(segment = {}) {
  return (Array.isArray(segment?.combatResolutions) && segment.combatResolutions.length
    ? segment.combatResolutions : [segment?.combatResolution]).filter(Boolean);
}

export function getSegmentSkillCombatResolutions(segment = {}) {
  return (segment?.skillResolution?.herausforderungCombatResults || [])
    .filter(result => result?.type === 'weapon-maneuver' && result.resolution)
    .map(result => result.resolution);
}

// Reaction receipts are stored outside the player's segments. Their actor
// never becomes a contributor, so a foreign turn grants no resource reset.
export function fieldMoveReceipts(comment, index, forced) {
  if (!comment?.serverValidatedMechanics || comment.importedHistoricalMechanics ||
      comment.combatTransaction?.validatedBy !== 'commitCombatComment') return [];
  return (comment.battlefieldMoves || []).filter(m => m.index === index && (forced===undefined||!!m.kind===forced))
    .flatMap(m => [m.disengageReceipt,...(m.opportunities||[]),...(m.exposures||[])].filter(Boolean)
      .sort((a,b)=>(a.exposure?.step??a.opportunity?.step??-1)-(b.exposure?.step??b.opportunity?.step??-1)));
}

export function getSegmentCombatStateReceipts(segment = {}, comment, index) {
  const use = segment?.inventoryUse;
  const inventoryReceipt = use ? {
    actorId: use.actorId, actorConditionSnapshot: use.conditionSnapshot,
    actorResourceSnapshot: use.resourceSnapshot, actorHitPointSnapshot: use.hitPointSnapshot,
    actorInventorySnapshot: use.inventorySnapshot, sceneItemEvent: use.sceneItemEvent
  } : null;
  const steps=fieldMoveReceipts(comment,index,false),actions=getSegmentCombatResolutions(segment);
  const before=['combat:dash','combat:disengage'].includes(segment?.combatAction?.profileActionId);
  return (before?actions.concat(steps):steps.concat(actions)).concat(fieldMoveReceipts(comment,index,true),segment?.skillResolution||[],inventoryReceipt||[]).filter(Boolean);
}

// Stored counters are independent resolutions. Follow-up attacks remain part
// of their parent's already aggregated damage and must not be counted twice.
export function getCommentCombatResolutionGroups(comment = {}) {
  const segments = Array.isArray(comment.commentSegments) ? comment.commentSegments : [];
  const groups = segments.flatMap((segment,index) => [
    ...fieldMoveReceipts(comment,index).filter(r=>r.attack).map(r=>[r]),
    [...getSegmentCombatResolutions(segment), ...getSegmentSkillCombatResolutions(segment)]
  ]);
  if (groups.some(group => group.length)) return groups.filter(group => group.length);
  return comment.combatResolution ? [[comment.combatResolution]] : [];
}

export function getCombatResolutionTree(resolution) {
  const entries = [];
  const seen = new Set();
  function visit(value, path) {
    if (!value || typeof value !== 'object' || seen.has(value) || path.length > 20) return;
    seen.add(value);
    entries.push({ resolution: value, path });
    (value.counterAttacks || []).forEach((counter, index) => visit(counter.resolution, [...path, index]));
  }
  visit(resolution, []);
  return entries;
}

export function getStoredCriticalConsequences(resolution) {
  const seen = new Set();
  return getCombatResolutionTree(resolution).flatMap(({ resolution: entry }) =>
    entry.criticalConsequences?.length ? entry.criticalConsequences : [entry.criticalConsequence]
  ).filter(consequence => {
    if (!consequence) return false;
    const key = consequence.id || consequence;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getResolutionSceneItemEvents(resolution) {
  const events = [...getStoredCriticalConsequences(resolution).map(c => c.sceneItemEvent),
    ...getCombatResolutionTree(resolution).flatMap(({ resolution: entry }) => entry.sceneItemEvents || [])];
  const seen = new Set();
  return events.filter(event => {
    if (!event) return false;
    const key = `${event.operation}:${event.sceneItemId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getAttackSequenceOutcome(resolution = {}) {
  const attacks = [resolution.attack, ...(resolution.followUpAttacks || []).map(entry => entry.attack)].filter(Boolean);
  return { count: attacks.length, hits: attacks.filter(attack => attack.hit).length,
    criticalHits: attacks.filter(attack => attack.hit && attack.criticalSuccess).length,
    failures: attacks.filter(attack => attack.criticalFailure).length };
}
