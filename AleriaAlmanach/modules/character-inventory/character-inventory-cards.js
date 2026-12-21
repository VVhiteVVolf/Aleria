// The narrow inventory preview and the full sheet use the same item projection.
function buildInventoryCardFacts(rows, primaryCount = 0) {
  return `<dl class="ci-card-facts">${rows.map((row, index) => `<div${index < primaryCount ? ' class="ci-primary-fact"' : ''}><dt>${escapeHtml(row.label)}</dt><dd>${characterInventoryText(String(row.value ?? ''))}</dd></div>`).join('')}</dl>`;
}

function buildInventorySheetValues(model, status) {
  const heading = { weapon: 'Waffenwerte', armor: 'Rüstungswerte', document: 'Dokumentdetails' }[model.kind] || 'Gegenstandswerte';
  const entry = (label, text) => `<div><strong>${escapeHtml(label)}</strong><p>${characterInventoryText(text)}</p></div>`;
  const featured = model.effects.filter(effect => effect.featured);
  return `<div class="ci-sheet-data" tabindex="0">
      <div class="ci-sheet-stats">
        <h4>${heading}</h4>
        <span class="ci-sheet-status">${!status && model.equipped ? '<span aria-hidden="true">✓</span> ' : ''}${escapeHtml(status || model.status)}</span>
      </div>
      ${buildInventoryCardFacts(model.facts, model.primaryFactCount)}
      ${model.valuationNote ? `<details class="ci-sheet-price"><summary>Preisgrundlage</summary><p>${characterInventoryText(model.valuationNote)}</p></details>` : ''}
      <section class="ci-sheet-actions">
        <h4>${buildCharacterInventoryUiIcon('rules')}Aktionen &amp; Wirkung</h4>
        ${model.actions.map(action => entry(action.name, action.description)).join('')}
        ${model.effects.filter(effect => !effect.featured).map(effect => entry(effect.label, effect.value)).join('')}
      </section>
    </div>
    ${featured.length ? `<div class="ci-sheet-effects" tabindex="0">${featured.map(effect => `
      <section class="ci-sheet-effect" data-rule-id="${escapeHtml(effect.ruleId || '')}">
        ${entry(effect.label, effect.value)}
      </section>`).join('')}</div>` : ''}`;
}

function buildInventorySheetPages(item, model, image, radar, status) {
  // Only separate an authored subtitle. Preserve the full name on the image and in the inventory.
  const [name, ...parts] = String(item.name || model.label).split(' · ');
  const subtitle = parts.join(' · ') || (item.type !== model.label && item.type !== name ? item.type : '');
  const values = buildInventorySheetValues(model, status);
  const id = 'ci-sheet-' + crypto.getRandomValues(new Uint32Array(2)).join('-');
  const tab = (key, icon, title, active, shortTitle) => `<button type="button" role="tab" data-ci-action="show-sheet-tab"
    id="${id}-${key}-tab" aria-controls="${id}-${key}" aria-selected="${active}" tabindex="${active ? 0 : -1}" aria-label="${title}">
    ${buildCharacterInventoryUiIcon(icon)}${shortTitle ? `<span class="ci-tab-long">${title}</span><span class="ci-tab-short">${shortTitle}</span>` : title}
  </button>`;
  return `<div class="ci-item-card ci-item-sheet ci-card-${model.kind}">
    <section class="ci-sheet-face">
      <div class="ci-sheet-kind">${buildCharacterInventoryUiIcon(model.kind)}${escapeHtml(model.label)}</div>
      <div class="ci-card-title">
        <h3>${escapeHtml(name)}</h3>
        ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
      </div>
      <div class="ci-card-image">${image}</div>
      <section class="ci-sheet-lore">
        <h4>${buildCharacterInventoryUiIcon('document')}Beschreibung</h4>
        <p tabindex="0">${characterInventoryText(model.description)}</p>
      </section>
    </section>
    <section class="ci-sheet-details">
      ${radar ? `<div class="ci-sheet-tabs" role="tablist" aria-label="Ansicht der Itemkarte">
        ${tab('values', model.kind, 'Werte &amp; Wirkung', true)}
        ${tab('diagram', 'rules', 'Eigenschaftsdiagramm', false, 'Diagramm')}
      </div>
      <div class="ci-sheet-values" role="tabpanel" id="${id}-values" aria-labelledby="${id}-values-tab">${values}</div>
      <div class="ci-sheet-diagram" role="tabpanel" id="${id}-diagram" aria-labelledby="${id}-diagram-tab" tabindex="0" hidden>
        <h4>Eigenschaften · Skala 0–10</h4>${radar}
      </div>` : `<div class="ci-sheet-values">${values}</div>`}
    </section>
  </div>`;
}

