/* Owns the tab strip, overflow controls and the complete area chooser. */
const AleriaArchiveNavigation = (() => {
  let mounted = null;

  function render(sections, { activeTab = 'Alle' } = {}) {
    const primaryRegisterTabs = new Set(['Alle', 'Charaktere', 'Kreaturen']);
    const tabs = ['Alle', ...new Set(sections.map(section => section.tab || section.key).filter(tab => tab && !primaryRegisterTabs.has(tab)))];
    return `
      <div class="archive-tab-scroller">
        <button class="archive-tab-scroll" type="button" data-archive-navigation="scroll" data-direction="-1" aria-label="Vorherige Reiter" hidden>‹</button>
        <div class="gallery-tab-group gallery-tab-group-main">
          ${tabs.map(tab => `<button class="gallery-tab-btn${tab === activeTab ? ' active' : ''}" type="button" data-tab="${escapeHtml(tab)}" data-tab-theme="${escapeHtml(getThemeMetaForTab(tab, sections).slug)}" data-archive-action="switch-tab"${tab === activeTab ? ' aria-current="page"' : ''}>${escapeHtml(tab === 'Alle' ? 'Übersicht' : tab)}</button>`).join('')}
        </div>
        <button class="archive-tab-scroll" type="button" data-archive-navigation="scroll" data-direction="1" aria-label="Weitere Reiter" hidden>›</button>
      </div>
      <div class="archive-area-chooser">
        <button class="archive-area-toggle" type="button" data-archive-navigation="toggle-areas" aria-expanded="false" aria-controls="archive-area-panel">Alle Bereiche <span aria-hidden="true">⌄</span></button>
        <div class="archive-area-panel" id="archive-area-panel" role="region" aria-label="Alle Archivbereiche" hidden>
          <div class="archive-area-panel-head"><strong>Weltpfade</strong><button type="button" data-archive-navigation="close-areas" aria-label="Bereichsauswahl schließen">×</button></div>
          <button class="archive-area-home" type="button" data-archive-action="switch-tab" data-tab="Alle">Zur Übersicht <span aria-hidden="true">↗</span></button>
          <div class="archive-area-grid">${buildArchiveDashboardSectionCards(sections)}</div>
        </div>
      </div>`;
  }

  function mount(nav, sections, { activeTab = 'Alle', focusActiveTab = false } = {}) {
    // The search results change on every keystroke. Keep scroll, focus and
    // observers intact until the actual tabs or the chooser contents change.
    const markup = render(sections, { activeTab });
    if (mounted?.scroller === nav.firstElementChild && mounted?.markup === markup) {
      if (focusActiveTab) mounted.focusSelection();
      return;
    }
    mounted?.dispose();
    nav.innerHTML = markup;
    const abort = new AbortController();
    const { signal } = abort;
    const scroller = nav.querySelector('.archive-tab-scroller');
    const strip = nav.querySelector('.gallery-tab-group-main');
    const arrows = [...nav.querySelectorAll('[data-archive-navigation="scroll"]')];
    const panel = nav.querySelector('.archive-area-panel');
    const toggle = nav.querySelector('[data-archive-navigation="toggle-areas"]');
    const compact = window.matchMedia('(max-width: 1100px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function closeAreas(restoreFocus = false) {
      if (panel.hidden) return;
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus) toggle.focus({ preventScroll: true });
    }

    function updateArrows() {
      const { scrollWidth, clientWidth, scrollLeft } = strip;
      arrows.forEach(button => {
        button.disabled = button.dataset.direction === '-1'
          ? scrollLeft <= 1
          : scrollLeft + clientWidth >= scrollWidth - 1;
      });
    }

    nav.addEventListener('click', event => {
      const action = event.target.closest('[data-archive-navigation]')?.dataset.archiveNavigation;
      if (action === 'toggle-areas') {
        panel.hidden = !panel.hidden;
        toggle.setAttribute('aria-expanded', String(!panel.hidden));
        if (!panel.hidden) {
          panel.scrollTop = 0;
          panel.querySelector('button')?.focus({ preventScroll: true });
        }
      } else if (action === 'close-areas') closeAreas(true);
      else if (action === 'scroll') {
        const direction = Number(event.target.closest('[data-direction]').dataset.direction);
        strip.scrollBy({ left: direction * Math.max(160, strip.clientWidth * 0.75), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      }
      if (event.target.closest('[data-archive-action="switch-tab"]')) closeAreas();
    }, { signal });
    document.addEventListener('pointerdown', event => {
      if (!panel.contains(event.target) && !toggle.contains(event.target)) closeAreas();
    }, { signal });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); closeAreas(true); }
    }, { signal });
    nav.addEventListener('focusout', event => {
      if (event.relatedTarget && !panel.contains(event.relatedTarget) && event.relatedTarget !== toggle) closeAreas();
    }, { signal });
    strip.addEventListener('scroll', updateArrows, { passive: true, signal });
    compact.addEventListener('change', event => {
      const tree = document.querySelector('.archive-hierarchy-tree');
      if (tree) tree.open = !event.matches;
    }, { signal });
    panel.querySelectorAll('[data-tab]').forEach(button => {
      if (button.dataset.tab === activeTab) button.setAttribute('aria-current', 'page');
    });
    function focusSelection() {
      strip.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
    }
    function revealSelection() {
      const selected = strip.querySelector('[aria-current="page"]');
      if (!selected) return;
      const item = selected.getBoundingClientRect();
      const bounds = strip.getBoundingClientRect();
      if (item.left < bounds.left) strip.scrollLeft += item.left - bounds.left;
      else if (item.right > bounds.right) strip.scrollLeft += item.right - bounds.right;
    }
    // Measure after layout. Observe the outer track, since toggling the arrows
    // changes the width of the inner strip itself.
    function measure() {
      const overflowing = strip.scrollWidth > scroller.clientWidth + 1;
      scroller.classList.toggle('has-overflow', overflowing);
      arrows.forEach(button => { button.hidden = !overflowing; });
      revealSelection();
      updateArrows();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    document.fonts?.addEventListener('loadingdone', measure, { signal });
    mounted = { scroller, markup, focusSelection, dispose() { abort.abort(); observer.disconnect(); } };
    if (focusActiveTab) focusSelection();
  }

  return Object.freeze({ render, mount });
})();
