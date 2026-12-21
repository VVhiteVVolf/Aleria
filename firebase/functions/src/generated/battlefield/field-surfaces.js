import { neighbours, unit, vector } from './field-hex.js';
import { cellKey, distance, groundAt, objectAt, point, sameCell, stepCost, tokenFor } from './field-geometry.js';
import { areaCells } from './field-actions.js';

// Only actions whose rules explicitly alter the ground create persistent terrain.
const surfaces = new Map([
  ['elemente-regen', ['wet', 60]], ['elemente-mitternachtsoel', ['oil', 60]],
  ['elemente-fossilienschlag', ['oil', 60]], ['elemente-pyroklastischer-ausbruch', ['oil', 60]],
  ['elemente-kaelteeinbruch', ['freeze', 60]], ['elemente-geschlossener-stromkreis', ['ring', 6]],
  ['elemente-druckspitze', ['clear', 0]], ['schwarze-magie-blutregen', ['blood', 60]],
  ['schwarze-magie-blutsauger', ['drain', 0]]
]);

export function paintSurface(map, cells, kind, seconds = 0) {
  const tiles = new Map(map.ground.map(o => [cellKey(o), o]));
  for (const p of cells) {
    const k = cellKey(p);
    if (kind) tiles.set(k, { ...point(p), kind, seconds });
    else tiles.delete(k);
  }
  map.ground = [...tiles.values()];
}

export function tickGround(map, seconds) {
  if (!(seconds > 0)) return;
  map.ground = map.ground.filter(p => !p.seconds || (p.seconds -= seconds) > 0);
}

function spread(map, p, sourceKind) {
  const seen = new Set([cellKey(p)]), open = [p];
  for (const q of open) {
    for (const tile of map.ground) {
      if (tile.kind !== sourceKind || seen.has(cellKey(tile)) || distance(tile, q) !== 1) continue;
      seen.add(cellKey(tile)); open.push(tile);
    }
  }
  return open;
}

function applySurface(map, info, action) {
  if (action.imitation) return;
  const { spec, from, aim, target } = info;
  const [kind, seconds] = surfaces.get(spec.id) || [];
  const type = (action.effects || []).find(e => e.type === 'damage')?.damageType || action.weapon?.damageType;
  if (!kind && !['Feuer', 'Blitz', 'Kälte'].includes(type)) return;
  const cells = info.area || (spec.shape === 'single' ? [aim] : areaCells(map, spec, from, aim));
  if (kind === 'drain') {
    for (let i = 0; i < 3; i++) {
      const pool = map.ground.find(p => p.kind === 'blood' && distance(p, target, map) <= 2);
      if (pool) paintSurface(map, spread(map, pool, 'blood'), null);
    }
  } else if (spec.id === 'elemente-pyroklastischer-ausbruch') {
    paintSurface(map, areaCells(map, { shape: 'circle', radius: 2 }, from, target), 'oil', seconds);
  } else if (kind === 'clear') {
    paintSurface(map, cells.filter(p => ['fire', 'poison'].includes(groundAt(map, p))), null);
  } else if (kind === 'ring') {
    paintSurface(map, cells.filter(p => distance(p, from, map) > spec.radius - unit(map)), 'lightning', seconds);
  } else if (kind && kind !== 'freeze') {
    paintSurface(map, cells.filter(p => objectAt(map, p)?.kind !== 'wall'), kind, seconds);
  }
  for (const p of cells) {
    const prior = groundAt(map, p);
    if (prior === 'oil' && type === 'Feuer') paintSurface(map, spread(map, p, 'oil'), 'fire', 6);
    if (prior === 'ice' && type === 'Feuer') paintSurface(map, [p], 'wet', 60);
    if (prior === 'wet' && type === 'Blitz') paintSurface(map, spread(map, p, 'wet'), 'lightning', 6);
    if (prior === 'wet' && (type === 'Kälte' || kind === 'freeze')) paintSurface(map, [p], 'ice', 60);
  }
}

function forcedStep(map, token, source, meters, push) {
  const axis = vector(source,token);
  const score = p => {
    const ray = vector(token,p);
    return (axis.x*ray.x + axis.y*ray.y) * (push ? 1 : -1);
  };
  const path = [];
  if (!axis.x && !axis.y) return path;
  for (let left = meters; left + 1e-8 >= unit(map); left -= unit(map)) {
    const next = neighbours(token).sort((a,b) => score(b)-score(a))[0];
    if (!Number.isFinite(stepCost(map, token, next, token.id))) break;
    Object.assign(token, next);
    path.push(point(token));
  }
  return path;
}

// Wait until every target has resolved so that the first hit cannot alter the next target's save.
export function finishAction(map, hits) {
  // Forced movement does not spend the target's movement. Only entered cells trigger events.
  const movements = [];
  for (const { info, action, resolution, order } of hits) {
    if (!info || info.remoteTarget || resolution.actionType === 'channeling') continue;
    if (info.spec.id === 'beschwoerung-nebelschritt' && order?.aim &&
        !resolution.effectResults?.some(result => result.effect?.type === 'move' && result.applied === false)) {
      const landing = point(order.aim);
      movements.push({ id:info.from.id, kind:'blink', from:point(info.from), to:landing, path:[landing], cost:0 });
      Object.assign(info.from, landing);
    }
    if (hits[0].info === info || info.spec.shape === 'single' || info.spec.id === 'elemente-pyroklastischer-ausbruch') {
      applySurface(map, info, action);
    }
    for (const row of resolution.effectResults || []) {
      if (row.applied === false || row.effect?.type !== 'move') continue;
      const token = tokenFor(map, row.effect.target === 'self' ? info.from.id : info.target.id);
      if (!token || sameCell(token, info.from)) continue;
      const push = row.effect.movementKind === 'push', pull = row.effect.movementKind === 'pull';
      if (!push && !pull) continue;
      const from = point(token);
      const path = forcedStep(map, token, info.from, Math.min(60, Math.abs(row.effect.movementMeters || 0)), push);
      if (path.length) movements.push({ id:token.id, kind:row.effect.movementKind, from, to:point(token), path, cost:0 });
    }
  }
  return movements;
}
