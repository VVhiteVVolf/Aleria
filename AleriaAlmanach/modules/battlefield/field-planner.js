import {syncRiders} from './field-metric.js';
import {freeRoutes} from './field-walk.js';
import {isFree} from './field-hex.js';
import {tokenAt} from './field-geometry.js';
import {surfacePreview} from './field-surfaces.js';
import {observerView,personalSight,preparePartySight} from './field-fog.js';
import { directShot, shotPreview } from './field-shot.js';
import { patternError } from './field-patterns.js';
import { exitThreats } from './field-opportunity.js';
import { areaPolicy, projectArea } from './field-targets.js';
import { indicatedTargets } from './field-area-receipt.js';
import { unit } from './field-hex.js';
import { contact } from './field-reach.js';
import { getCombatTargetSelection, combatTargetLimit, isSelfTargetAction } from '../combat/combat-action-targeting.js';
import { movementBudget, moveOnField, explorePath } from './field-turn.js';
import { BASE_ACTION } from '../combat/combat-base-actions.js';
import { actionGeometry, assessAction, placementError, areaCells } from './field-actions.js';
import { cellsIn, cellKey, metres, routes, tokenFor, point, sight, sameCell, distance } from './field-geometry.js';
import { readField } from './field-state.js';
import { visibleToken } from './field-concealment.js';
import { TORCH, heldTorch } from '../combat/combat-torch-inventory.js';
import { moveTorchLight, placeSpellLight } from './field-light-actions.js';

// A cancellable plan may preview illumination, but it must not identify a
// previously hidden opponent. Only the committed scene can remove that flag.
// visibleToken still applies the current viewer's night vision separately.
function keepConcealment(draft, current, viewer) {
  for (const token of current.tokens) {
    if (!token.concealed || token.id === viewer) continue;
    const projected = tokenFor(draft, token.id);
    if (projected) projected.concealed = true;
  }
  return draft;
}

export function planSnapshot(map, viewer, current = map) {
  const snapshot = readField(map);
  preparePartySight(snapshot,null,map);
  return viewer ? keepConcealment(snapshot, current, viewer) : snapshot;
}

export function describeRange(info,map,actor) {
  if (info.error) return info.error;
  if (info.terrainOnly) return 'Wirkungsfläche';
  if (!visibleToken(info.target,info.from?.id,false,map,actor)) return 'Wirkungsfläche';
  const { spec, reach } = info;
  const remote = spec.delivery?.mode === 'world' ? 'In derselben Welt' : 'Unbegrenzte Entfernung';
  if (info.remoteTarget) return 'Ziel außerhalb der Karte · ' + remote;
  const label = reach != null ? 'Reichweite ' + metres(reach) + (spec.rings&&!isFree(map) ? ' · ' + spec.rings + ' Hex' : '')
    : spec.remote ? remote : spec.delivery?.mode === 'sight' ? 'Sichtweite' : '';
  return [info.target.name + ' · ' + metres(info.distance), label,
    info.cover && 'Deckung +2 RK', info.long && 'Fernangriff mit Nachteil'].filter(Boolean).join(' · ');
}

export function startPlan(map, { actor, measureFor, targetIds, order, combat, edit }) {
  const selected = actor?.characterId || measureFor?.characterId || map.tokens.find(t=>visibleToken(t,null,edit))?.id || '';
  const usable = order?.actorId === selected && order.revision === map.revision;
  const action = combat ? actor.selectedAction : null;
  const spec = action && actionGeometry(action);
  const policy = spec && areaPolicy(action,spec);
  const canTarget=action && !policy?.automatic && !isSelfTargetAction(action);
  const ranged=!!canTarget && !policy && directShot(spec);
  const tool=policy ? (policy.centered ? 'target' : 'aim') :
    ranged || action?.id===TORCH.pass ? 'target' : actor ? 'walk' : 'figure';
  return { selected, policy, tool, ranged, stops:[], seconds: 0, path: usable ? order.path.slice() : [],
    disengage:usable && order.disengage === true,
    opportunity:usable && order.opportunity || tokenFor(map,selected)?.opportunity || 'hold',
    additionalAims: usable && spec?.pattern ? (order.additionalAims || []).slice() : [],
    aim: usable ? order.aim : null, targetIds: action ? [...(targetIds || [])] : [], action, spec,
    canAim: spec && !policy?.centered && (policy?.point || spec.id === 'beschwoerung-nebelschritt' || spec.shape !== 'single' && !(spec.self && spec.shape === 'circle')),
    canTarget };
}

