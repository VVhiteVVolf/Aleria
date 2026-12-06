import { PORTRAIT_PLACEHOLDERS } from '../config/portrait-placeholders.js';
import { createFamilyViewLink } from '../services/family-links.js';
import { escapeHtml } from './dom.js';

const formatDate = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'long',
  timeZone: 'Europe/Berlin'
});

function renderRecentFamily({ id, title, emblem, blurb, place, date, kind }) {
  const dateLabel = formatDate.format(new Date(date));
  return `
    <li class="landing-recent-item">
      <a class="landing-recent-card" href="${escapeHtml(createFamilyViewLink(id))}">
        <p class="landing-recent-date">${kind === 'local' ? 'Lokal gespeichert · ' : ''}<time datetime="${escapeHtml(date)}">${escapeHtml(dateLabel)}</time></p>
        <div class="landing-recent-heading">
          <img class="landing-trivia-emblem" src="${escapeHtml(emblem || PORTRAIT_PLACEHOLDERS.crest)}" width="47" height="47" alt="">
          <h3>${escapeHtml(title)}</h3>
        </div>
        ${place ? `<p class="landing-recent-place">${escapeHtml(place)}</p>` : ''}
        ${blurb ? `<p class="landing-recent-blurb">${escapeHtml(blurb)}</p>` : ''}
      </a>
    </li>`;
}

export function renderRecentFamilies(section, families) {
  section.hidden = !families.length;
  section.querySelector('.landing-recent-grid').innerHTML = families.map(renderRecentFamily).join('');
}
