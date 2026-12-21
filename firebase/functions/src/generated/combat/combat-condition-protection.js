// Classify the condition itself, independently of its display name, damage
// type or whether the attacker used a weapon, poison or a spell.
const physicalPresets = new Set([
  'poisoned', 'burning', 'bleeding', 'burned', 'frostburn', 'chilled', 'frozen',
  'blinded', 'deafened', 'silenced', 'prone', 'restrained', 'festgehalten',
  'paralyzed', 'stunned', 'dazed', 'unconscious', 'petrified', 'exhausted',
  'entangled', 'slowed', 'weakened'
]);

function isPhysicalHarm(condition, martial) {
  if (condition.kind === 'buff' || condition.statusKind === 'buff') return false;
  if (condition.presetId) return physicalPresets.has(condition.presetId);
  if (condition.physicalHarm || condition.restraint || condition.stanceGroup === 'martial-position-penalty') return true;
  // Older martial controls have no preset. Only physical impairments count,
  // not equipment drops, tactical marks or arbitrary penalties to a roll.
  if (martial && (condition.blockedResource || condition.blocksMovement || condition.mechanics?.movement < 0)) return true;
  const tags = String(condition.tags || '').toLocaleLowerCase('de').split(/[,;·]/).map(tag => tag.trim());
  return tags.some(tag => physicalPresets.has(tag) || ['liegend', 'blutung', 'blutend', 'vergiftet', 'brennend'].includes(tag));
}

// Check at application time. A hit can spend the final point before its
// secondary effect, and a competing pool can own the remaining points.
export function getPhysicalConditionProtection(conditions, temporary, incoming, { martial = false } = {}) {
  if (!(temporary > 0) || !incoming) return '';
  const shield = conditions.find(c => c.active !== false && c.physicalConditionShield);
  if (!shield || !isPhysicalHarm(incoming, martial)) return '';
  const ownsPool = conditions.some(c => c.active !== false && c.temporaryHitPointsOwner === true
    && c.sourceConditionId === shield.physicalConditionShield && c.sourceActorId === shield.sourceActorId);
  return ownsPool ? `${shield.name} verhindert den Zustand „${incoming.name}“.` : '';
}
