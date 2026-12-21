// The encounter owns this switch. Never read it from a character sheet, a roll
// receipt or a battlefield token. Scoped overlays are recreated from the timeline.
export const canAssignGodMode = role => role === 'admin' || role === 'moderator';

export function godModeMember(participant) {
  return participant?.godMode === true && participant.status === 'active';
}

export function withGodMode(profile, enabled) {
  if (!enabled) return profile;
  return { ...profile, godMode: true, combat: { ...profile.combat, canActAtZeroHitPoints: true } };
}

export function encounterCombatant(profile, encounter) {
  if (!encounter?.participants?.get || encounter.active === false) return profile;
  return withGodMode(profile, godModeMember(encounter.participants.get(profile.characterId)));
}

export function godModeAttack(actor, target, effects = [], options = {}) {
  if (!actor.godMode || actor.characterId === target.characterId) return false;
  const roster = options.encounter?.participants;
  const side = roster?.get?.(actor.characterId)?.partyId;
  const other = roster?.get?.(target.characterId)?.partyId;
  const assigned = side && other && side !== 'neutral' && other !== 'neutral';
  if (assigned ? side === other : options.relationship === 'ally') return false;
  if (effects?.some(effect => effect.type === 'damage' && effect.target !== 'self')) return true;
  if (!['weapon-attack', 'spell-attack'].includes(actor.actionResolutionMode)) return false;
  // A normal weapon often supplies damage implicitly. Do not turn a utility
  // action or a spell that only heals another participant into a finishing hit.
  return !effects?.length || effects.some(effect => effect.target !== 'self'
    && ['debuff', 'apply-condition'].includes(effect.type));
}
