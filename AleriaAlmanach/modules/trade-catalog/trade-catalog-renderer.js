import { renderTradeMoney } from './trade-catalog-money.js?v=20261007-coin-prices-v1';
import { installTradeItemCards } from './trade-item-card.js?v=20261217-gallery-v1';

function buildTradeCatalogImage(src, className, fallback = '') {
  const image = sanitizeImageSrc(src || '');
  if (image) return `<div class="${className}"><img src="${image}" alt="" loading="lazy" decoding="async"></div>`;
  return `<div class="${className} placeholder">${escapeHtml(fallback || '*')}</div>`;
}

function buildTradeCatalogSmallIcon(value, className = 'trade-small-icon') {
  const icon = String(value || '').trim();
  const image = sanitizeImageSrc(icon);
  if (image) return `<img class="${className}" src="${image}" alt="" loading="lazy" decoding="async">`;
  return `<span class="${className}">${escapeHtml(icon || '*')}</span>`;
}

function getTradeCatalogImageStyle(item) {
  return [
    `--trade-image-height:${Number(item.imageHeight) || 220}px`,
    `--trade-price-fill:${Number(item.priceFill) || 0}%`
  ].join(';');
}

function getTradeCatalogImageClasses(item) {
  return [
    item.imageFormat || 'landscape',
    item.imageFit === 'contain' ? 'is-contain' : 'is-cover',
    `position-${item.imagePosition || 'center'}`
  ].join(' ');
}

function buildTradeCatalogTabs(data, scopeId) {
  const activeCategory = data.categories[0]?.id || 'all';
  const tabs = [
    ...data.categories.map(category => {
      const activeClass = category.id === activeCategory ? ' active' : '';
      return `<button class="trade-catalog-tab${activeClass}" type="button" data-trade-filter="${escapeHtml(category.id)}">${escapeHtml(category.label)}</button>`;
    }),
    `<button class="trade-catalog-tab${activeCategory === 'all' ? ' active' : ''}" type="button" data-trade-filter="all">${escapeHtml(data.allLabel)}</button>`
  ].join('');
  return `<div class="trade-catalog-tabs" data-trade-filter-scope="${escapeHtml(scopeId)}">${tabs}</div>`;
}

function buildTradeTagList(tags = [], className = 'trade-catalog-tags') {
  if (!Array.isArray(tags) || !tags.length) return '';
  return `<div class="${className}">${tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}</div>`;
}

function buildTradeFeatureList(item) {
  if (!Array.isArray(item.features) || !item.features.length) return '';
  return `
    <section class="trade-catalog-features">
      <h4>${escapeHtml(item.featuresTitle)}</h4>
      <ul>${item.features.map(feature => `
        <li>${buildTradeCatalogSmallIcon(feature.icon, 'trade-feature-icon')}<span>${escapeHtml(feature.text || '')}</span></li>`).join('')}</ul>
    </section>`;
}

function getTradeCatalogAttributePoint(attribute, index, total, radius = 58, center = 78) {
  const angle = (-90 + (360 / total) * index) * Math.PI / 180;
  const value = Math.max(0, Math.min(10, Number(attribute?.value) || 0));
  const distance = radius * (value / 10);
  return {
    x: center + Math.cos(angle) * distance,
    y: center + Math.sin(angle) * distance
  };
}

function getTradeCatalogAttributeLabelPoint(index, total, center = 120) {
  const angle = (-90 + (360 / total) * index) * Math.PI / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let x = center;
  let y = center + sin * 58;
  let anchor = 'middle';
  if (cos > 0.35) {
    x = center + 56;
    anchor = 'start';
  } else if (cos < -0.35) {
    x = center - 56;
    anchor = 'end';
  }
  if (Math.abs(cos) <= 0.35) {
    y = sin < 0 ? center - 72 : center + 76;
  }
  return {
    x: Math.max(16, Math.min(224, x)),
    y: Math.max(28, Math.min(196, y)),
    anchor
  };
}

