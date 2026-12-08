import { ALERIA_CURRENT_YEAR } from '../../config/chronology.js';
import { createFoundingFamily } from '../../domain/family-factory.js';
import {
  automaticTemplateOptionsSignature,
  generateAutomaticFamilyTemplate,
  getStructureGenerationPlan,
  STRUCTURE_UNKNOWN_PARTNER
} from './automatic-family-template.js';
import { defaultStructureRuleValues } from './structure-wizard-dialog.js';

const NEXT_STEP = Object.freeze({ founders: 'crest', crest: 'timeJump', timeJump: 'rules' });
const PREVIOUS_STEP = Object.freeze({ crest: 'founders', timeJump: 'crest', rules: 'timeJump' });

function readText(value) {
  return String(value || '').trim();
}

function createBaseFamily(founders, crest) {
  return createFoundingFamily({
    ...founders,
    emblem: crest.emblem,
    founderWomanName: founders.founderWomanName || STRUCTURE_UNKNOWN_PARTNER
  });
}

function generationOptions(session) {
  const { rules } = session;
  return {
    mode: 'structure',
    generationCount: rules.generationCount,
    leadingBranches: rules.leadingBranches,
    seed: `${session.baseFamily.document.id}-struktur-${session.reroll}`,
    timeJump: {
      mode: session.timeJump.mode,
      toYear: session.timeJump.mode === 'random' ? session.timeJump.randomYear : session.timeJump.toYear
    },
    params: {
      childbearingAge: rules.childbearingAge,
      minChildren: rules.minChildren,
      maxChildren: rules.maxChildren
    },
    minimumMarriageAge: rules.minimumMarriageAge,
    siblingSpacing: rules.siblingSpacing,
    singleLimit: rules.singleLimit,
    rates: {
      bastards: rules.bastardRate,
      warVictims: rules.warVictimRate,
      affairs: rules.affairRate,
      wards: rules.wardRate
    },
    allowBastards: rules.allowBastards,
    allowWarVictims: rules.allowWarVictims,
    allowAffairs: rules.allowAffairs,
    allowSingles: rules.allowSingles,
    allowWards: rules.allowWards
  };
}

