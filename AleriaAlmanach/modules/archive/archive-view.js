const SECTION_THEME_META = {
  Archive: {
    slug: 'archive',
    label: 'Offenes Archiv',
    note: 'Alle Register, Mappen und Notizen liegen gleichzeitig offen.'
  },
  Kultur: {
    slug: 'kultur',
    label: 'Kulturarchiv',
    note: 'Völker, Tavernen, Bräuche und Alltagsbilder der Welt.'
  },
  Spielbereich: {
    slug: 'kultur',
    label: 'Spielbereich',
    note: 'Orte und bespielbare Szenen.'
  },
  Völker: {
    slug: 'kultur',
    label: 'Völker',
    note: 'Gemeinschaften, Bräuche und Riten.'
  },
  'Sitte & Etiquette': {
    slug: 'kultur',
    label: 'Sitten & Gebräuche',
    note: 'Gastrecht, Gaben, Festtage und die Verantwortung füreinander.'
  },
  Zauberei: {
    slug: 'magie',
    label: 'Arkanes Fach',
    note: 'Magie, Formeln, Krankheiten und gelehrte Lehrstücke.'
  },
  Infernales: {
    slug: 'infernales',
    label: 'Verbotene Akten',
    note: 'Flüche, Dämonologien und gefährliche Grenzgebiete des Wissens.'
  },
  Celestiales: {
    slug: 'celestiales',
    label: 'Himmlische Schriften',
    note: 'Sakrale Überlieferungen, Gnade, Ordnung und kosmische Zeichen.'
  },
  Schiffe: {
    slug: 'schiffe',
    label: 'Maritimes Register',
    note: 'Flotten, Schiffe, Seewege und das Vokabular der Küsten.'
  },
  Werke: {
    slug: 'werke',
    label: 'Werkstattblätter',
    note: 'Konstrukte, Ingenieurskunst und die Materie hinter den Wundern.'
  },
  'Kriminalität': {
    slug: 'kriminalitaet',
    label: 'Verdeckte Dossiers',
    note: 'Banden, Steckbriefe, Gerüchte und die Schatten der Ordnung.'
  },
  Forschung: {
    slug: 'forschung',
    label: 'Expeditionsmappen',
    note: 'Ausgrabungen, Quellenarbeit und gelehrte Feldberichte.'
  },
  Religion: {
    slug: 'religion',
    label: 'Kanonische Sammlung',
    note: 'Orden, Lehren, Hierarchien und die Sprache des Glaubens.'
  },
  Charaktere: {
    slug: 'charaktere',
    label: 'Personenregister',
    note: 'Gesichter, Rollen und wiederkehrende Stimmen des Almanachs.'
  },
  Kreaturen: {
    slug: 'kreaturen',
    label: 'Kreaturenregister',
    note: 'Monster, NSCs und wiederverwendbare Gegner-Vorlagen des Almanachs.'
  },
  Test: {
    slug: 'test',
    label: 'Prüfkammer',
    note: 'Reproduzierbare Szenen für Kampf, Würfel, Kommentare und AleriaGPT-Kontext.'
  }
};
let _activeTab = 'Alle';
let _appInitialized = false;
let _archiveSearch = '';
let _archiveSearchNeedle = '';
let _archiveSearchRenderTimer = null;
let _archiveSearchUserTouched = false;
let _archiveEntryMatchCount = 0;
let _archivePlaceMatchCount = 0;
let _archiveCharMatchCount = 0;
let _archiveSectionMatchCount = 0;
let _archiveEntrySectionMatchCount = 0;
const _archiveEntrySearchCache = new Map();
let _archiveManageMode = false;
const _archivePathByTab = new Map();

function invalidateArchiveSearchCache() {
  _archiveEntrySearchCache.clear();
}

function encodeArchivePathData(path = []) {
  return encodeURIComponent(JSON.stringify(Array.isArray(path) ? path : []));
}

