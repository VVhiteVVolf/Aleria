import {resizeMemory} from './field-fog.js';
import {preparedTools} from './field-prepared.js';
import {climateTools,terrainTools,brushTools,terrainGuide,paintTerrain,footprint} from './field-terrain-editor.js';
import { glyph, sprite } from './field-art.js';
import { calibrate, metricSize, metricPoint, unit, gridLimits, isFree, imagePosition, precise, scaleFromDistance } from './field-hex.js';
import { metres } from './field-geometry.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { GROUND, OBJECTS, createField, readField } from './field-state.js';
import { freeCell, objectAt, point, relocate, sameCell, tokenAt, tokenFor } from './field-geometry.js';
import { itemName } from './field-board.js';
import { paintSurface } from './field-surfaces.js';
import { lightTools, lightGuide, paintLighting } from './field-light-editor.js';
import { revealInLight } from './field-concealment.js';

export function trainingYard(revision) {
  const map = createField(true);
  map.revision = revision || '';
  // The perimeter, racks and storage occupy exactly the indicated one-metre squares.
  const row = (y, xs, kind) => xs.forEach(x => map.objects.push({ x, y, kind }));
  row(0, Array.from({ length: 18 }, (_, i) => i), 'wall');
  row(11, [0,1,2,3,4,5,6,7,10,11,12,13,14,15,16,17], 'wall');
  for (let y = 1; y < 11; y++) row(y, [0,17], 'wall');
  row(2, [2,3,4], 'target');
  row(2, [15], 'barrel');
  row(3, [15], 'chest');
  row(4, [5,6], 'cover');
  row(8, [11,12], 'cover');
  row(9, [2,15], 'block');
  row(9, [3,14], 'barrel');
  return map;
}

const toolButton = ([key, label]) => `<button type="button" data-bf-tool="${key}">${key === 'figure' ? glyph('walk') : key === 'clear' ? glyph('clear') : sprite(key)}${label}</button>`;
export function editorTools(map, ctx) {
  const items = [...ctx.items.values()].filter(i => i.available);
  const extras = [...ctx.actors.values()].filter(a => a.name && a.id && !tokenFor(map, a.id));
  return `<label class="bf-enabled"><input type="checkbox" data-bf-edit="enabled" ${map.enabled ? 'checked' : ''}> Karte in der Szene aktiv</label>
    <label>Bewegung<select data-bf-edit="movement">
      <option value="free" ${isFree(map)?'selected':''}>Frei · Meter</option>
      <option value="hex" ${!isFree(map)?'selected':''}>Hexfelder</option>
    </select></label>
    <small>Beim Wechsel zu Hexfeldern rasten Positionen in der Feldmitte ein. Abbrechen verwirft den Entwurf.</small>
    <label>Name des Schauplatzes<input data-bf-edit="name" maxlength="80" value="${esc(map.name)}"></label>
    <div class="bf-sizes"><label>Spalten<input type="number" min="${gridLimits.minCols}" max="${gridLimits.maxCols}" data-bf-edit="cols" value="${map.cols}"></label>
    <label>Reihen<input type="number" min="${gridLimits.minRows}" max="${gridLimits.maxRows}" data-bf-edit="rows" value="${map.rows}"></label></div>
    <details class="bf-guide" data-bf-calibration><summary>Kartenbild &amp; Maßstab</summary>
      <label>Eigene Karte · Bildlink oder Projektpfad<input data-bf-edit="background" value="${esc(map.background)}" placeholder="https://…/karte.webp"></label>
      <small>Das Bild füllt das Raster. Passe die Anzahl der Spalten und Reihen an sein Seitenverhältnis an.</small>
      <label>Meter von Mitte zu Mitte<input data-bf-edit="metresPerHex" type="number" min=".05" max="1000" step="any" value="${unit(map)}"></label>
      <button type="button" data-bf-action="scale-figures">Hexgröße mit Vergleichsfiguren</button>
      <button type="button" data-bf-action="align-grid">Hexraster verschieben</button>
      <button type="button" data-bf-tool="calibrate">Zwei Punkte wählen</button>
      <label>Bekannte Strecke in Metern<input data-bf-dist type="number" min=".05" step="any" placeholder="z. B. 12"></label>
      <button type="button" data-bf-action="calibrate">Maßstab übernehmen</button>
    </details>
    ${preparedTools()}${climateTools(map)}${brushTools()}${lightTools(map)}${terrainTools(!!ctx.newIds?.size)}
    <h4>Aufstellung</h4>
    <div class="bf-tools">${toolButton(['figure', 'Versetzen'])}${toolButton(['clear', 'Entfernen'])}</div>
    <label data-bf-footprint>Standfläche · Durchmesser in m<input type="number" min=".25" max="10" step=".25" data-bf-edit="diameter"></label>
    <label>Figuren außerhalb des Kampfes platzieren<select data-bf-choice="extra"><option value="">Figur wählen …</option>
    ${extras.map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')}</select></label>
    <button type="button" data-bf-action="enter-party">Gewählte Figur am Eingang einsetzen</button>
    <details class="bf-guide"><summary>Geländehöhe</summary>
      <label>Höhe in Metern · 0 setzt zurück<input type="number" step="0.5" min="-1000" max="1000" value="3" data-bf-edit="height"></label>
      <button type="button" data-bf-tool="height">Höhe setzen</button>
      <small>Jeder Meter Aufstieg kostet einen weiteren Meter Bewegung. Ab 3 m Unterschied wird die Schussposition berücksichtigt.</small>
    </details>
    <h4>Bauwerk &amp; Beute</h4><div class="bf-tools">${toolButton(['pillar','Säule'])}${Object.entries(OBJECTS).map(toolButton).join('')}</div>
    <div data-bf-pillar-option ${map.background?'':'hidden'}><label><input type="checkbox" data-bf-edit="paintedPillar"> Säule bereits im Kartenbild</label>
      <small>Jedes belegte Hex markieren. Im Kampf bleibt die gemalte Säule sichtbar.</small></div>
    <small>Säule und Mauer sperren Sicht und Weg. Deckung gibt +2 RK auf Distanz. Kisten und Fässer versperren nur den Weg.</small>
    ${items.length ? `<label>Am Boden, in Truhe oder Urne ablegen<select data-bf-choice="loot"><option value="">Szenengegenstand wählen …</option>
      ${items.map(item => `<option value="${esc(item.sceneItemId)}">${esc(itemName(item))}</option>`).join('')}</select></label>
      <label><input type="checkbox" data-bf-edit="surface"> Frei zugänglich obenauf legen</label>
      <small>Sonst wandert der Fund in den Behälter am gewählten Feld.</small>` :
      '<small>Lege zuerst im Beitrag einen Gegenstand in die Szene, um eine Truhe zu befüllen.</small>'}
    <h4>Boden</h4><div class="bf-tools">${Object.entries(GROUND).map(toolButton).join('')}</div>
    <label>Dauer in Sekunden · 0 bleibt bestehen<input type="number" min="0" max="86400" value="0" data-bf-edit="seconds"></label>`;
}

