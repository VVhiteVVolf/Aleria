import { iconFor, iconCategories, iconPage } from './icon-catalog.mjs';
export { iconFor, iconIdForSource } from './icon-catalog.mjs';

function buildDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'rw-icons';
  dialog.setAttribute('aria-label', 'Zeichen wählen');
  dialog.innerHTML = `<header class="rw-icons-title">
    <h2>Zeichen wählen</h2><button type="button" data-action="close">Schließen</button>
    </header>
    <div class="rw-icons-tools">
      <label>Suche<input type="search" placeholder="Name, Schule oder Kürzel …" maxlength="160" autofocus></label>
      <label>Sammlung<select></select></label>
    </div>
    <div class="rw-icons-nav">
      <output aria-live="polite"></output>
      <button type="button" data-action="prev" aria-label="Vorige Seite">‹</button>
      <label><span>Seite</span><select data-role="page" aria-label="Seite wählen"></select></label>
      <button type="button" data-action="next" aria-label="Nächste Seite">›</button>
    </div>
    <div class="rw-icons-grid" tabindex="0" role="group" aria-label="Gefundene Zeichen"></div>
    <footer class="rw-icons-footer">
      <div><img alt="" width="42" height="42"><span></span></div>
      <button type="button" data-action="default">Platzhalter verwenden</button>
    </footer>`;
  return dialog;
}

function buildChoice(entry, selected) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'rw-icons-choice';
  button.dataset.icon = entry.id;
  button.setAttribute('aria-pressed', String(entry.id === selected));
  button.title = entry.label + ' · ' + entry.group;
  const image = new Image(54, 54);
  image.alt = '';
  image.decoding = 'async';
  image.loading = 'lazy';
  image.src = entry.src;
  const label = document.createElement('span');
  label.textContent = entry.label;
  button.append(image, label);
  return button;
}

function presentResults(controls, result, selected) {
  const { grid, previous, next, pageList, count } = controls;
  previous.disabled = result.page === 1;
  next.disabled = result.page === result.pages;
  if (pageList.options.length !== result.pages) {
    pageList.replaceChildren(...Array.from({ length: result.pages }, (_, index) =>
      new Option(`${index + 1} / ${result.pages}`, String(index + 1))));
  }
  pageList.value = String(result.page);
  pageList.disabled = result.pages <= 1;
  count.textContent = result.total.toLocaleString('de-DE') + ' Zeichen';
  grid.replaceChildren(...result.entries.map(entry => buildChoice(entry, selected)));
  if (!result.total) {
    const empty = document.createElement('p');
    empty.textContent = 'Kein Treffer. Versuche ein anderes Wort oder wähle alle Sammlungen.';
    grid.append(empty);
  }
  grid.scrollTop = 0;
}

export function openIconPicker({ kind, iconId, onSelect }) {
  const current = iconFor(kind, iconId);
  const dialog = buildDialog();
  const search = dialog.querySelector('input');
  const category = dialog.querySelector('.rw-icons-tools select');
  const controls = {
    grid: dialog.querySelector('.rw-icons-grid'), pageList: dialog.querySelector('[data-role="page"]'),
    previous: dialog.querySelector('[data-action="prev"]'), next: dialog.querySelector('[data-action="next"]'),
    count: dialog.querySelector('output')
  };
  category.add(new Option('Alle Sammlungen', ''));
  for (const { label, count } of iconCategories()) category.add(new Option(`${label} (${count})`, label));
  dialog.querySelector('footer img').src = current.src;
  dialog.querySelector('footer span').textContent = current.label;
  // Keep the reset available for imports referring to a no-longer-installed image.
  dialog.querySelector('footer button').disabled = !iconId;
  function show(page) {
    const result = iconPage({ kind, search: search.value, category: category.value, page });
    presentResults(controls, result, current.id);
  }
  search.addEventListener('input', () => show(1));
  category.addEventListener('change', () => show(1));
  controls.pageList.addEventListener('change', () => show(Number(controls.pageList.value)));
  controls.grid.addEventListener('error', event => {
    const option = event.target.closest('button[data-icon]');
    if (!option) return;
    option.disabled = true;
    option.textContent = option.title + ' · Bild fehlt';
  }, true);
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const { action, icon } = button.dataset;
    if (action === 'prev' || action === 'next') {
      show(Number(controls.pageList.value) + (action === 'next' ? 1 : -1));
      if (button.disabled) controls.pageList.focus();
    } else if (action === 'close') dialog.close();
    else if (icon || action === 'default') {
      dialog.close();
      onSelect(iconFor(kind, icon).id);
    }
  });
  // Native modal focus restoration precedes the close event, including Escape.
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  show(1);
  return dialog;
}
