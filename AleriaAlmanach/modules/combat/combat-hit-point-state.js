function finiteOrNull(value) {
  if (value == null || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function clampHitPointValue(value, fallback = 0) {
  const number = finiteOrNull(value);
  return Math.max(0, number == null ? fallback : number);
}

export function normalizeCombatHitPointState(source = {}, fallback = {}) {
  const maximum = clampHitPointValue(
    source.maximum ?? source.maximumHitPoints ?? source.maximumOverride,
    clampHitPointValue(fallback.maximum ?? fallback.maximumHitPoints ?? fallback.maximumOverride, 0)
  );
  const fallbackCurrent = finiteOrNull(fallback.current ?? fallback.currentHitPoints);
  const currentValue = finiteOrNull(source.current ?? source.currentHitPoints);
  const current = Math.min(maximum || Number.MAX_SAFE_INTEGER, Math.max(0,
    currentValue == null ? (fallbackCurrent == null ? maximum : fallbackCurrent) : currentValue
  ));
  const temporary = clampHitPointValue(
    source.temporary ?? source.temporaryHitPoints,
    clampHitPointValue(fallback.temporary ?? fallback.temporaryHitPoints, 0)
  );
  return { current, maximum, temporary };
}

export function applyCombatDamage(state = {}, damage = 0) {
  const before = normalizeCombatHitPointState(state);
  const incoming = Math.max(0, finiteOrNull(damage) ?? 0);
  const absorbedByTemporary = Math.min(before.temporary, incoming);
  const hitPointDamage = Math.min(before.current, incoming - absorbedByTemporary);
  const after = {
    current: Math.max(0, before.current - hitPointDamage),
    maximum: before.maximum,
    temporary: Math.max(0, before.temporary - absorbedByTemporary)
  };
  return {
    before,
    after,
    incoming,
    absorbedByTemporary,
    hitPointDamage,
    defeated: before.current > 0 && after.current === 0
  };
}