export function pickTarget(state, id) {
  if (!state.canTarget) return;
  const limit = combatTargetLimit(state.action);
  const next = state.targetIds.includes(id) ? state.targetIds.filter(t => t !== id) : [...(limit === 1 ? [] : state.targetIds), id];
  if (next.length > limit) throw new Error('Maximal ' + limit + ' Ziele. Wähle erst eine andere Figur ab.');
  state.targetIds = getCombatTargetSelection(state.action, state.selected, next);
}

function targetRange(map, from, state, actor) {
  const { spec, aim, additionalAims } = state;
  if (state.policy?.centered) return [];
  const reach = spec.id === 'beschwoerung-nebelschritt' ? 9 : spec.rings ? spec.rings * unit(map) : spec.reach ?? Infinity;
  const existing = spec.pattern && aim && spec.pattern.max > 1 ? [aim,...additionalAims] : [];
  if (existing.length === spec.pattern?.max) return [];
  if (spec.pattern?.wave && aim) return cellsIn(map,aim,spec.pattern.length,p=>!sameCell(p,aim) && !sight(map,aim,p).blocked);
  const vision = spec.requiresSight && personalSight(map,from.id,actor);
  return cellsIn(map,from,spec.rings?reach*Math.SQRT2:reach,p=>{
    if (spec.pattern) return !patternError(map,from,spec,existing,p,vision);
    if (spec.delivery?.point) return !placementError(map,from,spec,p,vision);
    if (vision && !vision.visual(p)) return false;
    return (!spec.rings || (unit(map)<=2||sameCell(from,p))&&contact(map,from,p,spec.rings)) && (spec.remote || !sight(map,from,p).blocked);
  });
}

export function planView(map, state, { actor, measureFor, spent = 0, profileFor, priorTrail = [], priorDashes = 0, alreadySafe = false, exploration = false }) {
  const { selected, tool, path, aim, targetIds, spec } = state;
  const display = measureFor ? planSnapshot(map, selected) : readField(map);
  preparePartySight(display,profileFor,map);
  if (actor) syncRiders(display,id=>id===selected ? actor : profileFor?.(id));
  const origin = tokenFor(map,selected);
  const view = { selected, actor, map: display, path, aim, targetIds, origin, area: [], range: [], paths: new Map(), info: [] };
  if (!actor) return view;
  // A preview must not publish the location of an unseen blocker by leaving a hole.
  const vision=observerView(display,selected,actor);
  const unobserved=display.tokens.filter(t=>t.id!==selected&&(!visibleToken(t,selected,false,display,actor)||!vision.sees(t)));
  display.tokens=display.tokens.filter(t=>!unobserved.includes(t));
  const order = { actorId: selected, revision: map.revision, path, ...(aim ? { aim } : {}) };
  if (exploration) {
    const movement = explorePath(display, selected, path, actor);
    keepConcealment(display, map, selected);
    if(isFree(map))view.free=freeRoutes(display,tokenFor(display,selected),actor);
    else view.paths = routes(display, tokenFor(display,selected), Infinity, actor);
    return { ...view, exploration, movement, order: path.length ? order : null };
  }
  if (aim && state.additionalAims?.length) order.additionalAims = state.additionalAims;
  if (state.opportunity !== (origin.opportunity || 'hold')) order.opportunity = state.opportunity;
  const dashes = priorDashes + Number(state.action?.id === BASE_ACTION.dash);
  view.protected = alreadySafe || state.action?.id === BASE_ACTION.disengage;
  if (!view.protected && state.disengage && path.length) order.disengage = true;
  const costs = new Map([[selected, spent]]);
  const movement = moveOnField(display, costs, selected, order, actor, false, dashes);
  keepConcealment(display, map, selected);
  const from = tokenFor(display, selected), budget = movementBudget(actor, dashes);
  const remaining = Math.max(0, budget - costs.get(selected));
  if(isFree(map))view.free=freeRoutes(display,from,actor);
  else if (tool === 'walk') view.paths = routes(display, from, remaining, actor);
  display.tokens.push(...unobserved);
  if (spec) {
    if (state.policy) {
      if (state.policy.centered) order.aim = point(from);
      const selection = projectArea(display,from,state.policy,order.aim,order.additionalAims,actor);
      Object.assign(view, selection, { aim:order.aim });
      if (state.policy.automatic || selection.terrainOnly) state.targetIds = selection.ids;
      else state.targetIds = targetIds.filter(id=>selection.possible.some(t=>t.id===id));
      view.targetIds = state.targetIds;
      view.indicated = indicatedTargets(display,actor,state.policy,selection,view.targetIds).map(t=>t.id);
    }
    if (state.ranged) view.shots=shotPreview(display,actor,spec);
    const approach = [...priorTrail,movement.from,...movement.path];
    view.info = view.targetIds.map(t => assessAction(display, actor, t, order, view.targetIds, approach));
    const first = view.info[0];
    if (first && !first.error && !view.error) {
      const seen=observerView(map,selected,actor);
      view.surface=surfacePreview(display,first,state.action).filter(p=>seen.find(p));
      if ([TORCH.toss,TORCH.pass].includes(actor.profileActionId)) {
        const pos = actor.profileActionId === TORCH.toss ? point(order.aim) : {carrier:first.target.id};
        const torch = heldTorch(actor.inventory,actor.torchScene);
        if (torch?.lit) view.lightPreview=moveTorchLight(display,from.id,pos);
      } else if (state.policy?.point) view.lightPreview=placeSpellLight(display,first);
    }
    const centre = spec.self && spec.shape === 'circle' ? from : aim || tokenFor(display, targetIds[0]);
    if (!state.policy && spec.shape !== 'single') view.area = areaCells(display, spec, from, centre);
    if (!isFree(map)&&(tool === 'aim' || tool === 'target')) view.range = targetRange(display,from,state,actor);
    if (!state.policy) view.affected = display.tokens.filter(t => view.area.some(p => sameCell(t, p)));
  }
  // Concealment only filters the preview. The server still resolves every
  // eligible reaction and all affected targets, including hidden ones.
  const threats = exitThreats(map, origin, movement.path, profileFor)
    .filter(exit => !unobserved.some(t=>t.id===exit.id));
  return { ...view, movement, budget, remaining, threats, order: path.length || order.aim || order.opportunity ? order : null };
}

