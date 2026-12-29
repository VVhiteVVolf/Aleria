import { renderChallengeProgressResult } from './herausforderung-result-view.js';
import { renderActionIconPicker } from '../comment-actions/comment-action-icons-ui.js';
import { renderChallengeCheckOption, refreshChallengeCheckPolicyEditor } from './herausforderung-check-policy-ui.js?v=20261016-check-policy-v1';
import { getCheckDescription } from '../skill-checks/skill-check-guidance.js?v=20261015-check-options-v1';
import { getOutcomeSuccessDifficulty } from './herausforderung-outcomes.js?v=20261015-graded-challenges-v1';
import { renderChallengeOutcomesEditor } from './herausforderung-outcomes-ui.js?v=20261015-check-options-v1';
import { normalizeHerausforderungEvent, MAX_HERAUSFORDERUNG_APPROACHES, getHerausforderungValidationIssues } from './herausforderung-model.js?v=20261113-scene-elements-v1';
import { getApproachProgress } from './herausforderung-progress.js?v=20261015-graded-challenges-v1';
import { getChallengeCombatBindingError } from './herausforderung-combat-context.js?v=20261015-check-options-v1';
import { CHECK_DEFINITIONS, ATTRIBUTE_CHECK_DEFINITIONS, SAVING_THROW_DEFINITIONS } from '../skill-checks/skill-check-model.js?v=20261015-check-options-v1';
import { renderSkillIcon, renderSkillHint, skillTooltipAttributes, describeSkillChoice, bindSkillIconTooltips } from '../skill-checks/skill-icon-view.js?v=20261016-check-policy-v1';
import { renderHerausforderungRewardEditor, rewardSummary } from './herausforderung-rewards-ui.js?v=20261015-check-options-v1';
import { renderChallengeSceneImageEditor, renderChallengeSceneImage, refreshChallengeSceneImageEditor } from './herausforderung-scene-image-ui.js';
import { renderSceneElementTypeEditor } from '../scene-elements/scene-element-authoring-ui.js';
import { getSceneElementType } from '../scene-elements/scene-element-model.js';
import { getSceneElementCompletion, renderSceneElementReaction } from '../scene-elements/scene-element-view.js';
import { getHandbookSceneIconUrl, renderSceneElementIcon } from '../scene-elements/scene-element-icon-view.js';

export const HERAUSFORDERUNG_ICON_URL = getHandbookSceneIconUrl('challenge');
const ICONS = {
  challenge: HERAUSFORDERUNG_ICON_URL,
  approach: './public/assets/archive-handbook/werkzeuge/path-v1.svg',
  insight: './public/assets/archive-handbook/werkzeuge/lantern-v1.webp',
  attempt: './public/assets/archive-handbook/werkzeuge/dice-v1.webp'
};
const DIFFICULTIES = [{ value: 5, label: 'Leicht' }, { value: 10, label: 'Normal' }, { value: 15, label: 'Anspruchsvoll' }, { value: 20, label: 'Schwer' }, { value: 25, label: 'Sehr schwer' }];
const SKILL_GROUPS = [{ label: 'Gesellschaft', ids: ['persuasion', 'intimidation', 'deception', 'performance', 'insight', 'seduction'] }, { label: 'Wissen & Wildnis', ids: ['perception', 'investigation', 'religion', 'arcane-kunde', 'history', 'nature', 'survival', 'animal-handling', 'medicine'] }, { label: 'Geschick & Körper', ids: ['sleight-of-hand', 'acrobatics', 'stealth', 'athletics', 'body-control'] }, { label: 'Attributswürfe · ohne Übungsbonus', ids: ATTRIBUTE_CHECK_DEFINITIONS.map(check => check.id) }, { label: 'Rettungswürfe · eigene Ausbildung', ids: SAVING_THROW_DEFINITIONS.map(check => check.id) }];

