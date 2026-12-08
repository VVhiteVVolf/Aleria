import { DEFAULT_CHILDBEARING_AGE } from '../../config/chronology.js';
import { escapeHtml } from '../../ui/dom.js';
import { STRUCTURE_UNKNOWN_PARTNER } from './automatic-family-template.js';

const STEPS = Object.freeze([
  ['founders', 'Gründung'],
  ['crest', 'Wappen'],
  ['timeJump', 'Zeitsprung'],
  ['rules', 'Regeln und Vorschau']
]);

const NUMBER_FIELDS = Object.freeze({
  leadingBranches: { label: 'Führende Zweige einschließlich Hauptlinie', min: 1, max: 8, initial: 2 },
  minimumMarriageAge: { label: 'Mindestalter bei der Heirat', min: 18, max: 55, initial: 26 },
  childbearingAge: { label: 'Abstand Elternteil und erstes Kind in Jahren', min: 18, max: 55, initial: DEFAULT_CHILDBEARING_AGE },
  siblingSpacing: { label: 'Abstand zwischen Geschwistern in Jahren', min: 1, max: 6, initial: 2 },
  minChildren: { label: 'Mindestens so viele Kinder je Ehepaar', min: 0, max: 20, initial: 1 },
  maxChildren: { label: 'Höchstens so viele Kinder je Ehepaar', min: 1, max: 30, initial: 4 }
});

const EVENTS = Object.freeze([
  { name: 'allowBastards', label: 'Uneheliche Kinder', control: 'bastardRate', controlLabel: 'Wahrscheinlichkeit in Prozent', initial: 1, max: 100 },
  { name: 'allowWarVictims', label: 'Kriegsopfer', control: 'warVictimRate', controlLabel: 'Wahrscheinlichkeit in Prozent', initial: 12, max: 100 },
  { name: 'allowAffairs', label: 'Affären', control: 'affairRate', controlLabel: 'Wahrscheinlichkeit in Prozent', initial: 1, max: 100 },
  { name: 'allowSingles', label: 'Ledige Familienmitglieder', control: 'singleLimit', controlLabel: 'Höchstzahl erwachsener Lediger', initial: 3, max: 12, enabled: true },
  { name: 'allowWards', label: 'Mündel', control: 'wardRate', controlLabel: 'Wahrscheinlichkeit in Prozent', initial: 5, max: 100 }
]);

export function defaultStructureRuleValues() {
  return {
    ...Object.fromEntries(Object.entries(NUMBER_FIELDS).map(([name, field]) => [name, field.initial])),
    ...Object.fromEntries(EVENTS.flatMap(({ name, control, initial, enabled }) => [[name, Boolean(enabled)], [control, initial]])),
    generationCount: ''
  };
}

function renderNumberField(name, field, values) {
  return `
    <label class="field">${escapeHtml(field.label)}
      <input type="number" name="${name}" min="${field.min}" max="${field.max}" value="${escapeHtml(values[name])}" ${field.optional ? '' : 'required'}>
    </label>`;
}

function renderFounders(values, activeFamilyTitle, currentYear) {
  return `
    ${activeFamilyTitle ? `<p class="relation-step-note">„${escapeHtml(activeFamilyTitle)}“ bleibt geöffnet, bis du den neuen Entwurf übernimmst.</p>` : ''}
    <div class="form-grid">
      <label class="field field--wide">Familien- oder Hausname
        <input name="documentTitle" value="${escapeHtml(values.documentTitle)}" maxlength="120" required>
      </label>
      <label class="field">Name des Gründers
        <input name="founderManName" value="${escapeHtml(values.founderManName)}" maxlength="120" required>
      </label>
      <label class="field">Name der Gründerin (optional)
        <input name="founderWomanName" value="${escapeHtml(values.founderWomanName)}" maxlength="120" placeholder="${STRUCTURE_UNKNOWN_PARTNER}">
      </label>
    </div>
    <details class="tree-generator-params" ${values.founderManBirth || values.founderWomanBirth || values.marriageYear ? 'open' : ''}>
      <summary>Bekannte Gründungsdaten</summary>
      <div class="form-grid structure-wizard-fields">
        ${renderNumberField('founderManBirth', { label: 'Geburtsjahr des Gründers', min: 1, max: currentYear, optional: true }, values)}
        ${renderNumberField('founderWomanBirth', { label: 'Geburtsjahr der Gründerin', min: 1, max: currentYear, optional: true }, values)}
        ${renderNumberField('marriageYear', { label: 'Jahr der Gründungsehe', min: 1, max: currentYear, optional: true }, values)}
      </div>
    </details>`;
}