// Reindex only precise positions. Existing paint, field IDs and discovery
// masks retain their original indices. Reject incompatible drafts atomically.
export function reviseLayout(map,patch){
  const next=structuredClone({...map,...patch});
  for(const rows of Object.values(next)){
    if(!Array.isArray(rows))continue;
    for(const p of rows){
      if(!precise(p))continue;
      if(isFree(next))Object.assign(p,imagePosition(next,p.u,p.v));
      else {delete p.u;delete p.v}
    }
  }
  const clean=readField(next);
  for(const key of Object.keys(map))if(!Object.hasOwn(clean,key))delete map[key];
  Object.assign(map,clean);
}
export function changeLayout(map, input,selected) {
  const key = input.dataset.bfEdit;
  if(key==='movement'){
    try{reviseLayout(map,{movement:input.value})}
    catch(error){input.value=isFree(map)?'free':'hex';throw error}
  }
  if(key==='diameter'){
    const actor=tokenFor(map,selected);
    if(!actor)return;
    const tokens=map.tokens.map(t=>t===actor?{...t,diameter:Number(input.value)}:t);
    try{map.tokens=readField({...map,tokens}).tokens}
    catch(error){input.value=actor.diameter||1;throw error}
  }
  if (key === 'enabled') map.enabled = input.checked;
  if (key === 'ambient'){map.ambient=input.value;map.period='manual';delete map.darkness}
  if (key === 'name') map.name = input.value.trim() || 'Schlachtfeld';
  if (key === 'background' || key === 'metresPerHex') {
    try { map[key] = readField({ ...map, [key]:key === 'background' ? input.value : Number(input.value) })[key]; }
    catch (error) { input.value = map[key]; throw error; }
  }
  if (['rows', 'cols'].includes(key)) {
    const next = Number(input.value);
    const discovered=resizeMemory(map,{[key]:next});
    try { reviseLayout(map,{ [key]: next,discovered }); }
    catch {
      input.value = map[key];
      throw new Error('Prüfe die Kartengröße. Alle platzierten Felder müssen auf der Karte bleiben.');
    }
  }
}