export function planCell(state, view, p) {
  if (state.tool === 'aim') {
    const spec = state.spec;
    if (spec?.pattern?.max > 1) {
      const centres = state.aim ? [state.aim,...state.additionalAims] : [];
      if (centres.length >= spec.pattern.max) throw Error('Alle Felder gewählt. Mit „Schritt zurück“ kannst du die Auswahl ändern.');
      const vision = spec.requiresSight && personalSight(view.map,state.selected,view.actor);
      const error = patternError(view.map,tokenFor(view.map,state.selected),spec,centres,p,vision);
      if (error) throw Error(error);
      if (state.aim) state.additionalAims.push(point(p));
      else state.aim = point(p);
      return;
    }
    state.aim = point(p);
    if (state.policy && !state.policy.automatic && !projectArea(view.map,tokenFor(view.map,state.selected),state.policy,p,[],view.actor).error) state.tool = 'target';
    return;
  }
  const hit=tokenAt(view.map,p);
  const token=hit&&visibleToken(hit,state.selected,false,view.map,view.actor)?hit:null;
  if (token && (state.tool === 'target' || token.id !== state.selected)) {
    if (state.canTarget) {
      if (view.possible && !view.possible.some(t=>t.id===token.id)) throw Error('Diese Figur ist kein zulässiges Ziel der Fläche.');
      return pickTarget(state, token.id);
    }
    const from = tokenFor(view.map, state.selected);
    return token.name + ' · ' + metres(distance(from, token, view.map));
  }
  const route = view.free&&state.tool==='walk'?view.free.route(p):view.paths.get(cellKey(p));
  if(view.free&&state.tool==='walk'){
    if(!route)throw Error('Kein freier Weg für diese Standfläche. Wähle einen anderen Punkt.');
    if(!view.exploration&&route.cost>view.remaining+1e-8)throw Error('Es fehlen '+metres(route.cost-view.remaining)+' Bewegung. Prüfe Spurten oder wähle einen kürzeren Weg.');
    if(state.path.length+route.path.length>(view.exploration?1728:512))throw Error('Teile den Weg auf mehrere Abschnitte auf.');
  }
  if (!route) throw new Error(state.tool === 'walk' ? 'Dieses Feld ist belegt, versperrt oder zu weit entfernt.' : 'Wähle eine Figur.');
  if(view.free&&route.path.length)state.stops.push(state.path.length);
  state.path.push(...route.path);
}
