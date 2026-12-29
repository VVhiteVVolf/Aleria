import { getSpellLevelLabel, getSpellSlotLevel } from '../combat-spell-slots.js?v=20260803-character-creation-v1';
import { getSpellCatalogEntry } from '../../spell-catalog/spell-catalog.js';
import { renderCombatCostSign } from './combat-resource-sign.js';
import {
  aggregateCosts, buildPaymentResourceCards, classifyPaymentResourceCards,
  isMagicSegmentKind, isSpellSlotResource, renderPaymentPanel
} from './combat-payment-ui.js?v=20261218-oekonomie-v1';
import {
  activationLabel, getCombatDisplayStats, getMagicDisplayStats, renderWeaponLoadout, bindWeaponImageFallback,
  getActionGroups, renderActionOptions, renderActionMetadata, renderActionDetails, renderCombatValueStrip, renderMagicValueStrip
} from './combat-action-card.js?v=20261218-oekonomie-v1';
import { combatHandbookIcon } from './combat-presentation-icons.js?v=20261215-combat-icons-v1';
import { captureComposerViewState, restoreComposerViewState } from './combat-composer-view-state.js?v=20261218-oekonomie-v1';
import { getActiveRollModes } from '../combat-profile-model.js?v=20260928-equipment-art-v4';
import { renderAutomaticRollMode } from './combat-roll-mode-view.js?v=20260906-effect-rolls-v1';
import { bindActionPicker, renderActionPicker } from './combat-action-picker.js?v=20261218-oekonomie-v1';
import { bindTargetPortraitFallback, optionLabel, renderSelectedTargetPortraits, renderTargetOptions } from './combat-target-picker.js?v=20261215-handbuch-v2';
import { renderCombatWeaponGrip } from './combat-weapon-grip-view.js';
import { spellDelivery, factTargets } from '../combat-spell-delivery.js';
import { isSelfTargetAction } from '../combat-action-targeting.js';
import { needsImplicitCombatDamage } from '../combat-effect-model.js';
import { renderCounterConsequences } from './combat-counter-view.js?v=20261218-oekonomie-v1';
import { getStoredCriticalConsequences, getAttackSequenceOutcome } from '../combat-resolution-tree.js';
import { summarizeRuleEffects } from './combat-rule-presentation.js';
import { renderEvaluationStats } from './combat-evaluation-stats.js?v=20261218-oekonomie-v1';
import { briefCombatResult, getEvaluationScenario, getEvaluationSelfLabel, getEvaluationFactSummary } from './combat-evaluation-model.js';
import { getCombatActionAvailability } from './combat-action-availability.js';
import { renderEvaluationEffectCards } from './combat-evaluation-effects.js';
import { renderEvaluationLedger } from './combat-evaluation-ledger.js?v=20261218-oekonomie-v1';
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderRuleOption(option, segmentId) {
  const selected = option.selected === true;
  const checkboxId = 'combat-rule-' + encodeURIComponent(JSON.stringify([segmentId, option.sourceActorId, option.ruleId]));
  const costs = (Array.isArray(option.costs) ? option.costs : [])
    .map(cost => `${renderCombatCostSign(cost)}${escapeHtml(cost.name || cost.resourceId)} −${escapeHtml(cost.amount || 0)}`)
    .join(' \u00b7 ');
  return `<div class="combat-rule-option${selected ? ' selected' : ''}">
    <input type="checkbox" id="${checkboxId}" data-combat-rule-toggle data-source-actor-id="${escapeHtml(option.sourceActorId)}" data-rule-id="${escapeHtml(option.ruleId)}" data-persistence-kind="${escapeHtml(option.persistence?.kind)}" data-record-id="${escapeHtml(option.persistence?.recordId)}" data-source-creature-id="${escapeHtml(option.persistence?.sourceCreatureId)}"${selected ? ' checked' : ''}>
    <label for="${checkboxId}"><strong>${escapeHtml(option.sourceActorName)}</strong><b>${escapeHtml(option.ruleName)}</b><small>${escapeHtml(option.phaseLabel)}${costs ? ` \u00b7 ${costs}` : ''}</small></label>
    ${option.supportDistance ? `<input type="number" min="0" max="9999" step="any" value="${escapeHtml(option.distanceMeters ?? '')}" placeholder="offen" data-combat-rule-distance data-source-actor-id="${escapeHtml(option.sourceActorId)}" data-rule-id="${escapeHtml(option.ruleId)}" aria-label="Entfernung zur betroffenen Figur in Metern"${selected ? '' : ' disabled'}><i>m</i>` : ''}
  </div>`;
}

