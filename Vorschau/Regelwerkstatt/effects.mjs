import { escapeHtml as esc } from '../shared/country-workbench/render.mjs';
import * as choices from './effect-options.mjs';
import { diceBar } from './dice.mjs';
import { normalizeEffect, hasModifier, hasCondition, hasResource, hasTimedCount, hasValue, modifierScope, supportsPercent } from './effect-model.mjs';

export { newEffect, normalizeEffect, effectIssues } from './effect-model.mjs';
export { describeEffect } from './effect-description.mjs';

function controls(e, index) {
  const data = key => `data-effect-index="${index}" data-effect-field="${key}"`;
  function select(key, title, options, refresh = false) {
    const current = e[key];
    const rows = options.some(([id]) => id === current) ? options : [...options, [current, current || 'Bitte wählen']];
    return `<label><span>${title}</span><select ${data(key)}${refresh ? ' data-refresh' : ''}>${rows.map(([id, name]) =>
      `<option value="${esc(id)}"${id === current ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></label>`;
  }
  const input = (key, title, placeholder = '', attrs = '') =>
    `<label><span>${title}</span><input ${data(key)} value="${esc(e[key])}" placeholder="${esc(placeholder)}" ${attrs}></label>`;
  const number = (key, title, attrs = '') => input(key, title, '', `type="number" step="1" ${attrs}`);
  const check = (key, title) =>
    `<label class="check"><input type="checkbox" ${data(key)}${e[key] ? ' checked' : ''}><span>${title}</span></label>`;
  return { data, select, input, number, check };
}

function valueFields(e, { input, select, number }) {
  if (!hasValue(e)) return '';
  return input('formula', 'Würfelformel', '2W6+3 oder 1W8+1W4') +
    number('amount', 'Oder Festwert', 'min="1"') +
    select('bonusAttribute', 'Attributsmodifikator', [['', 'Keiner'], ...choices.attributes]);
}

function statusFields(e, { input, select }) {
  const rule = choices.conditionRule(e.conditionId);
  const amount = rule?.periodicDamage?.amount;
  const ruleText = rule ? `<p class="wide hint effect-rule">${amount ? `${amount} TP · ` : ''}${esc(rule.description)}</p>` : '';
  return select('conditionId', 'Zustand', choices.conditions, true) +
    (rule ? ruleText : input('conditionName', 'Zustandsname', 'z. B. Verzauberte Sicht')) +
    (e.type === 'remove-condition' && !rule ? input('conditionTags', 'Oder Kennzeichen', 'z. B. gift, fluch') : '');
}

function modifierFields(e, { select, number, input }) {
  const change = hasModifier(e);
  const scope = modifierScope(e);
  const options = scope === 'skill' ? [...choices.modes, ...choices.training] : choices.modes;
  let fields = change ? select('stat', 'Betroffener Wert', choices.stats, true) :
    select('roll', 'Art des Wurfs', choices.rolls, true);
  if (['attribute', 'save-attribute'].includes(scope)) {
    fields += select('attributeKey', 'Attribut', [['', 'Bitte wählen'], ...choices.attributes]);
  }
  if (scope === 'skill') fields += select('skillId', 'Fertigkeit', [['', 'Bitte wählen'], ...choices.skills]);
  if (scope === 'other') fields += input('statName', 'Eigener Wert', 'z. B. Tragekraft');
  if (scope === 'manaCost') fields += select('manaScope', 'Schule oder Element', choices.manaScopes);
  if (supportsPercent(e)) fields += select('changeUnit', 'Einheit', choices.changeUnits);
  if (!change) return fields + select('mode', 'Wurfmodus', options);
  return fields + number('amount', e.type === 'modifier' ? 'Änderung (+ / −)' : e.type === 'buff' ? 'Bonus' : 'Abzug');
}

function specificFields(e, c) {
  const { select, number, check, input } = c;
  const damage = () => select('damageType', 'Schadensart', [
    ...(e.type === 'affinity' ? [['all', 'Alle Schadensarten']] : []),
    ...choices.damageTypes, ['custom', 'Eigene Schadensart']
  ], true) + (e.damageType === 'custom' ? input('damageName', 'Bezeichnung der Schadensart') : '');
  if (hasCondition(e)) return statusFields(e, c);
  if (hasModifier(e) || e.type === 'roll-mode') return modifierFields(e, c);
  if (hasResource(e)) return select('resourceId', 'Ressource', choices.resources, true) +
    (e.resourceId === 'custom' ? input('resourceName', 'Name der Ressource') : '');
  switch (e.type) {
    case 'damage': return damage() + check('magical', 'Magischer Schaden') + check('nonlethal', 'Nicht tödlich');
    case 'affinity': return select('response', 'Abwehr', choices.responses) +
      damage() + select('magicScope', 'Geltung', choices.scopes);
    case 'protection': return select('protection', 'Schutzart', choices.guards, true) +
      number('charges', 'Ladungen', 'min="1"') +
      (e.protection === 'deflect' ? number('deflectChance', 'Ablenkchance in %', 'min="1" max="100"') +
        check('breaksOnCriticalHit', 'Bricht bei kritischem Treffer') : '');
    case 'move': return select('movementKind', 'Bewegungsart', choices.movements) +
      input('movementMeters', 'Strecke in Metern', '3', 'type="number" min="0" step="any"');
    case 'summon': return input('creatureName', 'Wesen oder Gestalt', 'z. B. Nebelwächter') +
      number('count', 'Anzahl', 'min="1"') + input('party', 'Zugehörigkeit', 'z. B. Rufender');
    case 'interrupt': return select('interrupt', 'Unterbrechen', choices.interruptions);
    default: return '';
  }
}

function timingFields(e, { select, number, input }) {
  const parts = [select('durationKind', 'Dauer der Wirkung', choices.durations, true)];
  if (hasTimedCount(e)) parts.push(number('durationAmount', e.durationKind === 'scene-time' ? 'Zeitspanne' : 'Beiträge', 'min="1"'));
  if (e.durationKind === 'scene-time') parts.push(select('timeUnit', 'Zeiteinheit', choices.units));
  if (e.durationKind === 'other') parts.push(input('durationText', 'Dauer beschreiben', 'Bis die Glocke schlägt'));
  parts.push(select('repeat', 'Wiederholung', choices.repeats, true));
  if (e.repeat === 'interval') parts.push(number('repeatAmount', 'Abstand', 'min="1"'), select('repeatUnit', 'Einheit des Abstands', choices.units));
  if (e.repeat === 'other') parts.push(input('repeatText', 'Wiederholen bei', 'Bei jedem Kontakt mit Wasser'));
  return parts.join('');
}

function renderEffect(effect, index) {
  const e = normalizeEffect(effect);
  const c = controls(e, index);
  return `<section class="effect-panel">
    <div class="effect-line"><strong>Wirkung ${index + 1}</strong>
      <div class="actions">
        <button type="button" class="quiet" data-action="copy-effect" data-index="${index}" aria-label="Wirkung ${index+1} kopieren">Kopieren</button>
        <button type="button" class="quiet danger" data-action="remove-effect" data-index="${index}" aria-label="Wirkung ${index+1} entfernen">Entfernen</button>
      </div>
    </div>
    <div class="fields">
      ${c.select('type', 'Wirkungsart', choices.types, true)}
      ${c.select('target', 'Empfänger', choices.targets)}
      ${c.select('on', 'Auslösen', choices.triggers, true)}
      ${e.on === 'other' ? c.input('trigger', 'Auslöser beschreiben', 'Sobald jemand das Siegel bricht') : ''}
      ${specificFields(e, c)}
      ${valueFields(e, c)}
      ${hasValue(e) ? diceBar(index,e.formula) : ''}
      ${timingFields(e, c)}
      <label class="wide"><span>Freitext zur Wirkung</span><textarea rows="2" ${c.data('notes')} placeholder="Was geschieht genau? Wann endet die Wirkung vorzeitig?">${esc(e.notes)}</textarea></label>
    </div>
  </section>`;
}

export function renderEffects(effects, kind) {
  const first = kind === 'trait' ? ['modifier', 'affinity', 'roll-mode'] : ['damage', 'healing', 'apply-condition'];
  const shortcuts = [...first, 'narrative'];
  const quickLabel = { affinity: 'Abwehr', 'roll-mode': 'Wurfmodus', 'apply-condition': 'Zustand', modifier: 'Wert' };
  return `<div class="effect-list">
    ${effects.map(renderEffect).join('')}
    <div class="effect-create">
      <select data-add-type aria-label="Neue Wirkungsart">${choices.types.map(([type, name]) =>
        `<option value="${esc(type)}"${type === first[0] ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select>
      <button type="button" data-action="add-effect">+ Wirkung hinzufügen</button>
    </div>
    <div class="actions effect-add">
      ${shortcuts.map(type => `<button type="button" class="quiet" data-action="add-effect" data-type="${type}">+ ${esc(quickLabel[type] || choices.labelOf(choices.types, type))}</button>`).join('')}
    </div>
  </div>`;
}
