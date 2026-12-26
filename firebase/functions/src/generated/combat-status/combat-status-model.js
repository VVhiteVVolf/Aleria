import { createConditionUsage } from '../combat/combat-condition-usage.js?v=20261015-graded-challenges-v1';
import { createSubstanceIntoxication, createSubstanceHangover } from '../character-health/substance-state.js';
import { normalizeRuntimeCondition } from '../combat/combat-condition-duration.js?v=20260906-character-vitality-v1';
import { COMBAT_STATUS_PRESETS, STATUS_MODIFIERS, STATUS_ROLL_MODES } from './combat-status-catalog.js?v=20260906-effect-rolls-v1';
import { getActionLockPrevention } from '../combat/combat-action-lock-recovery.js';
import { getPhysicalConditionProtection } from '../combat/combat-condition-protection.js';
import { refreshRuntimeCondition } from '../combat/combat-condition-lifecycle.js';
import { withManaDizziness } from '../combat/combat-mana-dizziness.js';

export const STATUS_DURATIONS = Object.freeze([
  ['actor-comments', 'Eigene Beiträge'], ['scene-comments', 'Szenenbeiträge'],
  ['combat', 'Bis zum Kampfende'], ['short-rest', 'Bis zur nächsten Rast'],
  ['long-rest', 'Bis zur langen Rast'], ['day', 'Bis zum nächsten Szenentag'], ['permanent', 'Bis zum Entfernen'], ['scene-time', 'Szenenminuten']
]);
const clean = (value, maximum = 160) => String(value || '').trim().slice(0, maximum);

export function createManualCombatCondition(value = {}, { id, encounterId = '', actorId = 'manual', sceneId = '', sceneClockSeconds } = {}) {
  const preset = COMBAT_STATUS_PRESETS.find(item => item.id === value.presetId);
  if (preset?.sceneMinutes) {
    const options = { actorId, sceneId, seconds: sceneClockSeconds, minutes: Number(value.durationAmount) || preset.sceneMinutes };
    return preset.id === 'hangover' ? createSubstanceHangover(options) : createSubstanceIntoxication(preset.substanceKind, options);
  }
  const name = clean(value.name || preset?.name);
  if (!name) throw new Error('Gib dem Zustand einen Namen.');
  const kind = value.durationKind || 'actor-comments';
  if (!STATUS_DURATIONS.some(([key]) => key === kind)) throw new Error('Wähle eine gültige Dauer.');
  const amount = Number(value.durationAmount);
  if (kind === 'scene-time' && (!Number.isFinite(sceneClockSeconds) || !Number.isInteger(amount) || amount < 1 || amount > 999)) throw Error('Szenenminuten benötigen eine gesetzte Szenenzeit und 1–999 ganze Minuten.');
  if (['actor-comments', 'scene-comments'].includes(kind) && (!Number.isInteger(amount) || amount < 1 || amount > 999)) {
    throw new Error('Die Dauer muss zwischen 1 und 999 Beiträgen liegen.');
  }
  const mechanics = {};
  for (const [key] of STATUS_MODIFIERS) {
    const modifier = Number(value.mechanics?.[key] ?? preset?.mechanics?.[key] ?? 0);
    if (!Number.isInteger(modifier) || Math.abs(modifier) > 30) throw new Error('Boni und Mali müssen ganze Zahlen zwischen −30 und +30 sein.');
    if (modifier || Object.hasOwn(preset?.mechanics || {}, key)) mechanics[key] = modifier;
  }
  for (const [key] of STATUS_ROLL_MODES) {
    const mode = value.mechanics?.[key] ?? preset?.mechanics?.[key] ?? 'normal';
    if (!['normal', 'advantage', 'disadvantage'].includes(mode)) throw new Error('Wähle eine gültige Wurfart.');
    if (mode !== 'normal' || Object.hasOwn(preset?.mechanics || {}, key)) mechanics[key] = mode;
  }
  return normalizeRuntimeCondition({
    id: clean(id, 180), name, active: true, source: clean(value.source || 'Manuell vergeben'),
    presetId: preset?.id || '', statusKind: ['buff', 'debuff', 'condition'].includes(value.kind) ? value.kind : preset?.kind || 'condition',
    description: clean(value.description || preset?.description, 1600), mechanics, manual: true,
    ...createConditionUsage(value.usage, { ...preset?.mechanics, ...mechanics }),
    durationModel: { kind, amount, encounterId: kind === 'combat' ? encounterId : '',
      ...(kind === 'scene-time' ? { sceneId, startedAtSeconds: sceneClockSeconds, expiresAtSeconds: sceneClockSeconds + amount * 60, remainingSeconds: amount * 60 } : {}) }
  });
}

export function formatSceneDurationLeft(model) {
  if (model?.kind !== 'scene-time') return '';
  const seconds = Math.max(0, Math.floor(Number(model.remainingSeconds) || 0));
  const parts = [[Math.floor(seconds / 86400), 'T'], [Math.floor(seconds / 3600) % 24, 'Std.'],
    [Math.floor(seconds / 60) % 60, 'Min.'], [seconds % 60, 'Sek.']];
  return parts.filter(([amount]) => amount).map(([amount, unit]) => amount + ' ' + unit).join(' ') || '0 Sek.';
}

