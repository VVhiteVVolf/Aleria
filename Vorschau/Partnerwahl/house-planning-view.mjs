import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { getHousePlanParticipants, HOUSE_PLAN_LIMITS } from './model/house-plans.mjs';
import { matchmakerPersonHref } from './model/matchmaker-source.mjs';
import { renderFamilySelection } from './family-picker.mjs';
import { createSelectUpdater } from './picker-options.mjs';
import { optionList, personOption, samePlanEntries } from './partnerwahl-view.mjs';

const kindLabels = Object.freeze({ founding: 'Neue Hausgründung', branch: 'Hausabzweigung' });
const editorMarkup = `
  <header class="house-planning-heading"><h3 id="house-planning-title">Hausgründung &amp; Abzweigung</h3></header>
  <details class="house-plan-editor" data-role="house-plan-editor">
    <summary data-role="house-plan-summary">Hausentwurf anlegen</summary>
    <form class="house-plan-form" data-role="house-plan-form">
      <fieldset class="house-plan-kind">
        <legend>Art des Hausentwurfs</legend>
        <label><input type="radio" name="kind" value="founding" checked> Neue Hausgründung</label>
        <label><input type="radio" name="kind" value="branch"> Hausabzweigung</label>
      </fieldset>
      <div class="house-plan-fields">
        <fieldset>
          <legend>Herkunft</legend>
          <label for="house-origin-trigger">Herkunftshaus</label>
          <button id="house-origin-trigger" class="family-picker-trigger" type="button" data-action="choose-house-origin" aria-haspopup="dialog" aria-controls="family-picker-dialog" aria-labelledby="house-origin-title" aria-describedby="house-origin-place">
            <span class="family-picker-trigger-copy"><strong id="house-origin-title" data-family-selection-title>Herkunftshaus auswählen</strong><small id="house-origin-place" data-family-selection-place hidden></small></span>
            <span class="family-picker-trigger-arrow" aria-hidden="true">›</span>
          </button>
          <input type="hidden" name="originFamilyId">
          <label>Gründerin oder Gründer<select name="founderId" required></select></label>
          <label data-role="house-plan-successor-field" hidden>Fortführung des Herkunftshauses <span class="fine-print">optional</span><select name="successorId" disabled></select></label>
        </fieldset>
        <fieldset>
          <legend>Neues Haus</legend>
          <label>Name des neuen Hauses<input name="name" type="text" maxlength="${HOUSE_PLAN_LIMITS.name}" required autocomplete="off"></label>
          <label>Neuer Sitz oder Ort<input name="place" type="text" list="house-plan-places" maxlength="${HOUSE_PLAN_LIMITS.place}" required autocomplete="off"></label>
          <datalist id="house-plan-places" data-role="house-plan-places"></datalist>
          <label>Notiz <span class="fine-print">optional</span><textarea name="note" rows="3" maxlength="${HOUSE_PLAN_LIMITS.note}"></textarea></label>
        </fieldset>
      </div>
      <div class="house-plan-actions">
        <button class="primary-button" type="submit">Hausentwurf vormerken</button>
        <button class="secondary-button" type="button" data-action="cancel-house-plan-edit" hidden>Bearbeitung abbrechen</button>
      </div>
    </form>
  </details>
  <p class="fine-print house-plan-status" data-role="house-plan-status" role="status"></p>
  <p class="empty-state" data-role="house-plan-empty">Du hast noch keine Hausentwürfe vorgemerkt.</p>
  <ul class="house-plan-list" data-role="house-plan-list" aria-label="Vorgemerkte Hausentwürfe"></ul>`;

const textOrder = new Intl.Collator('de', { numeric: true }).compare;

function personLink(person) {
  if (!person) return 'Person offen';
  return `<a href="${e(matchmakerPersonHref(person))}" target="_blank" rel="noopener">${e(person.name)} ↗</a>`;
}

function housePlanCard(plan, index) {
  const origin = index.familyById.get(plan.originFamilyId);
  const { founders, successors } = getHousePlanParticipants(index, plan);
  const founder = founders.find(person => person.id === plan.founderId);
  const successor = successors.find(person => person.id === plan.successorId);
  return `<li class="house-plan-row">
    <div>
      <p class="house-plan-label">${e(kindLabels[plan.kind])}</p>
      <h4>${e(plan.name)}</h4>
      <dl class="house-plan-facts">
        <div><dt>Herkunftshaus</dt><dd>${e(origin?.title || plan.originFamilyId)}</dd></div>
        <div><dt>Gründung</dt><dd>${personLink(founder)}</dd></div>
        <div><dt>Neuer Sitz</dt><dd>${e(plan.place)}</dd></div>
        ${plan.kind === 'branch' ? `<div><dt>Fortführung</dt><dd>${personLink(successor)}</dd></div>` : ''}
      </dl>
      ${plan.note ? `<p class="house-plan-note">${e(plan.note)}</p>` : ''}
    </div>
    <div class="house-plan-row-actions">
      <button class="secondary-button" type="button" data-action="edit-house-plan" data-plan="${e(plan.id)}" aria-label="${e(`Hausentwurf bearbeiten: ${plan.name}`)}">Bearbeiten</button>
      <button class="secondary-button" type="button" data-action="remove-house-plan" data-plan="${e(plan.id)}" aria-label="${e(`Hausentwurf entfernen: ${plan.name}`)}">Entfernen</button>
    </div>
  </li>`;
}

function placesIn(index) {
  return [...new Set(index.families.map(family => family.location?.seat).filter(Boolean))].sort(textOrder);
}