export function mountCombatComposer({ card, segment, actor, freeEquipment = false, fieldActive = false, fieldArea = false, indicated, rollModes = null, targets = [], ruleOptions = [], actorReady = false, actorProblem = '', payment = null, paymentOptions = [], paymentConfirmed = false, auraPaymentAvailable = false } = {}) {
  if (!card) return;
  const previousComposer = card.querySelector('[data-combat-composer]');
  const viewState = captureComposerViewState(previousComposer);
  previousComposer?.remove();
  const composer = document.createElement('section');
  bindWeaponImageFallback(composer);
  bindTargetPortraitFallback(composer);
  composer.addEventListener('error', ({ target }) => {
    if (target.matches?.('.combat-composer-heading img, .combat-payment-icon img, img.combat-stat-icon')) target.remove();
  }, true);
  composer.className = 'combat-composer';
  composer.dataset.combatComposer = '';
  composer.dataset.combatSegmentId = String(segment?.id || '');

  if (!actor) {
    composer.innerHTML = '<p class="combat-composer-warning">Wähle zuerst die Figur, welche diese Kampfbeschreibung schreibt.</p>';
    card.appendChild(composer);
    return;
  }

  const selectedTargetId = String(segment?.combatTargetId || '');
  const selectedTargetIds = new Set((segment?.combatTargetIds || [selectedTargetId]).map(String).filter(Boolean));
  const shown = fieldArea && indicated ? new Set(indicated) : selectedTargetIds;
  const protectedTargets = targets.filter(t=>shown.has(t.characterId) && t.godMode);
  const guaranteed = targets.some(t=>shown.has(t.characterId) && t.hitChance?.godModeHit);
  const selectedActionId = String(actor.selectedAction?.id || actor.profileActionId || segment?.combatActionId || '');
  const segmentKind = String(segment?.kind || 'combataction');
  const magic = isMagicSegmentKind(segmentKind);
  composer.classList.add(magic ? 'combat-composer--magic' : 'combat-composer--martial');
  composer.dataset.combatKind = magic ? 'magic' : 'martial';
  const paymentMode = actor.cheats?.enabled ? 'cheat' : (['aura', 'mana-substitute', 'cheat'].includes(segment?.combatPaymentMode) ? segment.combatPaymentMode : 'standard');
  const maximumTargets = Math.max(1, Number(actor.selectedAction?.maximumTargets) || 1);
  const supportsMultipleTargets = maximumTargets > 1
    || (actor.selectedAction?.effects || []).some(effect => ['selected', 'allies', 'enemies', 'all'].includes(String(effect?.target || '')));
  const targetOptions = renderTargetOptions(targets, selectedTargetIds);
  const actionGroups = getActionGroups(actor);
  const actionOptions = renderActionOptions(actor, selectedActionId, actionGroups);
  const equipmentSwitch = actor.selectedAction?.kind === 'equipment-switch';
  const wait = (actor.actions || []).find(action => action.id === 'combat:wait');
  const waitAvailable = !actorReady && wait && selectedActionId !== wait.id && getCombatActionAvailability(actor, wait).available;
  const composerHint = equipmentSwitch
    ? 'Wechsel beim Eintragen'
    : 'Auswertung beim Eintragen';
  const spellAction = actor.selectedAction?.spellLevel != null ? actor.selectedAction : null;
  const catalogEntry = spellAction?.catalogReference ? getSpellCatalogEntry(spellAction.catalogReference.id, spellAction.catalogReference.revision) : null;
  const selectedCastLevel = Number(segment?.combatCastLevel ?? spellAction?.castLevel ?? spellAction?.spellLevel ?? 0);
  const maximumCastLevel = spellAction && !spellAction.isCantrip ? Math.max(Number(spellAction.spellLevel) || 0, Math.min(10, Number(spellAction.upcast?.maximumLevel) || 10)) : 0;
  const castLevels = catalogEntry ? [catalogEntry.level, ...catalogEntry.forms.map(form => form.level)]
    : Array.from({ length: maximumCastLevel - Number(spellAction?.spellLevel || 0) + 1 }, (_entry, index) => Number(spellAction?.spellLevel || 0) + index);
  const castLevelOptions = spellAction ? castLevels.map(level => {
    const slot = actor.resources?.find(resource => getSpellSlotLevel(resource) === level);
    const disabled = level > 0 && (!slot || Number(slot.maximum) < 1);
    return `<option value="${level}"${level === selectedCastLevel ? ' selected' : ''}${disabled ? ' disabled' : ''}>${escapeHtml(getSpellLevelLabel(level))}${level > Number(spellAction.spellLevel) ? ' · höherstufig' : ''}${disabled ? ' · nicht freigeschaltet' : ''}</option>`;
  }).join('') : '';
  const composerLabel = segmentKind === 'spell' ? 'Zauberhandlung' : (segmentKind === 'prayer' ? 'Gebetshandlung' : (segmentKind === 'song' ? 'Gesangshandlung' : 'Kampfhandlung'));
  const action = actor.selectedAction;
  const damaging = action && !isSelfTargetAction(action) && !action.nonDamaging && (
    action.effects?.some(e=>e.type === 'damage' && e.target !== 'self') ||
    action.formula && needsImplicitCombatDamage(action,action.kind));
  const intent = damaging ? `<label>Absicht
    <select data-combat-input="intent" aria-label="Absicht">
      <option value="regular">Regulär</option>
      <option value="incapacitate"${segment.combatIntent === 'incapacitate' ? ' selected' : ''}>Kampfunfähig machen</option>
    </select>
    <small>Gilt für diesen Angriff. Über die Folgen bei 0 TP entscheidet ihr.</small>
  </label>` : '';
  const basic = ['base','torch'].includes(actor.selectedAction?.kind);
  const automatic = basic && actor.selectedAction?.nonDamaging;
  const actionFieldLabel = basic ? 'Handlung' : equipmentSwitch ? 'Waffenwechsel' : (segmentKind === 'spell' ? 'Zauber' : (segmentKind === 'prayer' ? 'Gebet' : (segmentKind === 'song' ? 'Gesang' : 'Angriff')));
  const composerIcon = combatHandbookIcon(magic);
  const resourceCards = buildPaymentResourceCards({ actor, paymentOptions, paymentMode, paymentConfirmed, segmentKind });
  const resourceGroups = classifyPaymentResourceCards(resourceCards, actor, magic);
  const paymentPanel = renderPaymentPanel({
    actor,
    cards: resourceCards,
    groups: resourceGroups,
    magic,
    paymentOptions,
    paymentMode,
    paymentConfirmed,
    actorReady,
    payment
  });
  const delivery = spellDelivery(actor.selectedAction);
  const choices = actor.selectedAction?.choices || [];
  const pushOption = delivery?.maxPush ? `<label>Rückstoß (m)
    <input type="number" inputmode="decimal" min="0" max="${delivery.maxPush}" step="any"
      data-combat-input="spellPush" value="${escapeHtml(segment.combatSpellChoice || '0')}">
    <small>0 bis ${String(delivery.maxPush).replace('.',',')} m bei misslungener Rettung. Hindernisse bremsen den Schub.</small></label>` : '';
  const spellOptions = choices.length ? `<label>${delivery.mode === 'shadow' ? 'Nachgeahmter Angriff' : 'Schadensart'}
    <select data-combat-input="spellChoice">${choices.map(c=>'<option value="' + escapeHtml(c.value) + '"' +
      (actor.selectedAction.choice === c.value ? ' selected' : '') + '>' + escapeHtml(c.label) + '</option>').join('')}</select>
    <small>${escapeHtml(actor.selectedAction.range)}${delivery.limit ? ' · höchstens ' + delivery.limit + ' m' : ''}</small></label>` : '';
  const requiredFact = delivery?.fact || actor.selectedAction?.targetFact;
  const fact = requiredFact && selectedTargetId ? `<label class="combat-target-fact">
    <input type="checkbox" data-combat-input="spellFact" ${segment.combatSpellFactFor === factTargets(selectedTargetIds) ? 'checked' : ''}>
    <span>${escapeHtml(requiredFact)}</span></label>` : '';
  const circumstance = magic && spellAction ? `<details class="combat-circumstance"${segment.combatCircumstance || segment.combatClarify ? ' open' : ''}>
    <summary>Umstände festhalten · optional</summary>
    <label class="combat-target-fact"><input type="checkbox" data-combat-input="clarify" ${segment.combatClarify === true ? 'checked' : ''}>
      <span>Zusatzwirkung gemeinsam klären</span></label>
    <label>Was gilt in dieser Szene?
      <textarea data-combat-input="circumstance" rows="2" maxlength="320" placeholder="Etwa Material, Einverständnis oder eine Absprache zur Wirkung">${escapeHtml(segment.combatCircumstance || '')}</textarea>
    </label><small>Für alle im Beitrag sichtbar. Verändert weder Würfe noch Kosten.</small></details>` : '';
  const targetField = isSelfTargetAction(actor.selectedAction)
    ? `<div class="combat-composer-field-static" data-combat-self-target="${escapeHtml(actor.characterId)}"><span>Ziel</span><strong>${escapeHtml(actor.name)} · Eigene Figur</strong><small>${equipmentSwitch ? 'Der Wechsel gilt für alle folgenden Kampfhandlungen.' : 'Wird automatisch auf dich angewandt.'}</small></div>`
    : `<label class="combat-target-field">${supportsMultipleTargets ? 'Ziele' : 'Ziel'}
        <input type="search" data-combat-target-search placeholder="Ziel suchen …" autocomplete="off" aria-label="Ziele durchsuchen">
        <select data-combat-input="${supportsMultipleTargets ? 'targetIds' : 'targetId'}" aria-label="${supportsMultipleTargets ? 'Ziele wählen' : 'Ziel wählen'}"${supportsMultipleTargets ? ' multiple size="4"' : ''}>
          <option value="">Ziel wählen</option>
          ${targetOptions}
        </select>
        ${renderSelectedTargetPortraits(targets, selectedTargetIds)}
        ${supportsMultipleTargets ? `<small>Bis zu ${escapeHtml(maximumTargets > 1 ? maximumTargets : 20)} Ziele; jeder Angriff wird einzeln ausgewertet, Kosten und Munition fallen einmal an.</small>` : ''}
      </label>`;

  composer.innerHTML = `
    <div class="combat-composer-title">
      <div class="combat-composer-heading"><span aria-hidden="true"><img src="${escapeHtml(composerIcon)}" alt="" width="32" height="32"></span><b>${composerLabel}</b></div>
      <div class="combat-composer-profile"><strong>${escapeHtml(actor.name)}</strong><small>${actor.godMode ? 'GOD-Modus · ' : ''}${composerHint}</small></div>
    </div>
    ${magic ? '' : renderWeaponLoadout(actor, { freeEquipment, requestedLoadout: segment.combatLoadout })}
    <div class="combat-composer-fields combat-composer-fields--${magic ? 'magic' : 'martial'}">
      <div class="combat-action-field"><span class="combat-field-caption">${actionFieldLabel}</span>
        <select data-combat-input="actionId" aria-label="${actionFieldLabel}">
          ${actionOptions || '<option value="">Waffe, Zauber oder Angriff fehlt</option>'}
        </select>
        ${renderActionPicker(actor, selectedActionId, actionGroups)}
        ${renderActionMetadata(actor)}
        ${spellOptions}
      </div>
      ${fieldArea ? '' : targetField}
      ${fact}
    </div>
    ${circumstance}
    <div class="combat-action-resolution">
      ${basic ? `<p class="combat-action-notice">${escapeHtml(actor.selectedAction.description)}</p>` : ''}
      ${automatic ? '' : guaranteed ? '<p class="combat-action-notice"><strong>GOD-Modus</strong> · Garantierter Treffer. Gegner ohne GOD-Modus fallen sofort auf 0 TP.</p>'
        : basic || actor.selectedAction?.kind==='torch' ? renderCombatValueStrip(actor)
        : `<details class="combat-preview-values"><summary>Werte und Schadensprognose</summary>${magic ? renderMagicValueStrip(actor) : renderCombatValueStrip(actor)}</details>`}
      ${protectedTargets.length && !equipmentSwitch ? '<p class="combat-action-notice">GOD-Modus · Vor Schaden geschützt · ' +
        escapeHtml(protectedTargets.map(t=>t.name).join(', ')) + '</p>' : ''}
      <div class="combat-action-controls">
      ${magic && spellAction ? `<label>Wirkungsgrad<select data-combat-input="castLevel">${castLevelOptions}</select></label>` : ''}
      ${equipmentSwitch || automatic || guaranteed ? '' : renderAutomaticRollMode(rollModes || [...getActiveRollModes(actor), actor.forcedRollMode], { resolutionMode: actor.actionResolutionMode })}
      ${fieldActive || isSelfTargetAction(actor.selectedAction) ? '' : `<label>Zielabstand (m)<input type="number" min="0" max="9999" step="any" placeholder="Unbekannt" data-combat-input="distanceMeters" value="${escapeHtml(segment.combatDistanceMeters ?? '')}"></label>`}
      ${!magic && !equipmentSwitch ? renderCombatWeaponGrip(actor) : ''}
      ${pushOption}
      ${intent}
      </div>
    </div>
    ${actor.selectedAction?.kind === 'wait' ? '<p class="combat-action-notice" data-combat-wait-guidance>Abwarten lässt den Beitrag verstreichen. Eine kurze Beschreibung des Zustands genügt; du musst keine bewusste Handlung erfinden.</p>' : ''}
    ${actorReady ? '' : `<div class="combat-composer-warning" role="status"><p>${escapeHtml(actorProblem || actor.selectedAction?.disabledReason || 'Ergänze auf dem Charakter- oder Kreaturenbogen einen passenden Angriff mit Schadenswurf.')}</p>${waitAvailable ? '<p>Du kannst den Zug ohne Angriff abschließen. <button type="button" data-combat-select-action="combat:wait">Abwarten wählen</button></p>' : ''}<small>Die Sperre betrifft diese Handlung. Du kannst eine andere zulässige Handlung oder einen Abschnitt ohne Kampfmechanik wählen.</small></div>`}
    ${paymentPanel}
    ${fieldActive ? '<div data-bf-plan-slot></div>' : ''}
    ${renderActionDetails(actor)}
    ${ruleOptions.length ? `<div class="combat-rule-selection">
      <div class="combat-rule-heading"><span>Reaktionen & Eingriffe</span><small>Optional</small></div>
      <p>Aktiviere nur Regeln, deren Besitzer du steuern darfst. Die Entfernung wird gegen den Regelradius gepr\u00fcft.</p>
      <div class="combat-rule-options">${ruleOptions.map(option => renderRuleOption(option, segment.id)).join('')}</div>
    </div>` : ''}`;
  card.appendChild(composer);
  bindActionPicker(composer, actor);
  restoreComposerViewState(composer, viewState);
}