function buildTradeAttributeChart(item) {
  const attributes = Array.isArray(item.attributes) ? item.attributes.filter(attribute => attribute.label) : [];
  if (attributes.length < 3) return '';
  const total = attributes.length;
  const center = 120;
  const radius = 50;
  const axisPoints = attributes.map((attribute, index) => getTradeCatalogAttributePoint({ ...attribute, value: 10 }, index, total, radius, center));
  const valuePoints = attributes.map((attribute, index) => getTradeCatalogAttributePoint(attribute, index, total, radius, center));
  const labelPoints = attributes.map((attribute, index) => getTradeCatalogAttributeLabelPoint(index, total, center));
  const polygon = valuePoints.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
  const rings = [0.25, 0.5, 0.75, 1].map(scale => {
    const ring = attributes.map((attribute, index) => getTradeCatalogAttributePoint({ ...attribute, value: 10 * scale }, index, total, radius, center));
    return `<polygon points="${ring.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ')}"></polygon>`;
  }).join('');

  return `
    <section class="trade-catalog-attributes">
      <h4>${escapeHtml(item.attributesTitle || 'Attribute')}</h4>
      <div class="trade-radar-wrap">
        <svg class="trade-radar-chart" viewBox="0 0 240 220" role="img" aria-label="${escapeHtml(item.attributesTitle || 'Attribute')}">
          <g class="trade-radar-rings">${rings}</g>
          <g class="trade-radar-axes">
            ${axisPoints.map(point => `<line x1="${center}" y1="${center}" x2="${point.x.toFixed(1)}" y2="${point.y.toFixed(1)}"></line>`).join('')}
          </g>
          <polygon class="trade-radar-value" points="${escapeHtml(polygon)}"></polygon>
          <g class="trade-radar-dots">
            ${valuePoints.map(point => `<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="2.6"></circle>`).join('')}
          </g>
          <g class="trade-radar-labels">
            ${labelPoints.map((point, index) => `<text x="${point.x.toFixed(1)}" y="${point.y.toFixed(1)}" text-anchor="${point.anchor}">${escapeHtml(attributes[index].label)}</text>`).join('')}
          </g>
        </svg>
      </div>
      <div class="trade-attribute-bars">
        ${attributes.map(attribute => {
          const value = Math.max(0, Math.min(10, Number(attribute.value) || 0));
          return `
            <div class="trade-attribute-row">
              <span>${escapeHtml(attribute.label)}</span>
              <i><b style="width:${escapeHtml(`${value * 10}%`)}"></b></i>
              <strong>${escapeHtml(value)}</strong>
            </div>`;
        }).join('')}
      </div>
    </section>`;
}

function buildTradeDescriptionLower(item) {
  const features = buildTradeFeatureList(item);
  if (!features) return '';
  return `<div class="trade-description-lower">${features}</div>`;
}

function buildTradePrice(item) {
  const arrangedSale = item.status === 'unavailable' && item.unavailableLabel && (item.priceMin || item.priceMax);
  if (item.status === 'unavailable' && !arrangedSale) {
    return `<section class="trade-catalog-meta-block trade-catalog-unavailable-status">
      <h4>${escapeHtml(item.priceTitle || 'Verfügbarkeit')}</h4>
      <strong>${escapeHtml(item.unavailableLabel || 'Derzeit nicht erhältlich')}</strong>
      ${item.priceNote ? `<p>${escapeHtml(item.priceNote)}</p>` : ''}
    </section>`;
  }
  const arrangedSaleNote = arrangedSale ? `<p class="trade-catalog-sale-status">${escapeHtml(item.unavailableLabel)}</p>` : '';
  if (item.priceOptions?.length) {
    return `<section class="trade-catalog-meta-block trade-catalog-price">
      <h4>${escapeHtml(item.priceTitle || 'Ausschank & Gebinde')}</h4>
      <dl class="trade-price-options">${item.priceOptions.map(option => `
        <div><dt>${escapeHtml(option.label)} <small>${escapeHtml(option.unit)}</small></dt>
        <dd>${renderTradeMoney(option.price, item.currencyLabel || item.currencyCode || 'KT') ?? `${escapeHtml(option.price || 'Preis offen')}${option.price ? ` <small>${escapeHtml(item.currencyCode || '')}</small>` : ''}`}</dd></div>`).join('')}
      </dl>
      ${item.priceNote ? `<p>${escapeHtml(item.priceNote)}</p>` : ''}
      ${arrangedSaleNote}
    </section>`;
  }
  const price = item.priceMin || item.priceMax
    ? `${escapeHtml(item.priceMin || '-')}${item.priceMax ? ` - ${escapeHtml(item.priceMax)}` : ''}`
    : '-';
  const priceFill = Math.max(0, Math.min(100, Number(item.priceFill) || 0));
  const gradientSize = priceFill > 0 ? 10000 / priceFill : 100;
  const coinPrice = renderTradeMoney([item.priceMin, item.priceMax].filter(Boolean).join(' - '), item.currencyLabel || item.currencyCode || 'KT');
  return `
    <section class="trade-catalog-meta-block trade-catalog-price">
      <h4>${escapeHtml(item.priceTitle)}</h4>
      <div class="trade-price-bar"><span style="width:${escapeHtml(`${priceFill}%`)};--trade-price-gradient-size:${escapeHtml(`${gradientSize}%`)}"></span></div>
      <strong class="trade-price-value">${coinPrice ?? price}</strong>
      ${item.unit ? `<p>${escapeHtml(item.unit)}</p>` : ''}
      ${coinPrice ? '' : `<div class="trade-currency">${buildTradeCatalogSmallIcon(item.currencyIcon, 'trade-currency-icon')}<span>${escapeHtml(item.currencyLabel)}</span></div>`}
      ${item.priceNote ? `<p>${escapeHtml(item.priceNote)}</p>` : ''}
      ${arrangedSaleNote}
    </section>`;
}

