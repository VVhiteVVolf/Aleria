import { escapeHtml as e } from '../../../Vorschau/shared/country-workbench/render.mjs';
import { categories } from './trade-model.mjs';
import { trades, freight, resourceIcon } from './resources.mjs';

const art = { karte: 'map', waren: 'bag', personen: 'people', wege: 'compass', fernwaren: 'coin' };
const summary = {
  karte: 'Ort wählen. Gestrichelte Zeichen zeigen typische Erzeugnisse oder Bedarf nach Ortstyp.',
  personen: 'Bezugswaren zeigen auch den Materialbedarf der Betriebe. Feste Lieferanten sind in den Einträgen genannt.',
  waren: 'Eine Ware kann zugleich aus dem Umland stammen und über Fernhandel eintreffen.',
  fernwaren: 'Nach Herkunft, Ware oder Händler suchen. „Mögliche Einfuhr“ kennzeichnet neue Handelsideen ohne bestätigte Lieferverbindung.',
  wege: 'Zufuhr und Absatz aus Sicht des Ortes. Die Reihenfolge nennt bekannte Stationen, Zwischenhalte können fehlen.'
};

export function book(profile) {
  const { name, region, population, crest, back, map, ledger } = profile;
  const tabs = Object.entries(categories).filter(([id]) => id === 'karte' || ledger[id].length)
    .map(([id, label]) => `<button type="button" data-tab="${id}">
      <img alt="" src="/AleriaAlmanach/public/assets/archive-handbook/werkzeuge/${art[id]}-v1.webp">
      ${label} ${ledger[id].length ? `<span>${ledger[id].length}</span>` : ''}</button>`).join('');
  return `<nav class="book-links">
      <a href="${e(back)}">← ${e(name)}</a>
      ${map ? `<a href="${e(map.url)}">${map.name.includes('Bannkreis') ? 'Bannkreiskarte' : e(map.name)}&nbsp;↗</a>` : ''}
    </nav>
    <div class="book-face">
      <header class="masthead">
        ${crest ? `<img src="${e(crest)}" alt="">` : ''}
        <div><small>Handelsübersicht${region ? ' · ' + e(region) : ''}</small>
        <h1>${e(name)}</h1></div>
        ${population ? `<div class="population"><small>Einwohner</small><strong>${e(population)}</strong></div>` : ''}
      </header>
      ${profile.id === 'gwynthor' ? `<details class="supply-panel">
        <summary>Versorgung · Überschuss & Mangel</summary>${market()}</details>` : localContext(profile)}
      <nav class="chapters" aria-label="Handelsbuch">${tabs}</nav>
      <section data-panel></section>
    </div>`;
}

function localContext({ craft, materials }) {
  const items = [['Gewerbe', craft], ['Ressourcen', materials]].filter(([, value]) => value);
  return items.length ? `<div class="market">${items.map(([label, text]) =>
    `<div><small>${label}</small>${e(text)}</div>`).join('')}</div>` : '';
}

function market() {
  const note = (label, ids) => `<div><small>${label}</small><div class="tags">${ids.map(([id, name]) =>
    `<button class="good" data-good="${id}">${resourceIcon(id)}${name}</button>`).join('')}</div></div>`;
  return `<div class="market">
    ${note('Reichlich vorhanden', [['fisch', 'Frischfisch'], ['stein', 'Baustein']])}
    ${note('Bedarf prüfen', [['getreide', 'Korn'], ['heu', 'Futter'], ['holz', 'Holz'], ['salz', 'Salz']])}
    <div><small>Überschuss & Mangel</small>Mariels Gabe verteilt übrige Lebensmittel. Stadtweiter Mangel ist nicht belegt. Für eine Bilanz fehlen Vorräte, Erntemengen und Verbrauch.</div>
  </div>`;
}

const option = (value, label, active) =>
  `<option value="${e(value)}"${value === active ? ' selected' : ''}>${e(label)}</option>`;

export function controls(ledger, { tab, group, good, query }) {
  const rows = ledger[tab];
  const types = [...new Set(rows.map(item => item.kind || item.mode || item.level))];
  const roles = tab === 'wege' ? freight : tab === 'waren' ? { ...trades, ...freight } : trades;
  const choices = Object.entries(roles).filter(([key]) => rows.some(row => row[key]?.length));
  const select = `<select name="group" aria-label="Gruppe oder Tätigkeit"><option value="">Alle Gruppen</option>
    ${tab === 'personen' && rows.some(actor => actor.logistics) ? option('logistics', 'Logistik & Fracht', group) : ''}
    ${types.map(value => option(value, value === 'Offen' ? 'Transportweg offen' : value, group)).join('')}
    ${choices.length ? `<optgroup label="Tätigkeit">${choices.map(([key, title]) => option(key, title, group)).join('')}</optgroup>` : ''}
  </select>`;
  const goods = ledger.waren.filter(good => tab !== 'fernwaren' || good.foreign.length).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  if (tab === 'karte' && rows.length === 1 && !Number.isFinite(rows[0].x)) return '';
  return `<div class="filters" role="search" aria-label="${categories[tab]} durchsuchen">
    <input type="search" name="query" placeholder="${categories[tab]} durchsuchen …" aria-label="Suche in ${categories[tab]}" value="${e(query)}">
    ${goods.length ? `<select name="good" aria-label="Ware"><option value="">Alle Waren</option>${goods.map(row => option(row.id, row.name, good)).join('')}</select>` : ''}
    ${select}
    <button type="button" class="reset" data-reset>Zurücksetzen</button>
    </div><div class="caption"><span>${summary[tab]}</span><output data-count></output></div>`;
}

export function mapView(rows, selected, map) {
  const picker = rows.length > 1 ? `<select class="site-picker" aria-label="Handelsort" name="site">
    ${rows.map(site => option(site.id, site.name, selected)).join('')}</select>` : '';
  return `<div class="location${map ? ' mapped' : ''}">
    ${map ? '<div data-atlas></div>' : ''}
    <div class="location-info">${picker}<div data-info aria-live="polite"></div></div>
  </div>`;
}