function escapeMarkup(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function icon(name, className = '') { return `<img class="herausforderung-icon ${className}" src="${ICONS[name]}" alt="" decoding="async">`; }
function dialogRoot() { return document.getElementById('herausforderung-overlay'); }

export function ensureHerausforderungDialog() {
  let overlay = dialogRoot();
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.id = 'herausforderung-overlay';
  overlay.className = 'scene-time-event-overlay herausforderung-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('aria-labelledby', 'herausforderung-dialog-title');
  overlay.innerHTML = `
    <div class="scene-time-event-card herausforderung-card">
      <header class="herausforderung-head">
        ${icon('challenge', 'herausforderung-hero-icon')}
        <div><small>Erzählerwerkstatt</small><h2 id="herausforderung-dialog-title">Eine Herausforderung gestalten</h2><p>Eine Situation. Mehrere Wege. Verborgene Erkenntnisse.</p></div>
        <button class="herausforderung-close" type="button" data-herausforderung-action="close" aria-label="Schließen">×</button>
      </header>
      <nav class="herausforderung-exchange" aria-label="Herausforderung importieren und exportieren"><button type="button" data-herausforderung-exchange="ai-template" title="Kompaktes Startpaket für eine fremde KI: Systemkontext, aktuelle Szene, Beispiele und Entwurf">↓ KI-Vorlage + Anleitung</button><button type="button" data-herausforderung-exchange="draft">↓ Entwurf exportieren</button><button type="button" data-herausforderung-exchange="import">↑ JSON importieren</button><details class="herausforderung-ai-reference"><summary>Mehr KI-Details</summary><button type="button" data-herausforderung-exchange="ai-reference">↓ Vollständige KI-Referenz</button></details><input type="file" accept=".json,application/json" data-herausforderung-import-file hidden></nav>
      ${renderSceneElementTypeEditor()}
      <div class="herausforderung-body">
        <div class="herausforderung-editor">
          <section class="herausforderung-public herausforderung-fields" aria-labelledby="herausforderung-public-title">
            <h3 id="herausforderung-public-title">01 <span>Die sichtbare Situation</span><small>Für alle sichtbar</small></h3>
            <label><span>Titel</span><input data-herausforderung-field="title" maxlength="180" value="Herausforderung"></label>
            <label><span>Öffentliche Beschreibung</span><textarea data-herausforderung-field="publicDescription" maxlength="4000" rows="3" placeholder="Was sehen, hören oder bemerken die Beteiligten?"></textarea></label>
            ${renderChallengeSceneImageEditor()}
            <div class="herausforderung-target-editor" data-herausforderung-target></div>
          </section>
          <section class="herausforderung-fields herausforderung-audience" data-herausforderung-audience></section>
          <div class="scene-element-reactions-editor" data-se-reactions>
          <div class="herausforderung-section-title"><h3>02 <span>Wege zur Erkenntnis</span></h3><span data-herausforderung-count></span></div>
          <label data-se-completion><span>Wann ist das Element gelöst?</span><select data-se-field="completionMode"><option value="all">Alle Lösungswege abschließen</option><option value="any">Ein erfolgreicher Lösungsweg genügt</option></select></label>
          <div class="herausforderung-approaches" data-herausforderung-approaches></div>
          <button type="button" class="herausforderung-button herausforderung-add-approach" data-herausforderung-action="add-approach"><span aria-hidden="true">＋</span> Weiteren Ansatz hinzufügen</button>
          </div>
          <section class="herausforderung-fields scene-element-activation" data-scene-element-activation></section>
        </div>
        <aside class="herausforderung-sidebar">
          <section class="herausforderung-rules"><h3>${icon('attempt')} So wird geprüft</h3><p><strong>W20 + Probenwert aus dem Charakterbogen</strong> gegen die Schwierigkeit.</p><p>Fertigkeit mit Übung, Attributswurf ohne Übung oder Rettungswurf mit eigener Ausbildung. Nur freigegebene Proben sind möglich. Ein festgelegter Proben-Malus wird zusätzlich zum Bogenwert berücksichtigt.</p><ul><li><b>Erfolg:</b> Erkenntnis aufdecken, Ansatz abschließen.</li><li><b>1–3 Punkte darunter:</b> Teilhinweis, Ansatz bleibt offen.</li><li><b>Mehr als 3 darunter:</b> Konsequenz, Ansatz bleibt offen.</li><li><b>Natürliche 20 / 1:</b> kritischer Erfolg / deutlicher Fehlschlag.</li></ul><p>Figurenboni und aktive Regeln werden beim Eintragen berücksichtigt.</p></section>
          <section class="herausforderung-preview"><h3>${icon('insight')} Öffentliche Vorschau</h3><p class="herausforderung-note">Verdeckte Texte erscheinen hier erst nach einem gewürfelten Ergebnis.</p><div data-herausforderung-preview></div></section>
        </aside>
      </div>
      <label data-director-option hidden><input type="checkbox" data-director-approval> Bei erfüllter Bedingung auf Freigabe der Spielleitung warten</label>
      <footer class="herausforderung-footer"><p class="herausforderung-status" data-herausforderung-status role="status" aria-live="polite"></p><div><button type="button" class="herausforderung-button" data-herausforderung-action="close">Abbrechen</button><button type="button" class="herausforderung-button primary" data-herausforderung-action="submit">${icon('challenge')}<span data-herausforderung-submit-label>Veröffentlichen</span></button></div></footer>
    </div>`;
  document.body.appendChild(overlay);
  return overlay;
}

function renderSkillCheckboxes(approach, index) {
  return SKILL_GROUPS.map(group => `<div class="herausforderung-skill-group"><span>${group.label}</span><div>${group.ids.map(id => renderChallengeCheckOption(approach, CHECK_DEFINITIONS.find(skill => skill.id === id), index)).join('')}</div></div>`).join('');
}

export function renderApproachRows(approaches = [], activeIndex = 0) {
  const root = dialogRoot();
  const host = root?.querySelector('[data-herausforderung-approaches]');
  if (!host) return;
  host.innerHTML = approaches.map((approach, index) => `
    <details class="herausforderung-approach" data-herausforderung-approach-row data-approach-index="${index}"${index === activeIndex ? ' open' : ''}>
      <summary>${icon('approach')}<span class="herausforderung-approach-number">${String(index + 1).padStart(2, '0')}</span><span class="herausforderung-summary-text"><strong data-approach-summary-label>${escapeMarkup(approach.label)}</strong><small data-approach-summary-skills>${skillSummary(approach)}</small></span><span class="herausforderung-difficulty-badge" data-approach-summary-difficulty>SG ${escapeMarkup(approach.difficulty)}</span><span class="herausforderung-chevron" aria-hidden="true">⌄</span></summary>
      <div class="herausforderung-approach-content herausforderung-fields">
        ${renderActionIconPicker(approach, { fieldAttribute: 'data-herausforderung-action-icon' })}
        <div class="herausforderung-approach-toolbar"><span>${icon('insight')} Verdeckte Ergebnisse vorbereiten</span><button type="button" class="herausforderung-remove-approach" data-herausforderung-action="remove-approach" data-approach-index="${index}" aria-label="Ansatz ${index + 1} entfernen"${approaches.length === 1 ? ' disabled' : ''}>Entfernen ×</button></div>
        <div class="herausforderung-approach-basics"><label><span>Bezeichnung des Ansatzes · öffentlich</span><input maxlength="160" data-herausforderung-approach-index="${index}" data-herausforderung-field="label" value="${escapeMarkup(approach.label)}" placeholder="z. B. Spuren untersuchen"></label><label><span>${approach.outcomeTable?.length ? 'Erfolgsschwelle · aus Ergebnisstaffel' : 'Schwierigkeit (SG)'}</span><input type="number" min="1" max="40" step="1" data-herausforderung-approach-index="${index}" data-herausforderung-field="difficulty" value="${escapeMarkup(approach.difficulty)}"${approach.outcomeTable?.length ? ' disabled title="Die Erfolgsschwelle wird in der Ergebnisstaffel geändert."' : ''}></label></div>
        ${approach.outcomeTable?.length ? '<p class="herausforderung-note">Ändere die Schwellen, Erkenntnisse und Wirkungen direkt in der Ergebnisstaffel. Es gilt jeweils genau eine Stufe.</p>' : `<div class="herausforderung-difficulty-presets" role="group" aria-label="Schwierigkeitsstufen">${DIFFICULTIES.map(preset => `<button type="button" data-herausforderung-action="set-difficulty" data-approach-index="${index}" data-value="${preset.value}" aria-pressed="${Number(approach.difficulty) === preset.value}">${preset.label} <b>${preset.value}</b></button>`).join('')}</div>`}
        <fieldset class="herausforderung-skills"><legend>Erlaubte Proben <span>Alle anderen sind gesperrt</span></legend><p class="herausforderung-note">Häkchen = erlaubt. Optionaler Malus: −30 bis 0, mit öffentlich sichtbarer Begründung. Ist etwas unmöglich, sperre die Probe: Eine natürliche 20 bleibt trotz Malus kritisch.</p>${renderSkillCheckboxes(approach, index)}</fieldset>
        ${approach.outcomeTable?.length ? '' : `<label class="herausforderung-insight"><span>${icon('insight')} Erkenntnis bei Erfolg · verdeckt</span><textarea maxlength="2000" data-herausforderung-approach-index="${index}" data-herausforderung-field="insight" rows="3" placeholder="Welche Wahrheit wird bei Erfolg aufgedeckt?">${escapeMarkup(approach.insight)}</textarea></label>
        <details class="herausforderung-consequences"${approach.partialHint || approach.failureConsequence ? ' open' : ''}><summary>Teilhinweis & Konsequenz <small>Optional</small></summary><div><label><span>Knapp gescheitert · 1–3 Punkte fehlen</span><textarea maxlength="2000" data-herausforderung-approach-index="${index}" data-herausforderung-field="partialHint" rows="2" placeholder="Ein unvollständiger oder mehrdeutiger Hinweis.">${escapeMarkup(approach.partialHint)}</textarea></label><label><span>Deutlich gescheitert · mehr als 3 Punkte fehlen</span><textarea maxlength="2000" data-herausforderung-approach-index="${index}" data-herausforderung-field="failureConsequence" rows="2" placeholder="Eine erzählerische Komplikation ohne Erkenntnis.">${escapeMarkup(approach.failureConsequence)}</textarea></label></div></details>`}
        ${approach.outcomeTable?.length ? renderChallengeOutcomesEditor(approach, index) : renderHerausforderungRewardEditor(approach, index)}
      </div>
    </details>`).join('');
  root.querySelector('[data-herausforderung-count]').textContent = `${approaches.length} / ${MAX_HERAUSFORDERUNG_APPROACHES} Ansätze`;
  root.querySelector('[data-herausforderung-action="add-approach"]').disabled = approaches.length >= MAX_HERAUSFORDERUNG_APPROACHES;
}

function skillSummary(approach) {
  return (approach.preferredSkills || []).map(id => CHECK_DEFINITIONS.find(skill => skill.id === id)).filter(Boolean).map(skill => `<span class="skill-summary-item">${renderSkillIcon(skill)}${escapeMarkup(skill.label)}</span>`).join('') || 'Proben wählen';
}

function preferredSkillHints(approach) {
  const skills = (approach.preferredSkills || []).map(id => CHECK_DEFINITIONS.find(skill => skill.id === id)).filter(Boolean);
  if (!skills.length) return '<small>Proben wählen</small>';
  const hints = skills.map(skill => {
    const hint = renderSkillHint(skill, describeSkillChoice(skill, { preferred: true }));
    return `<span class="herausforderung-skill">${hint}${escapeMarkup(skill.label || skill.name)}</span>`;
  });
  return `<span class="skill-icon-list" aria-label="Passende Proben">${hints.join('')}</span>`;
}

export function updateHerausforderungDraft(event, { actors = [] } = {}) {
  const root = dialogRoot();
  if (!root) return;
  const narrative = event.elementType === 'narration';
  const delayed = event.activation?.enabled === true;
  root.querySelector('.herausforderung-public h3 small').textContent = delayed ? 'Erst bei Auslösung sichtbar' : 'Für alle sichtbar';
  root.querySelector('[data-herausforderung-field="publicDescription"]').closest('label').querySelector('span').textContent = delayed ? 'Beschreibung bei Auslösung' : 'Öffentliche Beschreibung';
  const plainItem = event.elementType === 'item' && !event.approaches.length;
  root.querySelector('.herausforderung-preview > p').textContent = plainItem ? 'Dieser Gegenstand lässt sich ohne Probe untersuchen.'
    : narrative ? 'So erscheint dein Moment im Szenenverlauf.'
    : delayed ? 'Vorschau der späteren Freigabe. Bis zur Auslösung bleibt dieser Inhalt verborgen.' : 'Verdeckte Texte erscheinen hier erst nach einem gewürfelten Ergebnis.';
  refreshChallengeSceneImageEditor(root);
  refreshChallengeCheckPolicyEditor(root, event.approaches);
  bindSkillIconTooltips(root.ownerDocument).hide();
  event.approaches.forEach((approach, index) => {
    const row = root.querySelector(`[data-herausforderung-approach-row][data-approach-index="${index}"]`);
    if (!row) return;
    const difficulty = getOutcomeSuccessDifficulty(approach.outcomeTable, approach.difficulty);
    if (approach.outcomeTable?.length) row.querySelector('[data-herausforderung-field="difficulty"]').value = difficulty;
    row.querySelector('[data-approach-summary-label]').textContent = approach.label || `Ansatz ${index + 1}`;
    row.querySelector('[data-approach-summary-skills]').innerHTML = skillSummary(approach);
    row.querySelector('[data-approach-summary-difficulty]').textContent = `SG ${difficulty || '…'}`;
    row.querySelectorAll('[data-herausforderung-action="set-difficulty"]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.value) === Number(approach.difficulty))));
  });
  root.querySelector('[data-herausforderung-preview]').innerHTML = renderHerausforderungComment({ herausforderung: event }, 0, { preview: true, actors });
  const issues = getHerausforderungValidationIssues(event);
  if (!issues.some(issue => issue.field === 'audience')) root.querySelector('[data-ha-field="mode"]')?.removeAttribute('aria-invalid');
  if (!issues.length) root.querySelectorAll('[aria-invalid="true"]').forEach(field => field.removeAttribute('aria-invalid'));
  setHerausforderungStatus(issues.length ? plainItem ? 'Titel und Beschreibung für den Gegenstand ausfüllen.' : narrative ? 'Titel und Beschreibung für den erzählerischen Moment vorbereiten.' : 'Situation, passende Proben und verdeckte Ergebnisse vorbereiten.'
    : root.dataset.editing === 'true' ? 'Änderungen können gespeichert werden. Bisherige Würfe und Folgen bleiben erhalten.'
      : narrative ? 'Bereit. Dieses Element verlangt keine Reaktion.' : delayed ? 'Bereit zum Scharfschalten. Neue Figurenbeiträge zählen ab jetzt.'
        : plainItem ? 'Bereit zur Veröffentlichung ohne Probe.'
        : 'Bereit zur Veröffentlichung. Verdeckte Ergebnisse werden erst nach der Probe angezeigt.');
}

export function showHerausforderungValidation(issues) {
  const root = dialogRoot();
  root?.querySelectorAll('[aria-invalid="true"]').forEach(field => field.removeAttribute('aria-invalid'));
  issues.forEach(issue => {
    const index = issue.index === undefined ? '' : `[data-herausforderung-approach-index="${issue.index}"]`;
    const field = (issue.field === 'audience' ? root?.querySelector('[data-ha-field="mode"]') : null) || root?.querySelector(`[data-herausforderung-field="${issue.field}"]${index}`) || root?.querySelector(`[data-hr-approach-index="${issue.index}"] [data-hr-section="${issue.field}"]`);
    field?.setAttribute('aria-invalid', 'true');
    field?.closest('[data-herausforderung-approach-row]')?.setAttribute('open', '');
    if (field?.matches('[data-hr-section]')) { field.open = true; field.closest('[data-hr-editor]').open = true; }
  });
  const first = issues[0];
  if (first) {
    const index = first.index === undefined ? '' : `[data-herausforderung-approach-index="${first.index}"]`;
    const target = (first.field === 'audience' ? root?.querySelector('[data-ha-field="mode"]') : null) || root?.querySelector(`[data-herausforderung-field="${first.field}"]${index}`) || root?.querySelector(`[data-hr-approach-index="${first.index}"] [data-hr-section="${first.field}"] input`);
    target?.focus();
  }
}

export function setHerausforderungStatus(message = '', type = 'info') {
  const output = dialogRoot()?.querySelector('[data-herausforderung-status]');
  if (output) { output.dataset.status = type; output.textContent = message; }
}

export function setHerausforderungSubmitting(submitting) {
  const root = dialogRoot();
  if (!root) return;
  root.setAttribute('aria-busy', String(!!submitting));
  root.querySelectorAll('button, input, textarea, select').forEach(element => {
    if (submitting) { element.dataset.previousDisabled = String(!!element.disabled); element.disabled = true; }
    else if (element.dataset.previousDisabled !== undefined) { element.disabled = element.dataset.previousDisabled === 'true'; delete element.dataset.previousDisabled; }
  });
  root.querySelector('[data-herausforderung-submit-label]').textContent = submitting ? 'Wird gespeichert …' : root.dataset.editing === 'true' ? 'Änderungen speichern' : 'Veröffentlichen';
}

function renderApproachAction({ preview, closed, state, unavailable, comment, approach }) {
  if (preview) return '<span class="herausforderung-preview-badge">Offen</span>';
  if (state.solved) return `<span class="herausforderung-solved">${icon('insight')}Aufgedeckt</span>`;
  if (closed) return '<span class="herausforderung-solved">Versuch abgeschlossen</span>';
  if (unavailable) return `<span class="herausforderung-solved">${escapeMarkup(unavailable)}</span>`;
  return `<button type="button" class="herausforderung-button herausforderung-attempt-btn" data-herausforderung-action="attempt" data-comment-id="${escapeMarkup(comment.id || '')}" data-approach-id="${escapeMarkup(approach.approachId)}" aria-label="${escapeMarkup(approach.label)} versuchen">${icon('attempt')}<span>Versuchen</span></button>`;
}

export function renderHerausforderungComment(comment = {}, index = 0, { preview = false, progress = new Map(), encounter = null, actors = [] } = {}) {
  const event = normalizeHerausforderungEvent(comment.herausforderung || comment);
  const elementType = getSceneElementType(event.elementType);
  const completion = getSceneElementCompletion(event, comment.id, progress);
  const divider = index > 0 ? '<div class="comment-divider"><span class="comment-divider-icon">*</span></div>' : '';
  let solvedCount = 0;
  const unavailable = !preview && getChallengeCombatBindingError(event, encounter);
  const audienceLabel = event.audience.mode === 'all' ? 'Alle Szenenteilnehmer' : event.audience.mode === 'combatants' ? 'Nur aktive Kampfteilnehmer' : `Für: ${event.audience.actorIds.map(id => actors.find(actor => actor.id === id)?.name || id).join(', ')}`;
  const approaches = event.approaches.map((approach, approachIndex) => {
    const state = getApproachProgress(progress, comment.id, approach.approachId);
    const closed = completion.closed || (approach.attemptLimit && state.attempts >= approach.attemptLimit);
    if (state.solved) solvedCount++;
    const reward = rewardSummary(approach.rewards);
    const action = renderApproachAction({ preview, closed, state, unavailable, comment, approach });
    return `<li class="${state.solved ? 'is-solved' : ''}">
      <div class="herausforderung-path">
        <span class="herausforderung-path-number">${approachIndex + 1}</span>
        <div><strong>${escapeMarkup(approach.label)}</strong>
          <div class="herausforderung-path-skills">${preferredSkillHints(approach)}${state.attempts ? `<small>${state.attempts} ${state.attempts === 1 ? 'Versuch' : 'Versuche'}</small>` : ''}</div>
        </div>
      </div>
      ${action}
      ${reward ? `<div class="herausforderung-reward-teaser">Belohnung: ${escapeMarkup(reward)}</div>` : ''}
      ${!preview ? renderChallengeProgressResult(state, { closed }) : ''}
    </li>`;
  }).join('');
  const narrative = event.elementType === 'narration';
  const progressLabel = narrative ? 'Zum Betrachten' : !event.approaches.length ? 'Ohne Probe' : completion.closed
    ? (completion.solved ? 'Abgeschlossen' : 'Reaktion abgeschlossen')
    : `${solvedCount}/${event.approaches.length} aufgedeckt`;
  const showProgress = !narrative && !completion.closed && event.approaches.length > 0;
  return `${divider}<section class="herausforderung-event" data-scene-element-type="${event.elementType}">
    <header>
      ${renderSceneElementIcon(event.elementType)}
      <div><small>${elementType.label}</small><strong>${escapeMarkup(event.title)}</strong></div>
      <span class="herausforderung-event-progress">${progressLabel}
        ${showProgress ? `<progress value="${solvedCount}" max="${event.approaches.length}" aria-label="Aufgedeckte Lösungswege"></progress>` : ''}
      </span>
      ${!preview && comment.id ? `<button type="button" class="herausforderung-button herausforderung-edit-btn" data-herausforderung-action="edit" data-comment-id="${escapeMarkup(comment.id)}" aria-label="${elementType.label} bearbeiten">Bearbeiten</button>` : ''}
    </header>
    ${narrative ? '' : `<p class="herausforderung-scope">${escapeMarkup(audienceLabel)}${event.combatBound ? " · An diesen Kampf gebunden" : ""}</p>`}
    ${renderChallengeSceneImage(event.sceneImage, event.title)}
    ${event.publicDescription ? `<p class="herausforderung-description">${escapeMarkup(event.publicDescription)}</p>` : ''}
    ${renderSceneElementReaction(event.reaction)}
    ${narrative ? '<p class="scene-element-narrative-note">Ein Moment der Geschichte. Keine Reaktion erforderlich.</p>' : ''}
    ${event.approaches.some(approach => approach.outcomeTable?.length) ? '<p class="herausforderung-outcome-note">Eine Probe, eine Ergebnisstufe. Wähle eine der angebotenen Proben.</p>' : ''}
    ${approaches ? `<ul class="herausforderung-approach-list">${approaches}</ul>` : ''}
    ${event.elementType === 'item' && !preview && !completion.closed ? `<button type="button" class="herausforderung-button scene-element-touch" data-scene-element-action="open" data-scene-element-id="${escapeMarkup(comment.id)}">Mit dem Gegenstand interagieren</button>` : ''}
  </section>`;
}

export const herausforderungUiInternals = Object.freeze({ escapeMarkup });
