import {dungeonSlot} from './dungeon-project.mjs';
import {scanControls} from './wall-scan.mjs';
import {frameMarkup} from './stamp-handles.mjs';
import {stampBar} from './stamp-tools.mjs';
import {icon,esc,btn} from './icons.mjs';
import {stamps,tasks,shelves,definition,palette,stampSrc} from './catalog.mjs';

export const tools=[['select','Auswählen und verschieben (V)'],['move','Karte verschieben (H oder Leertaste)'],['cache','Gemalten Behälter markieren (B)'],['wall','Schattenwand ziehen (W)'],['occluder','Gemalte Säule als Schattenkörper markieren'],['shadow','Dunkle Fläche setzen'],['glow','Freie Lichtquelle setzen'],['measure','Maßstab mit zwei Punkten kalibrieren']];
const symbols={height:'rise',water:'waves',party:'enter',enemy:'enemy',occluder:'hex',shadow:'moon',glow:'sun'};
function projectSwitch(){
  return dungeonSlot()?['workshop','back','Zur Kartenwerkstatt','Deinen normalen Entwurf wieder öffnen.']:
    ['dungeons','map','Drei Dungeons','Krypta, Höhlensystem und Heiligtum in einem eigenen lokalen Entwurf bearbeiten.'];
}
export function shell(){
  return `<header class="mast">
    <a class="brand" href="../index.html" title="Zu den Vorbereitungen">${icon('compass')}<span><small>Aleria · ${location.protocol==='file:'?'Offline-Fassung':'Vorbereitungen'}</small><strong>Kartenwerkstatt</strong></span></a>
    <div class="history">${btn('undo','undo','Rückgängig (Strg+Z)')}${btn('redo','redo','Wiederholen (Strg+Y)')}</div>
    <span id="state" role="status"></span>
    <div class="files">${btn('open','open','Projekt öffnen oder Bild hinzufügen','Öffnen')}${btn('save','save','Entwurf im Browser speichern (Strg+S)','Speichern')}${btn('export','export','Projekt oder Kartenbild exportieren','Exportieren','class="primary"')}</div>
  </header>
  <nav class="tabs" aria-label="Karten"><div id="maps"></div>${btn('add','plus','Karte hinzufügen')}
    <div class="view-actions">${btn('guides','plan','Markierungen und Schattenwände zeigen oder ausblenden')}${btn('grid','hex','Hexraster (G)','Hex')}${btn('alignGrid','move','Hexraster verschieben','Ausrichten')}${btn('scaleFigures','measure','Hexgröße mit Vergleichsfiguren einstellen','Maßstab')}${btn('day','sun','Bei Arbeitslicht bearbeiten','Arbeitslicht')}${btn('animate','pause','Animation pausieren')}${btn('walk','route','Laufprobe · freie Bewegung ausprobieren','Laufprobe')}${btn('player','eye','Spieleransicht testen (P)','Spieleransicht')}</div>
  </nav>
  <section class="layout">
    <aside id="left"><div class="sections">
      ${btn('library','stamp','Stamp-Katalog','Stamps')}${btn('planning','plan','Aufgaben vormerken','Planung')}${btn('layers','layers','Ebenen verwalten','Ebenen')}
    </div><div id="library" class="scroll"></div></aside>
    <section id="workspace">
      <canvas tabindex="0" aria-label="Kartenfläche. Mit dem Mausrad zoomen und mit der Leertaste verschieben."></canvas>
      ${frameMarkup()}${stampBar()}${scanControls()}
      <div id="welcome" hidden><div class="seal">${icon('compass')}</div><small>Alerias Kartentisch</small>
        <h1>Deine erste Karte</h1><p>Ziehe eine Bilddatei oder ein Projekt hierher.</p>
        <div>${btn('photos','plus','Kartenbilder laden','Bild wählen','class="primary"')}${btn('url','link','Bild per Link laden','Bildlink')}</div>
        ${btn('import','open','Eine Projektdatei öffnen','Projekt-ZIP öffnen','class="link"')}
        ${location.protocol!=='file:'?btn(...projectSwitch().slice(0,3),projectSwitch()[2],'class="link"'):''}
        <p>PNG · JPG · WebP · AVIF</p></div>
      <div class="tools">${tools.map(([key,title])=>btn('tool',symbols[key]||key,title,'','data-tool="'+key+'"')).join('')}</div>
      <div id="hover" hidden></div><div id="hint"></div><div id="player-tip" hidden>Spieleransicht · Lichtquelle zum Testen anklicken</div>
      <div class="zoom">${btn('help','help','Bedienung und Tastenkürzel (?)')}${btn('minus','minus','Verkleinern')}<output id="zoom">100 %</output>${btn('plus','plus','Vergrößern')}${btn('fit','fit','Einpassen (F)')}</div>
    </section>
    <aside id="right"><div class="panel-top">${icon('settings')}<strong>Eigenschaften</strong>${btn('scene','map','Karteneinstellungen')}${btn('dismiss','close','Schließen')}</div><div id="inspector" class="scroll"></div></aside>
  </section>
  <footer><span id="coordinates"></span><span id="summary"></span><span class="desktop">Q/E · Drehen　 Alt + Rad · Größe　 ? · Hilfe</span>
    <div class="mobile">${btn('showLibrary','stamp','Katalog','Katalog')}${btn('showInspector','settings','Eigenschaften','Bearbeiten')}</div></footer>`;
}
export function tabs(book,map){
  return book.maps.map((m,i)=>`<button data-action="map" data-id="${m.id}" aria-pressed="${m.id===map?.id}"><small>${String(i+1).padStart(2,'0')}</small> ${esc(m.name)}</button>`).join('');
}
export function reflectIgnition(host,source,ignite){
  for(const d of stamps){
    if(!d.litSrc)continue;
    const icon=host.querySelector('[data-tool="'+d.id+'"] img');
    if(icon)icon.src=source(stampSrc(d,ignite));
  }
}
export function library(source,ignite,tokens=[]){
  const tile=d=>`<button data-action="stamp" data-tool="${d.id}" draggable="true" title="${esc(d.label)}"><img draggable="false" alt="" src="${source(stampSrc(d,ignite))}"><span>${esc(d.label)}</span></button>`;
  return `<div class="subhead"><h2>Stamp-Katalog</h2><small>${stamps.length+tokens.length}</small></div>
    <label class="filter">${icon('search')}<input type="search" id="filter" placeholder="Stamps suchen" aria-label="Stamps suchen"></label>
    ${btn('tokens','plus','Eigene Bilder als Stamps einlesen','Eigene Stamps','class="wide token-add"')}
    ${tokens.length?'<details class="category" open><summary>Projekt</summary><div class="tiles">'+tokens.map(tile).join('')+'</div></details>':''}
    ${Object.entries(shelves).map(([group,label])=>`<details class="category" open><summary>${esc(label)}</summary>
    ${group==='light'?'<label class="switch lamp-default">Beim Setzen anzünden<input id="ignite" type="checkbox" '+(ignite?'checked':'')+'></label>':''}<div class="tiles">
    ${stamps.filter(d=>(d.shelf||d.group)===group).map(tile).join('')}</div></details>`).join('')}
    <p class="muted note">Stempel wählen und auf die Karte klicken oder direkt hineinziehen.</p>`;
}
export function planning(map){
  return `<div class="stack">${btn('suite','layers','Mehrfachauswahl, Gebiete, Prüfungen, Verknüpfungen und Verlauf','Kartenregeln & Räume','class="wide primary"')}</div>
    <div class="subhead"><h2>Gelände &amp; Aufstellung</h2></div>
   <div class="stack">${['wall','occluder','shadow','glow','water','height','party','enemy'].map(id=>{
     const title=palette.get(id).label;
     return btn('tool',symbols[id]||id,title,title,'data-tool="'+id+'"');
   }).join('')}
   ${btn('detectWalls','scan','Gerade Wände im Bild erkennen','Wände suchen')}
   </div>
   <p class="muted note">Zeichne Wände mit gedrückter Maustaste. Eingänge bleiben leer, bis die Spielleitung Figuren aufstellt oder einen Kampf ankündigt.</p>
   <div class="subhead"><h2>Vormerken</h2></div><div class="stack">
   ${btn('tool','cache','Ein bereits gemaltes Objekt mit Inhalt verknüpfen','Gemalter Behälter','data-tool="cache"')}
   ${Object.entries(tasks).map(([id,label])=>btn('tool',id==='note'?'edit':id==='danger'?'danger':'plan',label,label,'data-tool="'+id+'"')).join('')}</div>
   <p class="muted note">Markierung setzen, dann Auslöser, Radius und Notiz ergänzen. Verborgene Hinweise sieht nur die Spielleitung.</p>
   <div class="subhead"><h3>Offene Aufgaben</h3> </div>${layers(map,source=>source,true)}`;
}
export function layers(map,source,openOnly=false){
  const list=(map?.items||[]).filter(i=>!openOnly||i.status==='open').reverse();
  return `${openOnly?'':'<div class="subhead"><h2>Ebenen</h2><small>'+list.length+'</small></div>'}
   ${list.map(i=>{
    const d=definition(i);
    return `<div class="layer" data-row="${i.id}">
      <button data-action="pick" data-id="${i.id}">${d.src?'<img alt="" src="'+source(stampSrc(d,i.on))+'">':icon(symbols[i.type]||i.type)}<span>${esc(i.name)}</span></button>
      ${openOnly?'':btn('visibility',i.hidden?'blind':'eye',i.hidden?'Einblenden':'Ausblenden','','data-id="'+i.id+'"')+btn('lock',i.locked?'lock':'unlock','Ebene sperren oder freigeben','','data-id="'+i.id+'"')}</div>`;
   }).join('')||'<p class="note muted">Noch keine Einträge.</p>'}
   ${!openOnly&&map?'<div class="layer base">'+btn('scene','map','Karteneinstellungen',map.name)+icon('lock')+'</div>':''}`;
}
export function dialogBody(title,body){
  return `<div class="dialog-title"><h2>${esc(title)}</h2>${btn('cancel','close','Zurück')}</div>${body}`;
}
export function ioMenu(mode,ready,warnings=[]){
  const actions=mode==='export'?
    [['download','export','Projekt für Codex','ZIP mit allen Karten, Originalbildern, Stamps, Beute, Lichtwerten, Notizen und Kampfregeln.'],['terrainJson','hex','Schlachtfeld · Regeldaten','JSON dieser Ebene für die Spielleitung. Ohne private Notizen, Gegner und Beute.'],['baseImage','map','Schlachtfeld · Grundbild','Karte und sichtbare Stamps ohne Beleuchtung, Wetter, Raster und Hinweise.'],['png','map','Aktuelle Karte als PNG','Ohne Spielleitungsmarker, Raster oder Auswahl. Ein einzelner beleuchteter Moment.']]:
    [['photos','map','Lokale Kartenbilder','Eine oder mehrere Bilddateien als weitere Karten einfügen.'],['url','link','Direkter Bildlink','Bild einmalig laden und eine lokale Kopie ins Projekt aufnehmen.'],['import','open','Projekt-ZIP öffnen','Vollständigen Arbeitsstand aus der Kartenwerkstatt übernehmen.'],['newProject','plus','Leeres Projekt beginnen','Ohne bisherige Karten, eigene Motive und Projektbeute starten.']];
  if(mode==='open'&&location.protocol!=='file:')actions.unshift(projectSwitch());
  const notice=warnings.length?`<details class="export-warnings" open>
    <summary>Hinweise zur aktuellen Ebene (${warnings.length})</summary>
    <ul>${warnings.map(text=>'<li>'+esc(text)+'</li>').join('')}</ul></details>`:'';
  return dialogBody(mode==='export'?'Exportieren':'Karte oder Projekt öffnen',notice+`<div class="choices">${actions.map(([key,s,title,desc])=>`<button data-action="${key}" ${mode==='export'&&!ready?'disabled':''}>${icon(s)}<span><strong>${title}</strong><small>${desc}</small></span></button>`).join('')}</div>`);
}
