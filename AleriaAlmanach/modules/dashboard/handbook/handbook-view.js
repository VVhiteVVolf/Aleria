const viewKey = 'ansicht';
const handbookView = 'handbuch';
const switchLink = document.querySelector('[data-almanach-design-switch]');

function getDesignDestination() {
  const url = new URL(window.location.href);
  const handbookActive = url.searchParams.get(viewKey) === handbookView;
  if (handbookActive) url.searchParams.delete(viewKey);
  else url.searchParams.set(viewKey, handbookView);
  return { url, handbookActive };
}

function syncDesign() {
  const { url, handbookActive } = getDesignDestination();
  if (handbookActive) document.body.dataset.almanachDesign = 'handbook';
  else delete document.body.dataset.almanachDesign;

  if (!switchLink) return;
  switchLink.href = url.href;
  switchLink.textContent = handbookActive ? 'Klassische Ansicht' : 'Handbuch-Ansicht';
}

switchLink?.addEventListener('click', event => {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  window.history.replaceState(window.history.state, '', getDesignDestination().url);
  syncDesign();
});

window.addEventListener('popstate', syncDesign);
syncDesign();
