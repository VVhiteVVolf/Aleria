import { escapeHtml as e } from '../shared/country-workbench/render.mjs';

function preparationCard(entry) {
  const scopes = entry.scopeLinks?.map(link => `<li><a href="./${e(entry.folder)}/index.html?haus=${encodeURIComponent(link.id)}">${e(link.name)} ↗</a></li>`).join('');
  const action = entry.group === 'archive' ? 'Früheren Entwurf öffnen' : 'Werkstatt öffnen';
  return `<article class="preparation-card" data-preparation="${e(entry.id)}">
    <a class="preparation-card-link" href="${e(entry.href)}">
      <figure><img src="${e(entry.image)}" alt="" width="110" height="110" loading="lazy" decoding="async"></figure>
      <div class="preparation-card-copy">
        <p class="preparation-kind">${e(entry.kind)}</p>
        <h3>${e(entry.name)}</h3>
        ${entry.summary ? `<p>${e(entry.summary)}</p>` : ''}
        <span class="preparation-open">${e(action)} <span aria-hidden="true">↗</span></span>
      </div>
    </a>
    ${scopes ? `<ul class="preparation-scope-links" aria-label="Direkteinstiege">${scopes}</ul>` : ''}
  </article>`;
}

export function renderPreparationSections(groups, entries) {
  return groups.map(group => {
    const matching = entries.filter(entry => entry.group === group.id);
    if (!matching.length) return '';
    return `<section class="preparation-section" id="${e(group.id)}">
      <h2>${e(group.title)}</h2>
      ${group.description ? `<p class="preparation-section-intro">${e(group.description)}</p>` : ''}
      <div class="preparation-grid">${matching.map(preparationCard).join('')}</div>
    </section>`;
  }).join('');
}

export function renderOverview(groups, entries) {
  return `<a class="overview-skip" href="#vorbereitungen">Zu den Vorbereitungen</a>
    <main class="overview-volume">
      <header class="overview-masthead">
        <nav class="overview-path" aria-label="Aleria">
          <a href="../AleriaAlmanach/AleriaAlmanach.html">← Aleria Almanach</a>
          <a href="../Kontinente/index.html">Kontinentatlas ↗</a>
        </nav>
        <div class="overview-hero">
          <div><h1>Alerias Vorbereitungen</h1><p>Entwurfswerkstatt, Ländervorbereitungen und Herrschaftsplanung.</p></div>
          <p class="overview-total"><strong>${entries.length}</strong><span>Vorbereitungsseiten</span></p>
        </div>
      </header>
      <div class="overview-ledger">
        <section class="overview-search" id="vorbereitungen" aria-label="Vorbereitungen suchen">
          <label for="preparation-search">Eine Werkstatt finden</label>
          <div class="overview-search-row">
            <input id="preparation-search" type="search" autocomplete="off" placeholder="Name oder Thema …" data-role="search">
            <button type="button" data-action="clear-search" disabled>Leeren</button>
          </div>
          <div class="overview-filters" role="group" aria-label="Bereich filtern">
            <button type="button" data-group="all" aria-pressed="true">Alle</button>
            ${groups.map(group => `<button type="button" data-group="${e(group.id)}" aria-pressed="false">${e(group.label)}</button>`).join('')}
          </div>
          <p class="overview-result" data-role="result-count" role="status" hidden></p>
        </section>
        <div data-role="preparation-sections">${renderPreparationSections(groups, entries)}</div>
        <p class="overview-empty" data-role="empty" hidden>Keine Vorbereitung passt zu dieser Suche.</p>
      </div>
    </main>`;
}
