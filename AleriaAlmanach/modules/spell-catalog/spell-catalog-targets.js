import { withCombatConditionRules } from '../combat-status/combat-condition-rules.js';
import { getSpellCatalogEntry } from './spell-catalog.js';

export function validateSpellHitPoints(id,target) {
  if (id === 'celestial-goettliches-wort' && !(Number.isFinite(target?.currentHitPoints) && target.currentHitPoints <= 50)) {
    throw Error('Göttliches Wort erfordert Gegner mit höchstens 50 aktuellen TP.');
  }
}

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
  validateSpellHitPoints(reference.id,target);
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

// Expand only the active cast, leaving learned spells and historic snapshots intact.
export function targetSpellEffects(action, target) {
  const effects = action?.effects || [];
  const ref = action?.catalogReference;
  const effect = (presetId, duration, name, description) => ({
    id:ref.id+'-'+presetId, type:'apply-condition', target:'selected', on:'save-failure', magical:true,
    condition:withCombatConditionRules({presetId, name, description, statusKind:'debuff',
      durationModel:{kind:'actor-comments',remainingActorComments:duration}})
  });
  if (ref?.id==='elementarismus-erdgriff' && ref.revision===2) {
    return [effect('restrained',1,'Erdgriff','Bewegung 0 m. Eigene Stärkeprobe oder Hilfe für eine Aktion. Angriffe und Zauber bleiben möglich.')];
  }
  if (ref?.id==='celestial-goettliches-wort') {
    const hp=target.currentHitPoints;
    const results=[effect('deafened',3)];
    if (hp<=40) results.push(effect('blinded',3));
    if (hp<=30) results.push(effect('stunned',1));
    return results;
  }
  return effects;
}
