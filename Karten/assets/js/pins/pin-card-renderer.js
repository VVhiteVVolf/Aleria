// Shared presentation for the location dialog and the editor's live preview.
(function () {
  function imagePosition(value) {
    return ['top', 'center', 'bottom', 'full'].includes(value) ? value : 'center';
  }

  function renderEmblem({ role, src, href, action, detail, className = '' }, esc, media) {
    const picture = src ? `<img src="${esc(src)}" alt="" data-card-image/>` : '';
    const fallback = `<span class="sv-emblem-empty" aria-hidden="true"${src ? ' hidden' : ''}>—</span>`;
    const content = `<span class="sv-emblem-content"><span class="sv-emblem-role">${esc(role)}</span>
      <span class="sv-emblem-image">${picture}${fallback}</span>
      ${action || detail ? `<span class="sv-emblem-label">${esc(action || detail)}</span>` : ''}</span>`;
    return `<div class="sv-emblem ${className}">${media(content, href)}</div>`;
  }

  function renderHierarchy(hierarchy, esc) {
    if (!hierarchy.length) return '';
    return `<nav class="sv-hierarchy" aria-label="Gebietshierarchie"><ol>${hierarchy.map(part => `<li>
      ${part.href ? `<a href="${esc(part.href)}">${esc(part.name)}</a>` : `<span>${esc(part.name)}</span>`}</li>`).join('')}</ol></nav>`;
  }

  function renderAffiliations(affiliations, rows, under, houseRecord, esc) {
    const displayed = new Set([...rows.map(row => row.value), under?.regionName].filter(Boolean).map(value => value.toLocaleLowerCase('de')));
    const extra = affiliations.filter(item => !displayed.has(item.value.toLocaleLowerCase('de'))
      && !(under?.regionHref && item.href === under.regionHref));
    if (houseRecord) extra.push(houseRecord);
    if (!extra.length) return '';
    return `<dl class="sv-affils">${extra.map(item => `<div><dt>${esc(item.label)}</dt><dd>${
      item.href ? `<a href="${esc(item.href)}">${esc(item.value)}</a>` : esc(item.value)
    }</dd></div>`).join('')}</dl>`;
  }

  function renderRow(row, showResidents, esc) {
    const families = showResidents && row.k.toLocaleLowerCase('de') === 'bekannte familien';
    const value = row.href && row.value ? `<a href="${esc(row.href)}">${esc(row.value)}</a>` : esc(row.value);
    const content = families ? `${value ? `<div>${value}</div>` : ''}<button type="button" class="sv-resident-link"
      data-pin-open-residents>Familienregister öffnen</button>` : value || '<span class="sv-empty-value">Nicht verzeichnet</span>';
    return `<tr><th scope="row">${esc(row.k)}</th><td>${content}</td></tr>`;
  }

  function renderTable(groups, title, showResidents, esc) {
    const sections = groups.map(group => `<tbody>${group.label ? `<tr class="sv-table-group">
      <th scope="rowgroup" colspan="2">${esc(group.label)}</th></tr>` : ''}${
      group.rows.map(row => renderRow(row, showResidents, esc)).join('')
    }</tbody>`).join('');
    return `<table class="sv-table" aria-label="Informationen zu ${esc(title)}">${sections}</table>`;
  }

  function renderImage(image, title, showMapNotice, esc, media) {
    return `<figure class="sv-figure" data-image-kind="${image.kind}">
      <div class="sv-img-wrap">
        ${image.src ? media(`<img class="sv-location-image" src="${esc(image.src)}" alt="${esc(`${image.label} – ${title}`)}" data-card-image/>`, image.link) : ''}
        <div class="sv-img-ph"${image.src ? ' hidden' : ''}>Bild derzeit nicht verfügbar</div>
      </div>
      <figcaption class="sv-image-label">${esc(image.label)}${showMapNotice ? '<span>Eigene Karte ausstehend</span>' : ''}</figcaption>
    </figure>`;
  }

  function render(pin, { titleId = 'pin-card-title' } = {}) {
    const runtime = window.KartoRuntime;
    const esc = value => runtime.esc(String(value ?? ''));
    const media = runtime.mediaLink;
    const category = runtime.categoryForPin(pin);
    const title = pin.title || 'Unbekannter Ort';
    const interior = window.KartoMapProfiles.isInterior(window.KARTO_SELECTED_MAP);
    const territory = (!interior && window.KartoPinTerritoryContext?.resolve(pin)) || { hierarchy: [], affiliations: [], under: null };
    const data = window.KartoPinCardData.resolve(pin, category, territory, runtime.state().cats);
    const { profile, image, rows, groups, crestHref, crestLabel, bannerHref, bannerLabel, hasBannkreisBanner, marker,
      label, placeTone, authorityTone, standalonePoi, transition } = data;
    const inheritedBanner = !hasBannkreisBanner && pin.banner;
    const under = territory.under;
    const inheritedRegion = inheritedBanner && !under?.image && territory.regionalBannerName;
    const hierarchy = territory.hierarchy.filter(part => part.name !== title);
    const houseLink = /Stammbaum\.html|Familien(?:%20| )H/i.test(pin.crestLink || '') ? pin.crestLink : '';
    const linkedHouse = pin.coRulers?.length || houseLink;
    const placeCrest = territory.districtCrest || territory.crest || pin.crest;
    const separateHouse = !interior && houseLink && (territory.districtCrest || !profile.territorialContext);
    const houseRecord = separateHouse && { label: 'Hausakte', value: pin.house || 'Öffnen', href: houseLink };
    const ownBanner = hasBannkreisBanner ? pin.banner : territory.bannkreisBanner;
    const showEmblems = profile.territorialContext && (placeCrest || ownBanner || crestHref || bannerHref
      || (!standalonePoi && (under?.image || inheritedBanner || under?.href)));
    const showImage = !interior || image.kind !== 'placeholder';
    const showResidents = profile.territorialContext && (profile.id !== 'district' || !standalonePoi);

    return `<article class="pin-card" aria-labelledby="${esc(titleId)}" data-map-profile="${profile.id}" data-place-tone="${esc(placeTone)}"${
      authorityTone && profile.territorialContext ? ` data-authority-tone="${esc(authorityTone)}"` : ''
    }>
      <header class="sv-header">
        ${renderHierarchy(hierarchy, esc)}
        <div class="sv-heading">
          <h2 class="sv-title" id="${esc(titleId)}">${esc(title)}</h2>
          <div class="sv-subtitle-row">
            <span class="sv-cat-badge">${marker ? `<img src="${esc(marker)}" alt="" data-card-image/>` : ''}${esc(label)}</span>
            ${pin.secret ? '<span class="sv-secret-badge">Geheim</span>' : ''}
          </div>
        </div>
      </header>
      ${showEmblems ? `<section class="sv-emblems" aria-label="Wappen und Banner">
        ${renderEmblem({ role: linkedHouse && !territory.districtCrest ? 'Hauswappen' : 'Ortswappen', src: placeCrest,
          href: separateHouse ? territory.placeMapHref : crestHref, action: crestLabel,
          detail: linkedHouse && !territory.districtCrest ? 'Hausakte' : '', className: 'sv-crest' }, esc, media)}
        ${renderEmblem({ role: 'Bannkreisbanner', src: ownBanner, href: bannerHref,
          action: bannerLabel, detail: !hasBannkreisBanner && territory.bannkreisName, className: 'sv-banner' }, esc, media)}
        ${renderEmblem({ role: under?.image || inheritedRegion || !inheritedBanner ? 'Regionsbanner' : 'Hinterlegtes Banner',
          src: under?.image || inheritedBanner, href: under?.regionHref || under?.href || (!hasBannkreisBanner && pin.bannerLink),
          detail: inheritedRegion || (under?.regionHref && under.regionHref !== under.href ? under.regionName : under?.name), className: 'sv-authority' }, esc, media)}
      </section>` : ''}
      ${!standalonePoi ? renderAffiliations(profile.territorialContext ? territory.affiliations : [], rows, under, houseRecord, esc) : ''}
      ${!interior ? renderCoRulers(pin.coRulers, esc, media) : ''}
      <div class="sv-body${rows.length <= 5 ? ' sv-body--compact' : ''}${showImage ? '' : ' sv-body--facts-only'}" data-image-position="${imagePosition(pin.imgPosition)}">
        ${showImage ? renderImage(image, title, profile.territorialContext && image.kind !== 'map' && !standalonePoi, esc, media) : ''}
        <section class="sv-facts" aria-label="${interior ? 'Raumtabelle' : 'Ortstabelle'}">${renderTable(groups, title, showResidents, esc)}</section>
      </div>
      ${transition ? `<div class="sv-transition"><a href="${esc(transition.href)}">Zum Ziel auf „${esc(transition.label)}“</a></div>` : ''}
      ${showResidents ? renderResidents() : ''}
      ${pin.text ? `<section class="sv-lore"><h3 class="sv-section-title">Beschreibung</h3><div class="sv-text">${runtime.formatText(pin.text)}</div></section>` : ''}
    </article>`;
  }

  function renderResidents() {
    return `<details class="sv-residents" data-pin-residents>
      <summary><span class="sv-resident-icon" aria-hidden="true"></span>Ansässige Häuser und Clans</summary>
      <div class="sv-resident-content" data-pin-resident-content aria-live="polite"></div>
    </details>`;
  }

  function renderCoRulers(rulers, esc, media) {
    if (!Array.isArray(rulers) || !rulers.length) return '';
    return `<section class="sv-co-rulers" aria-label="Gemeinsame Verwaltung">${rulers.map(ruler => {
      const familyHref = ruler.familyId ? `/Stammbäume/Stammbaum.html?family=${encodeURIComponent(ruler.familyId)}&mode=view` : '';
      return `<div class="sv-co-ruler">
        ${ruler.crest ? media(`<img src="${esc(ruler.crest)}" alt="Wappen ${esc(ruler.house)}" data-card-image/>`, familyHref) : ''}
        ${ruler.banner ? media(`<img src="${esc(ruler.banner)}" alt="Banner ${esc(ruler.house)}" data-card-image/>`, ruler.href) : ''}
        ${media(`<span>${esc(ruler.house)}</span>`, familyHref)}
      </div>`;
    }).join('')}</section>`;
  }

  // Keep the action and its label usable if a historical image URL fails.
  document.addEventListener('error', event => {
    const img = event.target;
    if (!img.matches?.('.pin-card img[data-card-image]')) return;
    img.hidden = true;
    const fallback = img.closest('.sv-img-wrap, .sv-emblem-image')?.querySelector('.sv-img-ph, .sv-emblem-empty');
    if (fallback) fallback.hidden = false;
  }, true);

  window.KartoPinCard = Object.freeze({ render, imagePosition });
})();
