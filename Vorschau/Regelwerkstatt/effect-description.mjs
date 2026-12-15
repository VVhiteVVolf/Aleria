import * as choices from './effect-options.mjs';
import { normalizeEffect, resourceName, damageName, statName, hasModifier, hasCondition, hasResource, hasValue, supportsPercent } from './effect-model.mjs';

const join = (...parts) => parts.filter(Boolean).join(' ');
const label = choices.labelOf;
const amount = (n, unit) => join(n || '…', (n === '1' ? { days: 'Tag', weeks: 'Woche', months: 'Monat', years: 'Jahr' }[unit] : '') || label(choices.units, unit));

function duration(e) {
  switch (e.durationKind) {
    case 'inherit': return '';
    case 'actor-comments': return join(e.durationAmount || '…', e.durationAmount === '1' ? 'eigener Beitrag' : 'eigene Beiträge');
    case 'scene-comments': return join(e.durationAmount || '…', e.durationAmount === '1' ? 'Szenenbeitrag' : 'Szenenbeiträge');
    case 'scene-time': return amount(e.durationAmount, e.timeUnit);
    case 'other': return e.durationText;
    default: return label(choices.durations, e.durationKind);
  }
}

function repetition(e) {
  if (e.repeat === 'once') return '';
  if (e.repeat === 'interval') return (e.repeatAmount === '1' ? 'Je ' : 'Alle ') + amount(e.repeatAmount, e.repeatUnit);
  return e.repeat === 'other' ? e.repeatText : label(choices.repeats, e.repeat);
}

function valueLabel(e) {
  const value = e.formula.trim().replace(/[dw]/gi, 'W') || e.amount;
  const bonus = e.bonusAttribute ? label(choices.attributes, e.bonusAttribute) + '-Mod.' : '';
  return [value, bonus].filter(Boolean).join(' + ');
}

function effectDetail(e) {
  const name = label(choices.types, e.type);
  if (hasCondition(e)) {
    const state = choices.conditionRule(e.conditionId)?.name || e.conditionName || e.conditionTags;
    return state ? join('„' + state + '“', e.type === 'apply-condition' ? 'anwenden' : 'entfernen') : name;
  }
  if (hasModifier(e)) {
    const n = Math.abs(Number(e.amount));
    const delta = e.type === 'debuff' ? -n : e.type === 'buff' ? n : Number(e.amount);
    return join(statName(e), delta ? (delta > 0 ? '+' : '') + delta : '±…', supportsPercent(e) && e.changeUnit === 'percent' && '%');
  }
  if (hasResource(e)) return join(resourceName(e), e.type === 'restore-resource' ? '+' : '−', valueLabel(e));
  if (e.type === 'damage') return join(valueLabel(e) || 'Schaden', damageName(e), e.magical && '(magisch)', e.nonlethal && '(nicht tödlich)');
  if (e.type === 'protection') {
    const guard = e.protection === 'deflect' ? join('Ablenken', e.deflectChance + '%', e.breaksOnCriticalHit && '(bricht bei Krit)') : join('Schutz', valueLabel(e));
    return join(guard, '×', e.charges);
  }
  if (hasValue(e)) return join(name, valueLabel(e));
  if (e.type === 'affinity') return join(label(choices.responses, e.response), 'gegen', damageName(e),
    e.magicScope !== 'any' && '· ' + label(choices.scopes, e.magicScope));
  if (e.type === 'roll-mode') return join(label([...choices.modes, ...choices.training], e.mode), '·', statName(e));
  if (e.type === 'summon') return join(name, e.count, '×', e.creatureName, e.party);
  if (e.type === 'move') return join(label(choices.movements, e.movementKind), e.movementMeters, 'm');
  if (e.type === 'interrupt') return join(label(choices.interruptions, e.interrupt), 'unterbrechen');
  return e.notes || name;
}

export function describeEffect(value) {
  const e = normalizeEffect(value);
  const on = e.on === 'other' ? e.trigger : e.on === 'always' ? '' : label(choices.triggers, e.on);
  const note = e.type === 'narrative' ? '' : e.notes;
  return [effectDetail(e), label(choices.targets, e.target), on, duration(e), repetition(e), note]
    .filter(Boolean).join(' · ');
}