export function ensureCombatResolutionDialog() {
  let overlay = document.getElementById('combat-resolution-overlay');
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.id = 'combat-resolution-overlay';
  overlay.className = 'combat-resolution-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.tabIndex = -1;
  overlay.innerHTML = `
    <div class="combat-resolution-dialog">
      <span class="combat-resolution-kicker">Kampfauswertung</span>
      <h2>Die Würfel entscheiden</h2>
      <div class="scene-dice-board-shell">
        <span class="scene-dice-frame-rail is-top" aria-hidden="true"></span>
        <span class="scene-dice-frame-rail is-right" aria-hidden="true"></span>
        <span class="scene-dice-frame-rail is-bottom" aria-hidden="true"></span>
        <span class="scene-dice-frame-rail is-left" aria-hidden="true"></span>
        <span class="scene-dice-frame-corner is-top-left" aria-hidden="true"><i></i></span>
        <span class="scene-dice-frame-corner is-top-right" aria-hidden="true"><i></i></span>
        <span class="scene-dice-frame-corner is-bottom-right" aria-hidden="true"><i></i></span>
        <span class="scene-dice-frame-corner is-bottom-left" aria-hidden="true"><i></i></span>
        <section class="scene-dice-board" aria-label="3D-Würfelbrett">
          <div class="scene-dice-stage" id="combat-dice-stage"></div>
          <div class="scene-dice-board-shade" aria-hidden="true"></div>
        </section>
      </div>
      <div class="combat-resolution-status" data-combat-resolution-status role="status">Bereit …</div>
      <div class="combat-resolution-detail" data-combat-resolution-detail></div>
    </div>`;
  document.body.appendChild(overlay);
  return overlay;
}

