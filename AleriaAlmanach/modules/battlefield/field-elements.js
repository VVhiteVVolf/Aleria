import { renderSceneElementIcon } from '../scene-elements/scene-element-icon-view.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { inBounds, sameCell, objectAt } from './field-geometry.js';
import { coordinate } from './field-board.js';

export function fieldPins(history,map) {
  const result=[];
  for(const c of history) {
    if (!c.serverValidatedMechanics || c.importedHistoricalMechanics) continue;
    const event=c.herausforderung, signal=c.sceneElementSignal;
    const field=event?.activation?.field || (signal?.state==='armed' && signal.field);
    if (!field || !inBounds(map,field)) continue;
    const title=event?.title || 'Untersuchen';
    const icon=renderSceneElementIcon(event?.elementType || 'challenge');
    result.push({...field, id:c.id, title, icon});
  }
  return result;
}

export function markerList(pins) {
  if (!pins.length) return '';
  return '<h4>Szenenelemente</h4>' + pins.map(p =>
    `<button type="button" class="bf-place" data-bf-pin="${esc(p.id)}">${p.icon}<span>${esc(p.title)}</span>${coordinate(p)}</button>`
  ).join('');
}

export function selectMarker(pins,p) {
  const places=pins.filter(a=>sameCell(a,p));
  return places.length===1 ? places[0].id : '';
}

export function checkMarkerPlacement(map,p,mode) {
  if (mode==='enter' && objectAt(map,p)) throw new Error('Wähle ein begehbares Feld für die Falle.');
}
