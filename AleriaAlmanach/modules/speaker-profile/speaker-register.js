import { escapeCombatMarkup as e } from '../combat-status/combat-status-view.js';

function renderEntry({ key, name, icon, subtitle, badge, description, facts = [], unavailable }) {
  const rows = facts.filter(row => ['number', 'string'].includes(typeof row.value) && row.value !== '').map(({ label, value }) =>
    `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('');
  return `<details class="speaker-entry" data-profile-details-key="${e(key)}"${unavailable ? ' data-unavailable' : ''}>
    <summary>
      <span class="speaker-entry-art" aria-hidden="true">${icon}</span>
      <span class="speaker-entry-title"><strong>${e(name)}</strong><small>${e(subtitle)}</small></span>
      ${badge ? `<span class="speaker-entry-badge">${e(badge)}</span>` : ''}
    </summary>
    <div class="speaker-entry-body">
      ${description ? `<p>${e(description)}</p>` : ''}
      ${rows ? `<dl>${rows}</dl>` : ''}
    </div>
  </details>`;
}

export function renderRegister({ query, label, placeholder, empty, groups }) {
  if (!groups.some(group => group.entries.length)) return `<p class="speaker-empty">${e(empty)}</p>`;
  const populated = groups.filter(group => group.entries.length);
  const sections = populated.map(({ title, entries }) =>
    `<section class="speaker-group" data-speaker-group="${e(title)}">
      <h4>${e(title)} <span>${entries.length}</span></h4>
      <div class="speaker-entries">${entries.map(renderEntry).join('')}</div>
    </section>`).join('');
  return `<div class="speaker-register">
    <div class="speaker-search">
      <input type="search" data-speaker-search aria-label="${e(label)}" placeholder="${e(placeholder)}" value="${e(query)}" autocomplete="off">
      ${populated.length > 1 ? `<select data-speaker-filter aria-label="Gruppe auswählen">
        <option value="">Alle Gruppen</option>
        ${populated.map(({ title }) => `<option value="${e(title)}">${e(title)}</option>`).join('')}
      </select>` : ''}
      <span role="status" data-speaker-results></span>
    </div>
    ${sections}
    <p class="speaker-empty" hidden>Keine passenden Einträge gefunden.</p>
  </div>`;
}

const normalize = text => text.toLocaleLowerCase('de').normalize('NFD').replace(/\p{M}/gu, '');

export function filterRegister(body, state) {
  const register = body.querySelector('.speaker-register');
  if (!register) return;
  const filter = register.querySelector('[data-speaker-filter]');
  if (filter) {
    filter.value = state.group;
    if (filter.selectedIndex < 0) filter.selectedIndex = 0;
  }
  const selected = filter?.value;
  const terms = normalize(state.query.trim()).split(/\s+/).filter(Boolean);
  let total = 0, visible = 0;
  for (const group of register.querySelectorAll('.speaker-group')) {
    const title = group.dataset.speakerGroup;
    let count = 0;
    for (const entry of group.querySelectorAll('.speaker-entry')) {
      const match = terms.length ? normalize(title + ' ' + entry.textContent) : '';
      entry.hidden = (selected && title !== selected) || !terms.every(term => match.includes(term));
      if (!entry.hidden) count++;
      total++;
    }
    group.hidden = !count;
    group.classList.toggle('has-single-entry', count === 1);
    group.querySelector('h4 span').textContent = count;
    visible += count;
  }
  register.querySelector('[data-speaker-results]').textContent = terms.length || selected
    ? `${visible} von ${total}` : `${total} ${total === 1 ? 'Eintrag' : 'Einträge'}`;
  register.querySelector('.speaker-empty').hidden = visible > 0;
}