export function setCombatResolutionStatus(message, detail = '') {
  const status = document.querySelector('[data-combat-resolution-status]');
  const detailNode = document.querySelector('[data-combat-resolution-detail]');
  if (status) status.textContent = String(message || '');
  if (detailNode) detailNode.textContent = String(detail || '');
}

function getEvaluationLabel(resolution) {
  if (resolution.profileActionId === 'combat:wait') return 'Abwarten';
  if (resolution.profileActionId?.startsWith('combat:escape:')) {
    return resolution.secondarySaves?.find(s=>s.type==='condition-escape')?.succeeded ? 'Befreiung gelungen' : 'Befreiung misslungen';
  }
  if (resolution.attack?.godModeProtected) return 'GOD-Modus · Kein Schaden';
  if (resolution.defeat?.godMode) return 'GOD-Modus · Gegner besiegt';
  if (resolution.attack?.godModeHit) return 'GOD-Modus · Treffer';
  if (getEvaluationScenario(resolution).self) return `${resolution.attack?.forcedSuccess ? 'Cheat · ' : ''}${getEvaluationSelfLabel(resolution)}`;
  const sequence = getAttackSequenceOutcome(resolution);
  if (sequence.count > 1) return `Angriffsfolge · ${sequence.hits}/${sequence.count} Treffer${sequence.criticalHits ? ' · kritisch' : ''}${sequence.failures ? ' · Patzer' : ''}`;
  const effectTypes = new Set((Array.isArray(resolution.effectResults) ? resolution.effectResults : [])
    .filter(result => result?.applied !== false)
    .map(result => String(result?.effect?.type || '')));
  const hasDamage = effectTypes.has('damage');
  if (!hasDamage && effectTypes.has('healing')) return 'Heilung wirkt';
  if (!hasDamage && effectTypes.has('temporary-hit-points')) return 'Schutz gewährt';
  if (!hasDamage && effectTypes.has('remove-condition')) return 'Zustand gelöst';
  if (!hasDamage && (effectTypes.has('apply-condition') || effectTypes.has('buff') || effectTypes.has('debuff'))) return 'Wirkung angewandt';
  if (!hasDamage && effectTypes.has('summon')) return 'Beschwörung gelingt';
  if (!hasDamage && effectTypes.has('interrupt')) return 'Unterbrochen';
  if (!hasDamage && resolution.attack?.resolutionMode === 'automatic'
    && resolution.effectResults?.some(result => result.effect?.type === 'narrative')) return 'Zauberhandlung verbucht';
  if (resolution.attack?.forcedSuccess) return resolution.attack?.criticalSuccess ? 'Cheat · Kritischer Treffer' : 'Cheat · Erfolg';
  if (resolution.attack?.criticalFailure) return 'Kritischer Fehlschlag';
  if (resolution.attack?.criticalSuccess) return 'Kritischer Treffer';
  if (resolution.attack?.resolutionMode === 'saving-throw') {
    return resolution.attack.saveSucceeded ? 'Rettung gelungen' : 'Rettung misslungen';
  }
  if (resolution.profileActionKind === 'spell') return resolution.attack?.hit ? 'Zauber trifft' : 'Zauber verfehlt';
  if (resolution.profileActionKind === 'prayer') return resolution.attack?.hit ? 'Gebet wirkt' : 'Gebet widerstanden';
  if (resolution.profileActionKind === 'song') return resolution.attack?.hit ? 'Gesang wirkt' : 'Gesang widerstanden';
  return resolution.attack?.hit ? 'Treffer' : 'Verfehlt';
}