export function createStructureWizardController({ dialog, view, store, isProfileIdAvailable, onApply, notify }) {
  let session = null;

  function showPlan({ setDefault = false } = {}) {
    try {
      const options = generationOptions(session);
      const plan = getStructureGenerationPlan(session.baseFamily, setDefault ? { ...options, generationCount: '' } : options);
      view.showPlan(plan, { setDefault });
      if (plan.validationMessage) view.showError(plan.validationMessage);
    } catch (error) {
      view.showPlan(null);
      view.showError(error.message);
    }
  }

  function render() {
    view.render(session, ALERIA_CURRENT_YEAR);
    if (session.step === 'rules') showPlan({ setDefault: !session.generationCountEdited });
    view.focusStep();
  }

  function open({ existingBase = null, returnToGuided = () => {} } = {}) {
    const activeFamily = store.getState().family;
    session = {
      step: existingBase ? 'timeJump' : 'founders',
      existingBase,
      baseFamily: existingBase,
      baseChanged: false,
      returnToGuided,
      activeFamilyTitle: activeFamily.persons.length ? activeFamily.document.title : '',
      founders: {},
      crest: {},
      timeJump: { mode: 'random', toYear: '', randomYear: '' },
      rules: defaultStructureRuleValues(),
      generationCountEdited: false,
      reroll: 0,
      preview: null
    };
    render();
  }

  function reset() {
    session = null;
  }

  function invalidatePreview() {
    if (session.preview) {
      session.preview = null;
      dialog.markAutomaticPreviewStale();
    }
  }

  function handleFamilyChange() {
    session.baseChanged = Boolean(session.existingBase);
    invalidatePreview();
  }

  function readStep({ validate = true } = {}) {
    const values = view.readValues();
    if (session.step === 'founders') {
      session.founders = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, readText(value)]));
      const { documentTitle, founderManName } = session.founders;
      if (!validate) return true;
      if (!documentTitle || !founderManName) {
        view.showError('Bitte gib einen Hausnamen und den Namen des Gründers ein.', documentTitle ? 'founderManName' : 'documentTitle');
        return false;
      }
      const base = createBaseFamily(session.founders, session.crest);
      if (!isProfileIdAvailable(base.document.id)) {
        view.showError('Zu diesem Hausnamen ist bereits eine Familienakte vorhanden. Bitte wähle einen anderen Hausnamen.', 'documentTitle');
        return false;
      }
      session.crest.documentId = base.document.id;
    }
    if (session.step === 'crest') {
      if (validate && dialog.form.querySelector('[data-family-asset-upload]:disabled')) {
        view.showError('Das Wappen wird noch vorbereitet.');
        return false;
      }
      session.crest.emblem = readText(values.emblem);
      session.baseFamily = createBaseFamily(session.founders, session.crest);
    }
    if (session.step === 'timeJump') {
      if (values.mode !== session.timeJump.mode || (values.mode === 'exact' && values.toYear !== session.timeJump.toYear)) {
        session.rules.generationCount = '';
        session.generationCountEdited = false;
      }
      session.timeJump.mode = values.mode;
      if (values.toYear !== undefined) session.timeJump.toYear = values.toYear;
    }
    if (session.step === 'rules') session.rules = view.readRules();
    return true;
  }

  function next() {
    view.showError();
    if (!view.validateFields()) return;
    try {
      if (!readStep()) return;
      if (session.step === 'timeJump') {
        const options = generationOptions(session);
        const plan = getStructureGenerationPlan(session.baseFamily, {
          ...options,
          leadingBranches: 1,
          params: { ...options.params, minChildren: 1, maxChildren: 1 }
        });
        if (plan.validationMessage) return view.showError(plan.validationMessage);
        if (session.timeJump.mode === 'random') {
          if (plan.firstKnownYear > 1650) {
            return view.showError('Für diese Gründungsdaten liegt das Zufallsjahr zu früh. Wähle ein späteres Jahr oder „Unbekannt (????)“.');
          }
          session.timeJump.randomYear = String(plan.firstKnownYear);
        }
      }
    } catch (error) {
      view.showError(error.message);
      return;
    }
    session.step = NEXT_STEP[session.step];
    render();
  }

  function back() {
    if (session.step === 'timeJump' && session.existingBase) {
      const returnToGuided = session.returnToGuided;
      reset();
      returnToGuided();
      return;
    }
    if (!readStep({ validate: false })) return;
    invalidatePreview();
    session.step = PREVIOUS_STEP[session.step];
    render();
  }

  function authoringError() {
    if (session.baseChanged) {
      return 'Der aktuelle Stammbaum wurde geändert. Schließe den Assistenten und öffne ihn erneut für die aktuelle Fassung.';
    }
    if (!session.existingBase && !isProfileIdAvailable(session.baseFamily.document.id)) {
      return 'Zu diesem Hausnamen ist inzwischen eine Familienakte vorhanden. Wähle im ersten Schritt einen anderen Hausnamen.';
    }
    return '';
  }

  function preview({ reroll = false } = {}) {
    view.showError();
    if (!view.validateFields()) return;
    readStep();
    const error = authoringError();
    if (error) return view.showError(error);
    const { rules } = session;
    if (Number(rules.maxChildren) < Number(rules.minChildren)) {
      return view.showError('Die Höchstzahl der Kinder muss mindestens der Mindestzahl entsprechen.', 'maxChildren');
    }
    if (Number(rules.childbearingAge) < Number(rules.minimumMarriageAge)) {
      return view.showError('Der Altersabstand muss mindestens dem Heiratsalter entsprechen.', 'childbearingAge');
    }
    if (reroll) session.reroll += 1;
    const options = generationOptions(session);
    try {
      const result = generateAutomaticFamilyTemplate(session.baseFamily, options);
      session.preview = {
        ...result,
        signature: automaticTemplateOptionsSignature(options)
      };
      const activeFamily = store.getState().family;
      session.activeFamilyTitle = activeFamily.persons.length ? activeFamily.document.title : '';
      render();
    } catch (generationError) {
      invalidatePreview();
      view.showError(generationError.message);
    }
  }

  function accept() {
    if (!session.preview || !view.validateFields()) return;
    const error = authoringError();
    if (error) return view.showError(error);
    readStep();
    if (session.preview.signature !== automaticTemplateOptionsSignature(generationOptions(session))) {
      invalidatePreview();
      view.showError('Der Arbeitsstand wurde geändert. Aktualisiere die Vorschau, bevor du sie übernimmst.');
      return;
    }
    const { family } = session.preview;
    const isNew = !session.existingBase;
    onApply(family, { isNew });
    dialog.close();
    reset();
    notify(`„${family.document.title}“ wurde als bearbeitbarer Stammbaum übernommen.`);
  }

  dialog.form.addEventListener('input', event => {
    if (!session) return;
    view.showError();
    if (session.step === 'timeJump' && event.target.name === 'mode') view.updateTimeJumpFields();
    if (session.step !== 'rules') return;
    invalidatePreview();
    if (event.target.name === 'generationCount') session.generationCountEdited = true;
    view.updateRuleField(event.target.name);
    if (['childbearingAge', 'minimumMarriageAge', 'siblingSpacing', 'leadingBranches', 'minChildren', 'maxChildren'].includes(event.target.name)) {
      session.rules = view.readRules();
      showPlan({ setDefault: !session.generationCountEdited });
    }
  });

  return Object.freeze({ open, reset, next, back, preview, accept, isActive: () => Boolean(session), handleFamilyChange });
}
