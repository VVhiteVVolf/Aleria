import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { destination, phases, shortInfo, title, review, types } from './entries.mjs';
import { imageFor } from './workshop-view.mjs';
import { mainFields, storyFields } from './entry-fields.mjs';
import { renderRules, describeRules } from './rules.mjs';
import { renderEffects, describeEffect } from './effects.mjs';

const sections = [
  {id:'entry', label:'Eintrag', title:'Eintrag & Zuordnung', show:mainFields},
  {id:'rules', label:'Proben & Kosten', title:'Proben, Kosten & Zeit', show:d=>renderRules(d.rules,d.kind,d.level)},
  {id:'effects', label:'Wirkungen', title:'Wirkungen', show:d=>renderEffects(d.effects,d.kind)},
  {id:'story', label:'Spielpraxis', title:'Spielpraxis & Notizen', show:storyFields}
];
const prose = (heading,body) => body?.trim() ? `<section><h4>${heading}</h4><p>${e(body)}</p></section>` : '';
export function readCard(d) {
  const values=describeRules(d.rules,d.kind,d.level);
  const items=d.effects.map(describeEffect);
  return `<article class="card">
    <div class="card-head">${imageFor(d,66)}<div>
      <small>${types[d.kind].name} · ${phases[d.phase]}</small><h3>${e(title(d))}</h3>
      ${shortInfo(d)?`<p>${e(shortInfo(d))}</p>`:''}</div></div>
    <p class="route">${e(destination(d))}</p>
    ${d.description?`<p class="prose">${e(d.description)}</p>`:''}
    <ul class="facts">${values.map(line=>`<li>${e(line)}</li>`).join('')}</ul>
    ${items.length?`<section><h4>Wirkungen</h4><ol>${items.map(item=>`<li>${e(item)}</li>`).join('')}</ol></section>`:''}
    ${prose('Voraussetzungen',d.requirements)+prose('Grenzen & Gegenmaßnahmen',d.limits)+prose('In der Szene',d.example)}
    ${prose('Entwicklung',d.scaling)+prose('Notizen',d.notes)}
  </article>`;
}
export function preview(d) {
  const hints=review(d);
  return readCard(d) + (hints.length?`<div class="advice"><h4>Zum Prüfen</h4>
    <ul>${hints.map(h=>`<li>${e(h)}</li>`).join('')}</ul>
    <small>Alle Hinweise sind freiwillig. Auch offene Entwürfe lassen sich exportieren.</small></div>`:'');
}
function jump(section,label=section.label) {
  return `<button type="button" class="quiet" data-action="tab" data-tab="${section.id}">${e(label)}</button>`;
}
export function renderPage(d,step) {
  const i=sections.findIndex(s=>s.id===step), current=sections[i];
  return `<section class="editor-page" aria-labelledby="chapter">
    <h3 id="chapter" tabindex="-1">${current.title}</h3>
    ${current.show(d)}
    <div class="steps actions">
      ${i>0?jump(sections[i-1],'← '+sections[i-1].label):''}
      ${i<sections.length-1?jump(sections[i+1],sections[i+1].label+' →'):'<button type="button" data-action="read">Lesefassung öffnen</button>'}
    </div>
  </section>`;
}

export function editor(d,step) {
  return `<div class="tools actions">
    <button type="button" data-action="read">Lesefassung</button>
    <button type="button" data-action="export">Einzeln exportieren</button>
    <button type="button" data-action="duplicate">Duplizieren</button>
    <button type="button" class="danger" data-action="remove">Löschen</button>
  </div>
  <div class="work-area">
    <div class="writing">
      <nav class="tabs" aria-label="Entwurf bearbeiten">${sections.map(s=>`<button type="button" data-action="tab" data-tab="${s.id}" aria-pressed="${step===s.id}">${s.label}${s.id==='effects'?` <span data-count>(${d.effects.length})</span>`:''}</button>`).join('')}</nav>
      <div data-page>${renderPage(d,step)}</div>
    </div>
    <aside class="preview" aria-label="Vorschau"><h2>Vorschau</h2><div data-preview>${preview(d)}</div></aside>
  </div>`;
}
