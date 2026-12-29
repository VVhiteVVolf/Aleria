const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

// The compact single link remains the navigation below country level.
export function territoryNavigationMarkup(links, label = 'Untergeordnete Herrschaften') {
  return `<nav class="territory-navigation" aria-label="${escape(label)}">${links.map(territory => `
  <a class="territory-navigation-card" href="${escape(territory.href)}"${territory.id ? ` data-territory-id="${escape(territory.id)}"` : ''}>
    ${territory.imageSrc ? `<img class="territory-navigation-banner" src="${escape(territory.imageSrc)}" alt="${escape(territory.imageAlt)}" width="80" height="96" loading="lazy">` : ''}
    <span><strong>${escape(territory.title)}</strong>${territory.house || territory.crestSrc ? `
      <span class="territory-navigation-owner">${territory.crestSrc ? `<img class="territory-navigation-crest" src="${escape(territory.crestSrc)}" alt="${escape(territory.crestAlt)}" width="28" height="28" loading="lazy">` : ''}${territory.house ? `<span>${escape(territory.house)}</span>` : ''}</span>` : ''}${territory.seat ? `
      <span>Sitz: ${escape(territory.seat)}</span>` : ''}</span>
  </a>`).join('')}
</nav>`;
}

function houseMarkup(house) {
  const tag = house.href ? 'a' : 'span';
  const target = house.href ? ` href="${escape(house.href)}"` : '';
  const identity = house.id ? ` data-family-id="${escape(house.id)}"` : '';
  const size = house.minor ? 52 : 76;
  return `<${tag} class="realm-house${house.minor ? ' realm-house--minor' : ''}"${target}${identity}>
    ${house.imageSrc ? `<img src="${escape(house.imageSrc)}" alt="${escape(house.imageAlt || 'Wappen ' + house.name)}" width="${size}" height="${size}" loading="lazy">` : ''}<span>${escape(house.name)}</span>
  </${tag}>`;
}

function realmEntry({ id, title, seat, href, imageSrc, imageAlt, houses = [], label, mapHref }) {
  const banner = imageSrc && !houses.some(house => house.imageSrc === imageSrc);
  const caption = [
    label && `<span class="realm-label">${escape(label)}</span>`,
    `<strong>${escape(title)}</strong>`,
    seat && `<span class="realm-seat">Sitz: ${escape(seat)}</span>`,
  ].filter(Boolean).join('\n        ');
  return `<div class="realm-card-entry" role="group" aria-label="${escape(title)}">
    <a class="realm-territory" href="${escape(href)}"${id ? ` data-territory-id="${escape(id)}"` : ''}>
      ${banner ? `<img src="${escape(imageSrc)}" alt="${escape(imageAlt)}" width="82" height="96" loading="lazy">` : ''}<span class="realm-caption">
        ${caption}
      </span>
    </a>${houses.length ? `
    <div class="realm-houses" data-kontinente-generated-view>${houses.map(houseMarkup).join('')}</div>` : ''}${mapHref ? `
    <a class="realm-map" href="${escape(mapHref)}" aria-label="Karte von ${escape(title)}">Karte</a>` : ''}
  </div>`;
}

// Territory and family destinations are independent, including in the static HTML.
export function realmNavigationMarkup(entries, label = 'Gebiete und Häuser') {
  return `<nav class="territory-navigation realm-navigation" aria-label="${escape(label)}">
  ${entries.map(realmEntry).join('\n  ')}
</nav>`;
}
