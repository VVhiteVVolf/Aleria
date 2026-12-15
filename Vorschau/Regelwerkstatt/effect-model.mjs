import { parseDamageFormula } from '../../AleriaAlmanach/modules/combat/rules/combat-mvp-rules.js';
import * as choices from './effect-options.mjs';

const defaults = {
  type: 'damage', on: 'always', target: 'target', trigger: '', notes: '',
  durationKind: 'inherit', durationAmount: '', timeUnit: 'minutes', durationText: '',
  repeat: 'once', repeatAmount: '', repeatUnit: 'minutes', repeatText: '',
  formula: '', amount: '', bonusAttribute: '', damageType: 'physisch', damageName: '', magical: false, nonlethal: false,
  conditionId: '', conditionName: '', conditionTags: '', resourceId: 'mana-focus', resourceName: '',
  movementKind: 'move', movementMeters: '', creatureName: '', count: '1', party: '',
  interrupt: 'action', protection: 'reduce', charges: '1', deflectChance: '100', breaksOnCriticalHit: false,
  response: 'resistant', magicScope: 'any', stat: 'armorClass', statName: '', attributeKey: '',
  skillId: '', roll: 'attackRollMode', mode: 'advantage', manaScope: '', changeUnit: 'points'
};

const lists = {
  type: choices.types, on: choices.triggers, target: choices.targets, durationKind: choices.durations,
  timeUnit: choices.units, repeat: choices.repeats, repeatUnit: choices.units, conditionId: choices.conditions,
  resourceId: choices.resources, movementKind: choices.movements, interrupt: choices.interruptions,
  protection: choices.guards, response: choices.responses, magicScope: choices.scopes, stat: choices.stats,
  mode: [...choices.modes, ...choices.training], roll: choices.rolls,
  manaScope: choices.manaScopes, changeUnit: choices.changeUnits,
  attributeKey: [[''], ...choices.attributes], bonusAttribute: [[''], ...choices.attributes], skillId: [[''], ...choices.skills]
};

export function newEffect(type = 'damage') {
  if (!choices.types.some(([id]) => id === type)) type = 'damage';
  const personal = ['modifier', 'affinity', 'roll-mode', 'protection'].includes(type);
  return { ...defaults, type, target: personal ? 'self' : 'target', on: type === 'damage' ? 'hit' : 'always' };
}

// The draft keeps inactive fields so a change of kind or a round trip through
// JSON never destroys a half-written option. Only active fields enter the preview.
export function normalizeEffect(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const result = newEffect(typeof source.type === 'string' && source.type ? source.type : 'damage');
  for (const key of Object.keys(defaults)) {
    if (!Object.hasOwn(source, key)) continue;
    const value = source[key];
    if (lists[key] && !lists[key].some(([id]) => id === value)) continue;
    if (typeof defaults[key] === 'boolean') result[key] = value === true;
    else if (typeof value === 'string' || Number.isFinite(value)) result[key] = String(value);
  }
  return result;
}

export const hasValue = e => ['damage', 'healing', 'temporary-hit-points', 'restore-resource', 'spend-resource'].includes(e.type)
  || (e.type === 'protection' && e.protection === 'reduce');
export const hasModifier = e => ['modifier', 'buff', 'debuff'].includes(e.type);
export const hasCondition = e => ['apply-condition', 'remove-condition'].includes(e.type);
export const hasResource = e => ['restore-resource', 'spend-resource'].includes(e.type);
export const hasTimedCount = e => ['actor-comments', 'scene-comments', 'scene-time'].includes(e.durationKind);
export const modifierScope = e => e.type === 'roll-mode' ? e.roll : hasModifier(e) ? e.stat : '';
export const supportsPercent = e => ['maximumHitPoints', 'maximumMana', 'manaCost'].includes(modifierScope(e));
export const resourceName = e => e.resourceId === 'custom' ? e.resourceName : choices.labelOf(choices.resources, e.resourceId);
export const damageName = e => e.damageType === 'custom' ? e.damageName : e.damageType === 'all' ? 'alle Schadensarten' : e.damageType;
export const statName = e => {
  const scope = modifierScope(e);
  if (scope === 'manaCost') return 'Manakosten · ' + choices.labelOf(choices.manaScopes, e.manaScope);
  if (scope === 'skill') return choices.labelOf(choices.skills, e.skillId) || 'Fertigkeit';
  if (['attribute', 'save-attribute'].includes(scope)) {
    const attribute = choices.labelOf(choices.attributes, e.attributeKey) || 'Attribut';
    return scope === 'save-attribute' ? attribute + ' · Rettung' : attribute;
  }
  if (scope === 'other') return e.statName;
  return choices.labelOf(e.type === 'roll-mode' ? choices.rolls : choices.stats, scope);
};