export function editCell(map, p, state, ctx, start) {
  const { tool, choice } = state;
  const token = tokenAt(map, p), obj = objectAt(map, p);
  if(tool==='pool'){paintSurface(map,footprint(map,p,state),'wet',state.seconds);return}
  if(terrainGuide(tool))return paintTerrain(map,p,state,start);
  if (lightGuide(tool)) return paintLighting(map,p,state);
  if (tool === 'calibrate') {
    if (state.marks.length === 2) state.marks = [];
    state.marks.push(point(p));
    return;
  }
  if (tool === 'height') {
    const cells=footprint(map,p,state);
    const levels=new Map(map.heights.map(o=>[o.y*map.cols+o.x,o]));
    for(const q of cells){
      const key=q.y*map.cols+q.x;
      if(state.height)levels.set(key,{...point(q),z:state.height});else levels.delete(key);
    }
    map.heights=[...levels.values()];
    return;
  }
  if (tool === 'clear') {
    if (token?.extra) {
      map.tokens.splice(map.tokens.indexOf(token), 1);
      map.lights = map.lights.filter(s=>s.carrier!==token.id);
      map.visions=map.visions.filter(v=>v.id!==token.id);
    }
    else if (map.loot.some(i => sameCell(i, p))) map.loot = map.loot.filter(i => !sameCell(i, p));
    else if (obj) map.objects.splice(map.objects.indexOf(obj), 1);
    else paintSurface(map, [p], null);
  } else if (tool === 'figure') {
    if (token&&(!isFree(map)||!start||token.id!==state.selected)) state.selected = token.id;
    else if (tokenFor(map, state.selected) && freeCell(map, p,state.selected)) relocate(tokenFor(map, state.selected),p);
    else throw new Error('Wähle zuerst eine Figur und dann ein freies Feld.');
  } else if (tool === 'extra') {
    if (!freeCell(map, p) || !ctx.actors.has(choice) || tokenFor(map, choice)) throw new Error('Wähle eine weitere Figur und ein freies Feld.');
    map.tokens.push({ id: choice, name: ctx.actors.get(choice).name, extra: true, ...point(p) });
    state.selected = choice;
    state.tool = 'figure';
  } else if (tool === 'loot') {
    if (obj && obj.kind !== 'chest') throw new Error('Wähle eine Truhe oder den Boden.');
    map.loot = map.loot.filter(i => i.id !== choice);
    const container=map.fixtures?.find(o=>sameCell(o,p)&&['chest','lock'].includes(o.kind));
    map.loot.push({id:choice,...point(p),...(state.surface?{surface:true}:container?{container:container.id}:{})});
  } else if (tool==='pillar' || Object.hasOwn(OBJECTS, tool)) {
    if (token || map.entries.some(e=>sameCell(e,p)) || !['chest','urn'].includes(tool) && map.loot.some(i => sameCell(i, p))) throw new Error('Dieses Feld ist belegt.');
    map.objects = map.objects.filter(o => !sameCell(o, p));
    const prop={...point(p),kind:tool};
    if (tool==='pillar') {
      prop.kind='wall';
      prop.feature='pillar';
      if (map.background && state.paintedPillar) prop.painted=true;
    }
    map.objects.push(prop);
  } else if (Object.hasOwn(GROUND, tool)) {
    paintSurface(map, [p], tool, state.seconds);
  }
  revealInLight(map);
  if (!tokenFor(map, state.selected)) state.selected = '';
}

export function applyScale(root,map,state) {
  if (state.marks.length !== 2) throw new Error('Wähle die beiden Endpunkte einer bekannten Strecke.');
  const metres=root.querySelector('[data-bf-dist]').value;
  const [a,b]=state.marks.map(p=>metricPoint(map,p));
  const scale=isFree(map)?scaleFromDistance(Math.hypot(a.x-b.x,a.y-b.y)/unit(map),metres):calibrate(...state.marks,metres);
  map.metresPerHex=readField({...map,metresPerHex:scale}).metresPerHex;
  root.querySelector('[data-bf-edit="metresPerHex"]').value = map.metresPerHex;
  state.marks = [];
  state.tool = 'figure';
}

export function mapDimensions(map) {
  const size=metricSize(map);
  return metres(size.width) + ' × ' + metres(size.height);
}