function getEvaluationFallback(resolution) {
  const sequence = getAttackSequenceOutcome(resolution);
  if (sequence.count > 1) return `Die Angriffsfolge ist ausgewertet: ${sequence.hits} von ${sequence.count} Angriffen treffen.`;
  const effectTypes = new Set((Array.isArray(resolution.effectResults) ? resolution.effectResults : [])
    .filter(result => result?.applied !== false)
    .map(result => String(result?.effect?.type || '')));
  const hasDamage = effectTypes.has('damage');
  if (!hasDamage && effectTypes.has('healing')) return 'Die heilende Wirkung wird verbindlich angewandt.';
  if (!hasDamage && effectTypes.has('temporary-hit-points')) return 'Die schützende Wirkung wird verbindlich angewandt.';
  if (!hasDamage && effectTypes.has('remove-condition')) return 'Die belastende Wirkung wird entfernt.';
  if (!hasDamage && (effectTypes.has('apply-condition') || effectTypes.has('buff') || effectTypes.has('debuff'))) return 'Die vorbereitete Wirkung greift.';
  if (!hasDamage && effectTypes.has('summon')) return 'Die Beschwörung tritt in Kraft.';
  if (!hasDamage && effectTypes.has('interrupt')) return 'Die laufende Handlung wird unterbrochen.';
  if (!hasDamage && resolution.attack?.resolutionMode === 'automatic'
    && resolution.effectResults?.some(result => result.effect?.type === 'narrative')) return 'Die Wirkung wird gemeinsam mit der Spielleitung aufgelöst.';
  if (resolution.attack?.criticalFailure) return 'Kritischer Fehlschlag.';
  if (resolution.attack?.criticalSuccess) return 'Kritischer Treffer.';
  if (resolution.attack?.resolutionMode === 'saving-throw') {
    return resolution.attack.saveSucceeded
      ? 'Das Ziel widersteht der Wirkung.'
      : 'Das Ziel kann der Wirkung nicht widerstehen.';
  }
  if (resolution.profileActionKind === 'spell') return resolution.attack?.hit ? 'Der Zauber findet sein Ziel.' : 'Der Zauber verfehlt sein Ziel.';
  if (resolution.profileActionKind === 'prayer') return resolution.attack?.hit ? 'Das Gebet entfaltet seine Wirkung.' : 'Der heiligen Wirkung wird widerstanden.';
  if (resolution.profileActionKind === 'song') return resolution.attack?.hit ? 'Der Gesang entfaltet seine Wirkung.' : 'Der Wirkung des Gesangs wird widerstanden.';
  return resolution.attack?.hit
    ? 'Der Angriff findet sein Ziel.'
    : 'Der Angriff verfehlt sein Ziel.';
}