const positive = s => Number.isSafeInteger(Number(s)) && Number(s) > 0;
const present = s => Boolean(s.trim());

function valueIssues(e) {
  const errors = [];
  if (present(e.formula)) {
    if (!positive(e.formula)) {
      try {
        const { fixedModifier } = parseDamageFormula(e.formula);
        if (!Number.isSafeInteger(fixedModifier)) errors.push('Der feste Würfelbonus ist zu groß.');
      } catch {
        errors.push('Gib eine positive Zahl oder eine Formel mit höchstens 20 Würfeln an, etwa 2W6+1 oder 1W8+1W4.');
      }
    }
  } else if (!present(e.amount) && !e.bonusAttribute) {
    errors.push('Ergänze einen Betrag, eine Würfelformel oder einen Attributsbonus.');
  }
  if (present(e.amount) && !positive(e.amount)) errors.push('Der feste Betrag muss eine positive ganze Zahl sein.');
  if (present(e.amount) && present(e.formula)) errors.push('Wähle Betrag oder Formel. Feste Zuschläge kannst du direkt als 2W6+3 eintragen.');
  return errors;
}

function timingIssues(e) {
  const errors = [];
  if (e.on === 'other' && !present(e.trigger)) errors.push('Beschreibe, wann die Wirkung eintritt.');
  if (hasTimedCount(e) && !positive(e.durationAmount)) errors.push('Gib für die Dauer eine positive ganze Zahl ein.');
  if (e.durationKind === 'other' && !present(e.durationText)) errors.push('Beschreibe, wann die Wirkung endet.');
  if (e.repeat === 'interval' && !positive(e.repeatAmount)) errors.push('Gib einen positiven zeitlichen Abstand an.');
  if (e.repeat === 'other' && !present(e.repeatText)) errors.push('Beschreibe die Wiederholung.');
  if (e.repeat !== 'once' && e.durationKind === 'instant') errors.push('Für eine Wiederholung braucht die Wirkung eine Dauer.');
  return errors;
}

// Soft hints for a draft. They must never block saving or exporting.
export function effectIssues(value) {
  const e = normalizeEffect(value);
  const errors = timingIssues(e);
  if (hasValue(e)) errors.push(...valueIssues(e));
  if (['damage', 'affinity'].includes(e.type) && !present(damageName(e))) errors.push('Gib eine Schadensart an.');
  if (e.type === 'damage' && e.damageType === 'all') errors.push('Wähle eine einzelne Schadensart je Wirkung.');
  if (hasCondition(e) && !e.conditionId && !present(e.conditionName) && !(e.type === 'remove-condition' && present(e.conditionTags))) errors.push('Wähle oder benenne den Zustand.');
  if (hasResource(e) && !present(resourceName(e))) errors.push('Benenne die Ressource.');
  if (e.type === 'move' && !(Number(e.movementMeters) > 0)) errors.push('Ergänze die Strecke in Metern.');
  if (e.type === 'summon' && (!present(e.creatureName) || !positive(e.count))) errors.push('Nenne das beschworene Wesen und die Anzahl.');
  if (e.type === 'protection') {
    if (!positive(e.charges)) errors.push('Gib die Zahl der schützenden Ladungen an.');
    if (e.protection === 'deflect' && !(positive(e.deflectChance) && Number(e.deflectChance) <= 100)) errors.push('Die Ablenkchance liegt zwischen 1 und 100 Prozent.');
  }
  if (hasModifier(e) && (!Number.isSafeInteger(Number(e.amount)) || !Number(e.amount))) errors.push('Gib eine Änderung mit Vorzeichen an, etwa 2 oder −1.');
  const scope = modifierScope(e);
  if (e.type === 'roll-mode' && scope !== 'skill' && choices.training.some(([id]) => id === e.mode)) errors.push('Wähle für Übung oder Expertise eine einzelne Fertigkeit.');
  if ((scope === 'skill' && !e.skillId) || (scope === 'other' && !present(e.statName))
    || (['attribute', 'save-attribute'].includes(scope) && !e.attributeKey)) errors.push('Wähle den betroffenen Wert.');
  if ((e.type === 'narrative' || (e.type === 'interrupt' && e.interrupt === 'other')) && !present(e.notes)) errors.push('Beschreibe die Wirkung im Freitext.');
  return errors;
}
