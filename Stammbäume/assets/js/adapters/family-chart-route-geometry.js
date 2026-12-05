import { FAMILY_CHART_CARD_LAYOUT } from './family-chart-card-renderer.js';
import { cardRectangle as visualCardRectangle } from './family-chart-collision-geometry.js';

const DEFAULT_ROUTE_CLEARANCE = 10;

function finitePoint(point) {
  return point
    && Number.isFinite(Number(point.x))
    && Number.isFinite(Number(point.y));
}

function cardRectangle(point, clearance = 0) {
  const bounds = visualCardRectangle(point);
  return {
    left: bounds.left - clearance,
    right: bounds.right + clearance,
    top: bounds.top - clearance,
    bottom: bounds.bottom + clearance
  };
}

function collectRouteObstacles(cardPositions, excludedCardIds, clearance) {
  const excludedIds = new Set(excludedCardIds || []);
  return [...(cardPositions || new Map()).entries()]
    .filter(([cardId, point]) => !excludedIds.has(cardId) && finitePoint(point))
    .map(([cardId, point]) => ({ cardId, rectangle: cardRectangle(point, clearance) }));
}

function findRouteCardIntersections(routes, obstacles) {
  const hitIds = new Set();
  (routes || []).forEach(route => {
    for (let index = 1; index < (route || []).length; index += 1) {
      const first = route[index - 1];
      const second = route[index];
      const firstX = Number(first?.x), firstY = Number(first?.y);
      const secondX = Number(second?.x), secondY = Number(second?.y);
      if (!Number.isFinite(firstX) || !Number.isFinite(firstY)
        || !Number.isFinite(secondX) || !Number.isFinite(secondY)) continue;
      const vertical = Math.abs(firstX - secondX) < 0.001;
      if (!vertical && Math.abs(firstY - secondY) >= 0.001) continue;
      const coordinate = vertical ? firstX : firstY;
      const minimum = vertical ? Math.min(firstY, secondY) : Math.min(firstX, secondX);
      const maximum = vertical ? Math.max(firstY, secondY) : Math.max(firstX, secondX);
      for (const { cardId, rectangle } of obstacles) {
        const { left, right, top, bottom } = rectangle;
        const intersects = vertical
          ? coordinate > left && coordinate < right && maximum > top && bottom > minimum
          : coordinate > top && coordinate < bottom && maximum > left && right > minimum;
        if (intersects) hitIds.add(cardId);
      }
    }
  });
  return Object.freeze([...hitIds]);
}

export function countOrthogonalRouteCardIntersections(
  routes,
  cardPositions,
  excludedCardIds = [],
  clearance = DEFAULT_ROUTE_CLEARANCE
) {
  return findRouteCardIntersections(routes, collectRouteObstacles(cardPositions, excludedCardIds, clearance));
}

function candidateRailCoordinates({
  parentGeneration,
  childGeneration,
  cardPositions,
  orientation,
  clearance,
  avoidRailCoordinates,
  parentHalfSize: configuredParentHalfSize
}) {
  const cardHalfSize = orientation === 'horizontal'
    ? FAMILY_CHART_CARD_LAYOUT.width / 2
    : FAMILY_CHART_CARD_LAYOUT.height / 2;
  const parentHalfSize = configuredParentHalfSize ?? cardHalfSize;
  const childHalfSize = cardHalfSize;
  const direction = childGeneration >= parentGeneration ? 1 : -1;
  const parentEdge = parentGeneration + (direction * (parentHalfSize + clearance));
  const childEdge = childGeneration - (direction * (childHalfSize + clearance));
  const minimum = Math.min(parentEdge, childEdge);
  const maximum = Math.max(parentEdge, childEdge);
  const midpoint = parentGeneration + ((childGeneration - parentGeneration) / 2);
  const candidates = new Set([midpoint, parentEdge, childEdge]);
  for (const coordinate of avoidRailCoordinates) {
    candidates.add(coordinate - clearance);
    candidates.add(coordinate + clearance);
  }

  (cardPositions || new Map()).forEach(point => {
    if (!finitePoint(point)) return;
    const rectangle = cardRectangle(point, clearance);
    (orientation === 'horizontal' ? [rectangle.left, rectangle.right] : [rectangle.top, rectangle.bottom])
      .filter(value => value >= minimum && value <= maximum)
      .forEach(value => candidates.add(value));
  });

  return [...candidates]
    .filter(Number.isFinite)
    .filter(value => value >= minimum && value <= maximum)
    .sort((first, second) => Math.abs(first - midpoint) - Math.abs(second - midpoint));
}

