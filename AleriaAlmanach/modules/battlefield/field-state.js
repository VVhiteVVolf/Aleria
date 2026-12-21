import { cellKey, freeCell, inBounds, point, tokenFor } from './field-geometry.js';
import { tickGround } from './field-surfaces.js';
import { getSceneConditionClock, isConditionClockContribution, sceneSegmentSeconds } from '../scene-time/scene-condition-clock.js';
import { sceneItemEvents } from '../scene-items/scene-items-model.js';

export const GROUND = Object.freeze({ fire: 'Feuer', wet: 'Nässe', lightning: 'Elektrizität', poison: 'Giftwolke',
  ice: 'Eis', mud: 'Matsch', oil: 'Öl', blood: 'Blut', rough: 'Geröll' });
export const OBJECTS = Object.freeze({ wall: 'Mauer', cover: 'Deckung', block: 'Kiste', chest: 'Truhe', lock: 'Einfaches Schloss', barrel: 'Fass', target: 'Zielscheibe' });
export const staleField = 'Die Kampfkarte hat sich geändert. Prüfe deinen Weg auf der aktuellen Karte.';
export const fieldActor = (s, fallback = '') => String(s.sceneActorId || s.actorId || s.characterId || fallback);
export const isDirector = role => ['admin', 'moderator'].includes(role);
export function createField(draig = false) {
  return { enabled: true, name: draig ? 'Castell Draig · Übungsplatz' : 'Schlachtfeld', style: draig ? 'draig' : 'sand',
    cols: 18, rows: 12, metresPerHex: 1, background: '', objects: [], heights: [], ground: [], tokens: [], loot: [], revision: '' };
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
  requireField(Number.isInteger(cols) && cols >= 6 && cols <= 48 && Number.isInteger(rows) && rows >= 5 && rows <= 36);
  const map = { ...createField(input.style === 'draig'), rows, cols, enabled: input.enabled === true,
    name: String(input.name || 'Schlachtfeld').trim().slice(0, 80), revision: String(input.revision || '').slice(0, 240) };
  map.metresPerHex = input.metresPerHex ?? 1;
  requireField(Number.isFinite(map.metresPerHex) && map.metresPerHex >= .05 && map.metresPerHex <= 1000, 'Der Kartenmaßstab ist ungültig.');
  map.background = String(input.background || '').trim();
  requireField(!map.background || map.background.length <= 2048 &&
    /^(?:https:\/\/[^\s"'()\\]+|(?:\.\.\/|\.\/|\/)?(?:[\wäöüÄÖÜß.% -]+\/)*[\wäöüÄÖÜß.% -]+\.(?:png|webp|jpe?g|avif))$/i.test(map.background),
    'Verwende einen öffentlichen HTTPS-Bildlink oder eine Bilddatei des Projekts.');
  map.objects = rowsOf(map, input.objects, rows * cols, o => {
    requireField(Object.hasOwn(OBJECTS, o.kind));
    return { kind: o.kind };
  });
  map.heights = rowsOf(map, input.heights ?? [], rows * cols, o => {
    requireField(Number.isFinite(o.z) && Math.abs(o.z) <= 1000, 'Ungültige Geländehöhe.');
    return { z: o.z };
  }).filter(o => o.z);
  map.ground = rowsOf(map, input.ground, rows * cols, o => {
    requireField(Object.hasOwn(GROUND, o.kind));
    return { kind: o.kind, seconds: Math.max(0, Math.min(86400, Math.round(Number(o.seconds) || 0))) };
  });
  const ids = new Set();
  map.tokens = rowsOf(map, input.tokens, 120, t => {
    requireField(typeof t.id === 'string' && t.id && t.id.length <= 180 && !ids.has(t.id) && freeCell(map, t),
      'Eine Figur steht auf einem Hindernis oder ist doppelt eingetragen.');
    ids.add(t.id);
    const preference = typeof t.opportunity === 'string' && /^(?:first|target:.{1,180})$/.test(t.opportunity) ? t.opportunity : '';
    return { ...(preference && !t.extra ? {opportunity:preference} : {}), id: t.id, name: String(t.name || 'Figur').slice(0, 100), extra: t.extra === true,
      partyId: t.extra ? '' : String(t.partyId || '').slice(0,120), active: !t.extra && t.active !== false, canActAtZero: t.canActAtZero === true };
  });
  const items = new Set();
  map.loot = rowsOf(map, input.loot, 300, o => {
    requireField(typeof o.id === 'string' && o.id && o.id.length <= 240 && !items.has(o.id));
    items.add(o.id);
    return { id: o.id };
  }, false);
  return map;
}

export function assignRoster(map, participants) {
  const roster = [...participants].filter(p => !['left', 'removed', 'withdrawn', 'escaped', 'fled'].includes(p.status));
  const ids = new Set(roster.map(p => p.actorId));
  map.tokens = map.tokens.filter(t => t.extra || ids.has(t.id));
  const sides = [...new Set(roster.map(p => p.partyId))];
  for (const p of roster) {
    const existing = tokenFor(map, p.actorId);
    const identity = { id: p.actorId, name:p.name, extra:false, partyId:p.partyId || '', active: !p.status || p.status === 'active', canActAtZero: p.canActAtZeroHitPoints === true };
    if (existing) { Object.assign(existing, identity); continue; }
    const right = sides.indexOf(p.partyId) % 2;
    const origin = { x: Math.floor(map.cols / 2) + (right ? 2 : -2), y: Math.floor(map.rows / 2) };
    const cells = Array.from({ length: map.rows * map.cols }, (_, i) => ({ x: i % map.cols, y: Math.floor(i / map.cols) }));
    const score = q => Math.hypot(q.x - origin.x, q.y - origin.y);
    const pos = cells.sort((a, b) => score(a) - score(b)).find(q => freeCell(map, q));
    requireField(pos, 'Auf der Karte fehlt ein freies Feld. Vergrößere sie oder entferne ein Hindernis.');
    map.tokens.push({ ...pos, ...identity });
  }
  return map;
}

export function applyItemChanges(map, events) {
  for (const event of events) {
    if (!['drop', 'pickup', 'consume'].includes(event.operation)) continue;
    map.loot = map.loot.filter(i => i.id !== event.sceneItemId);
    const token = tokenFor(map, event.sourceActorId);
    if (event.operation === 'drop' && token) map.loot.push({ id: event.sceneItemId, ...point(token) });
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
  if (map.enabled && map.ground.some(o => o.seconds)) tickGround(map, elapsedAfter(history, i));
  for (const comment of history.slice(i + 1)) {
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
  const map = readField(input);
  // A GM layout edit cannot impersonate a combatant's reaction choice.
  for (const token of map.tokens) {
    const previous = participants && tokenFor(current,token.id)?.opportunity;
    if (previous && !token.extra) token.opportunity = previous;
    else delete token.opportunity;
  }
  for (const item of map.loot) requireField(items.get(item.id)?.available, 'Dieser Gegenstand liegt nicht mehr in der Szene.');
  if (participants && map.enabled) assignRoster(map, participants);
  else if (!participants) map.tokens.forEach(t => { t.extra = true; });
  return map;
}
