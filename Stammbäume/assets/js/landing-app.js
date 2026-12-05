import { PORTRAIT_PLACEHOLDERS, resolvePortraitSource } from './config/portrait-placeholders.js';
import {
  loadProjectBrowsingCatalog,
  loadProjectLandingFacts,
  PROJECT_FAMILY_LANDING_ID
} from './modules/family-registry/project-browsing-catalog.js';
import { isAleriaGptAvailable, requestAleriaGptSuggestion } from './services/aleria-gpt-bridge.js';
import { createFamilyViewLink } from './services/family-links.js';
import { buildLandingTriviaPrompt } from './services/landing-trivia.js';
import { escapeHtml } from './ui/dom.js';

function takeRandomSample(entries, count) {
  const pool = [...entries];
  const sample = [];
  while (pool.length && sample.length < count) {
    const index = Math.floor(Math.random() * pool.length);
    sample.push(pool.splice(index, 1)[0]);
  }
  return sample;
}

async function sampleLandingFacts(factFiles) {
  if (!factFiles) return [];
  const facts = await loadProjectLandingFacts(Math.floor(Math.random() * factFiles));
  if (facts) return takeRandomSample(facts, 6);
  const [{ listFamilyRecords }, { pickFactSample }] = await Promise.all([
    import('./services/family-library.js?v=20261104-content-lore-v1'),
    import('./services/dashboard-facts.js')
  ]);
  return pickFactSample(listFamilyRecords(), { count: 6 });
}

async function loadLandingSelection() {
  const catalog = await loadProjectBrowsingCatalog(PROJECT_FAMILY_LANDING_ID);
  if (catalog) return {
    houses: takeRandomSample(catalog.houses, 4),
    facts: sampleLandingFacts(catalog.factFiles),
    biographies: takeRandomSample(catalog.biographies, 3)
  };
  const [{ listFamilyRecords }, { sampleLocalLandingRecords }] = await Promise.all([
    import('./services/family-library.js?v=20261104-content-lore-v1'),
    import('./services/landing-catalog-projection.js')
  ]);
  return sampleLocalLandingRecords(listFamilyRecords());
}

function renderTriviaCard(record) {
  const emblem = record.emblem || PORTRAIT_PLACEHOLDERS.crest;
  return `
    <a class="landing-trivia-card" href="${escapeHtml(createFamilyViewLink(record.id))}" data-trivia-id="${escapeHtml(record.id)}">
      <div class="landing-trivia-card-header">
        <img class="landing-trivia-emblem" src="${escapeHtml(emblem)}" alt="Wappen von ${escapeHtml(record.title)}">
        <h3>${escapeHtml(record.title)}</h3>
      </div>
      <p class="landing-trivia-blurb" data-ai-enhanced="false">${escapeHtml(record.blurb)}</p>
    </a>
  `;
}

async function enhanceCardWithAi(record, grid) {
  if (!isAleriaGptAvailable(window)) return;
  const prompt = buildLandingTriviaPrompt(record);
  const result = await requestAleriaGptSuggestion(prompt, { runtime: window });
  if (!result.ok) return;
  const blurbNode = grid.querySelector(`[data-trivia-id="${CSS.escape(record.id)}"] .landing-trivia-blurb`);
  if (!blurbNode) return;
  blurbNode.textContent = result.text;
  blurbNode.dataset.aiEnhanced = 'true';
}

function renderSpotlight(fact) {
  const section = document.getElementById('landing-spotlight');
  const eyebrow = document.getElementById('landing-spotlight-eyebrow');
  const text = document.getElementById('landing-spotlight-text');
  const source = document.getElementById('landing-spotlight-source');
  if (!fact) {
    section.hidden = true;
    return;
  }
  section.hidden = false;
  const isArchive = fact.flavor === 'archive';
  eyebrow.textContent = isArchive ? 'Aus den Aufzeichnungen' : 'Wusstest du schon?';
  text.textContent = isArchive ? `„${fact.text}“` : fact.text;
  if (fact.houseTitle) {
    const label = isArchive && fact.source && fact.source !== fact.houseTitle
      ? `${fact.source} · ${fact.houseTitle}`
      : fact.houseTitle;
    source.hidden = false;
    source.textContent = `— ${label}`;
  } else {
    source.hidden = true;
  }
}

function initSpotlight(facts) {
  const nextButton = document.getElementById('landing-spotlight-next');
  if (!facts.length) {
    renderSpotlight(null);
    return;
  }
  let index = 0;
  renderSpotlight(facts[index]);
  nextButton.hidden = facts.length <= 1;
  nextButton.addEventListener('click', () => {
    index = (index + 1) % facts.length;
    renderSpotlight(facts[index]);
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
const { houses, facts, biographies } = await loadLandingSelection();

if (!houses.length) {
  empty.hidden = false;
} else {
  grid.innerHTML = houses.map(renderTriviaCard).join('');
  houses.forEach(record => {
    void enhanceCardWithAi(record, grid);
  });
}

void Promise.resolve(facts).then(initSpotlight);
initBioPreviews(biographies);
