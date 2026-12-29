import { escapeHtml as e } from '../../../Vorschau/shared/country-workbench/render.mjs';
import { resources, trades, freight, resourceIcon } from './resources.mjs';

const familyArt = { Familie: 'people', Gilde: 'coin', Adel: 'crown', Betrieb: 'bag' };

function source(row) {
  if (!row.source) return '';
  const label = e(row.source);
  return `<footer>${row.href ? `<a href="${e(row.href)}">${label} ↗</a>` : label}</footer>`;
}

function goods(row, fields) {
  return Object.entries(fields).map(([field, label]) => {
    if (!row[field]?.length) return '';
    const buttons = row[field].map(id =>
      `<button type="button" class="good" data-good="${id}">${resourceIcon(id)}${e(resources[id])}</button>`).join('');
    return `<div class="trade-line"><b>${label}</b><div class="tags">${buttons}</div></div>`;
  }).join('');
}

function relation(tab, item, label = item.name) {
  return `<button class="relation" data-related="${tab}" data-id="${e(item.id)}">${e(label)}</button>`;
}

function names(values, records, tab) {
  if (!values?.length) return '';
  return `<div class="names">${values.map(name => {
    const item = records.find(record => record.name === name);
    return item ? relation(tab, item) : e(name);
  }).join(' · ')}</div>`;
}

export function siteCard(site, ledger) {
  return `<article class="trade-card">
    <small>${e(site.kind)}</small><h2>${e(site.name)}</h2>
    ${names(site.actors, ledger.personen, 'personen')}
    <p>${e(site.detail)}</p>${goods(site, trades)}${source(site)}
  </article>`;
}

function actorCard(actor, ledger) {
  const image = actor.image || `/AleriaAlmanach/public/assets/archive-handbook/werkzeuge/${familyArt[actor.kind]}-v1.webp`;
  const related = ledger.karte.filter(site => site.actors?.includes(actor.name)).map(site => site.name);
  return `<article class="trade-card" id="${e(actor.id)}">
    <header><img class="portrait" loading="lazy" src="${e(image)}" alt="">
    <div><small>${e(actor.kind)}</small><h2>${e(actor.name)}</h2></div></header>
    ${actor.role ? `<strong>${e(actor.role)}</strong>` : ''}
    ${names([...new Set([...(actor.sites || []), ...related])], ledger.karte, 'karte')}
    <p>${e(actor.detail)}</p>${goods(actor, trades)}${source(actor)}
  </article>`;
}

function routeCard(row, ledger) {
  const steps = row.waypoints.map(name => `<li>${e(name)}</li>`).join('');
  return `<article class="trade-card" id="${e(row.id)}">
    <small>${row.mode === 'Offen' ? 'Transportweg offen' : e(row.mode) + 'weg'}</small>
    <h2>${e(row.name)}</h2><strong>${e(row.partner)}</strong>
    <ol class="waypoints">${steps}</ol>
    ${names(row.actors, ledger.personen, 'personen')}
    ${goods(row, freight)}<p>${e(row.detail)}</p>
    ${row.open ? `<p class="open"><b>Offen</b> · ${e(row.open)}</p>` : ''}${source(row)}
  </article>`;
}

function foreignCard(row) {
  const links = [row.supplier && relation('personen', row.supplier), row.connection && relation('wege', row.connection)];
  return `<article class="trade-card" id="${e(row.id)}">
    <header>${resourceIcon(row.resource)}<div><small>${e(row.kind)}</small><h2>${e(row.name)}</h2></div></header>
    <strong>${e(row.origin)}</strong><p>${e(row.detail)}</p>
    <footer>${[...links.filter(Boolean), `<button class="relation" data-good="${row.resource}">Zur Warenübersicht</button>`].join(' · ')}</footer>
  </article>`;
}

function goodsCard(good, ledger) {
  const lines = Object.entries({ ...trades, ...freight }).map(([key, title]) => {
    const list = good[key];
    if (!list.length) return '';
    if (['typical', 'typicalNeeds'].includes(key) && list.length > 3) {
      const count = list.filter(item => ledger.karte.includes(item)).length;
      return `<div class="trade-line"><b>${title}</b><button class="relation" data-places="${key}" data-resource="${good.id}">${count} Orte auf der Karte ansehen</button></div>`;
    }
    const links = list.map(item => relation(ledger.karte.includes(item) ? 'karte' :
      ledger.personen.includes(item) ? 'personen' : 'wege', item)).join(' · ');
    return `<div class="trade-line"><b>${title}</b>${links}</div>`;
  }).join('');
  const foreign = good.foreign.map(row => relation('fernwaren', row, row.origin + ' · ' + row.kind));
  return `<article class="trade-card" id="${e(good.id)}">
    <header>${resourceIcon(good.id)}<div><small>${e(good.level)}</small><h2>${e(good.name)}</h2></div></header>
    ${good.detail ? `<p>${e(good.detail)}</p>` : ''}${lines}
    ${foreign.length ? `<div class="trade-line"><b>Fernwaren</b>${foreign.join(' · ')}</div>` : ''}${source(good)}
  </article>`;
}

export function renderCards(rows, ledger, tab) {
  const card = { personen: actorCard, waren: goodsCard, wege: routeCard, fernwaren: foreignCard }[tab];
  return `<div class="trade-grid">${rows.map(row => card(row, ledger)).join('')}</div>`;
}