import { FAMILY_CHART_CARD_LAYOUT } from './family-chart-card-renderer.js';

const DEFERRED_IMAGE = '[data-chart-image-source]';
const MINIMUM_CARD_WIDTH = 72;
const MAX_RENDER_WAIT_MS = 500;
const ZOOM_END_EVENT = 'end.familyChartImages';

function loadImage(image) {
  const source = image.dataset.chartImageSource;
  if (!source) return;
  image.src = source;
  delete image.dataset.chartImageSource;
}

export function loadDeferredFamilyChartImages(container) {
  const images = [...container.querySelectorAll(DEFERRED_IMAGE)];
  images.forEach(loadImage);
  return images;
}

export function createFamilyChartCardImageLoader({ container, runtime }) {
  const canvas = container.querySelector('#f3Canvas');
  const zoom = canvas?.__zoomObj;
  const { d3, IntersectionObserver: Observer } = runtime;
  if (typeof Observer !== 'function' || typeof zoom?.on !== 'function'
    || typeof d3?.zoomTransform !== 'function') return null;

  let viewportSettled = false;
  let observing = false;
  let pendingFrame = null;

  function canObserve() {
    return viewportSettled && d3.zoomTransform(canvas).k * FAMILY_CHART_CARD_LAYOUT.width >= MINIMUM_CARD_WIDTH;
  }

  function hasReadableCards() {
    const card = container.querySelector('.aleria-chart-card');
    return !card || card.getBoundingClientRect().width >= MINIMUM_CARD_WIDTH;
  }

  function waitForRenderedZoom() {
    if (pendingFrame !== null || !runtime.requestAnimationFrame) return;
    const deadline = runtime.performance.now() + MAX_RENDER_WAIT_MS;
    function checkFrame(time) {
      pendingFrame = null;
      if (!canObserve()) return;
      if (hasReadableCards()) refresh();
      else if (time < deadline) pendingFrame = runtime.requestAnimationFrame(checkFrame);
      else {
        observer.disconnect();
        observing = false;
      }
    }
    pendingFrame = runtime.requestAnimationFrame(checkFrame);
  }

  function cancelRenderWait() {
    if (pendingFrame !== null) runtime.cancelAnimationFrame?.(pendingFrame);
    pendingFrame = null;
  }

  // The implicit viewport root also respects Family Chart's clipped canvas and
  // the containing page when the chart runs in a same-origin iframe.
  const observer = new Observer(entries => {
    if (!canObserve()) return;
    // On mobile Chromium the zoom event can precede changes to the card DOM.
    // An intersection from the old fit would otherwise load every tiny card.
    if (!hasReadableCards()) {
      waitForRenderedZoom();
      return;
    }
    const chart = container.getBoundingClientRect();
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting || !container.contains(target)) return;
      const bounds = target.getBoundingClientRect();
      if (bounds.right <= chart.left || bounds.left >= chart.right
        || bounds.bottom <= chart.top || bounds.top >= chart.bottom) return;
      loadImage(target);
      observer.unobserve(target);
    });
  }, { rootMargin: '96px' });

  function refresh() {
    cancelRenderWait();
    observer.disconnect();
    observing = canObserve();
    if (observing) container.querySelectorAll(DEFERRED_IMAGE).forEach(image => observer.observe(image));
  }

  zoom.on(ZOOM_END_EVENT, () => {
    // The initial fit also raises this event. Before it runs, D3 reports a
    // temporary identity transform even for trees that will open much smaller.
    viewportSettled = true;
    // A small pan can move a card into the chart without crossing the
    // observer's prefetch margin. Measure again after the camera settles.
    if (observing || canObserve()) refresh();
  });

  return {
    refresh,
    destroy() {
      viewportSettled = false;
      cancelRenderWait();
      zoom.on(ZOOM_END_EVENT, null);
      observer.disconnect();
    }
  };
}