/**
 * Chooses a generation rail only from the open gap between parent and child
 * rows. The chosen route never introduces an additional side detour: it keeps
 * the normal vertical-horizontal-vertical genealogy shape and merely avoids a
 * rail being drawn through an unrelated card.
 */
export function selectCollisionAwareRail({
  parentGeneration,
  childGeneration,
  cardPositions,
  relatedCardIds,
  orientation = 'vertical',
  buildRoutes,
  parentHalfSize,
  avoidRailCoordinates = [],
  clearance = DEFAULT_ROUTE_CLEARANCE
}) {
  if (typeof buildRoutes !== 'function') return null;
  const midpoint = parentGeneration + ((childGeneration - parentGeneration) / 2);
  const candidates = candidateRailCoordinates({
    parentGeneration,
    childGeneration,
    cardPositions,
    orientation,
    clearance,
    avoidRailCoordinates,
    parentHalfSize
  });
  const obstacles = collectRouteObstacles(cardPositions, relatedCardIds, clearance);
  const evaluated = candidates.map(railCoordinate => {
    const routes = buildRoutes(railCoordinate);
    const hitCardIds = findRouteCardIntersections(routes, obstacles);
    const nearbyRails = avoidRailCoordinates.filter(coordinate => Math.abs(railCoordinate - coordinate) < clearance - 0.001).length;
    return { railCoordinate, routes, hitCardIds, nearbyRails };
  });

  const selected = evaluated.sort((first, second) => (
    first.hitCardIds.length - second.hitCardIds.length
    || first.nearbyRails - second.nearbyRails
    || Math.abs(first.railCoordinate - midpoint) - Math.abs(second.railCoordinate - midpoint)
  ))[0];
  return selected ? Object.freeze({
    railCoordinate: selected.railCoordinate,
    routes: Object.freeze(selected.routes.map(route => Object.freeze(route))),
    hitCardIds: Object.freeze(selected.hitCardIds)
  }) : null;
}

function orthogonalRouteLength(route) {
  return (route || []).slice(1).reduce((sum, point, index) => {
    const previous = route[index];
    return sum
      + Math.abs(Number(point.x) - Number(previous.x))
      + Math.abs(Number(point.y) - Number(previous.y));
  }, 0);
}

