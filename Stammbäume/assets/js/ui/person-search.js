import { escapeHtml } from './dom.js';

export function createPersonSearch({ form, search, describePerson, locatePerson }) {
  const input = form.querySelector('input[type="search"]');
  const results = form.querySelector('#search-results');
  const status = form.querySelector('#search-status');

  function closeResults() {
    if (results.hidden) return;
    results.hidden = true;
    results.replaceChildren();
    status.textContent = '';
  }

  function renderResults() {
    const query = input.value.trim();
    if (!query) {
      closeResults();
      return;
    }

    const matches = search(query);
    results.innerHTML = matches.length
      ? matches.map(person => `
          <button class="search-result" type="button" data-person-id="${escapeHtml(person.id)}">
            <strong>${escapeHtml(person.name)}</strong>
            <span>${escapeHtml(describePerson(person))}</span>
          </button>
        `).join('')
      : '<p class="search-result">Keine Person gefunden.</p>';
    results.hidden = false;
    status.textContent = matches.length ? `${matches.length} Treffer angezeigt.` : 'Keine Person gefunden.';
  }

  function refreshResults() {
    if (results.hidden) return;
    const active = form.ownerDocument.activeElement;
    const focusedId = results.contains(active) ? active.dataset.personId : '';
    renderResults();
    if (!focusedId) return;
    const replacement = [...results.querySelectorAll('button[data-person-id]')]
      .find(button => button.dataset.personId === focusedId);
    (replacement || input).focus({ preventScroll: true });
  }

  function selectResult(button) {
    const located = locatePerson(button.dataset.personId);
    if (located) {
      input.value = '';
      closeResults();
      return;
    }
    status.textContent = 'Die Person ist im Stammbaum derzeit nicht sichtbar.';
  }

  function onClick(event) {
    const button = event.target.closest('button[data-person-id]');
    if (button && results.contains(button)) selectResult(button);
  }

  function onSubmit(event) {
    event.preventDefault();
    if (results.hidden) return;
    const first = results.querySelector('button');
    if (first) selectResult(first);
  }

  function onKeydown(event) {
    const isNavigation = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    if (results.hidden && isNavigation && event.target === input) renderResults();
    if (results.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeResults();
      input.focus();
      return;
    }
    if (!isNavigation) return;

    const buttons = Array.from(results.querySelectorAll('button'));
    if (!buttons.length) return;
    event.preventDefault();
    const active = buttons.indexOf(event.target);
    const next = event.key === 'ArrowDown' ? active + 1 : active - 1;
    if (next < 0 && active === 0) input.focus();
    else buttons.at(next < 0 ? -1 : Math.min(next, buttons.length - 1)).focus();
  }

  function onFocusout(event) {
    if (event.relatedTarget && !form.contains(event.relatedTarget)) closeResults();
  }

  function onOutsideClick(event) {
    if (!form.contains(event.target)) closeResults();
  }

  return {
    init() {
      input.disabled = false;
      input.addEventListener('input', renderResults);
      form.addEventListener('click', onClick);
      form.addEventListener('focusout', onFocusout);
      form.addEventListener('keydown', onKeydown);
      form.addEventListener('submit', onSubmit);
      form.ownerDocument.addEventListener('click', onOutsideClick);
    },
    closeResults,
    refreshResults,
    destroy() {
      input.removeEventListener('input', renderResults);
      form.removeEventListener('click', onClick);
      form.removeEventListener('focusout', onFocusout);
      form.removeEventListener('keydown', onKeydown);
      form.removeEventListener('submit', onSubmit);
      form.ownerDocument.removeEventListener('click', onOutsideClick);
    }
  };
}
