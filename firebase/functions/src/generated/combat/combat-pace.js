// Historical combat.movement is the unmodified pace of a sheet. Character
// contributions cover two strides. Creature sheets already specify metres.
export const DEFAULT_PACE = 9;
const CHARACTER_STRIDES = 2;

export function storedPace(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return DEFAULT_PACE;
  return Math.max(0, Math.min(999, Math.trunc(Number(value) * CHARACTER_STRIDES) / CHARACTER_STRIDES));
}

export function usesCreaturePace(source = {}) {
  return source.entityType === 'creature' || !!source.sourceCreatureId || source.creatureType != null
    || ['creature', 'scene-creature'].includes(source.persistence?.kind);
}

export const baseMetres = (pace, creature = false) => storedPace(pace) * (creature ? 1 : CHARACTER_STRIDES);
export const paceFromMetres = (metres, creature = false) =>
  storedPace(metres === '' || metres == null ? null : Number(metres) / (creature ? 1 : CHARACTER_STRIDES));
