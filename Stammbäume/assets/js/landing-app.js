import { PORTRAIT_PLACEHOLDERS, resolvePortraitSource } from './config/portrait-placeholders.js';
import {
  loadProjectBrowsingCatalog,
  loadProjectLandingFacts,
  PROJECT_FAMILY_LANDING_ID
} from './modules/family-registry/project-browsing-catalog.js';
import { createFamilyViewLink } from './services/family-links.js';
import { sampleLandingEntries } from './services/landing-trivia.js';
import { escapeHtml } from './ui/dom.js';
import { renderRecentFamilies } from './ui/landing-recent-families-view.js';

async function loadLandingFacts(factFiles) {
  if (!factFiles) return [];
  const facts = await loadProjectLandingFacts(Math.floor(Math.random() * factFiles));
  if (facts) return facts;
  const [{ listFamilyRecords }, { collectHouseFacts }] = await Promise.all([
    import('./services/family-library.js?v=20261104-content-lore-v1'),
    import('./services/dashboard-facts.js')
  ]);
  return listFamilyRecords().flatMap(collectHouseFacts);
}

async function loadLandingSelection() {
  const catalog = await loadProjectBrowsingCatalog(PROJECT_FAMILY_LANDING_ID);
  if (catalog) return {
    houses: sampleLandingEntries(catalog.houses, 4),
    recentFamilies: catalog.recentFamilies,
    facts: loadLandingFacts(catalog.factFiles),
    biographies: sampleLandingEntries(catalog.biographies, 3)
  };
  const [{ listFamilyRecords }, { sampleLocalLandingRecords }, { getRegisteredFamily }] = await Promise.all([
    import('./services/family-library.js?v=20261104-content-lore-v1'),
    import('./services/landing-catalog-projection.js'),
    import('./modules/family-registry/project-registry-source.js')
  ]);
  return sampleLocalLandingRecords(listFamilyRecords(), {
    isLocalOnly: record => record.source === 'local' && !getRegisteredFamily(record.id)
  });
}

function renderTriviaCard(record) {
  const emblem = record.emblem || PORTRAIT_PLACEHOLDERS.crest;
  return `
    <a class="landing-trivia-card" href="${escapeHtml(createFamilyViewLink(record.id))}">
      <div class="landing-trivia-card-header">
        <img class="landing-trivia-emblem" src="${escapeHtml(emblem)}" alt="Wappen von ${escapeHtml(record.title)}">
        <h3>${escapeHtml(record.title)}</h3>
      </div>
      ${record.blurb ? `<p class="landing-trivia-blurb">${escapeHtml(record.blurb)}</p>` : ''}
    </a>
  `;
}

function renderSpotlight(fact) {
  const text = document.getElementById('landing-spotlight-text');
  const source = document.getElementById('landing-spotlight-source');
  text.textContent = fact.text;
  source.textContent = fact.houseTitle;
  source.href = createFamilyViewLink(fact.houseId);
}

function initSpotlight(facts) {
  if (!facts.length) return;
  const entries = sampleLandingEntries(facts);
  const nextButton = document.getElementById('landing-spotlight-next');
  let index = 0;
  renderSpotlight(entries[index]);
  document.getElementById('landing-spotlight').hidden = false;
  nextButton.hidden = entries.length <= 1;
  nextButton.addEventListener('click', () => {
    index = (index + 1) % entries.length;
    renderSpotlight(entries[index]);
  });
}

function renderBioCard(preview) {
  const portrait = resolvePortraitSource(preview);
  const fallback = resolvePortraitSource({ ...preview, portrait: '' });
  const fallbackAttribute = portrait === fallback ? '' : ` data-portrait-fallback="${escapeHtml(fallback)}"`;
  return `
    <a class="landing-bio-card" href="${escapeHtml(createFamilyViewLink(preview.houseId, preview.personId))}">
      <img class="landing-bio-portrait" src="${escapeHtml(portrait)}" width="56" height="70" alt=""${fallbackAttribute}>
      <div>
        <h3>${escapeHtml(preview.personName)}</h3>
        <p>${escapeHtml(preview.excerpt)}</p>
        <p class="landing-bio-house">${escapeHtml(preview.houseTitle)}</p>
      </div>
    </a>
  `;
}

function initBioPreviews(previews) {
  const bioGrid = document.getElementById('landing-bio-grid');
  bioGrid.addEventListener('error', event => {
    const portrait = event.target;
    const fallback = portrait.dataset?.portraitFallback;
    if (!fallback) return;
    delete portrait.dataset.portraitFallback;
    portrait.src = fallback;
  }, true);
  bioGrid.innerHTML = previews.length
    ? previews.map(renderBioCard).join('')
    : '<p class="landing-bio-empty">Noch keine ausgearbeiteten Biografien — leg in der Stammbaum-Werkstatt die erste Personenakte an.</p>';
}

const grid = document.getElementById('landing-trivia-grid');
const empty = document.getElementById('landing-trivia-empty');
const { houses, recentFamilies, facts, biographies } = await loadLandingSelection();

if (!houses.length) {
  empty.hidden = false;
} else {
  grid.innerHTML = houses.map(renderTriviaCard).join('');
}

void Promise.resolve(facts).then(initSpotlight);
renderRecentFamilies(document.getElementById('landing-recent'), recentFamilies);
initBioPreviews(biographies);