function renderCrest(values) {
  return `
    <p class="relation-step-lead">Der Wappenknoten steht unter dem Gründerpaar. Ohne eigenes Bild erhält er das Standardwappen.</p>
    <input type="hidden" name="documentId" value="${escapeHtml(values.documentId)}">
    <label class="field">Bildlink für das Wappen (optional)
      <input name="emblem" value="${escapeHtml(values.emblem)}" placeholder="https://…">
    </label>
    <label class="field" data-cloud-asset-field>Oder Wappen aus Datei hinzufügen
      <input type="file" accept="image/png,image/jpeg,image/webp" data-family-asset-upload data-asset-kind="crest" data-asset-target="emblem">
      <span class="asset-upload-status" data-asset-upload-status>PNG, JPEG oder WebP bis 8 MB</span>
    </label>`;
}

function renderTimeJump(values, currentYear) {
  return `
    <p class="relation-step-lead">Auf den Zeitsprung folgen die ersten dokumentierten Nachkommen. Das Datum lässt sich später am Zeitsprungknoten bearbeiten.</p>
    <label class="field">Beginn der dokumentierten Generation
      <select name="mode">
        <option value="random" ${values.mode === 'random' ? 'selected' : ''}>Zufälliges Jahr zwischen 1600 und 1650</option>
        <option value="exact" ${values.mode === 'exact' ? 'selected' : ''}>Jahr angeben</option>
        <option value="unknown" ${values.mode === 'unknown' ? 'selected' : ''}>Unbekannt (????)</option>
      </select>
    </label>
    <label class="field" data-role="structure-exact-year" ${values.mode === 'exact' ? '' : 'hidden'}>Erstes bekanntes Jahr
      <input name="toYear" type="number" min="1" max="${currentYear}" value="${escapeHtml(values.toYear)}" ${values.mode === 'exact' ? 'required' : 'disabled'}>
    </label>`;
}

function renderRuleEvent(definition, values) {
  const { name, label, control, controlLabel, max } = definition;
  const enabled = values[name];
  return `
    <div class="structure-wizard-event">
      <label class="checkbox-field"><input name="${name}" type="checkbox" ${enabled ? 'checked' : ''}> ${label}</label>
      <label class="field" data-structure-event="${name}" ${enabled ? '' : 'hidden'}>${controlLabel}
        <input name="${control}" type="number" min="0" max="${max}" value="${escapeHtml(values[control])}" ${enabled ? 'required' : 'disabled'}>
      </label>
    </div>`;
}

function renderRules(values, summary, existingBase, activeFamilyTitle, documentTitle) {
  const appliesAsNewFamily = !existingBase;
  return `
    <div class="form-grid">
      <label class="field">Sichtbare Generationen ab dem Gründerpaar
        <input name="generationCount" type="number" value="${escapeHtml(values.generationCount)}" aria-describedby="structure-wizard-limit" required>
      </label>
      ${renderNumberField('leadingBranches', NUMBER_FIELDS.leadingBranches, values)}
    </div>
    <p class="relation-step-note" id="structure-wizard-limit" aria-live="polite"></p>
    ${summary ? `
      <div class="tree-generator-summary-card" data-role="automatic-preview-summary" tabindex="-1">
        <strong>${escapeHtml(documentTitle)} · ${summary.generationCount} Generationen</strong>
        <span>${summary.personCount} Personen · ${summary.partnershipCount} Verbindungen · ${escapeHtml(summary.fromYear)} bis ${escapeHtml(summary.toYear)}</span>
      </div>
      <p class="relation-step-note" data-role="automatic-preview-note">${appliesAsNewFamily && activeFamilyTitle
        ? `Mit der Übernahme wechselst du von „${escapeHtml(activeFamilyTitle)}“ zu „${escapeHtml(documentTitle)}“. Der Wechsel lässt sich rückgängig machen.`
        : 'Die Übernahme speichert den Entwurf lokal und lässt sich rückgängig machen.'}</p>` : ''}
    <details class="tree-generator-params" data-role="structure-rule-details" ${summary ? '' : 'open'}>
      <summary>Altersabstände und Familienregeln</summary>
      <div class="form-grid structure-wizard-fields">
        ${Object.entries(NUMBER_FIELDS).filter(([name]) => name !== 'leadingBranches').map(([name, field]) => renderNumberField(name, field, values)).join('')}
      </div>
      <fieldset class="tree-generator-params-group structure-wizard-events">
        <legend>Mögliche Einträge</legend>
        ${EVENTS.map(definition => renderRuleEvent(definition, values)).join('')}
      </fieldset>
      <p class="relation-step-note structure-wizard-fields">Neue Kernmitglieder erhalten fortlaufende Platzhalternamen wie „Kernmitglied001“. Angeheiratete Personen heißen „${STRUCTURE_UNKNOWN_PARTNER}“. Bei einer Wegheirat endet die Linie am Wappenknoten des unbekannten Hauses.</p>
    </details>`;
}

