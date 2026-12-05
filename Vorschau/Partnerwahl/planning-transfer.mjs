const FORMAT = 'aleria.partnerwahl.planung';
const FORMAT_VERSION = 1;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const FILENAME = 'aleria-partnerwahl-planung.json';
const summaryFields = [
  ['proposals', 'Vorgemerkte Beziehungen'],
  ['housePlans', 'Hausentwürfe'],
  ['traits', 'Ergänzte Hausmerkmale']
];

export function serializePlanningTransfer(draft) {
  return JSON.stringify({ format: FORMAT, version: FORMAT_VERSION, draft }, null, 2) + '\n';
}

export function parsePlanningTransfer(text) {
  let document;
  try {
    document = JSON.parse(text.replace(/^\uFEFF/u, ''));
  } catch {
    throw new Error('Die Datei enthält kein gültiges JSON.');
  }
  if (document?.format !== FORMAT) throw new Error('Die Datei enthält keinen Partnerwahl-Export.');
  if (document.version !== FORMAT_VERSION) throw new Error('Diese Version des Partnerwahl-Exports wird noch nicht unterstützt.');
  return document.draft;
}

function renderSummary(summary, { counts, added }) {
  const document = summary.ownerDocument;
  const rows = summaryFields.flatMap(([field, label]) => {
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    value.textContent = `${counts[field]} in Datei · ${added[field]} neu`;
    return [term, value];
  });
  summary.replaceChildren(...rows);
}

export function bindPlanningTransfer({ input, dialog, store, notify, onImport }) {
  const document = input.ownerDocument;
  const window = document.defaultView;
  const summary = dialog.querySelector('[data-role="transfer-summary"]');
  const status = dialog.querySelector('[data-role="transfer-status"]');
  let pendingDraft;
  let requestNumber = 0;

  function chooseFile() {
    requestNumber += 1;
    input.value = '';
    input.click();
  }

  async function previewFile() {
    const [file] = input.files;
    if (!file) return;
    const request = ++requestNumber;
    input.value = '';
    notify('Planungsdatei wird gelesen …');
    try {
      if (file.size > MAX_FILE_BYTES) throw new Error('Die Planungsdatei ist größer als 10 MB.');
      const text = await file.text();
      if (request !== requestNumber) return;
      const draft = parsePlanningTransfer(text);
      const preview = store.previewImport(draft);
      if (!preview.ok) throw new Error(preview.message);
      pendingDraft = draft;
      renderSummary(summary, preview);
      status.textContent = '';
      notify('');
      if (!dialog.open) dialog.showModal();
    } catch (error) {
      if (request === requestNumber) notify(error.message || 'Die Planungsdatei konnte nicht gelesen werden.');
    }
  }

  function confirmImport(event) {
    event.preventDefault();
    if (!pendingDraft) return;
    const result = store.importDraft(pendingDraft);
    if (!result.ok) {
      status.textContent = result.message;
      return;
    }
    dialog.close();
    onImport(result);
    notify(result.message || 'Planung zusammengeführt.');
  }

  input.addEventListener('change', previewFile);
  dialog.querySelector('form').addEventListener('submit', confirmImport);
  dialog.querySelector('[data-action="close-transfer"]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    pendingDraft = undefined;
  });

  function download() {
    try {
      const bytes = serializePlanningTransfer(store.getState());
      const url = window.URL.createObjectURL(new Blob([bytes], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = FILENAME;
      link.hidden = true;
      document.body.append(link);
      try { link.click(); }
      finally {
        link.remove();
        window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      }
      notify('JSON-Export gestartet.');
    } catch {
      notify('Der JSON-Export konnte nicht gestartet werden.');
    }
  }

  return { chooseFile, download };
}