function decodeArchivePathData(value) {
  try {
    const serialized = String(value || '');
    const parsed = JSON.parse(serialized.startsWith('[') ? serialized : decodeURIComponent(serialized));
    return Array.isArray(parsed) ? parsed.map(part => String(part || '').trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function getActiveArchivePath(tab = _activeTab) {
  const displayTab = AleriaArchiveRegisterSplit.getDisplayTab(tab);
  const path = _archivePathByTab.get(displayTab) || [];
  const geographyTab = AleriaArchiveRegisterSplit.getGeographyTab(displayTab);
  return globalThis.AleriaGwynthorGeography?.projectGwynthorPath(path, geographyTab) || path;
}

function setActiveArchivePath(tab, path = []) {
  const parts = Array.isArray(path) ? path.map(part => String(part || '').trim()).filter(Boolean) : [];
  _archivePathByTab.set(AleriaArchiveRegisterSplit.getDisplayTab(tab, parts), parts);
}

function getArchiveDisplaySections() {
  return AleriaArchiveRegisterSplit.readerSections(getValidSections());
}

function getPreferredArchiveStoredSection(sections, tab = _activeTab) {
  if (!AleriaArchiveRegisterSplit.isDisplayTab(tab)) {
    return sections.find(section => (section.tab || section.key) === tab) || null;
  }
  const displaySections = getArchiveTabSections(AleriaArchiveRegisterSplit.projectSections(sections), tab);
  const path = getActiveArchivePath(tab);
  const permitted = new Set(sections);
  const storedTargets = displaySections
    .map(display => ({ display, stored: AleriaArchiveRegisterSplit.getStoredSection(display) }))
    .filter(({ stored }) => permitted.has(stored));
  const preferred = storedTargets.find(({ display }) => archivePathsEqual(getSectionPathParts(display), path)) || storedTargets[0];
  return preferred?.stored || null;
}

function selectArchiveSection(section, entry) {
  const { tab, path } = AleriaArchiveRegisterSplit.getDisplayLocation(section, entry);
  _activeTab = tab;
  if (!AleriaArchiveRegisterSplit.isDisplayTab(tab)) return;
  setActiveArchivePath(tab, path);
  expandArchiveHierarchyPath(tab, path);
}

function normalizeArchivePathPart(part) {
  return normalizeSearchText(part);
}

function archivePathsEqual(a = [], b = []) {
  if (a.length !== b.length) return false;
  return a.every((part, index) => normalizeArchivePathPart(part) === normalizeArchivePathPart(b[index]));
}

function getSectionThemeMeta(sectionKey) {
  return SECTION_THEME_META[sectionKey] || SECTION_THEME_META.Archive;
}

function getThemeMetaForSection(section, sections) {
  if (!section) return SECTION_THEME_META.Archive;
  const tab = section.tab || section.key;
  if (AleriaArchiveRegisterSplit.isDisplayTab(tab)) return getSectionThemeMeta(tab);
  if (SECTION_THEME_META[section.key]) return getSectionThemeMeta(section.key);
  const topSection = (sections || getArchiveDisplaySections()).find(item =>
    (item.tab || item.key) === tab && SECTION_THEME_META[item.key]
  );
  return topSection ? getSectionThemeMeta(topSection.key) : SECTION_THEME_META.Archive;
}

function getThemeMetaForTab(tab, sections) {
  if (tab === 'Alle') return SECTION_THEME_META.Archive;
  if (tab === 'Charaktere') return SECTION_THEME_META.Charaktere;
  if (tab === 'Kreaturen') return SECTION_THEME_META.Kreaturen;
  if (AleriaArchiveRegisterSplit.isDisplayTab(tab)) return getSectionThemeMeta(tab);
  const source = sections || getArchiveDisplaySections();
  const section = source.find(item => (item.tab || item.key) === tab);
  return getThemeMetaForSection(section, source);
}

function getThemeMetaForEntry(entry) {
  if (!entry?.id) return SECTION_THEME_META.Archive;
  const found = findCurrentSectionByEntryId(entry.id);
  if (found && AleriaArchiveRegisterSplit.isLegacyTab(found.section.tab || found.section.key)) {
    return getSectionThemeMeta(AleriaArchiveRegisterSplit.getDisplayLocation(found.section, found.entry).tab);
  }
  return getThemeMetaForSection(found?.section);
}

function updateSidebarCurrentNote(tab = _activeTab, sections) {
  const note = document.getElementById('sidebar-current-note');
  if (!note) return;
  const meta = getThemeMetaForTab(tab, sections);
  const section = tab === 'Alle' || tab === 'Charaktere' || tab === 'Kreaturen'
    ? null
    : (sections || getArchiveDisplaySections()).find(item => (item.tab || item.key) === tab);
  const label = tab === 'Alle' ? 'Alle Bereiche' : tab;
  const text = AleriaArchiveRegisterSplit.isDisplayTab(tab) ? meta.note : section?.desc || meta.note;
  note.innerHTML = `
    <div class="sidebar-shelf-kicker">${escapeHtml(meta.label)}</div>
    <div class="sidebar-shelf-text">${escapeHtml(text)}</div>
    <div class="sidebar-shelf-tag">${escapeHtml(label)}</div>`;
}

function applyArchiveTheme(tab = _activeTab, sections) {
  const meta = getThemeMetaForTab(tab, sections);
  document.body.dataset.activeTheme = meta.slug;
  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.dataset.activeTheme = meta.slug;
  updateSidebarCurrentNote(tab, sections);
}

function applyModalTheme(entry) {
  const card = document.querySelector('.modal-card');
  if (!card) return;
  const size = getModuleDisplaySize(entry);
  card.dataset.entryTheme = getThemeMetaForEntry(entry).slug;
  card.classList.toggle('inline-module-editing', isInlineEditingEntry(entry));
  card.style.setProperty('--module-width', `${size.width}vw`);
  card.style.setProperty('--module-height', `${size.height}vh`);
}

function openArchiveEntryById(entryId, options = {}) {
  const found = findCurrentSectionByEntryId(String(entryId || ''));
  if (!found?.entry) return;
  if (options.revealRegister && AleriaArchiveRegisterSplit.isLegacyTab(found.section.tab || found.section.key)) {
    selectArchiveSection(found.section, found.entry);
    renderAll();
  }
  openModal(found.entry, { pageIndex: options.pageIndex });
}

function preloadArchiveEntryById(entryId) {
  const found = findCurrentSectionByEntryId(String(entryId || ''));
  if (!found?.entry) return;
  preloadEntryImages(found.entry, 3);
}

function handleArchiveActionClick(event) {
  const trigger = event.target?.closest?.('[data-archive-action]');
  if (!trigger) return;
  const action = trigger.dataset.archiveAction;

  if (action === 'switch-tab') {
    event.preventDefault();
    switchTab(trigger.dataset.tab || 'Alle', { resetPath: true, render: true });
    return;
  }
  if (action === 'new-module') {
    event.preventDefault();
    openModuleEditorForNew();
    return;
  }
  if (action === 'import-module') {
    event.preventDefault();
    openModuleEditorForImport();
    return;
  }
  if (action === 'open-module-stamp') {
    event.preventDefault();
    openModuleStampDialog(trigger.dataset.sourceEntryId || '');
    return;
  }
  if (action === 'create-module-section') {
    event.preventDefault();
    openModuleSectionManager({ createMode: 'root' });
    return;
  }
  if (action === 'toggle-archive-manage') {
    event.preventDefault();
    openModuleSectionManager();
    return;
  }
  if (action === 'open-icon-directory') {
    event.preventDefault();
    openIconDirectory();
    return;
  }
  if (action === 'generate-dashboard-insights') {
    event.preventDefault();
    if (typeof generateArchiveDashboardInsights === 'function') {
      generateArchiveDashboardInsights();
    }
    return;
  }
  if (action === 'toggle-hierarchy-node') {
    event.preventDefault();
    if (_activeTab === 'Alle' || _activeTab === 'Charaktere' || _activeTab === 'Kreaturen') return;
    const path = decodeArchivePathData(trigger.dataset.sectionPath || '');
    toggleArchiveHierarchyNode(_activeTab, path);
    if (!AleriaArchiveHierarchyController.update(trigger.closest('[data-archive-hierarchy-tab]'), path, { toggleOnly: true })) renderAll();
    restoreArchiveHierarchyFocus(path, true);
    return;
  }
  if (action === 'open-place-section') {
    event.preventDefault();
    const path = decodeArchivePathData(trigger.dataset.sectionPath || '');
    const tab = trigger.dataset.tab;
    if (!tab || !path.length) return;
    setArchiveSearch('', { render: false });
    switchTab(tab, { path });
    restoreArchiveHierarchyFocus(path);
    return;
  }
  if (action === 'select-hierarchy-node') {
    event.preventDefault();
    if (_activeTab === 'Alle' || _activeTab === 'Charaktere' || _activeTab === 'Kreaturen') return;
    const path = decodeArchivePathData(trigger.dataset.sectionPath || '');
    setActiveArchivePath(_activeTab, path);
    expandArchiveHierarchyPath(_activeTab, path);
    if (!AleriaArchiveHierarchyController.update(trigger.closest('[data-archive-hierarchy-tab]'), path)) renderAll();
    restoreArchiveHierarchyFocus(path);
    globalThis.dispatchEvent?.(new CustomEvent('almanach:archive-moved'));
    return;
  }
  if (action === 'focus-dashboard-search') {
    event.preventDefault();
    const input = document.getElementById('archive-search-input');
    input?.focus();
    input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  if (action === 'toggle-section-expanded') {
    event.preventDefault();
    toggleArchiveSectionExpanded(trigger.dataset.sectionKey || '');
    return;
  }
  if (action === 'open-entry') {
    if (event.target?.closest?.('.entry-card-admin')) return;
    event.preventDefault();
    openArchiveEntryById(trigger.dataset.entryId || '', {
      pageIndex: Number.parseInt(trigger.dataset.pageIndex || '0', 10)
    });
  }
}

function handleArchiveActionChange(event) {
  const trigger = event.target?.closest?.('[data-archive-action="move-entry-section"]');
  if (!trigger) return;
  event.preventDefault();
  moveModuleToSection(trigger.dataset.entryId || '', trigger.value || '');
}

function handleArchiveEntryPreload(event) {
  const trigger = event.target?.closest?.('[data-archive-action="open-entry"]');
  if (!trigger) return;
  preloadArchiveEntryById(trigger.dataset.entryId || '');
}

function normalizeSearchText(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchesArchiveSearch(haystack) {
  return !_archiveSearchNeedle || haystack.includes(_archiveSearchNeedle);
}

function buildEntrySearchText(entry, section) {
  const cacheKey = `${makeSectionSignature(section)}::${entry?.id || ''}`;
  if (entry?.id && _archiveEntrySearchCache.has(cacheKey)) {
    return _archiveEntrySearchCache.get(cacheKey);
  }
  const parts = [
    section.key,
    section.tab,
    section.desc,
    getSectionPathLabel(section),
    entry.id,
    entry.title,
    entry.subtitle,
    entry.type,
    entry.category,
    entry.stamp,
    entry.description,
    entry.commentText,
    entry.quote,
    entry.quoteBy,
    entry.icon,
    entry.commentator?.name,
    entry.commentator?.title,
  ];

  (entry.stats || []).forEach(stat => parts.push(...stat));

  (entry.pages || []).forEach(page => {
    parts.push(
      page.pageTitle,
      page.description,
      page.quote,
      page.quoteBy,
      page.profileTitle,
      page.commentText
    );
    (page.stats || []).forEach(stat => parts.push(...stat));
    (page.sceneBlocks || []).forEach(block => parts.push(block.type, block.name, block.text));
    (page.commentSequence || []).forEach(block => parts.push(block.name, block.title, block.text, block.narrator ? 'Erzähler' : '', block.side));
    (page.wanted || []).forEach(item => parts.push(item.name, item.role, item.status, item.kopfgeld, item.letzter, item.bekannt, item.egon));
    (page.profiles || []).forEach(profile => {
      parts.push(profile.name, profile.role, profile.banner, profile.stamp, profile.note);
      (profile.fields || []).forEach(field => parts.push(...field));
    });
    if (page.characterInventory) {
      const inventory = page.characterInventory;
      parts.push(inventory.title, inventory.subtitle, inventory.name, inventory.role, inventory.level, inventory.status);
      (inventory.infoRows || []).forEach(row => parts.push(row.label, row.value));
      (inventory.attributes || []).forEach(row => parts.push(row.label, row.value));
      (inventory.items || []).forEach(item => {
        parts.push(item.name, item.type, item.description, item.tags, item.category);
        (item.infoRows || []).forEach(row => parts.push(row.label, row.value));
        (item.attributes || []).forEach(row => parts.push(row.label, row.value));
      });
      (inventory.companions || []).forEach(companion => {
        parts.push(companion.name, companion.species, companion.role, companion.status, companion.summary, companion.description);
        (companion.infoRows || []).forEach(row => parts.push(row.label, row.value));
        (companion.attributes || []).forEach(row => parts.push(row.label, row.value));
      });
    }
  });

  const text = normalizeSearchText(parts.filter(Boolean).join(' '));
  if (entry?.id) _archiveEntrySearchCache.set(cacheKey, text);
  return text;
}

function parseAliasInput(value) {
  return String(value || '')
    .split(/[\n,;]+/)
    .map(alias => alias.trim())
    .filter(Boolean)
    .filter((alias, index, list) => list.findIndex(item => normalizeSearchText(item) === normalizeSearchText(alias)) === index);
}

function getArchivePlaceSearchHref(section) {
  if (!_archiveSearchNeedle || !section.placeHref) return '';
  const text = normalizeSearchText([getSectionPathLabel(section), section.desc].filter(Boolean).join(' '));
  return matchesArchiveSearch(text) ? sanitizeHref(section.placeHref) : '';
}

function formatArchiveMeta(entryCount, placeCount, charCount, sectionCount) {
  if (!_archiveSearchNeedle) {
    return 'Suche nach Titeln, Kategorien, Personen oder Stichworten aus dem Archiv.';
  }

  const parts = [];
  if (entryCount) parts.push(`${entryCount} Eintrag${entryCount === 1 ? '' : 'e'}`);
  if (placeCount) parts.push(`${placeCount} Ort${placeCount === 1 ? '' : 'e'}`);
  if (charCount) parts.push(`${charCount} Charakter${charCount === 1 ? '' : 'e'}`);

  if (!parts.length) {
    return `Keine Treffer für "${_archiveSearch.trim()}".`;
  }

  const sectionText = sectionCount ? ` in ${sectionCount} Bereich${sectionCount === 1 ? '' : 'en'}` : '';
  return `${parts.join(' · ')}${sectionText}`;
}

function updateArchiveSearchUI() {
  const input = document.getElementById('archive-search-input');
  const clearBtn = document.getElementById('archive-search-clear');
  const meta = document.getElementById('archive-search-meta');
  const emptyState = document.getElementById('archive-empty-state');
  const emptyText = document.getElementById('archive-empty-text');

  if (input && input.value !== _archiveSearch) input.value = _archiveSearch;
  if (clearBtn) clearBtn.disabled = !_archiveSearchNeedle;

  const entryCount = _archiveEntryMatchCount;
  const placeCount = _archivePlaceMatchCount;
  const charCount = _archiveCharMatchCount;
  const sectionCount = _archiveSectionMatchCount;

  if (meta) {
    meta.textContent = formatArchiveMeta(entryCount, placeCount, charCount, sectionCount);
  }

  const hasVisibleSections = !!document.querySelector('#main-content .section-block.visible')
    || !!document.querySelector('#main-content [data-archive-dashboard]:not([hidden])');
  if (emptyState && emptyText) {
    emptyState.classList.toggle('visible', !hasVisibleSections);
    emptyText.textContent = _archiveSearchNeedle
      ? `Für "${_archiveSearch.trim()}" wurde im aktuellen Archivzustand nichts gefunden.`
      : 'Wähle einen Reiter oder nutze die Suche, um gezielt durch das Archiv zu gehen.';
  }
}

function setArchiveSearch(value, options = {}) {
  if (options.userInput) _archiveSearchUserTouched = true;
  _archiveSearch = String(value ?? '');
  _archiveSearchNeedle = normalizeSearchText(_archiveSearch);
  const input = document.getElementById('archive-search-input');
  const clearBtn = document.getElementById('archive-search-clear');
  if (input && input.value !== _archiveSearch) input.value = _archiveSearch;
  if (clearBtn) clearBtn.disabled = !_archiveSearchNeedle;

  clearTimeout(_archiveSearchRenderTimer);
  _archiveSearchRenderTimer = null;
  if (options.render === false) return;
  if (options.immediate) {
    renderAll();
    return;
  }
  _archiveSearchRenderTimer = setTimeout(() => {
    _archiveSearchRenderTimer = null;
    renderAll();
  }, 180);
}

function clearTransientSearchInputs() {
  clearTimeout(_archiveSearchRenderTimer);
  _archiveSearchRenderTimer = null;
  _archiveSearch = '';
  _archiveSearchNeedle = '';

  const archiveInput = document.getElementById('archive-search-input');
  if (archiveInput) archiveInput.value = '';
  const archiveClear = document.getElementById('archive-search-clear');
  if (archiveClear) archiveClear.disabled = true;

  ['cf-char-search', 'ec-char-search'].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = '';
  });
}

function clearArchiveSearchOnStartup() {
  _archiveSearchUserTouched = false;
  [0, 80, 250, 700, 1500].forEach(delay => {
    window.setTimeout(() => {
      if (_archiveSearchUserTouched) return;
      const archiveInput = document.getElementById('archive-search-input');
      const hadSearch = !!_archiveSearchNeedle || !!archiveInput?.value;
      _archiveSearch = '';
      _archiveSearchNeedle = '';
      if (archiveInput) archiveInput.value = '';
      const archiveClear = document.getElementById('archive-search-clear');
      if (archiveClear) archiveClear.disabled = true;
      if (hadSearch) renderAll();
    }, delay);
  });
}

function clearTransientSearchInputsAfterBrowserRestore() {
  window.setTimeout(() => {
    const hadArchiveSearch = !!_archiveSearchNeedle || !!document.getElementById('archive-search-input')?.value;
    clearTransientSearchInputs();
    if (hadArchiveSearch) renderAll();
    applyCommentCharacterFilter?.();
    applyEditCharacterFilter?.();
  }, 0);
}

function shouldRenderArchiveDrilldown(tab = _activeTab) {
  return tab !== 'Alle' && tab !== 'Charaktere' && tab !== 'Kreaturen' && !_archiveSearchNeedle;
}

function getArchiveTabSections(sections = [], tab = _activeTab) {
  return sections.filter(section => (section.tab || section.key) === tab);
}

function getArchiveRootSection(tabSections = [], tab = _activeTab) {
  const root = tabSections.find(section => !getSectionPathParts(section).length);
  if (root) return root;
  return {
    key: tab || 'Archiv',
    tab: tab || 'Archiv',
    desc: getThemeMetaForTab(tab, tabSections).note,
    entries: []
  };
}

function switchTab(tab, options = {}) {
  const hasPath = Array.isArray(options.path);
  const path = hasPath ? AleriaArchiveRegisterSplit.resolvePath(tab, options.path) : [];
  tab = AleriaArchiveRegisterSplit.getDisplayTab(tab, path);
  _activeTab = tab;
  if (options.resetPath) setActiveArchivePath(tab, []);
  if (hasPath) {
    setActiveArchivePath(tab, path);
    expandArchiveHierarchyPath(tab, path);
  }
  // renderAll passes sections to synchronize the existing view, not to visit a new one.
  if (!options.sections) globalThis.dispatchEvent?.(new CustomEvent('almanach:archive-moved'));
  const main = document.getElementById('main-content');
  const rendered = main?.dataset.archiveRenderedTab === tab
    || (!!_archiveSearchNeedle && main?.dataset.archiveRenderedSearch === _archiveSearchNeedle);
  // Direct sidebar/profile navigation uses the same entry point as tab buttons.
  // Its target may not have been mounted yet on the lightweight overview.
  if (options.render || hasPath || (!options.sections && !rendered)) {
    renderAll();
    return;
  }
  document.querySelectorAll('.gallery-tab-group-main .gallery-tab-btn').forEach(btn => {
    const isActive = btn.dataset.tab === tab;
    btn.classList.toggle('active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-archive-register-tab]').forEach(register => {
    const isActive = register.dataset.archiveRegisterTab === tab;
    register.classList.toggle('is-current', isActive);
    if (isActive) register.setAttribute('aria-current', 'page');
    else register.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-archive-dashboard]').forEach(dashboard => {
    dashboard.hidden = tab !== 'Alle' || !!_archiveSearchNeedle;
  });
  document.querySelectorAll('.section-block').forEach(block => {
    const blockTab = block.dataset.tab;
    const hasMatches = block.dataset.hasMatches !== 'false';
    const show = hasMatches && ((_archiveSearchNeedle && tab === 'Alle') || blockTab === tab);
    block.classList.toggle('visible', show);
  });
  applyArchiveTheme(tab, options.sections);
  updateArchiveSearchUI();
}

function renderAll() {
  const main    = document.getElementById('main-content');
  const tabsNav = document.getElementById('gallery-tabs');
  if (!main || !tabsNav) return;
  _activeTab = AleriaArchiveRegisterSplit.getDisplayTab(_activeTab);
  const previousHierarchy = main.querySelector('[data-archive-hierarchy-tab]');
  const previousHierarchyTab = previousHierarchy?.dataset.archiveHierarchyTab || '';
  const previousHierarchyScroll = previousHierarchy?.querySelector('.archive-hierarchy-tree-scroll')?.scrollTop || 0;
  const navigationOpen = previousHierarchyTab === _activeTab
    ? previousHierarchy.querySelector('.archive-hierarchy-tree')?.open
    : !window.matchMedia('(max-width: 1100px)').matches;
  clearTimeout(_archiveSearchRenderTimer);
  _archiveSearchRenderTimer = null;
  const sections = getArchiveDisplaySections();
  const searchActive = !!_archiveSearchNeedle;
  const showDashboard = _activeTab === 'Alle' && !searchActive;
  const showCharacters = _activeTab === 'Charaktere' || searchActive;
  const showCreatures = _activeTab === 'Kreaturen' || searchActive;
  const sectionByEntry = new Map();
  sections.forEach(section => {
    (section.entries || []).forEach(entry => {
      if (entry) sectionByEntry.set(entry, section);
    });
  });
  const customSectionSignatures = new Set(_customSections.map(section => makeSectionSignature(section)));
  let entryMatchCount = !searchActive && !shouldRenderArchiveDrilldown(_activeTab)
    ? sections.reduce((count, section) => count + section.entries.length, 0) : 0;
  const matchedPlaces = new Set();
  let sectionMatchCount = !searchActive && !shouldRenderArchiveDrilldown(_activeTab) ? sections.length : 0;
  let priorityCardImageBudget = 10;

  const activeEl = document.activeElement;
  const refocusArchiveTab = tabsNav.contains(activeEl) && activeEl?.dataset.archiveAction === 'switch-tab';
  const refocusSearch = activeEl && activeEl.id === 'archive-search-input';
  const searchSelectionStart = refocusSearch ? activeEl.selectionStart : null;
  const searchSelectionEnd = refocusSearch ? activeEl.selectionEnd : null;

  main.innerHTML = '';
  AleriaArchiveNavigation.mount(tabsNav, sections, { activeTab: _activeTab, focusActiveTab: refocusArchiveTab });

  const toolbar = document.createElement('div');
  toolbar.className = 'archive-toolbar';
  toolbar.hidden = _activeTab === 'Charaktere' && !_archiveSearchNeedle;
  toolbar.innerHTML = `
    <label class="archive-toolbar-label" for="archive-search-input">Was suchst du in Aleria?</label>
    <div class="archive-search-wrap">
      <svg class="archive-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m15.5 15.5 5 5"></path></svg>
      <input class="archive-search-input" id="archive-search-input" name="aleria-archive-search-${Date.now()}" type="search" placeholder="Orte, Personen, Gilden …" title="Orte, Personen, Gilden und Überlieferungen suchen" aria-describedby="archive-search-meta" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-form-type="other">
      <button class="archive-search-clear" id="archive-search-clear" type="button">Leeren</button>
    </div>
    <div class="archive-search-meta" id="archive-search-meta"></div>`;
  main.appendChild(toolbar);

  if (showDashboard) {
    const dashboard = document.createElement('div');
    dashboard.dataset.archiveDashboard = 'true';
    dashboard.innerHTML = renderArchiveDashboard(sections);
    main.appendChild(dashboard);
    document.dispatchEvent(new CustomEvent('almanach-dashboard-rendered'));
    if (typeof refreshAlmanachDashboardSceneActivity === 'function') {
      refreshAlmanachDashboardSceneActivity(sections);
    }
  }

  const searchInput = toolbar.querySelector('#archive-search-input');
  const clearBtn = toolbar.querySelector('#archive-search-clear');
  searchInput.value = _archiveSearch;
  searchInput.addEventListener('input', e => setArchiveSearch(e.target.value, { userInput: true }));
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Escape' && _archiveSearchNeedle) {
      e.preventDefault();
      setArchiveSearch('', { immediate: true });
    }
  });
  clearBtn.addEventListener('click', () => {
    if (_archiveSearchNeedle) setArchiveSearch('', { immediate: true });
  });

  const emptyState = document.createElement('div');
  emptyState.className = 'archive-empty-state';
  emptyState.id = 'archive-empty-state';
  emptyState.innerHTML = `
    <div class="archive-empty-title">Keine Archivtreffer</div>
    <div class="archive-empty-text" id="archive-empty-text"></div>`;
  main.appendChild(emptyState);

  let renderSections = searchActive ? sections : [];
  const hierarchyBySignature = new Map();
  if (shouldRenderArchiveDrilldown(_activeTab)) {
    const currentPath = getActiveArchivePath(_activeTab);
    const tabSections = getArchiveTabSections(sections, _activeTab);
    const hierarchyModel = buildArchiveHierarchyModel(tabSections, _activeTab);
    const selectedNode = findArchiveHierarchyNode(hierarchyModel.root, currentPath) || hierarchyModel.root;
    const renderSection = getArchiveHierarchySection(selectedNode, _activeTab);
    const renderSignature = makeSectionSignature(renderSection);
    renderSections = [renderSection];
    hierarchyBySignature.set(renderSignature, {
      model: hierarchyModel,
      selectedNode
    });
  }

  // Build section blocks
  renderSections.forEach(section => {
    const filteredEntries = _archiveSearchNeedle
      ? section.entries.filter(entry => matchesArchiveSearch(buildEntrySearchText(entry, section))) : section.entries;
    entryMatchCount += filteredEntries.length;
    const sectionSignature = makeSectionSignature(section);
    const placeHref = matchedPlaces.has(sectionSignature) ? '' : getArchivePlaceSearchHref(section);
    if (placeHref) matchedPlaces.add(sectionSignature);
    const hierarchy = hierarchyBySignature.get(sectionSignature) || null;
    const showEmptySection = !_archiveSearchNeedle && !section.entries.length && !hierarchy;
    const hasMatches = filteredEntries.length || placeHref || showEmptySection || hierarchy;
    const showCardGrid = !placeHref || filteredEntries.length > 0;
    if (hasMatches) sectionMatchCount++;
    const theme = getThemeMetaForSection(section, sections);
    const sectionDepth = getSectionPathParts(section).length;
    const block = document.createElement('div');
    block.className = `section-block visible archive-section-depth-${Math.min(sectionDepth, 4)}`;
    block.dataset.tab = section.tab || section.key;
    block.dataset.sectionTheme = theme.slug;
    block.dataset.sectionDepth = String(sectionDepth);
    block.dataset.hasMatches = hasMatches ? 'true' : 'false';
    if (hierarchy) block.classList.add('archive-section-browser');
    block.innerHTML = hierarchy
      ? `<div class="archive-browser-layout" data-archive-hierarchy-tab="${escapeHtml(hierarchy.model.tab)}">
          ${renderArchiveHierarchyBrowser(hierarchy.model, hierarchy.selectedNode.path, { navigationOpen })}
          <section class="archive-browser-content" id="archive-hierarchy-content" aria-label="Module des gewählten Bereichs">
            ${renderArchiveHierarchyContentHeading(hierarchy.selectedNode, hierarchy.model)}
            <div class="card-grid"></div>
          </section>
        </div>`
      : `${renderArchiveSectionBand(section, filteredEntries, { placeHref, isCustom: customSectionSignatures.has(makeSectionSignature(AleriaArchiveRegisterSplit.getStoredSection(section))) })}${showCardGrid ? '<div class="card-grid"></div>' : ''}`;
    main.appendChild(block);
    const grid = block.querySelector('.card-grid');
    if (grid) priorityCardImageBudget -= renderArchiveSectionCards(grid, section, filteredEntries, {
      sectionByEntry: hierarchy ? sectionByEntry : null, manageMode: _archiveManageMode,
      priorityImageBudget: priorityCardImageBudget, searchActive: !!_archiveSearchNeedle
    });
    if (hierarchy) AleriaArchiveHierarchyController.mount(block.querySelector('[data-archive-hierarchy-tab]'), {
      model: hierarchy.model, sectionByEntry, manageMode: _archiveManageMode
    });
  });

  const nextHierarchy = main.querySelector('[data-archive-hierarchy-tab]');
  if (nextHierarchy?.dataset.archiveHierarchyTab === previousHierarchyTab) {
    const nextTreeScroll = nextHierarchy.querySelector('.archive-hierarchy-tree-scroll');
    if (nextTreeScroll) nextTreeScroll.scrollTop = previousHierarchyScroll;
  }

  // Charaktere Sektion
  let charBlock = null;
  if (showCharacters) {
    charBlock = document.createElement('div');
    charBlock.className = 'section-block visible';
    charBlock.dataset.tab = 'Charaktere';
    charBlock.dataset.sectionTheme = 'charaktere';
    charBlock.dataset.hasMatches = _archiveSearchNeedle ? 'false' : 'true';
    charBlock.innerHTML = `
    <div class="section-header"><span class="section-title"><span>Charaktere</span></span></div>
    <div class="section-kicker">Personenregister, Porträts und Rollenprofile des Almanachs.</div>
    <div class="char-subtabs-bar" id="char-subtabs-bar"></div>
    <div class="char-grid" id="char-grid"></div>`;
    main.appendChild(charBlock);
  }

  let creatureBlock = null;
  if (showCreatures) {
    creatureBlock = document.createElement('div');
    creatureBlock.className = 'section-block visible';
    creatureBlock.dataset.tab = 'Kreaturen';
    creatureBlock.dataset.sectionTheme = 'kreaturen';
    creatureBlock.dataset.hasMatches = 'true';
    creatureBlock.innerHTML = `
    <div class="section-header"><span class="section-title"><span>Kreaturen</span></span></div>
    <div class="section-kicker">Monster, NSCs und mehrfach einsetzbare Gegner-Vorlagen.</div>
    <div id="creature-library-root"></div>`;
    main.appendChild(creatureBlock);
  }
  _archiveEntryMatchCount = entryMatchCount;
  _archivePlaceMatchCount = matchedPlaces.size;
  _archiveEntrySectionMatchCount = sectionMatchCount;
  _archiveSectionMatchCount = sectionMatchCount
    + ((charBlock ? charBlock.dataset.hasMatches !== 'false' : !searchActive) ? 1 : 0)
    + ((creatureBlock ? creatureBlock.dataset.hasMatches !== 'false' : !searchActive) ? 1 : 0);
  main.dataset.archiveRenderedTab = _activeTab;
  main.dataset.archiveRenderedSearch = _archiveSearchNeedle;
  switchTab(_activeTab, { sections });

  if (refocusSearch) {
    const nextInput = document.getElementById('archive-search-input');
    if (nextInput) {
      nextInput.focus({ preventScroll: true });
      if (searchSelectionStart !== null && searchSelectionEnd !== null) {
        nextInput.setSelectionRange(searchSelectionStart, searchSelectionEnd);
      }
    }
  }
  if (showCharacters) {
    if (typeof AleriaCharacterDirectory !== 'undefined') void AleriaCharacterDirectory.load().catch(() => {});
    else loadCharacters();
  }
  if (showCreatures) window.AleriaCreatures?.mount?.();
}

async function initPage() {
  if (_appInitialized) return;
  await loadModuleStore();
  await cleanupLocalAlmanachStorage();
  _appInitialized = true;
  document.addEventListener('click', handleArchiveActionClick);
  document.addEventListener('change', handleArchiveActionChange);
  document.addEventListener('pointerover', handleArchiveEntryPreload);
  document.addEventListener('focusin', handleArchiveEntryPreload);
  clearTransientSearchInputs();
  renderAll();
  bindInlineModuleLivePreviewSync();
  clearArchiveSearchOnStartup();
  clearTransientSearchInputsAfterBrowserRestore();
  setupModuleStoreRemoteSync();
  loadSidebarFeed();
}

function renderStaticCommentSequence(blocks) {
  if (!Array.isArray(blocks) || !blocks.length) return '';
  return blocks.map((block, index) => {
    const divider = index > 0
      ? `<div class="comment-divider"><span class="comment-divider-icon">✦</span></div>`
      : '';

    if (block?.narrator) {
      const text = String(block.text || '').trim();
      if (!text) return '';
      return `
        ${divider}
        <div class="comment-narrator">
          <div class="comment-narrator-text">${parseCommentMarkup(text)}</div>
        </div>`;
    }

    const name = String(block?.name || '').trim();
    const title = String(block?.title || '').trim();
    const text = String(block?.text || '').trim();
    if (!name && !text) return '';

    const side = String(block?.side || 'left').trim() === 'right' ? 'right' : 'left';
    const safeName = escapeHtml(name || 'Unbekannt');
    const safeTitle = escapeHtml(title);
    const portraitSrc = sanitizeImageSrc(block?.portrait || '');
    const portrait = portraitSrc
      ? `<img class="comment-portrait" src="${portraitSrc}" alt="${safeName}" loading="lazy" decoding="async">`
      : `<div class="comment-portrait-placeholder">${getInitialChar(name)}</div>`;

    return `
      ${divider}
      <div class="comment-entry ${side}">
        ${portrait}
        <div class="comment-content">
          <div class="comment-char-header">
            <div class="comment-char-name">${safeName}</div>
            ${title ? `<div class="comment-char-title">${safeTitle}</div>` : ''}
          </div>
          <div class="comment-body">
            <span class="comment-quote-mark">"</span><span class="comment-text">${parseCommentMarkup(text)}</span>
          </div>
        </div>
      </div>`;
  }).filter(Boolean).join('');
}