function buildInventoryCardContent(item, { compact = false, status = '' } = {}) {
  const model = window.AleriaCharacterInventory.card(item);
  const artClass = item.image ? 'ci-card-art' : 'ci-card-art ci-card-symbol';
  const image = buildCharacterInventoryImage(item.image || getCharacterInventoryUiIconSource(model.kind), item.name, artClass, model.symbol, { format: 'square', fit: 'contain' });
  const radar = buildCharacterInventoryRadar(item.attributes, 'ci-card-radar');
  if (!compact) return buildInventorySheetPages(item, model, image, radar, status);
  const rows = model.rows.filter(row => !['Preisgrundlage', 'Gezahlter Kaufpreis'].includes(row.label));
  return `<div class="ci-item-card ci-card-${model.kind} ci-card-compact">
    <header class="ci-card-heading"><span class="ci-card-kicker">${buildCharacterInventoryUiIcon(model.kind)}${escapeHtml(model.label)}</span><span class="ci-card-status">${escapeHtml(status || model.status)}</span></header>
    <div class="ci-card-title"><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.type || model.label)}</p></div>
    <div class="ci-card-image">${image}</div>
    ${radar ? `<details class="ci-card-diagram">
      <summary>${buildCharacterInventoryUiIcon('rules')}Eigenschaftsdiagramm</summary>
      ${radar}
      <small>Eigenschaften · Skala 0–10</small>
    </details>` : ''}
    <div class="ci-card-description">${buildInventoryCardFacts(rows)}<div class="ci-card-lore"><span class="ci-card-kicker">${buildCharacterInventoryUiIcon('document')}Beschreibung</span><p>${characterInventoryText(model.description)}</p></div></div>
  </div>`;
}

function buildCharacterInventoryLivePreview(item) {
  return `<div class="ci-live-head">${buildCharacterInventoryUiIcon('open')}<span>Gegenstand im Fokus</span></div>${item
    ? `${buildInventoryCardContent(item, { compact: true })}${buildCharacterInventoryDocumentLink(item)}<button class="ci-card-open" type="button" data-ci-action="show-item" data-ci-item-id="${escapeHtml(item.id)}">${buildCharacterInventoryUiIcon('open')}Itemkarte öffnen</button>`
    : `<div class="ci-live-empty">${buildCharacterInventoryUiIcon('all')}<h3>Deine Ausrüstung</h3><p>Wähle einen Gegenstand aus dem Verzeichnis.</p></div>`}`;
}

function buildCharacterInventoryDocumentLink(item) {
  const reference = window.AleriaCharacterInventory?.document?.(item);
  return reference ? `<a class="ci-card-open" href="${escapeHtml(reference.href)}" target="_blank" rel="noopener noreferrer" data-role="inventory-document">${buildCharacterInventoryUiIcon('document')}Dokument lesen</a>` : '';
}

