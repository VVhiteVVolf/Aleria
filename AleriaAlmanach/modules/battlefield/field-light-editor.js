import {beamTools,footprint} from './field-terrain-editor.js';
import {lightShape} from './field-environment.js';
import { cellKey, metres, objectAt, point, tokenAt } from './field-geometry.js';
import { LIGHT_LEVELS, LIGHT_SOURCES, lightsAt, setSource, lightField } from './field-light.js';
import { hideInShadow, revealInLight } from './field-concealment.js';
import { lightIcon } from './field-light-view.js';

const button = (tool,text)=>'<button type="button" data-bf-tool="'+tool+'">'+text+'</button>';
const zones = Object.entries(LIGHT_LEVELS);
const lamps = ['torch','lantern','light','flame','darkness','daylight'];
export const lightTools = map => `
  <details class="bf-guide bf-cave"><summary>Vorlage · Kalksteinhöhle</summary>
    <p>24 × 18 Hexfelder mit zwei Eingängen, Felswänden und Fackeln. Ersetzt den Geländeentwurf. Figuren bleiben erhalten und weichen Felsen aus.</p>
    <button type="button" data-bf-action="cave">Höhle in den Entwurf laden</button>
    <small>Abbrechen verwirft den Entwurf.</small></details>
  <details class="bf-guide bf-lights" ${map.ambient==='dark'?'open':''}><summary>Licht &amp; Schatten</summary>
    <label>Grundlicht<select data-bf-edit="ambient">${zones.map(([v,name])=>'<option value="'+v+'" '+(v===map.ambient?'selected':'')+'>'+name+'</option>').join('')}</select></label>
    <div class="bf-tools">${zones.map(([v,name])=>button('zone-'+v,'<i data-tone="'+v+'"></i>'+name)).join('')}${button('zone-erase','Zurücksetzen')}</div>
    <label>Pinselradius in Metern<input data-bf-edit="radius" type="number" step=".5" min="0" max="100" value="0"></label>
    <small>0 malt ein Hexfeld. Zurücksetzen übernimmt das Grundlicht.</small>
    <h4>Lichtquellen</h4>${beamTools()}
    <div class="bf-tools">${lamps.map(k=>button('lamp-'+k,lightIcon(k)+LIGHT_SOURCES[k].label)).join('')}${button('lamp-erase','Quelle löschen')}</div>
    <label class="bf-anchor"><input type="checkbox" data-bf-edit="attach" checked> Mit der Figur bewegen</label>
    <small>Figur oder Boden antippen. Die Fackel brennt bis zum Löschen. Quellen ändern kein Inventar.</small>
    <h4>Versteck</h4>
    <div class="bf-tools">${button('hide','Verbergen')}${button('reveal','Aufdecken')}</div>
    <small>Nur auf dunklen Feldern. Als Spielleitung kannst du einen gelungenen Versuch hier nachtragen.</small>
  </details>`;

export function lightGuide(tool) {
  if (tool==='hide') return 'Verbergen · Figur im Dunkeln wählen';
  if (tool==='reveal') return 'Aufdecken · Figur wählen';
  if (tool==='zone-erase') return 'Grundlicht wiederherstellen';
  if (tool==='lamp-erase') return 'Alle Lichtquellen am gewählten Feld entfernen';
  if (tool?.startsWith('zone-')) return LIGHT_LEVELS[tool.slice(5)] + ' auftragen';
  if (!tool?.startsWith('lamp-')) return '';
  const rule=LIGHT_SOURCES[tool.slice(5)];
  return rule.label+' · '+metres(rule.inner)+(rule.outer>rule.inner ? ' · Halblicht bis '+metres(rule.outer) : '');
}

export function paintLighting(map,p,state) {
  const {tool,attach}=state;
  const token=tokenAt(map,p);
  if (tool==='hide' || tool==='reveal') {
    if (!token) throw Error('Wähle eine Figur.');
    if (tool==='hide') hideInShadow(map,token);
    else delete token.concealed;
  } else if (tool.startsWith('zone-')) {
    const cells=footprint(map,p,state);
    const zones=new Map(map.lightZones.map(q=>[cellKey(q),q]));
    for (const q of cells) {
      if (tool==='zone-erase') zones.delete(cellKey(q));
      else zones.set(cellKey(q),{...point(q),level:tool.slice(5)});
    }
    map.lightZones=[...zones.values()];
  } else if (tool==='lamp-erase') {
    const remove=new Set(lightsAt(map,p));
    map.lights=map.lights.filter(s=>!remove.has(s));
  } else {
    if (objectAt(map,p)?.kind==='wall') throw Error('Wähle ein Feld vor der Wand.');
    setSource(map,tool.slice(5),{...(attach && token ? {carrier:token.id} : point(p)),...lightShape(state.angle,state.bearing)});
  }
  revealInLight(map);
  return LIGHT_LEVELS[lightField(map).at(p)] + (token?.concealed ? ' · verborgen' : '');
}