/** A bounded local escape when a vertical stem, rather than its rail, is blocked. */
export function selectCollisionAwareParentageDetour({ first, second, route, cardPositions, relatedCardIds, orientation = 'vertical', clearance = DEFAULT_ROUTE_CLEARANCE }) {
  const obstacles = collectRouteObstacles(cardPositions, relatedCardIds, clearance);
  if (!findRouteCardIntersections([route], obstacles).length) return route;
  const generation = orientation === 'horizontal' ? 'x' : 'y';
  const cross = generation === 'x' ? 'y' : 'x';
  const generationHalfSize = generation === 'x' ? FAMILY_CHART_CARD_LAYOUT.width / 2 : FAMILY_CHART_CARD_LAYOUT.height / 2;
  const crossHalfSize = cross === 'x' ? FAMILY_CHART_CARD_LAYOUT.width / 2 : FAMILY_CHART_CARD_LAYOUT.height / 2;
  const direction = second[generation] >= first[generation] ? 1 : -1;
  const gap = Math.abs(second[generation] - first[generation]);
  const exitDistance = gap > 2 * (generationHalfSize + clearance) ? generationHalfSize + clearance : clearance;
  const entryDistance = Math.min(generationHalfSize + clearance, Math.max(clearance, gap - exitDistance));
  const exit = first[generation] + direction * exitDistance;
  const entry = second[generation] - direction * entryDistance;
  const minimum = Math.min(first[cross], second[cross]) - FAMILY_CHART_CARD_LAYOUT.width * 2;
  const maximum = Math.max(first[cross], second[cross]) + FAMILY_CHART_CARD_LAYOUT.width * 2;
  const lanes = new Set([minimum, maximum]);
  cardPositions.forEach(point => {
    [point[cross] - crossHalfSize - clearance, point[cross] + crossHalfSize + clearance]
      .filter(value => value >= minimum && value <= maximum).forEach(value => lanes.add(value));
  });
  const candidates = [route, ...[...lanes].map(lane => [
    first, { [cross]: first[cross], [generation]: exit },
    { [cross]: lane, [generation]: exit }, { [cross]: lane, [generation]: entry },
    { [cross]: second[cross], [generation]: entry }, second
  ])];
  return candidates.map(candidate => ({
    route: candidate,
    hits: findRouteCardIntersections([candidate], obstacles).length,
    length: orthogonalRouteLength(candidate)
  })).sort((a, b) => a.hits - b.hits || a.length - b.length)[0].route;
}

function partnershipLaneRoute(first, second, orientation, laneCoordinate) {
  return orientation === 'horizontal'
    ? [first, { x: laneCoordinate, y: first.y }, { x: laneCoordinate, y: second.y }, second]
    : [first, { x: first.x, y: laneCoordinate }, { x: second.x, y: laneCoordinate }, second];
}

/**
 * Keeps a partnership straight whenever the direct card-edge connection is
 * clear. With three or more partners in one row, however, the outer
 * relationship would necessarily run through the inner partner card. Only in
 * that case is a compact lane immediately above or below the cards selected.
 * This is intentionally a local U-route, never a remote generation-spanning
 * detour.
 */
export function selectCollisionAwarePartnershipRoute({
  first,
  second,
  directRoute = [],
  cardPositions,
  relatedCardIds,
  orientation = 'vertical',
  preferredSide = 'after',
  clearance = DEFAULT_ROUTE_CLEARANCE
}) {
  if (!finitePoint(first) || !finitePoint(second)) return Object.freeze([]);
  const halfSize = orientation === 'horizontal'
    ? FAMILY_CHART_CARD_LAYOUT.width / 2
    : FAMILY_CHART_CARD_LAYOUT.height / 2;
  const firstGeneration = orientation === 'horizontal' ? Number(first.x) : Number(first.y);
  const secondGeneration = orientation === 'horizontal' ? Number(second.x) : Number(second.y);
  const beforeLane = Math.min(firstGeneration, secondGeneration) - halfSize - clearance;
  const afterLane = Math.max(firstGeneration, secondGeneration) + halfSize + clearance;
  const laneCandidates = preferredSide === 'before'
    ? [['before', beforeLane], ['after', afterLane]]
    : [['after', afterLane], ['before', beforeLane]];
  const obstacles = collectRouteObstacles(cardPositions, relatedCardIds, clearance);
  const candidates = [
    ...(directRoute.length >= 2 ? [{ kind: 'direct', route: directRoute, preference: 0 }] : []),
    ...laneCandidates.map(([kind, coordinate], index) => ({
      kind,
      route: partnershipLaneRoute(first, second, orientation, coordinate),
      preference: index + 1
    }))
  ].map(candidate => ({
    ...candidate,
    hitCardIds: findRouteCardIntersections([candidate.route], obstacles),
    length: orthogonalRouteLength(candidate.route)
  }));

  const selected = candidates.sort((firstCandidate, secondCandidate) => (
    firstCandidate.hitCardIds.length - secondCandidate.hitCardIds.length
    || firstCandidate.length - secondCandidate.length
    || firstCandidate.preference - secondCandidate.preference
  ))[0];
  return Object.freeze(selected?.route || []);
}