function buildTradeImageTrigger(item, content) {
  return `<button type="button" class="trade-catalog-image-wrap trade-item-card-trigger ${escapeHtml(getTradeCatalogImageClasses(item))}" data-action="open-trade-item-card" aria-haspopup="dialog" aria-label="${escapeHtml(`Itemkarte öffnen: ${item.title}`)}" title="Itemkarte öffnen">
    ${item.sealImage ? `<img class="trade-catalog-seal" src="${sanitizeImageSrc(item.sealImage)}" alt="" aria-hidden="true" loading="lazy" decoding="async">` : ''}
    ${content}
  </button>`;
}

// Each tab is a view of one offer. The purchase source stays on the enclosing article.
function buildTradeCatalogVisual(item, tabs) {
  if (!tabs.length) return buildTradeImageTrigger(item, buildTradeCatalogImage(item.image, 'trade-catalog-image', getInitialChar(item.title)));
  const images = tabs.map(({ image, label }, index) =>
    `<img class="module-portrait-pane${index === 0 ? ' active' : ''}" data-portrait-pane="${index}" src="${image}" alt="${escapeHtml(label)}" loading="lazy" decoding="async">`).join('');
  const trigger = buildTradeImageTrigger(item, `<span class="trade-catalog-image">${images}</span>`);
  if (tabs.length === 1) return trigger;
  const buttons = tabs.map(({ label }, index) => ({ label: `[${index + 1}]`, title: label }));
  return `<div class="trade-catalog-gallery module-portrait-tabs" data-portrait-tabs>
    ${trigger}
    <div class="trade-gallery-controls">
      ${buildModulePortraitTabBar(buttons)}
      <div class="trade-gallery-caption" aria-live="polite" aria-atomic="true">
        ${tabs.map(({ label }, index) => `<span class="${index === 0 ? 'active' : ''}" data-portrait-caption="${index}">${escapeHtml(label)}</span>`).join('')}
      </div>
    </div>
  </div>`;
}

