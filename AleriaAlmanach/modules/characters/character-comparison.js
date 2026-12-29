import { comparisonColumn, comparisonRows } from './character-comparison-model.js';
import { escape as html, safeImage } from '../item-register/item-register-markup.js';

function table(columns, filters) {
  if (!columns.length) return '<p>Wähle mindestens zwei Figuren für den Vergleich aus.</p>';
  const rows = comparisonRows(columns,filters);
  let previous = '';
  const body = rows.map(row => {
    const heading = previous !== row.section ? `<tr><th class="cc-section" colspan="${columns.length + 1}">${row.section}</th></tr>` : '';
    previous = row.section;
    return `${heading}<tr><th scope="row">${html(row.label)}</th>${row.values.map(value =>
      `<td class="${value === row.best ? 'cc-best' : ''}">${html(value ?? '–')}</td>`).join('')}</tr>`;
  }).join('');
  return `<table style="--cc-count:${columns.length}"><thead><tr><th scope="col">Merkmal</th>${columns.map(column => {
    const portrait = safeImage(column.portrait);
    return `<th scope="col">${portrait ? `<img src="${html(portrait)}" alt="">` : ''}${html(column.name)}
      <button type="button" data-remove="${html(column.id)}" aria-label="${html(column.name)} entfernen">×</button>
      ${column.hasProfile ? '' : '<small>Ohne Kampfdaten</small>'}</th>`;
  }).join('')}</tr></thead><tbody>${body}</tbody></table>${rows.length ? '' : '<p>Keine passenden Merkmale.</p>'}`;
}

export function openCharacterComparison(directory, initialId) {
  const dialog = document.createElement('dialog');
  dialog.className = 'character-comparison';
  dialog.lang = 'de';
  dialog.setAttribute('aria-labelledby','cc-title');
  dialog.innerHTML = `<header><div><h2 id="cc-title">Charaktervergleich</h2>
    <small>Gespeicherte Bögen · Höchste Werte sind hervorgehoben</small></div>
    <button type="button" data-close aria-label="Vergleich schließen">×</button></header>
    <div class="cc-tools">
      <div class="cc-find"><input type="search" data-find aria-label="Figur hinzufügen" placeholder="Figur hinzufügen …" autocomplete="off">
        <div class="cc-options" hidden></div></div>
      <select aria-label="Bereich"><option value="">Alle Bereiche</option><option>Übersicht</option><option>Attribute</option><option>Fertigkeiten</option><option>Ausrüstung</option></select>
      <input type="search" data-search aria-label="Merkmale filtern" placeholder="Wert oder Ausrüstung …">
      <label><input type="checkbox"> Nur Unterschiede</label>
    </div><div role="status"></div><div class="cc-sheet" tabindex="0"></div>`;
  const query = selector => dialog.querySelector(selector);
  const find = query('[data-find]'), options = query('.cc-options'), sheet = query('.cc-sheet');
  const status = query('[role=status]'), selected = new Map(), pending = new Set();
  const columns = () => [...selected.values()].filter(Boolean);
  function paint() {
    const list = columns(), scroll = sheet.scrollLeft;
    sheet.innerHTML = table(list,{section:query('select').value,search:query('[data-search]').value,
      differences:query('input[type=checkbox]').checked && list.length > 1});
    sheet.scrollLeft = scroll;
    query('input[type=checkbox]').disabled = list.length < 2;
    status.textContent = pending.size ? 'Lade Charakterbogen …' : list.length === 1 ? 'Füge eine weitere Figur hinzu.' : '';
  }
  function search() {
    const needle = find.value.trim().toLocaleLowerCase('de');
    const matches = directory.getVisible().filter(c => c.id && c.name && c.entityType !== 'creature'
      && !selected.has(c.id) && c.name.toLocaleLowerCase('de').includes(needle)).slice(0,30);
    options.innerHTML = matches.map(c => `<button type="button" data-add="${html(c.id)}">${html(c.name)} <small>${html(c.title || c.fraktion || '')}</small></button>`).join('')
      || '<p>Keine weiteren Treffer.</p>';
    options.hidden = false;
  }
  async function add(id) {
    if (!id || selected.has(id)) return;
    selected.set(id,null); pending.add(id); paint();
    try {
      const record = await directory.ensureRecord(id);
      if (!dialog.open) return;
      if (!record || record.archived || record._directorySummary) throw Error('Dieser Bogen ist nicht verfügbar.');
      if (id !== record.id) selected.delete(id);
      if (!selected.get(record.id)) selected.set(record.id,comparisonColumn(record));
      pending.delete(id); paint();
      if (columns().length > 2) sheet.scrollLeft = sheet.scrollWidth;
    } catch (error) {
      selected.delete(id); pending.delete(id); paint();
      status.textContent = error.message || 'Der Bogen konnte nicht geladen werden.';
    }
  }
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!event.target.closest('.cc-find')) options.hidden = true;
    if (!button) return;
    if (button.hasAttribute('data-close')) dialog.close();
    if (button.dataset.add) {
      find.value = ''; find.focus(); options.hidden = true; void add(button.dataset.add);
    }
    if (button.dataset.remove) { selected.delete(button.dataset.remove); paint(); }
  });
  find.addEventListener('focus',search);
  find.addEventListener('click',search);
  dialog.addEventListener('input',event => event.target === find ? search() : paint());
  dialog.addEventListener('focusout',event => {
    if (!event.relatedTarget?.closest('.cc-find')) options.hidden = true;
  });
  dialog.addEventListener('keydown',event => {
    event.stopPropagation();
    if (event.key === 'Escape' && !options.hidden) { event.preventDefault(); options.hidden = true; }
    if (event.key === 'Enter' && event.target === find && !options.hidden) options.querySelector('button')?.click();
  });
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  document.body.append(dialog); dialog.showModal(); options.hidden = true; paint();
  if (initialId) void add(initialId);
  if (!directory.isComplete()) void directory.load().then(() => { if (!options.hidden) search(); })
    .catch(() => { status.textContent = 'Das Register konnte nur teilweise geladen werden.'; });
}