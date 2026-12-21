import { patternError } from './field-patterns.js';
import { exitThreats } from './field-opportunity.js';
import { areaPolicy, projectArea } from './field-targets.js';
import { unit } from './field-hex.js';
import { contact } from './field-reach.js';
import { getCombatTargetSelection, combatTargetLimit, isSelfTargetAction } from '../combat/combat-action-targeting.js';
import { availableMovement, moveOnField } from './field-turn.js';
import { actionGeometry, assessAction, placementError, areaCells } from './field-actions.js';
import { cellsIn, cellKey, metres, routes, tokenFor, point, sight, sameCell, distance } from './field-geometry.js';
import { readField } from './field-state.js';

export function describeRange(info) {
  if (info.error) return info.error;
  const { spec, reach } = info;
  const remote = spec.delivery?.mode === 'world' ? 'In derselben Welt' : 'Unbegrenzte Entfernung';
  if (info.remoteTarget) return 'Ziel außerhalb der Karte · ' + remote;
  const label = reach != null ? 'Reichweite ' + metres(reach) + (spec.rings ? ' · ' + spec.rings + ' Hex' : '')
    : spec.remote ? remote : spec.delivery?.mode === 'sight' ? 'Sichtweite' : '';
  return [info.target.name + ' · ' + metres(info.distance), label,
    info.cover && 'Deckung +2 RK', info.long && 'Fernangriff mit Nachteil'].filter(Boolean).join(' · ');
}

export function startPlan(map, { actor, targetIds, order, combat }) {
  const selected = actor?.characterId || map.tokens[0]?.id || '';
  const usable = order?.actorId === selected && order.revision === map.revision;
  const action = combat ? actor.selectedAction : null;
  const spec = action && actionGeometry(action);
  const policy = spec && areaPolicy(action,spec);
  return { selected, policy, tool: policy ? (policy.centered ? 'target' : 'aim') : actor ? 'walk' : 'figure', seconds: 0, path: usable ? order.path.slice() : [],
    disengage:usable && order.disengage === true,
    opportunity:usable && order.opportunity || tokenFor(map,selected)?.opportunity || 'hold',
    additionalAims: usable && spec?.pattern ? (order.additionalAims || []).slice() : [],
    aim: usable ? order.aim : null, targetIds: action ? [...(targetIds || [])] : [], action, spec,
    canAim: spec && (policy?.point || spec.id === 'beschwoerung-nebelschritt' || spec.shape !== 'single' && !(spec.self && spec.shape === 'circle')),
    canTarget: action && !policy?.automatic && !isSelfTargetAction(action) };
}

export function pickTarget(state, id) {
  if (!state.canTarget) return;
  const limit = combatTargetLimit(state.action);
  const next = state.targetIds.includes(id) ? state.targetIds.filter(t => t !== id) : [...(limit === 1 ? [] : state.targetIds), id];
  if (next.length > limit) throw new Error('Maximal ' + limit + ' Ziele. Wähle erst eine andere Figur ab.');
  state.targetIds = getCombatTargetSelection(state.action, state.selected, next);
}

function targetRange(map, from, state) {
  const { spec, aim, additionalAims } = state;
  const reach = spec.id === 'beschwoerung-nebelschritt' ? 9 : spec.rings ? spec.rings * unit(map) : spec.reach ?? Infinity;
  const existing = spec.pattern && aim && spec.pattern.max > 1 ? [aim,...additionalAims] : [];
  if (existing.length === spec.pattern?.max) return [];
  return cellsIn(map,from,reach,p=>{
    if (spec.pattern) return !patternError(map,from,spec,existing,p);
    if (spec.delivery?.point) return !placementError(map,from,spec,p);
    return (!spec.rings || contact(map,from,p,spec.rings)) && (spec.remote || !sight(map,from,p).blocked);
  });
}

export function planView(map, state, { actor, spent = 0, profileFor }) {
  const { selected, tool, path, aim, targetIds, spec } = state;
  const origin = tokenFor(map, selected);
  const display = readField(map);
  const view = { selected, map: display, path, aim, targetIds, origin, area: [], range: [], paths: new Map(), info: [] };
  if (!actor) return view;
  const order = { actorId: selected, revision: map.revision, path, ...(aim ? { aim } : {}) };
  if (aim && state.additionalAims?.length) order.additionalAims = state.additionalAims;
  if (state.opportunity !== (origin.opportunity || 'hold')) order.opportunity = state.opportunity;
  if (state.disengage && path.length) order.disengage = true;
  const costs = new Map([[selected, spent]]);
  const movement = moveOnField(display, costs, selected, order, actor);
  const from = tokenFor(display, selected), budget = availableMovement(actor);
  const remaining = Math.max(0, budget - costs.get(selected));
  if (tool === 'walk') view.paths = routes(display, from, remaining);
  if (spec) {
    if (state.policy) {
      if (state.policy.centered) order.aim = point(from);
      const selection = projectArea(display,from,state.policy,order.aim,order.additionalAims);
      Object.assign(view, selection, { aim:order.aim });
      if (state.policy.automatic) state.targetIds = selection.ids;
      else state.targetIds = targetIds.filter(id=>selection.possible.some(t=>t.id===id));
      view.targetIds = state.targetIds;
    }
    view.info = view.targetIds.map(t => assessAction(display, actor, t, order, view.targetIds));
    const centre = spec.self && spec.shape === 'circle' ? from : aim || tokenFor(display, targetIds[0]);
    if (!state.policy && spec.shape !== 'single') view.area = areaCells(display, spec, from, centre);
    if (tool === 'aim' || tool === 'target') view.range = targetRange(display,from,state);
    if (!state.policy) view.affected = display.tokens.filter(t => view.area.some(p => sameCell(t, p)));
  }
  const threats = exitThreats(map, origin, path, profileFor);
  return { ...view, movement, budget, remaining, threats, order: path.length || order.aim || order.opportunity ? order : null };
}

export function planCell(state, view, p) {
  if (state.tool === 'aim') {
    const spec = state.spec;
    if (spec?.pattern?.max > 1) {
      const centres = state.aim ? [state.aim,...state.additionalAims] : [];
      if (centres.length >= spec.pattern.max) throw Error('Alle Felder gewählt. Mit „Schritt zurück“ kannst du die Auswahl ändern.');
      const error = patternError(view.map,tokenFor(view.map,state.selected),spec,centres,p);
      if (error) throw Error(error);
      if (state.aim) state.additionalAims.push(point(p));
      else state.aim = point(p);
      return;
    }
    state.aim = point(p);
    if (state.policy && !state.policy.automatic && !projectArea(view.map,tokenFor(view.map,state.selected),state.policy,p).error) state.tool = 'target';
    return;
  }
  const token = view.map.tokens.find(t => sameCell(t, p));
  if (token && (state.tool === 'target' || token.id !== state.selected)) {
    if (state.canTarget) {
      if (view.possible && !view.possible.some(t=>t.id===token.id)) throw Error('Diese Figur ist kein zulässiges Ziel der Fläche.');
      return pickTarget(state, token.id);
    }
    const from = tokenFor(view.map, state.selected);
    return token.name + ' · ' + metres(distance(from, token, view.map));
  }
  const route = view.paths.get(cellKey(p));
  if (!route) throw new Error(state.tool === 'walk' ? 'Dieses Feld ist belegt, versperrt oder zu weit entfernt.' : 'Wähle eine Figur.');
  state.path.push(...route.path);
}
