import { readRows, rowSizes, visiblePosts } from './row-layout.mjs';

export function showRowDialog(dialog, show, draft, save) {
  const visible = visiblePosts(draft);
  const example = readRows(visible).map(r => r.posts.length).join(' ');
  const total = draft.posts.length;
  show('Reihen einteilen', `<label>Karten pro Reihe
    <input autofocus name="pattern" value="${example}" required autocomplete="off" placeholder="2 1 4 8">
    </label><p>Jede Zahl beginnt eine neue Reihe. Bei <b>2 1 4 8</b> stehen oben zwei Karten, darunter eine, dann vier und danach acht. Die letzte Zahl gilt auch für weitere Reihen.</p>
    <label class="inline"><input name="allPosts" type="checkbox" ${visible.length === total ? 'disabled' : ''}>
    Alle ${total} Posten aufklappen und einteilen</label>
    <div class="row-example" aria-live="polite"></div>
    <p>Die Reihenfolge folgt der aktuellen Ausrichtung. Die Befehlskette bleibt erhalten.</p>`,
    'Anordnen', form => save(form.elements.pattern.value, form.elements.allPosts.checked));
  const form = dialog.querySelector('form');
  const summary = form.querySelector('.row-example');
  function preview() {
    const count = form.elements.allPosts.checked ? total : visible.length;
    try {
      const sizes = rowSizes(form.elements.pattern.value, count);
      const samples = sizes.slice(0, 6).map(n =>
        `<div>${'<i></i>'.repeat(Math.min(n, 12))}${n > 12 ? ' +' + (n - 12) : ''}</div>`);
      summary.innerHTML = `<strong>${count} Karten · ${sizes.length} ${sizes.length === 1 ? 'Reihe' : 'Reihen'}</strong>
        ${samples.join('')}${sizes.length > 6 ? '…' : ''}`;
    } catch (reason) { summary.textContent = reason.message; }
  }
  form.addEventListener('input', preview);
  preview();
  form.elements.pattern.select();
}