function buildTradeCatalogItem(item, activeCategory = 'all', itemIndex = 0, sourceItemId = '') {
  const tabs = item.imageTabs?.length ? getModulePortraitTabs(item) : [];
  const searchText = [
    item.title,
    item.subtitle,
    item.category,
    item.description,
    item.origin,
    ...tabs.map(tab => tab.label),
    ...(item.tags || []),
    ...(item.usageTags || [])
  ].join(' ').toLowerCase();
  const hiddenAttr = activeCategory !== 'all' && item.category !== activeCategory ? ' hidden' : '';
  if (item.status === 'planned') {
    return `<article class="trade-catalog-item trade-catalog-planned" data-trade-category="${escapeHtml(item.category)}" data-trade-search="${escapeHtml(searchText)}"${hiddenAttr}>
      <span class="trade-catalog-planned-mark" aria-hidden="true">＋</span>
      <div><h3>${escapeHtml(item.title)}</h3><p>Für eine künftige Abfüllung reserviert.</p></div>
      <span class="trade-catalog-planned-status">Noch nicht im Sortiment</span>
    </article>`;
  }
  const unavailable = item.status === 'unavailable';
  const unavailableClass = unavailable && !item.unavailableLabel ? ' trade-catalog-unavailable' : '';
  return `
    <article class="trade-catalog-item${unavailableClass}" style="${escapeHtml(getTradeCatalogImageStyle(item))}" data-trade-category="${escapeHtml(item.category)}" data-trade-search="${escapeHtml(searchText)}" data-catalog-source-kind="trade-catalog" data-catalog-item-id="${escapeHtml(sourceItemId)}" data-catalog-item-index="${itemIndex}"${hiddenAttr}>
      <aside class="trade-catalog-visual">
        ${item.badge ? `<div class="trade-catalog-badge">${escapeHtml(item.badge)}</div>` : ''}
        ${buildTradeCatalogVisual(item, tabs)}
        <h3>${escapeHtml(item.title)}</h3>
        ${item.subtitle ? `<p>${escapeHtml(item.subtitle)}</p>` : ''}
        ${buildTradeTagList(item.tags)}
      </aside>
      <section class="trade-catalog-description">
        <h4>${escapeHtml(item.descriptionTitle)}</h4>
        <div class="trade-catalog-description-scroll" role="region" tabindex="0" aria-label="${escapeHtml(`${item.descriptionTitle || 'Beschreibung'}: ${item.title}`)}">
          <div>${sanitizeContentHtml(item.description || '')}</div>
          ${buildTradeDescriptionLower(item)}
        </div>
      </section>
      <aside class="trade-catalog-meta">
        ${item.origin ? `
        <section class="trade-catalog-meta-block trade-catalog-origin">
          <h4>${escapeHtml(item.originTitle)}</h4>
          <p>${sanitizeContentHtml(item.origin)}</p>
        </section>` : ''}
        <section class="trade-catalog-meta-block">
          <h4>${escapeHtml(item.usageTitle)}</h4>
          ${buildTradeTagList(item.usageTags, 'trade-catalog-use-tags')}
        </section>
        ${buildTradePrice(item)}
        ${!unavailable ? '<button type="button" class="catalog-purchase-trigger" data-action="catalog-purchase">Kaufen</button>' : ''}
        ${item.conditions ? `
        <section class="trade-catalog-meta-block trade-catalog-conditions">
          <h4>${escapeHtml(item.conditionsTitle)}</h4>
          <p>${sanitizeContentHtml(item.conditions)}</p>
        </section>` : ''}
      </aside>
      ${buildTradeItemCardTemplate(item, tabs)}
    </article>`;
}

function buildTradeItemCardTemplate(item, tabs) {
  const chart = buildTradeAttributeChart(item);
  return `<template data-role="trade-item-card">
    <header class="trade-item-card-header">
      <div><h2 id="trade-item-card-title">${escapeHtml(item.title)}</h2>${item.subtitle ? `<p>${escapeHtml(item.subtitle)}</p>` : ''}</div>
      <button type="button" data-action="close-trade-item-card" aria-label="Itemkarte schließen" autofocus>×</button>
    </header>
    <div class="trade-item-card-body">
      <div class="trade-item-card-summary">
        ${tabs.length ? '<div data-role="trade-item-gallery"></div>' : buildTradeCatalogImage(item.image, 'trade-item-card-image', getInitialChar(item.title))}
        ${buildTradePrice(item)}
      </div>
      <div class="trade-item-card-details">${chart || `<div class="trade-item-card-description">${sanitizeContentHtml(item.description || '')}</div>${buildTradeFeatureList(item)}`}</div>
    </div>
  </template>`;
}

function buildTradeCatalogFooter(data) {
  const cards = data.footerCards.map(card => `
    <section class="trade-catalog-footer-card">
      <div class="trade-footer-icon">${escapeHtml(card.icon || '*')}</div>
      <div><h4>${escapeHtml(card.title)}</h4><p>${sanitizeContentHtml(card.text || '')}</p></div>
    </section>`).join('');
  const advisor = data.advisorTitle || data.advisorText || data.advisorImage
    ? `<section class="trade-catalog-advisor">
        <div><h4>${escapeHtml(data.advisorTitle)}</h4><p>${sanitizeContentHtml(data.advisorText || '')}</p></div>
        ${buildTradeCatalogImage(data.advisorImage, 'trade-advisor-image', '')}
      </section>`
    : '';
  if (!cards && !advisor) return '';
  return `<footer class="trade-catalog-footer">${cards}${advisor}</footer>`;
}

