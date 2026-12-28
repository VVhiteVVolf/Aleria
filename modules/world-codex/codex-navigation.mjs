import '../../shared/handbook/navigation/page-navigation.mjs';
import { markTerritoryHeadings } from './codex-territory-headings.mjs?v=20260918a';
import { mountReadingPanels } from './codex-reading-panels.mjs?v=20261228-lesebreite';

/** Navigation and presentation semantics; editable document content stays intact. */
export function mountCodexNavigation(page) {
  if (!page || !document.body.classList.contains('world-codex')) return;
  const unmountReadingPanels = mountReadingPanels(page);
  const header = document.createElement('header');
  header.className = 'codex-masthead';
  const brand = document.createElement('a');
  brand.className = 'codex-brand';
  brand.href = '/Kontinente/index.html';
  brand.append('ALERIA');
  const subtitle = document.createElement('span');
  subtitle.textContent = 'ATLAS & CHRONIK';
  brand.append(subtitle);
  const chapters = document.createElement('details');
  chapters.className = 'codex-chapters';
  const summary = document.createElement('summary');
  summary.textContent = 'In dieser Chronik';
  const navigation = document.createElement('nav');
  navigation.setAttribute('aria-label', 'Kapitel dieser Chronik');
  const list = document.createElement('ol');
  list.className = 'codex-chapter-list';
  navigation.append(list);
  chapters.append(summary, navigation);
  header.append(brand, chapters);
  page.before(header);

  let frame = 0;
  let signature = null;
  function refresh() {
    frame = 0;
    markTerritoryHeadings(page);
    const title = page.querySelector('.kingdom-title, .haeuser-title, .grossstadt-template-frame > thead .pt-s-0004');
    if (title) {
      title.setAttribute('role', 'heading');
      title.setAttribute('aria-level', '1');
    }
    const headings = [...page.querySelectorAll('h2[id], .kingdom-section-heading[id], .codex-section-heading[id]')]
      .filter(heading => !heading.closest('[hidden], .is-family-card-source, .is-county-card-source, .place-error, .haeuser-error'));
    const nextSignature = headings.map(heading => `${heading.id}:${heading.textContent}`).join('|');
    if (nextSignature === signature) return;
    signature = nextSignature;
    const items = headings.map(heading => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent.trim().replace(/^\d+\s*[.)]+\s*/, '');
      item.append(link);
      return item;
    });
    list.replaceChildren(...items);
    chapters.hidden = items.length === 0;
    if (chapters.hidden) chapters.open = false;
  }
  function scheduleRefresh() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }
  navigation.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    chapters.open = false;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
  function dismissOutside(event) {
    if (chapters.open && !chapters.contains(event.target)) chapters.open = false;
  }
  function dismissWithEscape(event) {
    if (event.key === 'Escape' && !event.defaultPrevented && chapters.open) {
      chapters.open = false;
      summary.focus();
    }
  }
  // The native toggle event can arrive after the next key or click.
  const dismissal = new AbortController();
  document.addEventListener('click', dismissOutside, { signal: dismissal.signal });
  document.addEventListener('keydown', dismissWithEscape, { signal: dismissal.signal });
  const observer = new MutationObserver(scheduleRefresh);
  observer.observe(page, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['id', 'hidden'] });
  refresh();
  return () => {
    unmountReadingPanels();
    dismissal.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    header.remove();
  };
}

mountCodexNavigation(document.querySelector('.kingdom-page, .place-page, .haeuser-page'));
