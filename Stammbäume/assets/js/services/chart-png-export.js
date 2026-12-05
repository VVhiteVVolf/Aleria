import { loadDeferredFamilyChartImages } from '../adapters/family-chart-card-images.js';
import { loadWorkspaceScript } from './workspace-script-loader.js';

const PNG_RENDERER = new URL('../../../vendor/html2canvas/1.4.1/html2canvas.min.js', import.meta.url);
const PNG_IMAGE_TIMEOUT_MS = 20000;

function safeFileName(value) {
  return String(value || 'stammbaum')
    .toLocaleLowerCase('de')
    .replace(/[^a-z0-9äöüß]+/gi, '-')
    .replace(/^-|-$/g, '') || 'stammbaum';
}

function wait(milliseconds) {
  return new Promise(resolve => globalThis.setTimeout(resolve, milliseconds));
}

function alignClonedChartLayers(clonedPanel) {
  const links = clonedPanel.querySelector('svg.main_svg .view');
  const cards = clonedPanel.querySelector('#htmlSvg .cards_view');
  // Family Chart drives both layers with one camera, but html2canvas clones
  // the SVG from computed styles and the cards from inline styles.
  if (links && cards?.style.transform) links.style.transform = cards.style.transform;
}

async function prepareClonedChartImages(clonedPanel) {
  const images = loadDeferredFamilyChartImages(clonedPanel);
  if (!images.length) return;

  let timeout;
  try {
    await Promise.race([
      Promise.allSettled(images.map(image => image.decode?.())),
      new Promise(resolve => { timeout = globalThis.setTimeout(resolve, PNG_IMAGE_TIMEOUT_MS); })
    ]);
  } finally {
    globalThis.clearTimeout(timeout);
  }
}

export async function exportChartAsPng({
  element,
  title,
  fitChart,
  runtime = globalThis,
  documentRef = document
}) {
  if (typeof runtime.html2canvas !== 'function') {
    await loadWorkspaceScript(PNG_RENDERER, documentRef);
    if (typeof runtime.html2canvas !== 'function') throw new Error('Der PNG-Renderer ist nicht verfügbar.');
  }
  fitChart?.();
  await documentRef.fonts?.ready;
  await wait(420);
  const bounds = element.getBoundingClientRect();
  const longestSide = Math.max(bounds.width, bounds.height, 1);
  const scale = Math.max(2, Math.min(4, 12000 / longestSide));
  const canvas = await runtime.html2canvas(element, {
    backgroundColor: '#ead9b9',
    scale,
    useCORS: true,
    allowTaint: false,
    logging: false,
    imageTimeout: PNG_IMAGE_TIMEOUT_MS,
    removeContainer: true,
    onclone(_clonedDocument, clonedPanel) {
      clonedPanel.classList.add('is-exporting-png');
      const heading = clonedPanel.querySelector('#chart-heading');
      if (heading && title) heading.textContent = title;
      alignClonedChartLayers(clonedPanel);
      return prepareClonedChartImages(clonedPanel);
    }
  });
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 1));
  if (!blob) throw new Error('Das PNG konnte nicht erzeugt werden.');
  const url = URL.createObjectURL(blob);
  const anchor = documentRef.createElement('a');
  anchor.href = url;
  anchor.download = `${safeFileName(title)}-${Math.round(canvas.width)}x${Math.round(canvas.height)}.png`;
  try {
    anchor.click();
  } finally {
    URL.revokeObjectURL(url);
  }
  return Object.freeze({ width: canvas.width, height: canvas.height, scale });
}