export function formatStatusDuration(condition = {}) {
  if (condition.resourceBound) return condition.duration;
  if (condition.durationModel?.expiresAt === 'actor-start') return 'Bis zum Beginn des nächsten eigenen Beitrags';
  if (condition.usage) return condition.usage.scope === 'attack' ? 'Nächster passender Angriff' : 'Nächste passende Kampfaktion';
  if (condition.berserk) return `Bis Kampfende / ruhiger eigener Post · Rettung ${Number(condition.berserk.survivalCharges) > 0 ? '1/1' : '0/1'}`;
  const duration = normalizeRuntimeCondition(condition).durationModel;
  if (duration.kind === 'scene-time') {
    if (!duration.label && duration.remainingSeconds >= 120 && duration.remainingSeconds % 60 === 0) return `${duration.remainingSeconds / 60} Szenenminuten verbleibend`;
    return `${formatSceneDurationLeft(duration)} Szenenzeit verbleibend`;
  }
  if (duration.kind === 'actor-comments') return duration.remainingActorComments === 1 ? '1 eigener Beitrag' : `${duration.remainingActorComments} eigene Beiträge`;
  if (duration.kind === 'scene-comments') return duration.remainingSceneComments === 1 ? '1 Szenenbeitrag' : `${duration.remainingSceneComments} Szenenbeiträge`;
  if (duration.kind === 'concentration') return 'Konzentration';
  if (duration.kind === 'channeling') return 'Kanalisierung';
  return STATUS_DURATIONS.find(([key]) => key === duration.kind)?.[1] || condition.duration || 'Bis zum Entfernen';
}

export function getCombatConditionGroups(profile = {}) {
  const temporary = withManaDizziness(profile.temporaryConditions, profile);
  const temporaryIds = new Set(temporary.map(condition => condition.id));
  const conditions = [...new Map([...(profile.conditions || []), ...temporary]
    .map(condition => [condition.id, condition])).values()].filter(condition => condition.active !== false);
  return {
    temporary: conditions.filter(condition => temporaryIds.has(condition.id)),
    permanent: conditions.filter(condition => !temporaryIds.has(condition.id))
  };
}

export function buildCombatStatusChange({ operation, profile, state = {}, condition, conditionId, resetState } = {}) {
  const conditions = (state.temporaryConditions || profile.temporaryConditions || []).map(normalizeRuntimeCondition).filter(item => item.active);
  if (operation === 'add') {
    const prevention = getPhysicalConditionProtection(conditions, state.temporary ?? profile.temporaryHitPoints, condition)
      || getActionLockPrevention([...(profile.conditions || []), ...conditions], condition);
    if (prevention) throw new Error(prevention);
    const retained = conditions.filter(entry => entry.id !== condition.id
      && !(condition.substance?.phase === 'intoxication' && entry.substance?.kind === condition.substance.kind)
      && !(condition.manual && condition.presetId && entry.manual && condition.presetId === entry.presetId && condition.source === entry.source));
    if (retained.length >= 60) throw new Error('Es sind bereits 60 Szeneneffekte aktiv. Entferne zuerst einen Effekt.');
    return { temporaryConditions: refreshRuntimeCondition(retained, condition) };
  }
  if (operation === 'remove') {
    const existing = conditions.find(item => item.id === conditionId);
    if (!existing) throw new Error('Dieser temporäre Effekt ist nicht mehr aktiv.');
    // Encounter auras are owned by the encounter, not by this editor.
    if (existing.encounterAura === true || existing.sourceKind === 'encounter-aura' || String(existing.id).startsWith('encounter-aura:')) {
      throw new Error('Diese Aura wird durch die Kampfliste verwaltet.');
    }
    return { temporaryConditions: conditions.filter(item => item.id !== conditionId) };
  }
  if (operation === 'reset' && resetState) return {
    current: resetState.hitPoints.current, maximum: resetState.hitPoints.maximum, temporary: 0,
    resources: resetState.resources.map(resource => ({ ...resource, current: resource.maximum })),
    abilities: resetState.abilities.map(ability => ({ ...ability, usesCurrent: ability.usesMaximum })), temporaryConditions: [], concentration: null, channeling: null,
    encounterAuraTemporaryHitPoints: null
  };
  throw new Error('Unbekannte Zustandsänderung.');
}

export function applyCombatStatusCommentToStateMap(states, comment = {}) {
  if (comment.serverValidatedMechanics !== true || comment.importedHistoricalMechanics === true) return false;
  const event = comment.combatStatus;
  if (!event?.actorId || !event.after || !['add', 'remove', 'reset'].includes(event.operation)) return false;
  const actorId = String(event.actorId);
  states.set(actorId, { ...(states.get(actorId) || {}), ...event.after,
    ...(event.persistence ? { profilePersistence: event.persistence } : {}) });
  return true;
}
