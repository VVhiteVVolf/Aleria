import { displace } from './field-displacement.js';
import { neighbours, unit } from './field-hex.js';
import { cellKey, sight, distance, groundAt, objectAt, point } from './field-geometry.js';
import { areaCells } from './field-actions.js';
import { setFixture, simpleLockAt } from './field-fixtures.js';
import { reachedField, resolveFieldLight, updateSustainedLight } from './field-light-actions.js';
import { tickLights } from './field-light.js';
import { revealAlongPath, revealInLight } from './field-concealment.js';

// Only actions whose rules explicitly alter the ground create persistent terrain.
const surfaces = new Map([
  ['elemente-erdbruch', ['rough', 0]], ['elemente-regen', ['wet', 60]], ['elemente-mitternachtsoel', ['oil', 60]],
  ['elemente-fossilienschlag', ['oil', 60]], ['elemente-pyroklastischer-ausbruch', ['oil', 60]],
  ['elementarismus-eisgleit', ['freeze', 0]], ['elemente-kaelteeinbruch', ['freeze', 60]], ['elemente-geschlossener-stromkreis', ['ring', 6]],
  ['elemente-druckspitze', ['clear', 0]], ['schwarze-magie-blutregen', ['blood', 60]],
  ['schwarze-magie-blutsauger', ['drain', 0]]
]);

export function paintSurface(map, cells, kind, seconds = 0, {oilOwner,thaw} = {}) {
  const tiles = new Map(map.ground.map(o => [cellKey(o), o]));
  for (const p of cells) {
    const k = cellKey(p);
    const prior=tiles.get(k);
    const base=prior?.base || (prior && !prior.seconds && !prior.thaw && !['fire','oil','poison','lightning','blood'].includes(prior.kind)
      ? {kind:prior.kind,...(prior.painted ? {painted:true} : {})} : null);
    if (kind) tiles.set(k, { ...point(p), kind, seconds, ...(oilOwner ? {oilOwner} : {}), ...(thaw ? {thaw} : {}), ...((seconds || thaw) && base ? {base} : {}) });
    else if (base) tiles.set(k,{...point(p),...base,seconds:0});
    else tiles.delete(k);
  }
  map.ground = [...tiles.values()];
}

// Count completed contributions of the owner, not seconds, speaker changes or individual bubbles.
// A turn only ages the ice that already existed when it began.
export function thawIce(map,speakers,prior) {
  if (!map.ground.some(p=>p.thaw)) return;
  map.ground = map.ground.flatMap(p=>{
    if (!p.thaw || !speakers.has(p.thaw.owner) || (prior && !prior.has(p))) return [p];
    if (p.thaw.remaining>1) return [{...p,thaw:{...p.thaw,remaining:p.thaw.remaining-1}}];
    return p.base ? [{...point(p),...p.base,seconds:0}] : [];
  });
}

export function tickGround(map, seconds) {
  if (!(seconds > 0)) return;
  map.ground = map.ground.flatMap(p => !p.seconds || p.seconds > seconds
    ? [p.seconds ? {...p,seconds:p.seconds-seconds} : p] : p.base ? [{...point(p),...p.base,seconds:0}] : []);
  tickLights(map,seconds);
  revealInLight(map);
}

export function spread(map, p, sourceKind) {
  const tiles=new Map(map.ground.filter(t=>t.kind===sourceKind).map(t=>[cellKey(t),t]));
  const open=[p],seen=new Set([cellKey(p)]);
  for (const q of open) {
    for (const next of neighbours(q)) {
      const key=cellKey(next);
      if (!tiles.has(key) || seen.has(key) || objectAt(map,next)?.kind==='wall' || sight(map,q,next).blocked) continue;
      if (sourceKind==='wet' && distance(p,next,map)>3) continue;
      seen.add(key);open.push(next);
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
  if (spec.id==='elemente-mitternachtsoel') {
    const prior = map.ground.filter(p=>p.kind==='oil' && p.oilOwner===from.id);
    if (prior.length) paintSurface(map,prior,null);
    paintSurface(map,cells.filter(p=>objectAt(map,p)?.kind!=='wall'),'oil',seconds,{oilOwner:from.id});
  } else if (spec.id==='elementarismus-eisgleit') {
    paintSurface(map,cells.filter(p=>groundAt(map,p)==='wet'),'ice',0,{thaw:{owner:from.id,remaining:3}});
    return;
  } else if (kind === 'drain') {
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
    if (prior === 'wet' && (type === 'Kälte' || kind === 'freeze')) paintSurface(map, [p], 'ice', seconds || 60);
  }
}

// Fixture state must only change on execution. The preview shares the underlying fixture objects.
function applyFixtures(map,info,action) {
  if (action.imitation) return;
  if (info.spec.delivery?.mode==='lock') {
    const lock = simpleLockAt(map,info.aim);
    if (lock?.fixture) setFixture(map,lock.fixture,true);
    return;
  }
  if (!['elemente-regen','schwarze-magie-blutregen','elemente-druckspitze'].includes(info.spec.id)) return;
  const keys = new Set((info.area || areaCells(map,info.spec,info.from,info.aim)).map(cellKey));
  // A thrown torch is a loose find, without a fixture. Dousing it removes
  // only its light. The item stays available for a subsequent pickup.
  if (map.lights?.length) map.lights=map.lights.filter(source =>
    source.kind!=='torch' || source.carrier || !source.owner?.startsWith('torch:') || !keys.has(cellKey(source)));
  for (const o of map.fixtures || []) {
    if (o.kind==='light' && o.on && ['torch','fire'].includes(o.source) && keys.has(cellKey(o))) setFixture(map,o,false);
  }
}

// The preview applies the exact same reactions to a disposable surface array.
export function surfacePreview(map,info,action){
  if(!info?.aim||info.error||!info.spec||info.remoteTarget)return [];
  const draft={...map};
  applySurface(draft,info,action);
  if(map.ground===draft.ground)return [];
  const previous=new Map(map.ground.map(t=>[cellKey(t),t.kind]));
  return draft.ground.filter(p=>previous.get(cellKey(p))!==p.kind);
}

// Wait until every target has resolved so that the first hit cannot alter the next target's save.
export function finishAction(map, hits, hiddenStop) {
  for (const { info, action, resolution } of hits) {
    updateSustainedLight(map,resolution);
    if (!info || resolution.actionType === 'channeling') continue;
    if (hits[0].info === info || info.spec.shape==='single') resolveFieldLight(map,{info,action,resolution});
    if (info.remoteTarget) continue;
    if (hits[0].info === info || info.spec.shape === 'single' || info.spec.id === 'elemente-pyroklastischer-ausbruch') {
      if (reachedField(resolution)) {
        applySurface(map, info, info.surfaceAction || action);
        applyFixtures(map, info, info.surfaceAction || action);
      }
    }
  }
  const movements = displace(map,hits,hiddenStop);
  for (const move of movements) revealAlongPath(map,move.id,move.path);
  revealInLight(map);
  return movements;
}
