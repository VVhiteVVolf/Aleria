import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { types, classes, levelLabel, branches } from './entries.mjs';
import { imageFor, options, phaseOptions, typeOptions } from './workshop-view.mjs';
import { iconFor } from './icons.mjs';

function entryFields(d) {
  const text=(key,label,placeholder='',attributes='')=>`<label>${label}
    <input data-field="${key}" value="${e(d[key])}" placeholder="${e(placeholder)}" ${attributes}></label>`;
  const prose=(key,label,placeholder='',rows=3)=>`<label class="wide">${label}
    <textarea data-field="${key}" rows="${rows}" placeholder="${e(placeholder)}">${e(d[key])}</textarea></label>`;
  const select=(key,label,items,attrs='')=>`<label>${label}<select data-field="${key}" ${attrs}>${options(items,d[key])}</select></label>`;
  return {text,prose,select};
}

function groupPicker(d) {
  const {text,select}=entryFields(d);
  const t=types[d.kind], groups=branches(d);
  const withOther=items=>[{id:'',name:'Noch offen'},...items,{id:'custom',name:'Eigener Eintrag …'}];
  const sectionSelect=groups.length ? select('section',t.sub,withOther(groups),'data-refresh') : '';
  const ownForm=!groups.length || d.section==='custom';
  const hints=classes.find(c=>c.id===d.classId)?.forms || [];
  return `${select('group',t.group,withOther(t.options),'data-refresh')}
    ${d.group==='custom'?text('customGroup','Eigene Zuordnung','Name des Bereichs'):''}
    ${sectionSelect}
    ${ownForm ? text('customSection',groups.length?'Eigene Untergruppe':t.sub,'Optional','list="class-forms"'):''}
    ${select('classId','Klasse',[{id:'',name:'Alle / offen'},...classes],'data-refresh')}
    ${text('owner','Weitere Zuordnung','Z. B. Figur oder Haus')}
    <datalist id="class-forms">${hints.map(name=>`<option value="${e(name)}"></option>`).join('')}</datalist>`;
}
export function mainFields(d) {
  const {text,select,prose}=entryFields(d);
  const icon=iconFor(d.kind,d.iconId);
  return `<div class="identity">
    <button type="button" class="seal" data-action="icon" title="${e(icon.label)}">${imageFor(d,58)}<span>Icon wählen</span></button>
    <div class="fields">
      <label class="wide name">Name<input data-field="name" placeholder="Wie heißt dein Entwurf?" value="${e(d.name)}"></label>
      ${select('kind','Art',typeOptions,'data-refresh')+select('phase','Stand',phaseOptions)}
    </div>
  </div>
  ${d.iconId&&!icon.id?'<p class="hint">Das gewählte Zeichen fehlt hier. Bis zur nächsten Auswahl erscheint ein Platzhalter.</p>':''}
  <h4 class="subhead">Zuordnung</h4>
  <div class="fields">
    ${groupPicker(d)}
    ${text('level',levelLabel(d),d.kind==='spell'?'0 bis 10':'Optional','type="number" step="1"')}
    ${text('points','Balancepunkte','Optional, auch negativ','type="number" step="1"')}
    ${text('role','Rolle',d.kind==='trait'?'Vorteil, Schwäche …':'Kontrolle, Schutz, Reise …')}
    ${text('tags','Stichwörter','z. B. Wasser, Erkundung')}
    ${prose('description','Beschreibung','Was kann die Figur dadurch tun? Was bemerken die anderen?',5)}
  </div>`;
}

export function storyFields(d) {
  const {prose}=entryFields(d);
  return `<div class="fields">
    ${prose('requirements','Voraussetzungen','Ausrüstung, Ausbildung, Orte, Vorbereitungen …')}
    ${prose('limits','Grenzen & Gegenmaßnahmen','Was beendet oder verhindert die Wirkung?')}
    ${prose('example','Anwendung im Spiel','Welche Handlung ermöglicht der Eintrag in einer Szene?')}
    ${prose('scaling','Entwicklung & höhere Grade','Wie ändern sich Werte, Dauer oder Kosten?')}
    ${prose('notes','Anmerkungen zum Entwurf','Regelfragen, Herkunft, alternative Werte. Wird mit exportiert.')}
  </div>`;
}
