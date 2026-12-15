import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { matchingEntries, types, phases, title, destination } from './entries.mjs';
import { examples } from './examples.mjs';
import { iconFor } from './icons.mjs';

export const imageFor = ({kind,iconId}, size=50) =>
  `<img src="${e(iconFor(kind,iconId).src)}" width="${size}" height="${size}" alt="" loading="lazy">`;
export function options(items,value) {
  return items.map(({id,name})=>`<option value="${e(id)}"${id===value?' selected':''}>${e(name)}</option>`).join('');
}
export const typeOptions = Object.entries(types).map(([id,t])=>({id,name:t.name}));
export const phaseOptions = Object.entries(phases).map(([id,name])=>({id,name}));

export function renderShelf(entries,active,filters) {
  if (!entries.length) return '<p>Hier erscheinen deine Entwürfe. Du kannst sie später als JSON sichern.</p>';
  const list=matchingEntries(entries,filters);
  return `<p>${list.length} von ${entries.length}${Object.values(filters).some(Boolean)?' · <button type="button" class="link" data-action="clear">Filter löschen</button>':''}</p>
    <div class="drafts">${list.map(d=>`<button type="button" data-action="open" data-id="${e(d.id)}" aria-current="${active===d.id}">
      ${imageFor(d,36)}<span><strong>${e(title(d))}</strong><small>${types[d.kind].name} · ${phases[d.phase]}</small></span></button>`).join('') || '<p>Kein passender Eintrag.</p>'}</div>`;
}

export function startPage() {
  const tiles = Object.entries(types).map(([kind,t])=>`<article class="choice">
    ${imageFor({kind},66)}
    <div><h3>${t.name}</h3><p>${t.intro}</p>
      <button type="button" data-action="create" data-kind="${kind}" class="brass">${t.name} anlegen →</button></div>
    </article>`);
  return `<div class="start">
    <h2>Was möchtest du entwerfen?</h2>
    <p>Wähle die Vorlage. Über die Zuordnung legst du fest, wo der fertige Eintrag später hingehört.</p>
    <div class="choices">${tiles.join('')}</div>
    <h3 class="subhead">Mit einem Beispiel beginnen</h3>
    <p>Jedes Beispiel öffnet sich als eigener, bearbeitbarer Entwurf.</p>
    <div class="examples">${Object.entries(examples).map(([kind,d])=>`<button type="button" data-action="example" data-kind="${kind}">
      <small>${types[kind].name}</small>${e(d.name)}</button>`).join('')}</div>
    <p class="hint">Nur zur Vorbereitung. Die Mappe ändert keine Figuren, Spielstände oder freigegebenen Kataloge.</p>
  </div>`;
}

export function importSummary(plan) {
  const {additions,identical,copies}=plan;
  const count=additions.length;
  return `<p>${count===1?'Ein neuer Entwurf':count+' neue Entwürfe'}.</p>
    ${copies?`<p>${copies===1?'Eine geänderte Fassung wird als Kopie eingefügt.':copies+' geänderte Fassungen werden als Kopien eingefügt.'} Die Originale bleiben erhalten.</p>`:''}
    ${identical?`<p>${identical===1?'Ein identischer Eintrag wird übersprungen.':identical+' identische Einträge werden übersprungen.'}</p>`:''}
    <ul class="import-list">${additions.map(d=>`<li><strong>${e(title(d))}</strong><br>${e(destination(d))}</li>`).join('')}</ul>`;
}