function buildCharacterInventoryItemModal(item, options = {}) {
  return `<article class="ci-profile-modal ci-card-modal ci-item-modal" data-ci-item-id="${escapeHtml(item.id)}">
    <button class="ci-modal-close" type="button" data-ci-action="close-profile" aria-label="Itemkarte schließen">×</button>
    ${buildInventoryCardContent(item)}
    <footer class="ci-card-footer">
      ${buildCharacterInventoryDocumentLink(item)}
      ${item.ownerCharacterId ? `<button type="button" data-ci-action="open-item-sheet" data-ci-item-id="${escapeHtml(item.id)}">${buildCharacterInventoryUiIcon(item.combatDefinition ? 'weapon' : 'open')}${item.combatDefinition ? 'Im Kampfbogen öffnen' : 'Im Charakterbogen öffnen'}</button>` : ''}
      <button type="button" data-ci-action="open-item-register" data-ci-item-id="${escapeHtml(item.id)}">${buildCharacterInventoryUiIcon('register')}Im Handelsregister</button>
      ${options.readOnly ? '' : `<button type="button" data-ci-action="edit-item">${buildCharacterInventoryUiIcon('edit')}Bearbeiten</button>`}
    </footer>
  </article>`;
}

function buildCharacterInventoryCompanionModal(companion, options = {}) {
  return `<article class="ci-profile-modal ci-card-modal ci-companion-modal" data-ci-companion-id="${escapeHtml(companion.id)}">
    <button class="ci-modal-close" type="button" data-ci-action="close-profile" aria-label="Gefährtenkarte schließen">×</button>
    <div class="ci-item-card ci-card-companion">
      <header class="ci-card-heading"><span class="ci-card-kicker">${buildCharacterInventoryUiIcon('companion')}Gefährte</span><span>${escapeHtml(companion.status || companion.role || 'Begleiter')}</span></header>
      <div class="ci-companion-layout">
        <div class="ci-companion-portrait-column">
          <div class="ci-card-image">${buildCharacterInventoryImage(companion.image || getCharacterInventoryUiIconSource('companion'), companion.name, 'ci-card-art', '', { format: 'landscape', fit: 'contain' })}</div>
          ${companion.attributes?.length ? `<div class="ci-card-diagram">${buildCharacterInventoryRadar(companion.attributes, 'ci-card-radar')}</div>` : ''}
        </div>
        <div class="ci-companion-details">
          <div class="ci-card-title"><h3>${escapeHtml(companion.name)}</h3><p>${escapeHtml(companion.species || '')}</p></div>
          ${buildInventoryCardFacts(companion.infoRows || [])}
          <div class="ci-card-lore"><span class="ci-card-kicker">${buildCharacterInventoryUiIcon('document')}Wesen & Bindung</span><p>${characterInventoryText(companion.personality || companion.summary || companion.description || 'Dieser Gefährte wartet auf seine Geschichte.')}</p></div>
          ${companion.abilities?.length ? `<section class="ci-card-rules"><h4>${buildCharacterInventoryUiIcon('rules')}Fähigkeiten</h4>${companion.abilities.map(ability => `<div><strong>${escapeHtml(ability.name)}</strong><p>${characterInventoryText(ability.description)}</p></div>`).join('')}</section>` : ''}
        </div>
      </div>
    </div>
    <footer class="ci-card-footer">${companion.creatureId
      ? `<button type="button" data-ci-action="open-creature" data-ci-creature-id="${escapeHtml(companion.creatureId)}">${buildCharacterInventoryUiIcon('companion')}Kreaturbogen öffnen</button>`
      : companion.inventoryItemId ? `<button type="button" data-ci-action="open-item-register" data-ci-item-id="${escapeHtml(companion.inventoryItemId)}">${buildCharacterInventoryUiIcon('register')}Kreaturbogen im Register verknüpfen</button>`
      : '<span>Ein Kreaturbogen kann im Inventareditor verknüpft werden.</span>'}
      ${options.readOnly || companion.inventoryItemId ? '' : `<button type="button" data-ci-action="edit-companion">${buildCharacterInventoryUiIcon('edit')}Bearbeiten</button>`}
    </footer>
  </article>`;
}
