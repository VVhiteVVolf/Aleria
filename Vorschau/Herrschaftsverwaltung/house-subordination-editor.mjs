import { normalizePersonName } from '../../js/world-identity/person-identity.js';
import { escapeHtml as e } from '../shared/country-workbench/render.mjs';

const liegeLabel = name => name || 'Ohne Lehnsherrn';
const compare = new Intl.Collator('de');
const namePrefix = /^(?:haus|familie|clan|sept)(?: |$)/u;

function renderChoice({ id, name, countyName }, selected) {
  return `<li><label class="house-subordination-choice">
    <input type="radio" name="house" value="${e(id)}" ${id === selected ? 'checked' : ''}>
    <span><strong>${e(name)}</strong><small>${e(countyName)}</small></span>
  </label></li>`;
}

function renderPlan(change) {
  return `<li data-house-subordination="${e(change.houseId)}">
    <div><strong>${e(change.houseName)}</strong><small>${e(liegeLabel(change.previousLiegeName))} → ${e(change.liegeName)}</small></div>
    <button type="button" data-action="remove-house-subordination" aria-label="${e(`Zuordnung für ${change.houseName} zurücknehmen`)}">Zurücknehmen</button>
  </li>`;
}

export function bindHouseSubordination(panel, dialog, { houses, counties, state, notify, onChange }) {
  const choices = houses.map(house => {
    const countyName = counties.get(house.countyId)?.name || '';
    return { ...house, countyName, nameKey: normalizePersonName(house.name).replace(namePrefix, ''),
      searchable: normalizePersonName(`${house.name} ${house.id} ${countyName}`) };
  });
  const opener = panel.querySelector('[data-action="open-house-subordination"]');
  const plans = panel.querySelector('[data-role="subordination-plans"]');
  const planList = plans.querySelector('ul');
  const form = dialog.querySelector('form');
  const { query } = form.elements;
  const role = name => dialog.querySelector(`[data-role="subordination-${name}"]`);
  const target = role('target');
  const current = role('current');
  const details = role('details');
  const selection = role('selection');
  const source = role('source');
  const sourceName = source.querySelector('strong');
  const note = role('note');
  const results = role('results');
  const status = role('search-status');
  const error = role('error');
  const apply = form.querySelector('button[type="submit"]');
  let scopeId;
  let liege;
  let selected = '';

  function showSelection() {
    const change = state.houseSubordination(selected);
    const alreadyAssigned = change?.liegeId === liege.id;
    selection.hidden = details.hidden = !change;
    selection.textContent = change?.houseName ?? '';
    current.textContent = liegeLabel(change?.liegeName);
    source.hidden = change?.liegeId === change?.previousLiegeId;
    sourceName.textContent = liegeLabel(change?.previousLiegeName);
    note.textContent = alreadyAssigned ? 'Dieses Haus ist hier bereits untergeordnet.' : '';
    note.hidden = !alreadyAssigned;
    apply.disabled = !change || alreadyAssigned;
    error.textContent = '';
  }

  function filterChoices() {
    const search = normalizePersonName(query.value);
    const nameSearch = search.replace(namePrefix, '');
    const words = (nameSearch || search).split(' ').filter(Boolean);
    const matches = choices.filter(entry => entry.id !== liege.id && words.every(word => entry.searchable.includes(word)));
    const startsWithSearch = entry => Number(entry.nameKey.startsWith(nameSearch));
    const isLocal = entry => Number(entry.countyId === liege.countyId);
    matches.sort((a, b) => startsWithSearch(b) - startsWithSearch(a)
      || isLocal(b) - isLocal(a) || compare.compare(a.name, b.name));
    if (!matches.some(entry => entry.id === selected)) selected = '';
    results.innerHTML = matches.map(entry => renderChoice(entry, selected)).join('');
    results.scrollTop = 0;
    results.hidden = !matches.length;
    status.textContent = matches.length ? `${matches.length} Treffer` : 'Keine passenden Häuser oder Familien gefunden.';
    showSelection();
  }

  function reportChange(message) {
    onChange();
    notify(message);
  }

  opener.addEventListener('click', () => {
    query.value = selected = '';
    target.textContent = liege.name;
    filterChoices();
    dialog.showModal();
    query.focus();
  });
  query.addEventListener('input', filterChoices);
  query.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    (results.querySelector('input:checked') || results.querySelector('input'))?.focus();
  });
  results.addEventListener('change', event => {
    selected = event.target.value;
    showSelection();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (apply.disabled) return;
    const { houseName } = state.houseSubordination(selected);
    try {
      if (state.setHouseSubordination(scopeId, selected)) {
        reportChange(`${houseName} wird im Entwurf ${liege.name} untergeordnet.`);
      }
      dialog.close();
    } catch (problem) {
      error.textContent = problem.message;
    }
  });
  form.querySelector('[data-action="cancel-house-subordination"]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open && !panel.hidden) opener.focus({ preventScroll: true });
  });
  planList.addEventListener('click', event => {
    const button = event.target.closest('[data-action="remove-house-subordination"]');
    if (!button) return;
    const { houseSubordination: id } = button.closest('[data-house-subordination]').dataset;
    const { houseName } = state.houseSubordination(id);
    try {
      if (state.removeHouseSubordination(scopeId, id)) {
        reportChange(`Die geplante Zuordnung für ${houseName} wurde zurückgenommen.`);
        opener.focus({ preventScroll: true });
      }
    } catch (problem) {
      notify(problem.message);
    }
  });

  return {
    render(id) {
      scopeId = id;
      liege = state.subordinationLiege(id);
      panel.hidden = !liege;
      const changes = liege ? state.houseSubordinations(id) : [];
      planList.innerHTML = changes.map(renderPlan).join('');
      plans.hidden = changes.length === 0;
    },
  };
}