export function createStructureWizardDialog({ form, body, title, steps, footer }) {
  function field(name) {
    return form.elements.namedItem(name);
  }

  function render(session, currentYear) {
    const activeStep = STEPS.findIndex(([id]) => id === session.step);
    title.textContent = `Struktur-Assistent · ${STEPS[activeStep][1]}`;
    steps.innerHTML = STEPS.filter(([id]) => !session.existingBase || ['timeJump', 'rules'].includes(id)).map(([id, label]) => {
      const state = id === session.step ? 'current' : STEPS.findIndex(([step]) => id === step) < activeStep ? 'done' : 'upcoming';
      return `<span class="tree-generator-step tree-generator-step--${state}" ${id === session.step ? 'aria-current="step"' : ''}>${label}</span>`;
    }).join('');

    const summary = session.preview?.summary;
    const renderStep = {
      founders: () => renderFounders(session.founders, session.activeFamilyTitle, currentYear),
      crest: () => renderCrest(session.crest),
      timeJump: () => renderTimeJump(session.timeJump, currentYear),
      rules: () => renderRules(session.rules, summary, session.existingBase, session.activeFamilyTitle, session.baseFamily.document.title)
    };
    body.innerHTML = `${renderStep[session.step]()}<p class="form-error" data-role="structure-wizard-error" role="alert" hidden></p>`;

    const canGoBack = session.step !== 'founders';
    const back = canGoBack
      ? '<button class="button button--quiet" type="button" data-action="structure-wizard-back">Zurück</button>'
      : '<button class="button button--quiet" type="button" data-action="close-tree-generator">Abbrechen</button>';
    const accept = session.existingBase ? 'In Stammbaum übernehmen' : 'Neuen Entwurf übernehmen';
    const forward = session.step !== 'rules'
      ? '<button class="button" type="button" data-action="structure-wizard-next">Weiter</button>'
      : summary
        ? `<button class="button button--quiet" type="button" data-action="tree-generator-reroll-automatic">Neu würfeln</button><button class="button" type="button" data-action="tree-generator-accept-automatic">${accept}</button>`
        : '<button class="button" type="button" data-action="tree-generator-preview-automatic">Vorschau erzeugen</button>';
    footer.innerHTML = back + forward;
    body.scrollTop = 0;
  }

  function readValues() {
    return Object.fromEntries(new FormData(form));
  }

  function readRules() {
    const values = readValues();
    for (const { name, control } of EVENTS) {
      values[name] = values[name] === 'on';
      values[control] = field(control).value;
    }
    return values;
  }

  function updateTimeJumpFields() {
    const exact = field('mode').value === 'exact';
    body.querySelector('[data-role="structure-exact-year"]').hidden = !exact;
    field('toYear').disabled = !exact;
    field('toYear').required = exact;
  }

  function updateRuleField(name) {
    const definition = EVENTS.find(event => event.name === name);
    if (!definition) return;
    const enabled = field(name).checked;
    body.querySelector(`[data-structure-event="${name}"]`).hidden = !enabled;
    field(definition.control).disabled = !enabled;
    field(definition.control).required = enabled;
  }

  function showPlan(plan, { setDefault = false } = {}) {
    const generation = field('generationCount');
    if (!plan) {
      body.querySelector('#structure-wizard-limit').textContent = '';
      return;
    }
    const { minimumGenerations, maximumGenerations, currentYear, generationCount } = plan;
    generation.min = String(minimumGenerations);
    generation.max = String(maximumGenerations);
    if (setDefault) generation.value = String(generationCount);
    else if (Number(generation.value) > maximumGenerations) generation.value = String(maximumGenerations);
    body.querySelector('#structure-wizard-limit').textContent = `Bis ${currentYear} sind mit diesen Altersabständen bis zu ${maximumGenerations} Generationen möglich. Der Zeitsprung zählt dabei nicht mit.`;
  }

  function showError(message = '', fieldName = '') {
    const error = body.querySelector('[data-role="structure-wizard-error"]');
    if (!error) return;
    error.textContent = message;
    error.hidden = !message;
    if (fieldName) {
      const input = field(fieldName);
      const details = input?.closest('details');
      if (details) details.open = true;
      input?.focus();
    }
  }

  function validateFields() {
    const invalid = form.querySelector(':invalid:not(form)');
    if (!invalid) return true;
    const details = invalid.closest('details');
    if (details) details.open = true;
    return form.reportValidity();
  }

  function focusStep() {
    const target = body.querySelector('[data-role="automatic-preview-summary"]')
      || body.querySelector('input:not([type="hidden"]), select');
    target?.focus({ preventScroll: true });
  }

  return Object.freeze({ render, readValues, readRules, updateTimeJumpFields, updateRuleField, showPlan, showError, validateFields, focusStep });
}
