import {isFree,metricPoint} from './field-hex.js';
import {readGeometry,bodySize} from './field-metric.js';
import {readExposure} from './field-hazards.js';
import { cellKey, freeCell, inBounds, point, sameCell, tokenFor } from './field-geometry.js';
import {readFixtures} from './field-fixtures.js';
import {readFog,resizeMemory} from './field-fog.js';
import {terrainTypes} from './field-travel.js';
import {validGrid} from './field-hex.js';
import { deployment,readEntrance } from './field-entrances.js';
import { lightShape,readBarrier,readEnvironment } from './field-environment.js';
import { tickGround, thawIce } from './field-surfaces.js';
import { LIGHT_LEVELS, LIGHT_SOURCES, lightDuration } from './field-light.js';
import { revealInLight } from './field-concealment.js';
import { getSceneConditionClock, isConditionClockContribution, sceneSegmentSeconds } from '../scene-time/scene-condition-clock.js';
import { sceneItemEvents } from '../scene-items/scene-items-model.js';

export const GROUND = Object.freeze({ fire: 'Feuer', wet: 'Nässe', lightning: 'Elektrizität', poison: 'Giftwolke',
  ice: 'Eis', mud: 'Matsch', oil: 'Öl', blood: 'Blut', rough: 'Geröll' });
export const OBJECTS = Object.freeze({ wall: 'Mauer', cover: 'Deckung', block: 'Kiste', chest: 'Truhe', urn: 'Urne', lock: 'Einfaches Schloss', barrel: 'Fass', target: 'Zielscheibe' });
export const staleField = 'Die Kampfkarte hat sich geändert. Prüfe deinen Weg auf der aktuellen Karte.';
export const fieldActor = (s, fallback = '') => String(s.sceneActorId || s.actorId || s.characterId || fallback);
export const isDirector = role => ['admin', 'moderator'].includes(role);
export function createField(draig = false) {
  return { enabled: true, name: draig ? 'Castell Draig · Übungsplatz' : 'Schlachtfeld', style: draig ? 'draig' : 'sand',
    cols: 18, rows: 12, metresPerHex: 1, background: '', objects: [], heights: [], ground: [], tokens: [], loot: [], revision: '',
    ambient:'bright', lightZones:[], lights:[], entries:[], visions:[] };
}

function requireField(ok, reason = 'Die Kampfkarte enthält ungültige oder doppelte Felder.') {
  if (!ok) throw new Error(reason);
}

function rowsOf(map, rows, limit, convert, unique = true) {
  requireField(Array.isArray(rows) && rows.length <= limit);
  const keys = new Set();
  return rows.map(p => {
    requireField(inBounds(map, p) && (!unique || !keys.has(cellKey(p))));
    keys.add(cellKey(p));
    return { ...point(p), ...convert(p) };
  });
}

