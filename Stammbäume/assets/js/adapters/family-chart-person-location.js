import { FAMILY_CHART_CARD_LAYOUT } from './family-chart-card-renderer.js';

/** Pan and zoom to a rendered person while leaving the family root fixed. */
export function locateFamilyChartPerson(container, runtime, personId, { moveFocus = true } = {}) {
  const canvas = container.querySelector('#f3Canvas');
  const zoom = canvas?.__zoomObj;
  const d3 = runtime?.d3;
  if (!zoom || !d3?.select) return false;

  const element = Array.from(container.querySelectorAll('.card_cont')).find(card => (
    card.__data__?.data?.id === personId
  ));
  const card = element?.querySelector('.aleria-person-card');
  const point = element?.__data__;
  if (!card || !Number.isFinite(point?.x) || !Number.isFinite(point?.y)) return false;

  const { width, height } = canvas.getBoundingClientRect();
  if (width <= 0 || height <= 0) return false;
  const { width: cardWidth, height: cardHeight } = FAMILY_CHART_CARD_LAYOUT;
  const fitScale = 0.9 * Math.min(width / cardWidth, height / cardHeight);
  const currentScale = d3.zoomTransform(canvas).k;
  const scale = Math.min(Math.max(currentScale, 0.9), fitScale);
  const target = d3.zoomIdentity
    .translate(width / 2 - point.x * scale, height / 2 - point.y * scale)
    .scale(scale);

  d3.select(canvas).interrupt().call(zoom.transform, target);
  if (!moveFocus) return true;
  card.querySelector('.aleria-person-card__relations')?.focus({ preventScroll: true });
  const { top, bottom } = card.getBoundingClientRect();
  const viewportHeight = container.ownerDocument.documentElement.clientHeight;
  if (top < 0 || bottom > viewportHeight) container.scrollIntoView({ block: 'nearest' });
  return true;
}
