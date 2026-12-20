import { getSpellCatalogEntry } from './spell-catalog.js';

// Recorded target restrictions are checked before any costs. Unrecorded
// anatomy and consent remain explicit prerequisites at the table.
export function validateSpellCatalogTarget(action = {}, target = {}, actor = {}) {
  const reference = action.catalogReference;
  if (!reference) return;
  const entry = getSpellCatalogEntry(reference.id, reference.revision);
  if (!entry) return;
  if (entry.selfOnly && actor.characterId && actor.characterId !== target.characterId) {
    throw new Error(`${entry.name} wirkt nur auf dich selbst.`);
  }
  if (entry.otherOnly && actor.characterId && actor.characterId === target.characterId) {
    throw new Error(`${entry.name} erfordert ein anderes Ziel.`);
  }
  if (entry.maxTargetLevel && Number(target.effectiveLevel ?? target.progression?.level) > entry.maxTargetLevel) {
    throw new Error(`${entry.name} wirkt nur bis Stufe ${entry.maxTargetLevel}.`);
  }
  if (!entry.targetPolicy) return;
  const conditions = [...(target.conditions || []), ...(target.temporaryConditions || [])].filter(condition => condition.active !== false);
  const species = [target.creatureType, target.creatureGenus, target.creatureSpecies,
    target.encounterTags, ...conditions.flatMap(condition => [condition.name, condition.tags])].join(' ');
  const undead = /\b(?:undead|untot(?:e[nrms]?)?)\b/i.test(species);
  if (entry.targetPolicy === 'undead' && !undead) {
    throw new Error(`${entry.name} erfordert ein als untot gekennzeichnetes Ziel.`);
  }
  if (entry.revision === 2 && entry.targetPolicy === 'living' && undead) {
    throw new Error(`${entry.name} erfordert ein lebendes Ziel.`);
  }
  const dead = target.dead === true || conditions.some(condition =>
    /^(tot|dead)$/i.test(String(condition.name || '')) || /^(dead|tot)$/.test(String(condition.statusId || '')));
  if (entry.targetPolicy === 'living' && dead) throw new Error(`${entry.name} kann keinen bestätigten Tod aufheben.`);
  if (entry.requiresZeroHp && Number(target.currentHitPoints) !== 0) {
    throw new Error(`${entry.name} erfordert ein lebendes Ziel mit 0 TP.`);
  }
  if (Number(target.currentHitPoints) < Number(entry.minimumHitPoints || 0)) {
    throw new Error(`${entry.name} benötigt ein Ziel mit mindestens ${entry.minimumHitPoints} regulären TP.`);
  }
}
