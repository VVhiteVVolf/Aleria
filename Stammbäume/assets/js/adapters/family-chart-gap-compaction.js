import { cardRectangle, cardStepForAxis, shiftNodeAlongCrossAxis } from './family-chart-collision-geometry.js';

/** Close only empty strips that span every generation. Cards on either side
 * retain their order and local spacing, including couples and house knots.
 */
export function compactFamilyChartGaps({ tree, orientation = 'vertical', alignedGroups = [] }) {
  const axis = orientation === 'horizontal' ? 'y' : 'x';
  const [start, end] = axis === 'x' ? ['left', 'right'] : ['top', 'bottom'];
  const maximumGap = cardStepForAxis(axis);
  const nodes = (tree?.data || []).filter(node => Number.isFinite(node.x) && Number.isFinite(node.y));
  const cardsById = new Map();
  const intervals = [];

  for (const node of nodes) {
    if (node.data?.data?.aleria?.virtualType === 'overview-root') continue;
    const rect = cardRectangle(node);
    intervals.push([rect[start], rect[end]]);
    const id = node.data?.id;
    const range = cardsById.get(id) || [Infinity, -Infinity];
    cardsById.set(id, [Math.min(range[0], rect[start]), Math.max(range[1], rect[end])]);
  }
  // Protect centering that still holds after collision and branch repair.
  for (const [anchorIds, referenceIds] of alignedGroups) {
    const anchor = groupRange(anchorIds, cardsById);
    const reference = groupRange(referenceIds, cardsById);
    if (!anchor || !reference || Math.abs(anchor[0] + anchor[1] - reference[0] - reference[1]) > 0.01) continue;
    intervals.push([Math.min(anchor[0], reference[0]), Math.max(anchor[1], reference[1])]);
  }

  const gaps = [];
  let occupiedEnd = -Infinity;
  for (const [left, right] of intervals.sort((a, b) => a[0] - b[0])) {
    const width = left - occupiedEnd - maximumGap;
    if (Number.isFinite(width) && width > 0) {
      gaps.push({ from: occupiedEnd + maximumGap / 2, width });
    }
    occupiedEnd = Math.max(occupiedEnd, right);
  }

  if (!gaps.length) return Object.freeze([]);
  for (const node of nodes) {
    const coordinate = Number(node[axis]);
    const removed = gaps.reduce((total, { from, width }) => (
      total + Math.max(0, Math.min(width, coordinate - from))
    ), 0);
    if (removed) shiftNodeAlongCrossAxis(node, axis, -removed);
  }
  return Object.freeze(gaps.map(Object.freeze));
}

function groupRange(ids, cardsById) {
  const ranges = ids.map(id => cardsById.get(id));
  if (!ranges.length || ranges.some(range => !range)) return null;
  return [Math.min(...ranges.map(range => range[0])), Math.max(...ranges.map(range => range[1]))];
}
