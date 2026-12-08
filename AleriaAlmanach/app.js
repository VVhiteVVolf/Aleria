(function () {
// Startup publishes readiness only after the local archive has rendered.
async function startAlmanachPage() {
  try {
    await initPage();
    window.dispatchEvent(new CustomEvent('almanach:app-ready'));
  } catch (error) {
    window.dispatchEvent(new CustomEvent('almanach:startup-error'));
    console.error('Almanach startup failed:', error);
  }
}

// Deferred scripts run while the document is interactive. The archive's
// renderers are available once all deferred scripts have executed.
if (document.readyState !== 'complete') {
  document.addEventListener('DOMContentLoaded', startAlmanachPage, { once: true });
} else {
  startAlmanachPage();
}
window.addEventListener('pageshow', clearTransientSearchInputsAfterBrowserRestore);
}());






