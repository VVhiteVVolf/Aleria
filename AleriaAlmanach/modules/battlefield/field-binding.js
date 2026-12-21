import { fieldFromHistory } from './field-state.js';
import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';
import { openField } from './field-dialog.js';
import { fieldPins, checkMarkerPlacement } from './field-elements.js';
import { coordinate } from './field-board.js';
import { inBounds } from './field-geometry.js';
import { isFieldTrigger } from '../scene-elements/scene-element-model.js';

export function bindingMap() {
  const id=globalThis.getCurrentCommentThreadId?.();
  const history=globalThis.getCachedCommentsForThread?.(id) || [];
  const encounter=getActiveCombatEncounter(history);
  const map=fieldFromHistory(history,encounter);
  return map?.enabled ? { map, participants:encounter?.participants.values(), pins:fieldPins(history,map) } : null;
}

export function bindingMarkup(field, published) {
  const active=bindingMap();
  if (!active && !field || !globalThis._fbAuth?.getAccess?.()?.canModerate) return '';
  const choices=[['','Nur in der Szene'],['pin','Zusätzlich auf der Karte anzeigen']];
  if (!published && active) choices.push(['inspect','Erst auf der Karte untersuchen'],['enter','Beim Betreten auslösen · Falle'],['either','In der Szene oder auf der Karte untersuchen']);
  const marked=field && active && inBounds(active.map,field);
  return `<section class="bf-binding"><label>Kampfkarte<select data-bf-binding>
    ${choices.map(([id,label])=>`<option value="${id}"${id===field?.mode?' selected':''}>${label}</option>`).join('')}
    </select></label>
    ${field ? `<button type="button" class="herausforderung-button" data-bf-choose>${marked ? coordinate(field)+' · Position ändern' : 'Hexfeld wählen'}</button>` : ''}
    ${field?.mode==='enter' ? '<small>Die Position bleibt verborgen. Erst eine bestätigte Bewegung auf oder über dieses Feld löst das Element aus.</small>' : ''}
    ${['inspect','either'].includes(field?.mode) ? '<small>Eine neutrale Markierung verbirgt den Inhalt bis zur Interaktion. Im Kampf zählt die gespeicherte Position der Figur.</small>' : ''}
    </section>`;
}

export function pickBinding(field,commit) {
  const active=bindingMap();
  if (!active || !field) return;
  openField({ ...active, pick(p) { checkMarkerPlacement(active.map,p,field.mode); commit({mode:field.mode,...p}); } });
}

export function activationForBinding(activation, published) {
  if (!isFieldTrigger(activation.field) || published) return structuredClone(activation);
  const { phase, ...copy }=structuredClone(activation);
  return { ...copy, enabled:true, showSignal:copy.field.mode==='either', mode:'any', conditions:[{type:'interaction',sourceId:''}] };
}
