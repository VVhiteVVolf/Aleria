// The browser owns the stack, including ordinary document links and its own back/forward buttons.
const base = new URL('../../../', import.meta.url);
const homeURL = new URL('AleriaAlmanach/AleriaAlmanach.html', base);
const controls = new Set();

export function availableDirections(host) {
  const navigation = host.navigation;
  if (navigation?.currentEntry?.index >= 0) {
    return { back: navigation.canGoBack, forward: navigation.canGoForward };
  }
  // Older engines only expose the combined length. Traversal at either end is a no-op.
  return { back: host.history.length > 1, forward: host.history.length > 1 };
}

function refresh() {
  const directions = availableDirections(window);
  for (const nav of controls) {
    if (!nav.isConnected) { controls.delete(nav); continue; }
    for (const button of nav.querySelectorAll('[data-traverse]')) {
      button.disabled = !directions[button.dataset.traverse];
    }
  }
}

function install() {
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('./reading-controls.css', import.meta.url).href;
  document.head.append(style);
  window.navigation?.addEventListener('currententrychange', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('popstate', refresh);
  window.addEventListener('hashchange', refresh);
  window.addEventListener('almanach:history-written', refresh);
}

export function mountReadingControls(container, { home, compact = false, arrowsOnly = false } = {}) {
  if (!container || container.querySelector(':scope > .aleria-history')) return;
  if (!controls.size) install();
  const nav = document.createElement('nav');
  nav.className = compact ? 'aleria-history aleria-history--compact' : 'aleria-history';
  nav.setAttribute('aria-label', 'Seitenverlauf');
  nav.innerHTML = `
    <button type="button" data-traverse="back" title="Zurück im Verlauf" aria-label="Zurück im Verlauf" disabled><span>Zurück</span></button>
    <a class="aleria-history-home" title="Zur Übersicht im Almanach" aria-label="Zur Übersicht im Almanach">Almanach</a>
    <button type="button" data-traverse="forward" title="Vorwärts im Verlauf" aria-label="Vorwärts im Verlauf" disabled><span>Vorwärts</span></button>`;
  const link = nav.querySelector('a');
  link.href = homeURL.href;
  if (arrowsOnly) link.remove();
  nav.addEventListener('click', event => {
    const button = event.target.closest('[data-traverse]');
    if (button && !button.disabled) {
      if (button.dataset.traverse === 'back') window.history.back();
      else window.history.forward();
    } else if (home && event.target.closest('a') === link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      home();
    }
  });
  container.prepend(nav);
  controls.add(nav);
  refresh();
}
