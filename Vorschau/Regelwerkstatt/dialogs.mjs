import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { importSummary } from './workshop-view.mjs';
import { decodeEntries, fileLimit, planImport } from './draft-file.mjs';

export function createDialogs(dialog) {
  function show(heading,body,action='',confirm=null) {
    dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-heading">${e(heading)}</h2>
      <button type="button" data-dismiss autofocus>${confirm?'Abbrechen':'Schließen'}</button></div>
      <div class="dialog-body">${body}</div>
      ${confirm?`<div class="dialog-actions"><button type="button" data-confirm class="brass">${e(action)}</button></div>`:''}`;
    const dismiss=dialog.querySelector('[data-dismiss]');
    dismiss.addEventListener('click',()=>dialog.close());
    dialog.querySelector('[data-confirm]')?.addEventListener('click',()=>{ dialog.close(); confirm(); });
    dialog.showModal();
    dialog.scrollTop=0;
  }
  async function importFile(file,current,apply) {
    if (!file) return;
    try {
      if (file.size>fileLimit) throw new Error('Diese Datei ist größer als 32 MB. Bitte kleinere Einzelentwürfe auswählen.');
      const incoming=decodeEntries(await file.text());
      if (!incoming.length) throw new Error('Die Mappe enthält keine Entwürfe.');
      const plan=planImport(current(),incoming);
      show('Import prüfen',importSummary(plan),'In die Mappe übernehmen',plan.additions.length?()=>apply(plan.additions):null);
    } catch (error) {
      show('Import nicht möglich',`<p>${e(error.message)}</p><p>Die Mappe bleibt unverändert.</p>`);
    }
  }
  return {show,importFile};
}