// Explicit allowlist for authored fields. Items refer to the scene ledger, never to client inventory data.
export function readField(input) {
  const { cols, rows } = input;
  requireField(validGrid(input));
  const map = { ...createField(input.style === 'draig'), rows, cols, enabled: input.enabled === true,
    name: String(input.name || 'Schlachtfeld').trim().slice(0, 80), revision: String(input.revision || '').slice(0, 240) };
  requireField(input.movement===undefined||['free','hex'].includes(input.movement),'Unbekannte Bewegungsart.');
  if(input.movement==='free')map.movement='free';
  if(input.geometry)map.geometry=readGeometry(input.geometry);
  if(input.gridOffset)map.gridOffset={x:input.gridOffset.x,y:input.gridOffset.y};
  map.metresPerHex = input.metresPerHex ?? 1;
  requireField(Number.isFinite(map.metresPerHex) && map.metresPerHex >= .05 && map.metresPerHex <= 1000, 'Der Kartenmaßstab ist ungültig.');
  map.background = String(input.background || '').trim();
  requireField(!map.background || map.background.length <= 2048 &&
    /^(?:https:\/\/[^\s"'()\\]+|(?:\.\.\/|\.\/|\/)?(?:[\wäöüÄÖÜß.% -]+\/)*[\wäöüÄÖÜß.% -]+\.(?:png|webp|jpe?g|avif))$/i.test(map.background),
    'Verwende einen öffentlichen HTTPS-Bildlink oder eine Bilddatei des Projekts.');
  map.objects = rowsOf(map, input.objects, rows * cols, o => {
    requireField(Object.hasOwn(OBJECTS, o.kind));
    const trace=map.geometry&&o.traced===true?{traced:true}:{};
    if (o.kind==='wall' && o.feature==='pillar') {
      return { ...trace,kind:'wall', feature:'pillar', ...(o.painted===true ? {painted:true} : {}) };
    }
    return {...trace,...readBarrier(o),...(o.painted===true?{painted:true}:{})};
  });
  Object.assign(map,readEnvironment(input));
  map.entries=rowsOf(map,input.entries??[],rows*cols,entry=>{
    requireField(isFree(map)||freeCell(map,entry),'Der Eingang liegt auf einem Hindernis.');
    return readEntrance(entry);
  });
  map.heights = rowsOf(map, input.heights ?? [], rows * cols, o => {
    requireField(Number.isFinite(o.z) && Math.abs(o.z) <= 1000, 'Ungültige Geländehöhe.');
    return { z: o.z };
  }).filter(o => o.z);
  if(input.exposure)map.exposure=readExposure(input.exposure);
  if(input.terrain?.length)map.terrain=rowsOf(map,input.terrain,rows*cols,o=>{
    requireField(Object.hasOwn(terrainTypes,o.kind));
    return {kind:o.kind};
  });
  map.ground = rowsOf(map, input.ground, rows * cols, o => {
    requireField(Object.hasOwn(GROUND, o.kind));
    const seconds = Math.max(0, Math.min(86400, Math.round(Number(o.seconds) || 0)));
    // Only the permanent water of a prepared map can be part of the background.
    const thaw=o.kind==='ice' && !seconds && o.thaw;
    if(thaw) requireField(typeof thaw.owner==='string' && thaw.owner.length>0 && thaw.owner.length<=180 &&
      Number.isInteger(thaw.remaining) && thaw.remaining>=1 && thaw.remaining<=3);
    const base=(seconds||thaw)&&o.base;
    if(base) requireField(Object.hasOwn(GROUND,base.kind));
    const oilOwner = o.kind==='oil' && seconds && typeof o.oilOwner==='string' && o.oilOwner.length<=180 && o.oilOwner;
    return { kind: o.kind, seconds,
      ...(thaw?{thaw:{owner:thaw.owner,remaining:thaw.remaining}}:{}),
      ...(oilOwner?{oilOwner}:{}), ...(base?{base:{kind:base.kind,...(base.kind==='wet'&&base.painted===true?{painted:true}:{})}}:{}), ...(o.kind==='wet' && !seconds && o.painted===true ? {painted:true} : {}) };
  });
  const ids = new Set();
  const placed=[];
  map.tokens = rowsOf(map, input.tokens, 120, t => {
    requireField(typeof t.id === 'string' && t.id && t.id.length <= 180 && !ids.has(t.id) && freeCell(map, t),
      'Eine Figur steht auf einem Hindernis oder ist doppelt eingetragen.');
    if(isFree(map)){
      const d=t.diameter??1;
      requireField(Number.isFinite(d)&&d>=.25&&d<=10,'Ungültige Standfläche.');
      const pos=metricPoint(map,t);
      requireField(placed.every(q=>Math.hypot(q.x-pos.x,q.y-pos.y)>=(d+q.d)/2-1e-7),'Die Standflächen zweier Figuren überschneiden sich.');
      placed.push({...pos,d});
    }
    ids.add(t.id);
    const preference = typeof t.opportunity === 'string' && /^(?:first|target:.{1,180})$/.test(t.opportunity) ? t.opportunity : '';
    return { ...(isFree(map)&&typeof t.riding==='boolean'?{riding:t.riding}:{}), ...(isFree(map)&&t.diameter!=null?{diameter:t.diameter}:{}),...(preference && !t.extra ? {opportunity:preference} : {}), ...(t.concealed===true ? {concealed:true} : {}), id: t.id, name: String(t.name || 'Figur').slice(0, 100), extra: t.extra === true,
      partyId: t.extra ? '' : String(t.partyId || '').slice(0,120), active: !t.extra && t.active !== false, canActAtZero: t.canActAtZero === true };
  },!isFree(map));
  readFog(input,map);
  const items = new Set();
  map.loot = rowsOf(map, input.loot, 300, o => {
    requireField(typeof o.id === 'string' && o.id && o.id.length <= 240 && !items.has(o.id));
    items.add(o.id);
    return { id: o.id,...(o.surface===true?{surface:true}:{}),...(typeof o.container==='string'&&/^[\w-]{1,100}$/.test(o.container)?{container:o.container}:{}) };
  }, false);
  const visions=input.visions??[];
  requireField(Array.isArray(visions)&&visions.length<=120&&new Set(visions.map(v=>v?.id)).size===visions.length);
  map.visions=visions.map(v=>{
    requireField(ids.has(v?.id)&&Number.isInteger(v.seconds)&&v.seconds>0&&v.seconds<=86400,'Ungültige Nachtsicht.');
    return {id:v.id,seconds:v.seconds};
  });
  readLighting(map,input,ids);
  readFixtures(input,map);
  revealInLight(map);
  return map;
}

function readLighting(map,input,ids) {
  const isLevel = v=>typeof v==='string' && Object.hasOwn(LIGHT_LEVELS,v);
  map.ambient=input.ambient ?? 'bright';
  requireField(isLevel(map.ambient),'Unbekannte Grundhelligkeit.');
  map.lightZones=rowsOf(map,input.lightZones ?? [],map.cols*map.rows,p=>{
    requireField(isLevel(p.level),'Unbekannte Lichtstufe.');
    return {level:p.level};
  });
  const lights=input.lights ?? [];
  requireField(Array.isArray(lights) && lights.length<=128);
  map.lights=lights.map(s=>{
    requireField(typeof s?.kind==='string' && Object.hasOwn(LIGHT_SOURCES,s.kind),'Unbekannte Lichtquelle.');
    requireField(Number.isInteger(s.seconds) && s.seconds>=0 && s.seconds<=86400,'Ungültige Leuchtdauer.');
    requireField(s.carrier ? ids.has(s.carrier) && s.x==null && s.y==null : inBounds(map,s),'Die Lichtquelle braucht ein Feld oder eine Figur.');
    requireField(!s.owner || typeof s.owner==='string' && s.owner.length<=180);
    return {kind:s.kind,seconds:lightDuration(s.kind,s.seconds),...lightShape(s.angle,s.bearing),...(s.owner ? {owner:s.owner} : {}),...(s.carrier ? {carrier:s.carrier} : point(s))};
  });
}

export function assignRoster(map, participants) {
  const roster = [...participants].filter(p => !['left', 'removed', 'withdrawn', 'escaped', 'fled'].includes(p.status));
  const ids = new Set(roster.map(p => p.actorId));
  map.tokens = map.tokens.filter(t => t.extra || ids.has(t.id));
  map.lights = (map.lights || []).filter(s=>!s.carrier || tokenFor(map,s.carrier));
  map.visions=(map.visions||[]).filter(v=>tokenFor(map,v.id));
  const deploy=deployment(map,roster);
  for (const p of roster) {
    const existing = tokenFor(map, p.actorId);
    const identity = { id: p.actorId, name:p.name, extra:false, partyId:p.partyId || '', active: !p.status || p.status === 'active', canActAtZero: p.canActAtZeroHitPoints === true };
    if (existing) { Object.assign(existing, identity); continue; }
    const pos = deploy(p);
    requireField(pos, 'Auf der Karte fehlt ein freies Feld. Vergrößere sie oder entferne ein Hindernis.');
    map.tokens.push({ ...pos, ...identity });
  }
  revealInLight(map);
  return map;
}

export function applyItemChanges(map, events) {
  for (const event of events) {
    const place = event.operation === 'place' && event.torchPoint && inBounds(map,event.torchPoint);
    if (!place && !['drop', 'pickup', 'consume'].includes(event.operation)) continue;
    map.loot = map.loot.filter(i => i.id !== event.sceneItemId);
    if (place) map.loot.push({id:event.sceneItemId,...point(event.torchPoint),...(map.fixtures?.some(f=>sameCell(f,event.torchPoint))?{surface:true}:{})});
    else map.lights = (map.lights || []).filter(s => s.kind !== 'torch' || s.owner !== event.sceneItemId);
    const token = tokenFor(map, event.sourceActorId);
    if (event.operation === 'drop' && token) map.loot.push({ id: event.sceneItemId, ...point(token), ...(map.fixtures?.some(f=>sameCell(f,token))?{surface:true}:{}) });
  }
}

function elapsedAfter(history, index) {
  const prior = getSceneConditionClock(history.slice(0, index + 1));
  if (Number.isFinite(prior.seconds)) return getSceneConditionClock(history).seconds - prior.seconds;
  // Older scenes without a calendar anchor still use the recorded contribution durations.
  return history.slice(index + 1).reduce((sum, c) => {
    if (!isConditionClockContribution(c) || c.combatStatus || c.combatEncounter || c.combatRulesRelease ||
      c.sceneTimeEvent || c.commentMode === 'battlefield') return sum;
    const sections = c.commentSegments?.length ? c.commentSegments : [c];
    return sum + sections.filter(s => String(s.text || '').trim()).reduce((n, s) => n + sceneSegmentSeconds(s), 0);
  }, 0);
}

// Snapshots are written only by a validated transaction. Removing its last comment restores the preceding map.
export function fieldFromHistory(history, encounter) {
  const i = history.findLastIndex(c => c.battlefield && c.serverValidatedMechanics === true && !c.importedHistoricalMechanics);
  if (i < 0) return null;
  const map = readField(history[i].battlefield);
  map.revision = history[i].id;
  if (map.enabled && (map.ground.some(o => o.seconds) || map.lights.some(s=>s.seconds) || map.visions.length)) tickGround(map, elapsedAfter(history, i));
  for (const comment of history.slice(i + 1)) {
    if (isConditionClockContribution(comment) && !comment.combatEncounter && !comment.combatStatus && comment.commentMode!=='battlefield' &&
        map.ground.some(p=>p.thaw)) {
      const segments=comment.commentSegments?.length ? comment.commentSegments : [comment];
      thawIce(map,new Set(segments.filter(s=>String(s.text || '').trim()).map(s=>fieldActor(s,comment.characterId))));
    }
    if (!comment.serverValidatedMechanics || comment.importedHistoricalMechanics) continue;
    const events = sceneItemEvents(comment);
    if (events.length) applyItemChanges(map, events);
    if (events.length || comment.combatEncounter) map.revision = comment.id;
  }
  if (encounter && map.enabled) assignRoster(map, encounter.participants.values());
  return map;
}

export function configureField(input, current, participants, items) {
  requireField(input.revision === (current?.revision || ''), staleField);
  const map = readField({...input,discovered:resizeMemory(current,input)});
  // A GM layout edit cannot impersonate a combatant's reaction choice.
  for (const token of map.tokens) {
    const previous = participants && tokenFor(current,token.id)?.opportunity;
    if (previous && !token.extra) token.opportunity = previous;
    else delete token.opportunity;
  }
  for (const item of map.loot) requireField(items.get(item.id)?.available, 'Dieser Gegenstand liegt nicht mehr in der Szene.');
  if (participants && map.enabled) assignRoster(map, participants);
  else if (!participants) map.tokens.forEach(t => { t.extra = true; });
  revealInLight(map);
  // Layout editing has no verified character profiles and is not exploration.
  return map;
}
