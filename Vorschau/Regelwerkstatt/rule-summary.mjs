import { parseSceneEffectSeconds } from '../../AleriaAlmanach/modules/scene-time/scene-effect-duration.js';
import { normalizeRules, gradeMana } from './rule-model.mjs';
import {
  actions, activeActions, attributes, checks, conditions, deliveries, followTriggers, hasActionCost, hasSave, isAttack,
  needsDc, outcomes, phases, recoveries, resolutions, resources, rollModes, saveTimings, skills,
  frequencies, recipients, relations
} from './rule-options.mjs';

const line = (...parts) => parts.filter(Boolean).join(' · ');
const signed = value => Number(value) > 0 ? '+' + Number(value) : value;
const label = (name, value) => value && name + ' ' + value;

function activation(r, kind, level) {
  const ordered = activeActions(r).sort((a,b) => Number(b.id === r.activationType) - Number(a.id === r.activationType));
  const costs = ordered.map(action => action.label);
  if (!costs.length) costs.push(actions[r.activationType]);
  if (r.manaMode !== 'none') {
    const amount = r.manaMode === 'grade' ? gradeMana(level) : r.manaCost || null;
    costs.push(`${amount ?? '?'} ${r.manaResourceId === 'pact-points' ? 'Paktpunkte' : 'Mana'}`);
  }
  if (r.resourceId) {
    const name = r.resourceId === 'custom' ? r.resourceName || 'eigene Ressource' : resources[r.resourceId];
    costs.push(`${r.resourceCost || '?'} ${name}`);
  }
  return line(['spell','ability'].includes(kind) && deliveries[r.delivery], costs.join(' + '),
    hasActionCost(r) && r.spendAllRegularActions && 'alle regulären Aktionen',
    hasActionCost(r) && r.auraBypass && `alternativ ${r.auraCost || '?'} Aura-Fokuspunkte`, r.additionalCosts);
}

function difficulty(r) {
  if (r.dcMode === 'fixed') return 'SG ' + (r.saveDc || '?');
  if (r.dcMode === 'spell') return 'Zauber-SG';
  const base = r.dcMode === 'weapon' ? 'Angriffsattribut' : attributes[r.dcAttribute];
  return `SG ${r.dcBase || '?'} + Modifikator (${base})${r.addProficiency ? ' + Übungsbonus' : ''}`;
}

function checkDescription(r) {
  switch (r.resolutionType) {
    case 'automatic': return 'Ohne Wurf';
    case 'manual': return r.customRoll || resolutions.manual;
    case 'skill': return 'Fertigkeitsprobe auf ' + skills[r.skill];
    case 'attribute': return 'Attributsprobe auf ' + attributes[r.attribute];
    case 'opposed': return checks[r.actorCheck] + ' gegen ' + checks[r.opponentCheck];
    case 'saving-throw': return 'Rettung auf ' + attributes[r.saveAttribute];
    default: return line(resolutions[r.resolutionType], attributes[r.attackAttribute],
      label('Treffer', signed(r.attackBonus)), label('Zielabwehr', signed(r.targetDefenseModifier)),
      label('kritisch ab', r.criticalThreshold));
  }
}

function resolution(r) {
  const attack = isAttack(r);
  const probe = ['attribute', 'skill', 'opposed'].includes(r.resolutionType);
  const save = hasSave(r);
  const outcome = r.resolutionType !== 'automatic';
  return [
    line(checkDescription(r), probe && label('Probe', signed(r.checkBonus)),
      (attack || probe || save) && r.rollMode !== 'normal' && rollModes[r.rollMode],
      !attack && needsDc(r) && difficulty(r),
      !attack && save && r.halfDamageOnSave && 'bei Rettung halber Schaden'),
    attack && save && line(saveTimings[r.saveTiming], 'Rettung auf ' + attributes[r.saveAttribute], difficulty(r),
      r.halfDamageOnSave && 'bei Rettung halber Schaden'),
    attack && r.followUp && line(followTriggers[r.followTrigger], `${r.repeatCount || '?'} × Folgeangriff`,
      label('Treffer', signed(r.followBonus)), r.sameTarget ? 'gleiches Ziel' : 'Zielwechsel erlaubt', r.followNotes),
    outcome && line(label('Bei Erfolg', r.onSuccess), label('Bei Misserfolg', r.onFailure))
  ];
}

function triggerDescription(r) {
  if (!r.phase) return r.trigger;
  return line(phases[r.phase], r.condition !== 'always' && conditions[r.condition],
    frequencies[r.frequency], recipients[r.recipient], r.relation !== 'any' && relations[r.relation],
    r.outcome !== 'none' && outcomes[r.outcome], r.trigger, r.restriction, label('Priorität', r.priority));
}

function timing(r) {
  const active = r.activationType !== 'passive';
  const seconds = parseSceneEffectSeconds(r.duration);
  return line(active && label('Vorbereitung', r.castingTime), active && label('Ritual', r.ritual),
    active && Number(r.channelComments) > 0 && (r.channelComments === '1' ? 'Kanalisierung über einen eigenen Beitrag'
      : `Kanalisierung über ${r.channelComments} eigene Beiträge`),
    r.duration, seconds && `Szenenzeit ${seconds.toLocaleString('de-DE')} s`,
    active && r.concentration && 'Konzentration', active && r.requiresVoice && 'Stimme nötig', label('Endet bei', r.endCondition));
}

export function describeRules(value, kind, level) {
  const r = normalizeRules(value, kind);
  return [
    activation(r, kind, level),
    line(Number(r.usesMaximum) > 0 && `${r.usesMaximum} × einsetzbar`,
      (Number(r.usesMaximum) > 0 || r.recovery !== 'none') && recoveries[r.recovery], label('Abklingzeit', r.cooldown)),
    triggerDescription(r),
    ...resolution(r),
    line(r.target, Number(r.maximumTargets) > 1 && 'bis zu ' + r.maximumTargets + ' Ziele',
      label('Reichweite', r.range), r.area),
    timing(r)
  ].filter(Boolean);
}
