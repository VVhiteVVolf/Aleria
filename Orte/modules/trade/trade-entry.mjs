import { hasTradePage, mapPlaceId, tradeUrl } from './trade-links.mjs';

const links = document.querySelectorAll('[data-trade-entry]');
if (links.length) {
  function showLinks(entry, place) {
    for (const link of links) {
      link.hidden = !hasTradePage(entry, place);
      if (link.hidden) continue;
      link.href = tradeUrl(entry.id);
      link.setAttribute('aria-label', `Handelsübersicht von ${place.name || entry.name} öffnen`);
    }
  }
  document.addEventListener('aleria:orte:data-ready', ({ detail }) => showLinks(detail.entry, detail.data));
  if (window.ORT_DATA) showLinks(window.ORTE_CONFIG?.registryEntry, window.ORT_DATA);
}

const template = document.querySelector('[data-trade-map-entry]');
const id = mapPlaceId(window.KARTO_SELECTED_MAP);
if (template && id && window.self === window.top) {
  const link = template.content.firstElementChild.cloneNode(true);
  link.href = tradeUrl(id);
  template.replaceWith(link);
}