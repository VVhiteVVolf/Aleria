import { FAMILY_CHART_CARD_LAYOUT } from './family-chart-card-renderer.js';

export const FAMILY_CHART_CARD_GAP = 32;
const GEOMETRY_EPSILON = 1e-7;

export function shiftNodeAlongCrossAxis(node, axis, delta) {
  const coordinate = Number(node?.[axis]);
  if (Number.isFinite(coordinate)) node[axis] = coordinate + delta;
  const sourceCoordinate = Number(node?.sx);
  if (Number.isFinite(sourceCoordinate)) node.sx = sourceCoordinate + delta;
}

export function cardRectangle(node, deltaAxis = '', delta = 0) {
  const x = Number(node?.x) + (deltaAxis === 'x' ? delta : 0);
  const nodeKind = node?.nodeKind || node?.data?.data?.nodeKind;
  const visualOffsetY = nodeKind === 'cadet-house' ? FAMILY_CHART_CARD_LAYOUT.linkedHouseOffsetY : 0;
  const y = Number(node?.y) + visualOffsetY + (deltaAxis === 'y' ? delta : 0);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  const halfWidth = FAMILY_CHART_CARD_LAYOUT.width / 2;
  const halfHeight = FAMILY_CHART_CARD_LAYOUT.height / 2;
  return {
    left: x - halfWidth,
    right: x + halfWidth,
    top: y - halfHeight,
    bottom: y + halfHeight
  };
}

export function rectanglesOverlap(first, second, padding = 8) {
  if (!first || !second) return false;
  return !(
    first.right + padding <= second.left + GEOMETRY_EPSILON
    || second.right + padding <= first.left + GEOMETRY_EPSILON
    || first.bottom + padding <= second.top + GEOMETRY_EPSILON
    || second.bottom + padding <= first.top + GEOMETRY_EPSILON
  );
}

function countShiftedCardCollisions(movingNodes, obstacles, axis, delta) {
  let collisions = 0;
  movingNodes.forEach(movingNode => {
    const movingRectangle = cardRectangle(movingNode, axis, delta);
    if (!movingRectangle) return;
    for (const obstacle of obstacles) {
      if (rectanglesOverlap(movingRectangle, obstacle)) collisions += 1;
    }
  });
  return collisions;
}

function collectStationaryCardRectangles(nodes) {
  return Array.from(nodes, node => cardRectangle(node)).filter(Boolean);
}

export function shiftedCollisionCount(movingNodes, stationaryNodes, axis, delta) {
  return countShiftedCardCollisions(movingNodes, collectStationaryCardRectangles(stationaryNodes), axis, delta);
}

export function cardStepForAxis(axis) {
  const cardSize = axis === 'x'
    ? FAMILY_CHART_CARD_LAYOUT.width
    : FAMILY_CHART_CARD_LAYOUT.height;
  return cardSize + FAMILY_CHART_CARD_GAP;
}

/** Open intervals of cross-axis shifts that would collide with another card. */
export function collectForbiddenCrossAxisShifts(moving, stationary, axis, gap = FAMILY_CHART_CARD_GAP) {
  const [crossStart, crossEnd, mainStart, mainEnd] = axis === 'x'
    ? ['left', 'right', 'top', 'bottom']
    : ['top', 'bottom', 'left', 'right'];
  const intervals = [];
  const movingCards = moving.map(node => cardRectangle(node)).filter(Boolean);
  const obstacles = stationary.map(node => cardRectangle(node)).filter(Boolean);
  for (const card of movingCards) for (const obstacle of obstacles) {
    if (card[mainEnd] + gap <= obstacle[mainStart] || obstacle[mainEnd] + gap <= card[mainStart]) continue;
    intervals.push([obstacle[crossStart] - gap - card[crossEnd], obstacle[crossEnd] + gap - card[crossStart]]);
  }

  const merged = [];
  for (const interval of intervals.sort((a, b) => a[0] - b[0])) {
    const previous = merged.at(-1);
    if (previous && interval[0] < previous[1]) previous[1] = Math.max(previous[1], interval[1]);
    else merged.push(interval);
  }
  return merged;
}

export function findCollisionFreeGroupShift(
  movingNodes,
  stationaryNodes,
  axis,
  {
    preferredDirection = 0,
    maximumSlots = stationaryNodes.length + 2,
    allowOpposite = true
  } = {}
) {
  const movable = [...new Set((movingNodes || []).filter(Boolean))];
  const stationary = [...new Set((stationaryNodes || []).filter(Boolean))];
  if (!movable.length || !stationary.length) return null;
  const obstacles = collectStationaryCardRectangles(stationary);
  if (countShiftedCardCollisions(movable, obstacles, axis, 0) === 0) return 0;

  const movingCoordinates = movable
    .map(node => Number(node?.[axis]))
    .filter(Number.isFinite);
  const stationaryCoordinates = stationary
    .map(node => Number(node?.[axis]))
    .filter(Number.isFinite);
  if (!movingCoordinates.length || !stationaryCoordinates.length) return null;

  const movingCenter = (Math.min(...movingCoordinates) + Math.max(...movingCoordinates)) / 2;
  const stationaryCenter = (
    Math.min(...stationaryCoordinates) + Math.max(...stationaryCoordinates)
  ) / 2;
  const direction = preferredDirection === 1 || preferredDirection === -1
    ? preferredDirection
    : movingCenter >= stationaryCenter ? 1 : -1;
  const step = cardStepForAxis(axis);

  for (let slot = 1; slot <= maximumSlots; slot += 1) {
    const preferredDelta = direction * step * slot;
    if (countShiftedCardCollisions(movable, obstacles, axis, preferredDelta) === 0) {
      return preferredDelta;
    }
    if (allowOpposite) {
      const oppositeDelta = -preferredDelta;
      if (countShiftedCardCollisions(movable, obstacles, axis, oppositeDelta) === 0) {
        return oppositeDelta;
      }
    }
  }

  return null;
}