function getNarrationSourceMeta(narration = {}) {
  if (!narration?.source && !String(narration?.text || '').trim()) {
    return { key: 'system', label: 'Regelauswertung', title: 'Aus den gespeicherten Würfen und Wirkungen.' };
  }
  const source = String(narration?.source || '').trim();
  if (source === 'aleria-gpt') {
    return { key: 'aleria-gpt', label: 'AleriaGPT-Erz\u00e4hlung', title: 'Diese Beschreibung wurde von AleriaGPT formuliert.' };
  }
  if (source.startsWith('deterministic')) {
    return { key: 'system', label: 'Systemtext \u00b7 ohne KI', title: 'AleriaGPT war f\u00fcr diese Auswertung nicht verf\u00fcgbar oder wurde nicht aufgerufen.' };
  }
  return { key: 'stored', label: 'Gespeicherte Auswertung', title: 'Bei dieser \u00e4lteren Auswertung wurde die Textquelle noch nicht gespeichert.' };
}

function renderEffectResult(result = {}) {
  const effect = result.effect || {};
  if (effect.id === 'torch-ignition' && result.roll)
    return '<span>Entzündungswurf · ' + escapeHtml(result.roll.total) + ' auf 1W10 · ' + (result.applied ? 'Entzündet' : 'Kein Brand') + '</span>';
  if (result.prevented) return `<span>${escapeHtml(result.prevented)}</span>`;
  if (effect.type === 'narrative') return `<span class="combat-narrative-result"><b>Mit der Spielleitung auflösen${result.roll ? ` · Wurf: ${escapeHtml(result.amount)}` : ''}</b> · ${escapeHtml(effect.notes || 'Wirkung gemeinsam festlegen.')}</span>`;
  const recipient = result.recipient === 'actor' ? 'Selbst · ' : '';
  if (effect.type === 'damage' && result.applied) {
    const response = result.applied.damageResponse?.response;
    const responseLabel = { resistant: 'Resistenz', vulnerable: 'Verwundbarkeit', immune: 'Immunität' }[response] || '';
    const protection = result.applied.equipmentProtection;
    const protectionLabel = protection?.reduction ? ` · ${escapeHtml(protection.sources.map(source => source.armorName || source.name).join(', '))}: −${escapeHtml(protection.reduction)} Schaden` : '';
    return `<span>${recipient}<b>${escapeHtml(result.applied.incoming ?? result.amount ?? 0)} ${escapeHtml(effect.damageType || 'Schaden')}</b>${responseLabel ? ` · ${responseLabel} (roh ${escapeHtml(result.applied.rawIncoming ?? result.amount ?? 0)})` : ''}${protectionLabel}${result.applied.survival ? ' · Ungebrochener Berserker: 1 LP verbleibt; Rettung verbraucht' : ''}</span>`;
  }
  if (effect.type === 'healing' && result.applied) return `<span>${recipient}Heilung: <b>+${escapeHtml(result.applied.restored ?? 0)} TP</b> · ${escapeHtml(result.applied.before?.current ?? 0)} → ${escapeHtml(result.applied.after?.current ?? 0)}</span>`;
  if (effect.type === 'temporary-hit-points' && result.applied) return `<span>${recipient}Temporäre TP: <b>+${escapeHtml(result.applied.granted ?? 0)}</b> · ${escapeHtml(result.applied.before?.temporary ?? 0)} → ${escapeHtml(result.applied.after?.temporary ?? 0)}</span>`;
  if (['apply-condition', 'buff', 'debuff'].includes(effect.type) && result.condition) return `<span>Zustand erhalten: <b>${escapeHtml(result.condition.name)}</b></span>`;
  if (effect.type === 'remove-condition') return `<span>Zustände entfernt: <b>${escapeHtml((result.removed || []).map(condition => condition.name).join(', ') || 'keiner')}</b></span>`;
  if (['restore-resource', 'spend-resource'].includes(effect.type) && result.applied?.change) return `<span>${escapeHtml(result.applied.change.name || 'Ressource')}: <b>${escapeHtml(result.applied.change.before)} → ${escapeHtml(result.applied.change.after)}</b></span>`;
  if (effect.type === 'move') {
    const type = { push: 'Rückstoß', pull: 'Heranziehen', teleport: 'Versetzen' }[effect.movementKind] || 'Bewegung';
    return `<span>${type} · <b>bis zu ${escapeHtml(effect.movementMeters || 0)} m</b></span>`;
  }
  if (effect.type === 'summon') return `<span>Beschwörung: <b>${escapeHtml(effect.summon?.count || 1)}× ${escapeHtml(effect.summon?.name || 'Kreatur')}</b></span>`;
  if (effect.type === 'interrupt') return '<span><b>Unterbrechung ausgelöst</b></span>';
  return '';
}