export function mountHousePlanning(section, { index, store, onChange, chooseFamily }) {
  section.innerHTML = editorMarkup;
  const byRole = role => section.querySelector(`[data-role="${role}"]`);
  const editor = byRole('house-plan-editor');
  const summary = byRole('house-plan-summary');
  const form = byRole('house-plan-form');
  const status = byRole('house-plan-status');
  const list = byRole('house-plan-list');
  const originTrigger = form.querySelector('[data-action="choose-house-origin"]');
  const cancel = form.querySelector('[data-action="cancel-house-plan-edit"]');
  const submit = form.querySelector('[type="submit"]');
  const fields = Object.fromEntries([...form.elements].filter(field => field.name && field.type !== 'radio' && field.localName !== 'fieldset')
    .map(field => [field.name, field]));
  const kinds = form.elements.namedItem('kind');
  const setOptions = createSelectUpdater();
  let activeIndex = index;
  let choicesReady = false;
  let plans = [];
  let renderedIndex;
  let editingId = '';

  function setOrigin(value) {
    fields.originFamilyId.value = value;
    renderFamilySelection(originTrigger, activeIndex.familyById.get(value), 'Herkunftshaus auswählen');
  }

  function selectOrigin(value) {
    if (fields.originFamilyId.value === value) return;
    setOrigin(value);
    renderPeople('', '');
  }

  function renderPeople(founderId = fields.founderId.value, successorId = fields.successorId.value) {
    const originFamilyId = fields.originFamilyId.value;
    const { founders, successors } = getHousePlanParticipants(activeIndex, { originFamilyId, founderId });
    const options = people => people.map(person => person.age == null ? [person.id, person.name] : personOption(person, { showStatus: false }));
    const hasBranch = kinds.value === 'branch';
    const founderPlaceholder = !originFamilyId ? 'Zuerst ein Herkunftshaus wählen'
      : founders.length ? 'Person wählen' : 'Keine Personen für dieses Haus verfügbar';
    setOptions(fields.founderId, founderPlaceholder, options(founders), founderId);
    fields.founderId.disabled = !founders.length;
    byRole('house-plan-successor-field').hidden = !hasBranch;
    setOptions(fields.successorId, 'Fortführung offenlassen', hasBranch ? options(successors) : [], successorId);
    fields.successorId.disabled = !hasBranch || !fields.founderId.value || !successors.length;
  }

  function renderChoices() {
    if (choicesReady) return;
    choicesReady = true;
    setOrigin(fields.originFamilyId.value);
    renderPeople();
    byRole('house-plan-places').innerHTML = optionList('', placesIn(activeIndex).map(place => [place, place]));
  }

  function setEditing(plan) {
    renderChoices();
    form.reset();
    editingId = plan?.id || '';
    kinds.value = plan?.kind || 'founding';
    setOrigin(plan?.originFamilyId || '');
    renderPeople(plan?.founderId || '', plan?.successorId || '');
    fields.name.value = plan?.name || '';
    fields.place.value = plan?.place || '';
    fields.note.value = plan?.note || '';
    submit.textContent = plan ? 'Änderungen speichern' : 'Hausentwurf vormerken';
    summary.textContent = plan ? 'Hausentwurf bearbeiten' : 'Hausentwurf anlegen';
    cancel.hidden = !plan;
  }

  function focusForm() {
    renderChoices();
    editor.open = true;
    (editingId ? fields.name : kinds[0]).focus();
  }

  function render(draft, nextIndex = activeIndex) {
    if (activeIndex !== nextIndex) {
      activeIndex = nextIndex;
      choicesReady = false;
      if (editor.open) renderChoices();
    }
    const next = draft.housePlans || [];
    if (renderedIndex === activeIndex && samePlanEntries(plans, next)) return;
    plans = next;
    if (editingId && !plans.some(plan => plan.id === editingId)) setEditing();
    byRole('house-plan-empty').hidden = plans.length > 0;
    list.innerHTML = plans.map(plan => housePlanCard(plan, activeIndex)).join('');
    renderedIndex = activeIndex;
  }

  editor.addEventListener('toggle', () => { if (editor.open) renderChoices(); });
  section.addEventListener('change', event => {
    if (event.target === fields.founderId || event.target.name === 'kind') renderPeople();
  });
  section.addEventListener('submit', event => {
    if (event.target !== form) return;
    event.preventDefault();
    const previousId = editingId;
    const data = Object.fromEntries(new FormData(form));
    const result = store.saveHousePlan(data, { index: activeIndex, previousId });
    if (result.ok) {
      setEditing();
      editor.open = false;
    }
    onChange(result);
    status.textContent = result.message || (previousId ? 'Hausentwurf aktualisiert.' : 'Hausentwurf vorgemerkt.');
    if (result.ok) summary.focus();
  });
  section.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    if (button === originTrigger) {
      chooseFamily({ value: fields.originFamilyId.value, onSelect: selectOrigin, trigger: button });
      return;
    }
    if (button === cancel) {
      setEditing();
      editor.open = false;
      summary.focus();
      status.textContent = '';
      return;
    }
    const plan = plans.find(item => item.id === button.dataset.plan);
    if (button.dataset.action === 'edit-house-plan' && plan) {
      setEditing(plan);
      status.textContent = '';
      focusForm();
    } else if (button.dataset.action === 'remove-house-plan' && plan) {
      const position = plans.indexOf(plan);
      const result = store.removeHousePlan(plan.id);
      onChange(result);
      status.textContent = result.message || 'Hausentwurf entfernt.';
      if (result.ok) (list.children[Math.min(position, list.children.length - 1)]?.querySelector('button') || summary).focus();
    }
  });

  if (editor.open) renderChoices();
  return { render, focusForm };
}
