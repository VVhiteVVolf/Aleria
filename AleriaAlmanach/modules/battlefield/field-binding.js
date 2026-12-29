import { deriveSceneItems } from '../scene-items/scene-items-model.js';
import { MAX_TRIGGER_RADIUS } from './field-triggers.js';
import { markerArt } from './field-marker-art.js';
import { isScenePlan, preparedField } from './field-scene-templates.js';
import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';
import { openField } from './field-dialog.js';
import { fieldPins, checkMarkerPlacement } from './field-elements.js';
import { inBounds, positionLabel } from './field-geometry.js';
import { isFieldTrigger } from '../scene-elements/scene-element-model.js';

export function bindingMap() {
  const id=globalThis.getCurrentCommentThreadId?.();
  const history=globalThis.getCachedCommentsForThread?.(id) || [];
  const encounter=getActiveCombatEncounter(history);
  const map=preparedField(id,history,encounter);
  return map?.enabled ? { map, fitPlan:isScenePlan(id,map), items:deriveSceneItems(history), participants:encounter?.participants.values(), pins:fieldPins(history,map) } : null;
}

export function bindingMarkup(field, published, offerTraps = false) {
  const active=bindingMap();
  if (!active && !field || !globalThis._fbAuth?.getAccess?.()?.canModerate) return '';
  const choices=[['','Nur in der Szene'],['pin','Zusätzlich auf der Karte anzeigen']];
  if (!published && active) choices.push(['inspect','Fragezeichen · vor Ort untersuchen'],['enter','Beim Betreten · Falle, Situation oder Erzählung'],['either','In der Szene oder auf der Karte untersuchen']);
  const marked=field && active && inBounds(active.map,field);
  return `<section class="bf-binding"><label>Kampfkarte<select data-bf-binding>
    ${choices.map(([id,label])=>`<option value="${id}"${id===field?.mode?' selected':''}>${label}</option>`).join('')}
    </select></label>
    ${offerTraps && active ? `<details class="bf-trap-samples"><summary>${markerArt('trap')} Fallenvorlagen</summary>
      <small>Wähle eine Vorlage und dann ein Feld auf der Karte. Die Vorlage füllt den Entwurf aus. Du kannst alle Werte vor dem Speichern anpassen.</small>
      <button type="button" class="herausforderung-button" data-herausforderung-action="trap-template" data-trap="plate">Druckplatte · Fragezeichen</button>
      <button type="button" class="herausforderung-button" data-herausforderung-action="trap-template" data-trap="wire">Stolperdraht · verborgen</button>
      </details>` : ''}
    ${field ? `<button type="button" class="herausforderung-button" data-bf-choose>${marked ? positionLabel(active.map,field)+' · Position ändern' : 'Position wählen'}</button>` : ''}
    ${field?.mode==='enter' ? `<div class="bf-trigger-options">
      ${markerArt('trap')}
      <label>Radius<select data-bf-radius>${Array.from({length:MAX_TRIGGER_RADIUS+1},(_,n)=>
        '<option value="'+n+'"'+(n===(field.radius || 0)?' selected':'')+'>'+(n ? n+(n===1?' Hexfeld':' Hexfelder') : 'Nur dieses Feld')+'</option>').join('')}</select></label>
      <label><input type="checkbox" data-bf-visible ${field.visible?'checked':''}> Sichtbar als Fragezeichen</label>
      <small>Der erste Schritt in den Bereich unterbricht den Weg. Ohne Haken bleibt der Bereich bis dahin unsichtbar.</small></div>` : ''}
    ${['inspect','either'].includes(field?.mode) ? '<small>Zum Untersuchen muss die Figur nah genug sein und freie Sicht haben.</small>' : ''}
    </section>`;
}

export function pickBinding(field,commit) {
  const active=bindingMap();
  if (!active || !field) return;
  openField({ ...active, trigger:field, pick(p) { checkMarkerPlacement(active.map,p,field.mode); commit({...field,...p}); } });
}

export function activationForBinding(activation, published) {
  if (!isFieldTrigger(activation.field) || published) return structuredClone(activation);
  const { phase, ...copy }=structuredClone(activation);
  return { ...copy, enabled:true, showSignal:copy.field.mode==='either', mode:'any', conditions:[{type:'interaction',sourceId:''}] };
}