function getEvaluationPortrait(id) {
  const character = globalThis.getAvailableCommentCharacterById?.(String(id || ''));
  return character?.portrait ? String(character.portrait) : '';
}

function renderEvaluationActors(actorId, actorName, targetId, targetName) {
  const actorPortrait = getEvaluationPortrait(actorId);
  const targetPortrait = getEvaluationPortrait(targetId);
  const avatar = (portrait, name) => `<span class="combat-evaluation-avatar">${portrait ? `<img src="${escapeHtml(portrait)}" alt="">` : escapeHtml((name || '?').slice(0, 1))}</span>`;
  if (actorId && actorId === targetId) return `<div class="combat-evaluation-actors combat-evaluation-actors--self">${avatar(actorPortrait, actorName)}<span class="combat-evaluation-arrow" aria-hidden="true">↻</span><span>Selbst</span></div>`;
  if (!actorPortrait && !targetPortrait) return '';
  return `<div class="combat-evaluation-actors">
    ${avatar(actorPortrait, actorName)}
    <span class="combat-evaluation-arrow">→</span>
    ${avatar(targetPortrait, targetName)}
  </div>`;
}

export function renderCombatEvaluation(source = {}, { open = false } = {}) {
  const resolution = source.combatResolution || source.resolution;
  if (!resolution?.attack) return '';
  if (resolution.actionType === 'channeling') {
    const progress = resolution.actorChannelingSnapshot?.after || {};
    const narrationMeta = resolution.narration || {};
    const narrationSource = getNarrationSourceMeta(narrationMeta);
    const narration = String(narrationMeta.text || '').trim()
      || `${resolution.actorName} bereitet ${progress.actionName || 'die Wirkung'} weiter vor.`;
    return `<details class="combat-evaluation" data-state="channeling" data-narration-source="${narrationSource.key}" aria-label="Kanalisierung">
      <summary class="combat-evaluation-summary">
        ${renderEvaluationActors(resolution.actorId, resolution.actorName, resolution.targetId, resolution.targetName)}
        <strong class="combat-evaluation-summary-label">Kanalisierung ${escapeHtml(progress.progress || 0)}/${escapeHtml(progress.requiredComments || 0)}</strong>
        <span class="combat-evaluation-toggle-icon" aria-hidden="true"></span>
      </summary>
      <div class="combat-evaluation-body">
        <div class="combat-evaluation-heading"><span>Kampfauswertung</span></div>
        <p>${escapeHtml(narration)}</p>
        <div class="combat-evaluation-mechanics"><span><b>Noch keine Kosten und kein Wirkungswurf.</b></span><span>Die Wirkung wird erst beim vollständigen Abschluss ausgelöst.</span></div>
        <div class="combat-evaluation-source" data-source="${narrationSource.key}" title="${escapeHtml(narrationSource.title)}">${escapeHtml(narrationSource.label)}</div>
      </div>
    </details>`;
  }
  const scenario = getEvaluationScenario(resolution);
  const state = scenario.state;
  const narrationMeta = resolution.narration || {};
  const storedNarrationSource = getNarrationSourceMeta(narrationMeta);
  const originalNarration = String(narrationMeta.text || '').trim();
  const factSummary = getEvaluationFactSummary(resolution);
  const narration = factSummary || originalNarration || getEvaluationFallback(resolution);
  const narrationSource = factSummary ? {key:'system',label:'Gespeicherte Regelbelege',title:'Diese Darstellung liest ausschließlich die gespeicherten Würfe und Wirkungen. Die ursprüngliche Erzählung bleibt erhalten.'} : storedNarrationSource;
  const actionName = resolution.actionName || resolution.weapon?.name || '';
  const brief = briefCombatResult(resolution);
  const subject = !scenario.self && resolution.targetName ? resolution.targetName + ' · ' : '';
  const areaLabel = scenario.multipleTargets ? ` · Flächenwirkung · Ziel ${Number(resolution.multiTargetIndex || 0) + 1}/${Number(resolution.multiTargetCount)} · ${resolution.targetName || 'Ziel'}` : '';

  return `
    <details class="combat-evaluation" data-state="${state}" data-narration-source="${narrationSource.key}" aria-label="Kampfauswertung"${open ? ' open' : ''}>
      <summary class="combat-evaluation-summary">
        ${renderEvaluationActors(resolution.actorId, resolution.actorName, resolution.targetId, resolution.targetName)}
        <strong class="combat-evaluation-summary-label">${escapeHtml(subject + getEvaluationLabel(resolution))}${resolution.counterAttacks?.some(counter => counter.resolution) ? ' · Konter' : ''}</strong>
        ${brief ? '<span class="combat-brief-result">'+escapeHtml(brief)+'</span>' : ''}
        <small>Würfe und Regeln</small>
        <span class="combat-evaluation-toggle-icon" aria-hidden="true"></span>
      </summary>
      <div class="combat-evaluation-body">
        <div class="combat-evaluation-heading">
          <span>Kampfauswertung${escapeHtml(areaLabel)}</span>
        </div>
        ${narration ? `<p>${escapeHtml(narration)}</p>` : ''}
        ${actionName ? `<div class="combat-evaluation-action-name">${escapeHtml(actionName)}</div>` : ''}
        ${renderEvaluationStats(resolution)}
        ${renderEvaluationEffectCards(resolution)}
        ${renderCounterConsequences(resolution, { renderEffectResult, summarizeRuleEffects })}
        ${getStoredCriticalConsequences(resolution).map(consequence => `<p class="combat-critical-consequence"><strong>W${consequence.version >= 2 ? 20 : 10} · ${escapeHtml(consequence.roll)} · ${escapeHtml(consequence.name)}</strong><br>${escapeHtml(consequence.actorName)}: ${escapeHtml(consequence.description)}</p>`).join('')}
        <details class="combat-evaluation-ledger"><summary>Wurfdetails & Wirkungen</summary>${renderEvaluationLedger(resolution, { renderEffectResult, summarizeRuleEffects })}</details>
        ${originalNarration && originalNarration !== narration ? `<details class="combat-evaluation-original-narration"><summary>Gespeicherte Erzählung · ${escapeHtml(storedNarrationSource.label)}</summary><p>${escapeHtml(originalNarration)}</p></details>` : ''}
        <div class="combat-evaluation-source" data-source="${narrationSource.key}" title="${escapeHtml(narrationSource.title)}">${escapeHtml(narrationSource.label)}</div>
      </div>
    </details>`;
}

export const combatUiInternals = Object.freeze({
  optionLabel,
  getEvaluationLabel,
  getEvaluationFallback,
  getNarrationSourceMeta,
  getEvaluationPortrait,
  renderEvaluationActors,
  activationLabel,
  aggregateCosts,
  buildPaymentResourceCards,
  classifyPaymentResourceCards,
  getCombatDisplayStats,
  getMagicDisplayStats,
  renderWeaponLoadout,
  isMagicSegmentKind,
  isSpellSlotResource
});
