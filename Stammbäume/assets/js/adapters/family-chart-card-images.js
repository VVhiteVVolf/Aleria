import { FAMILY_CHART_CARD_LAYOUT } from './family-chart-card-renderer.js';

const DEFERRED_IMAGE = '[data-chart-image-source]';
const MINIMUM_CARD_WIDTH = 72;
const ZOOM_END_EVENT = 'end.familyChartImages';

function loadImage(image) {
  const source = image.dataset.chartImageSource;
  if (!source) return;
  image.src = source;
  delete image.dataset.chartImageSource;
}

export function createFamilyChartCardImageLoader({ container, runtime }) {
  const canvas = container.querySelector('#f3Canvas');
  const zoom = canvas?.__zoomObj;
  const { d3, IntersectionObserver: Observer } = runtime;
  if (typeof Observer !== 'function' || typeof zoom?.on !== 'function'
    || typeof d3?.zoomTransform !== 'function') return null;

  let viewportSettled = false;
  let observing = false;

  function canObserve() {
    return viewportSettled && d3.zoomTransform(canvas).k * FAMILY_CHART_CARD_LAYOUT.width >= MINIMUM_CARD_WIDTH;
  }

  // The implicit viewport root also respects Family Chart's clipped canvas and
  // the containing page when the chart runs in a same-origin iframe.
  const observer = new Observer(entries => {
    if (!canObserve()) return;
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting || !container.contains(target)) return;
      loadImage(target);
      observer.unobserve(target);
    });
  }, { rootMargin: '96px' });

  function refresh() {
    observer.disconnect();
    observing = canObserve();
    if (observing) container.querySelectorAll(DEFERRED_IMAGE).forEach(image => observer.observe(image));
  }

  zoom.on(ZOOM_END_EVENT, () => {
    // The initial fit also raises this event. Before it runs, D3 reports a
    // temporary identity transform even for trees that will open much smaller.
    viewportSettled = true;
    if (observing !== canObserve()) refresh();
  });

  return {
    refresh,
    destroy() {
      viewportSettled = false;
      zoom.on(ZOOM_END_EVENT, null);
      observer.disconnect();
    }
  };
}
