import { html, groupPortrait } from './group-landing-markup.js';

export const LANDING_FOLIO_COVER = '/AleriaAlmanach/assets/landing-folio/aleria-paths-cover-v1.webp';

const folioSigns = Object.freeze({
  compass: 'compass', people: 'people', book: 'book', map: 'map',
  feather: 'quill', pack: 'bag', clock: 'clock', arrow: 'arrow'
});

export function landingFolioIcon(name) {
  const sign = Object.hasOwn(folioSigns, name) ? folioSigns[name] : 'compass';
  return `<span class="landing-folio-icon" data-folio-sign="${sign}" aria-hidden="true"></span>`;
}

export function renderLandingFolioHeader(data, { title = '', subtitle = '', symbol = '', group = false, clock = '', actions = '', location = '', status = '' } = {}) {
  const heading = data.title || title;
  const introduction = data.subtitle || subtitle;
  const crest = data.bannerImage || symbol;
  return `<header class="landing-folio-hero">
    ${groupPortrait(data.coverImage || LANDING_FOLIO_COVER, '', 'landing-folio-cover')}
    <div class="landing-folio-hero-shade" aria-hidden="true"></div>
    <div class="landing-folio-title">
      <span class="landing-folio-kicker">${landingFolioIcon('compass')} Aleria <i></i> ${group ? 'Eine gemeinsame Geschichte' : 'Wege & Geschichten'}</span>
      <h2>${html(heading)}</h2>
      ${introduction ? `<p>${html(introduction)}</p>` : '<p>Von gemeinsamen Wegen und Geschichten, die bleiben.</p>'}
      ${location || status ? `<div class="landing-folio-trail">${landingFolioIcon('map')}<span>${html([location, status].filter(Boolean).join(' · '))}</span></div>` : ''}
      ${crest ? `<div class="landing-folio-seal">${groupPortrait(crest, heading, 'group-crest')}<span>${group ? 'Das Buch unserer Gefährten' : 'Ein neues Kapitel beginnt'}</span></div>` : ''}
    </div>
    ${clock ? `<aside class="landing-folio-clock"><span class="landing-folio-clock-icon">${landingFolioIcon('clock')}</span><div data-group-region="clock">${clock}</div></aside>` : ''}
    ${actions ? `<div class="landing-folio-hero-actions">${actions}</div>` : ''}
    <span class="landing-folio-hero-corner" aria-hidden="true"></span>
  </header>`;
}

export function renderLandingFolioIndex() {
  return `<nav class="landing-folio-index" aria-label="Im Abenteuerfolio">
    ${[['members', 'people', 'Die Gefährten'], ['adventures', 'book', 'Unsere Abenteuer'], ['map', 'map', 'Weg & Welt'], ['notes', 'feather', 'Die Chronik']].map(([key, icon, label], index) => `<button type="button" data-landing-action="jump-section" data-landing-section-target="${key}"><small>0${index + 1}</small>${landingFolioIcon(icon)}<span>${label}</span></button>`).join('')}
  </nav>`;
}
