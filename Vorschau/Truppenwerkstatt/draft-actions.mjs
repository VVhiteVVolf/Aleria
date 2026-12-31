import { importDraft, draftFile } from './draft-format.mjs';
import { createFormation } from './formation-templates.mjs';
import { createDraft } from './formation.mjs';

function download(data, name) {
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name.replace(/[^\p{L}\d._-]+/gu, '-') + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export async function freshTemplate(id) {
  const template = await createFormation(id);
  const narrow = matchMedia('(max-width: 550px)').matches;
  return createDraft(template, narrow && template.posts.length ? 'horizontal' : 'vertical');
}

export function draftActions({ file, book, dialogs, reset, change, error }) {
  function load(data, copy) {
    book.add(data, copy);
    dialogs.close();
    reset();
  }
  async function importFile(source) {
    try {
      load(importDraft(JSON.parse((await source.text()).replace(/^\uFEFF/, ''))));
    } catch (reason) { error('Import fehlgeschlagen. ' + reason.message); }
  }
  // Import in selection order even when a smaller second file reads faster.
  let pending = Promise.resolve();
  file.addEventListener('change', () => {
    const source = file.files[0];
    file.value = '';
    if (!source) return;
    pending = pending.then(() => importFile(source));
    return pending;
  });
  const find = id => book.list().find(draft => draft.id === id);
  return {
    new: () => dialogs.templates(),
    files: () => dialogs.files(book),
    import: () => file.click(),
    export: () => download(draftFile(book.active()), book.active().name + '-Entwurf'),
    async almanach() {
      const draft = book.active();
      const { buildAlmanachModule } = await import('./almanach-transfer.mjs');
      download(buildAlmanachModule(draft), draft.name + '-Modul');
    },
    rename: () => dialogs.rename(book.active().name, name => change(d => { d.name = name; })),
    template: async id => load(await freshTemplate(id)),
    openDraft(id) {
      if (id !== book.active().id) {
        book.select(id);
        reset();
      }
      dialogs.close();
    },
    copyDraft: id => load(find(id), true),
    deleteDraft(id) {
      dialogs.confirm('Entwurf löschen?', `„${find(id).name}“ wird aus diesem Browser entfernt.`, 'Löschen', () => {
        book.discard(id);
        reset();
      });
    }
  };
}
