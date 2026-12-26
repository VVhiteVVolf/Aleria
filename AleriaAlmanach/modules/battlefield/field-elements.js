import { markerArt } from './field-marker-art.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { inBounds, sameCell, objectAt, positionLabel } from './field-geometry.js';

export function fieldPins(history,map) {
  const result=[];
  for(const c of history) {
    if (!c.serverValidatedMechanics || c.importedHistoricalMechanics) continue;
    const event=c.herausforderung, signal=c.sceneElementSignal;
    const field=event?.activation?.field || (signal?.state==='armed' && signal.field);
    if (!field || !inBounds(map,field)) continue;
    if (!event && field.mode==='enter' && !field.visible) continue;
    const kind = event?.elementType || signal?.marker;
    const unknown = !['item','narration'].includes(kind);
    const title = unknown ? 'Untersuchen' : event?.title || 'Gegenstand untersuchen';
    const icon = markerArt(unknown ? 'unknown' : kind==='item' ? 'inspect' : 'scroll');
    result.push({...field, id:c.id, title, icon, revealed:!!event});
  }
  return result;
}

export function markerList(pins,map) {
  if (!pins.length) return '';
  return '<h4>Untersuchen</h4>' + pins.map(p =>
    `<button type="button" class="bf-place" data-bf-pin="${esc(p.id)}">${p.icon}<span>${esc(p.title)}</span>${positionLabel(map,p)}</button>`
  ).join('');
}

export function selectMarker(pins,p) {
  const places=pins.filter(a=>sameCell(a,p));
  return places.length===1 ? places[0].id : '';
}

export function checkMarkerPlacement(map,p,mode) {
  if (mode==='enter' && objectAt(map,p)) throw new Error('Wähle ein begehbares Feld für die Falle.');
}