function buildTradeCatalogPage(page, entry, pageIndex, total) {
  const nav = buildNav(page, pageIndex, total);
  const data = sanitizeTradeCatalogData(page.tradeCatalog || {});
  const scopeId = `trade-${slugify(entry?.id || entry?.title || 'handelsgut', 'handelsgut')}-${pageIndex}`;
  const activeCategory = data.categories[0]?.id || 'all';
  return `
    ${nav}
    <div class="trade-catalog-page" data-catalog-purchase-module="${escapeHtml(entry.id)}" data-catalog-page-index="${pageIndex}">
      <article class="trade-catalog-sheet">
        <header class="trade-catalog-header">
          ${buildTradeCatalogImage(page.image || data.headerIcon || entry.icon, page.image ? 'trade-catalog-header-scene' : 'trade-catalog-header-icon', 'H')}
          <div>
            <h2>${escapeHtml(data.title || entry.title || 'Handelsgut & Tiere')}</h2>
            <p>${escapeHtml(data.subtitle || entry.subtitle || '')}</p>
          </div>
          <aside class="trade-catalog-note">
            <div class="trade-note-icon">${escapeHtml(data.noteIcon || '*')}</div>
            <div><strong>${escapeHtml(data.noteTitle)}</strong><span>${sanitizeContentHtml(data.noteText || '')}</span></div>
          </aside>
        </header>
        <div class="trade-catalog-toolbar">
          ${buildTradeCatalogTabs(data, scopeId)}
          <label class="trade-catalog-search">
            <input type="search" placeholder="${escapeHtml(data.searchPlaceholder)}" data-trade-search-input>
            <span>${escapeHtml(data.filterLabel)}</span>
          </label>
        </div>
        <main class="trade-catalog-list">
          ${data.items.map((item, index) => buildTradeCatalogItem(item, activeCategory, index, page.tradeCatalog?.items?.[index]?.id || '')).join('')}
          <div class="trade-catalog-empty" data-trade-empty${data.items.some(item => activeCategory === 'all' || item.category === activeCategory) ? ' hidden' : ''}>Für diese Auswahl sind noch keine Waren eingetragen.</div>
        </main>
      </article>
    </div>`;
}

function applyTradeCatalogFilters(root) {
  const scope = root?.closest?.('.trade-catalog-sheet') || root;
  if (!scope) return;
  const active = scope.querySelector('.trade-catalog-tab.active')?.dataset.tradeFilter || 'all';
  const query = String(scope.querySelector('[data-trade-search-input]')?.value || '').trim().toLowerCase();
  let visibleCount = 0;
  scope.querySelectorAll('.trade-catalog-item').forEach(item => {
    const matchesCategory = active === 'all' || item.dataset.tradeCategory === active;
    const matchesSearch = !query || String(item.dataset.tradeSearch || '').includes(query);
    item.hidden = !(matchesCategory && matchesSearch);
    if (!item.hidden) visibleCount++;
  });
  const empty = scope.querySelector('[data-trade-empty]');
  if (empty) empty.hidden = visibleCount > 0;
}

// Preserve the existing template entry point; renderer helpers stay module-local.
globalThis.buildTradeCatalogPage = buildTradeCatalogPage;
installTradeItemCards();

document.addEventListener('click', event => {
  const trigger = event.target?.closest?.('.trade-catalog-tab[data-trade-filter]');
  if (!trigger) return;
  const sheet = trigger.closest('.trade-catalog-sheet');
  if (!sheet) return;
  event.preventDefault();
  sheet.querySelectorAll('.trade-catalog-tab').forEach(tab => tab.classList.toggle('active', tab === trigger));
  applyTradeCatalogFilters(sheet);
});

document.addEventListener('input', event => {
  if (!event.target?.matches?.('[data-trade-search-input]')) return;
  applyTradeCatalogFilters(event.target);
});
