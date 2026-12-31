import { showRowDialog } from './row-dialog.mjs';
import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { badgePath, postNames } from './formation.mjs';
import { templates } from './formation-templates.mjs';
import { roleDialog, readNewRole } from './role-editor.mjs';

function templateList() {
  const groups = [...new Set(templates.map(t => t.group))];
  return groups.map(group => `<h3>${e(group)}</h3><div class="tile-grid">${templates.filter(t => t.group === group).map(t =>
    `<button type="button" data-template="${e(t.id)}">
      <img width="42" height="42" alt="" src="../../${e(t.icon || badgePath('command'))}">
      <span><strong>${e(t.name)}</strong><small>${e(t.description)}</small></span></button>`).join('')}</div>`).join('');
}

function files(book) {
  return `<div class="file-actions">
    <button type="button" data-action="import">Importieren</button>
    <button type="button" data-action="export">Entwurf exportieren</button>
    <button type="button" data-action="almanach" ${book.active().posts.length ? '' : 'disabled'}>Almanach-Modul</button>
    </div>
    <p>Der Entwurf enthält auch die Kartenpositionen. Für den Modulimport im Almanach erhältst du eine eigene Hierarchieseite.</p>
    <h3>In diesem Browser</h3>
    ${book.list().map(f => `<div class="draft-row">
      <button type="button" data-open-draft="${e(f.id)}" aria-pressed="${book.active() === f}">${e(f.name)} <small>${f.posts.length} Posten</small></button>
      <button type="button" data-copy-draft="${e(f.id)}">Kopieren</button>
      <button type="button" aria-label="${e(f.name)} löschen" data-delete-draft="${e(f.id)}" ${book.list().length === 1 ? 'disabled' : ''}>×</button>
    </div>`).join('')}`;
}

function postList(formation) {
  const names = postNames(formation);
  const divisions = new Map(formation.roles.map(r => [r.id, r.division]));
  return `<label>Suche<input type="search" autofocus placeholder="Name, Rolle oder Abteilung" name="query"></label>
    <label class="inline"><input name="vacant" type="checkbox"> Nur freie Stellen</label>
    <div class="post-list">${formation.posts.map(p =>
      `<button type="button" data-find-post="${e(p.id)}" data-free="${!p.person}">${e(names.get(p.id))}
        <small>${e([divisions.get(p.roleId), p.person ? '' : 'Unbesetzt'].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>
    <p data-role="no-hits" hidden>Keine passenden Posten.</p>`;
}

export function createDialogs(dialog) {
  let submit;
  function show(title, content, accept = '', run, wide = false) {
    if (dialog.open) dialog.close();
    submit = run;
    dialog.classList.toggle('wide', wide);
    dialog.innerHTML = `<header><h2 id="dialog-title">${e(title)}</h2>
      <button type="button" data-action="cancel" aria-label="Schließen">×</button></header>
      <form><section>${content}</section><p role="alert" hidden></p>
      ${accept ? `<div class="confirm"><button type="button" data-action="cancel">Abbrechen</button><button type="submit" class="primary">${e(accept)}</button></div>` : ''}</form>`;
    dialog.showModal();
  }
  function error(message) {
    const area = dialog.querySelector('[role=alert]');
    area.hidden = false;
    area.textContent = message;
  }
  dialog.addEventListener('submit', event => {
    event.preventDefault();
    if (!submit) return;
    try {
      submit(event.target);
      dialog.close();
    } catch (reason) { error(reason.message); }
  });
  dialog.addEventListener('input', ({ target }) => {
    if (target.name === 'roleId') {
      const fieldset = dialog.querySelector('fieldset');
      fieldset.disabled = fieldset.hidden = Boolean(target.value);
    }
    if (['query', 'vacant'].includes(target.name)) {
      const inputs = target.form.elements;
      const query = inputs.query.value.trim().toLocaleLowerCase('de');
      let shown = 0;
      for (const button of dialog.querySelectorAll('[data-find-post]')) {
        button.hidden = (inputs.vacant.checked && button.dataset.free !== 'true')
          || !button.textContent.toLocaleLowerCase('de').includes(query);
        if (!button.hidden) shown++;
      }
      dialog.querySelector('[data-role=no-hits]').hidden = shown > 0;
    }
  });
  return {
    close: () => dialog.close(), error,
    templates: () => show('Neuer Entwurf', templateList(), '', null, true),
    files: book => show('Entwürfe', files(book), '', null, true),
    rows: (draft, save) => showRowDialog(dialog, show, draft, save),
    find: draft => show('Posten finden', postList(draft)),
    role: (draft, selection, repeat, save) => show(repeat ? 'Weitere Posten' : 'Rolle und Posten anlegen',
      roleDialog(draft, selection, repeat), 'Anlegen', form => save(readNewRole(form))),
    rename: (name, save) => show('Entwurf umbenennen', `<label>Name<input name="title" value="${e(name)}" required autofocus></label>`,
      'Speichern', form => {
        const value = form.elements.title.value.trim();
        if (!value) throw Error('Bitte einen Namen eingeben.');
        save(value);
      }),
    confirm: (title, text, label, run) => show(title, `<p>${e(text)}</p>`, label, run)
  };
}
