import { catalog } from './destinations.generated.mjs';
import { hasSave, isAttack } from './rule-options.mjs';
import { newRules, ruleIssues, describeRules } from './rules.mjs';
import { describeEffect, effectIssues } from './effects.mjs';

export const types = {
  spell: { name:'Zauber', plural:'Zauber', book:'Zauberkatalog', group:'Magieschule', sub:'Fachgebiet',
    intro:'Schule und Grad, Mana, Zauberprobe und Wirkungsdauer.', options:catalog.schools },
  attack: { name:'Attacke', plural:'Attacken', book:'Attackenkatalog', group:'Kampfstil', sub:'Kampfform',
    intro:'Kampfform, Trefferwurf, Schaden und Folgen für das Ziel.', options:catalog.styles },
  ability: { name:'Fähigkeit', plural:'Fähigkeiten', book:'Fähigkeitenkatalog', group:'Art der Fähigkeit', sub:'Pfad oder Herkunft',
    intro:'Aktive und passive Fähigkeiten, Reaktionen und Nutzungen.', options:[
      {id:'active',name:'Aktive Fähigkeit'}, {id:'passive',name:'Passive Fähigkeit'},
      {id:'reaction',name:'Reaktion'}, {id:'talent',name:'Talent'}, {id:'class',name:'Klassenfähigkeit'},
      {id:'creature',name:'Kreaturenfähigkeit'}, {id:'companion',name:'Begleiterfähigkeit'}] },
  trait: { name:'Eigenschaft', plural:'Eigenschaften', book:'Eigenschaften & Marotten', group:'Eigenschaftsgruppe', sub:'Ausprägung',
    intro:'Traits, Marotten, Begabungen, Affinitäten und Schwächen.',
    options:Object.entries(catalog.traits).map(([id,name])=>({id,name})) }
};
export const phases = {draft:'Entwurf', test:'Im Spieltest', ready:'Ausgearbeitet'};
export const classes = catalog.classes;
export function branches(d) {
  return types[d.kind].options.find(t=>t.id===d.group)?.groups || [];
}
export function freshId() {
  return crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2,'0')).join('');
}

export function newEntry(kind) {
  return {
    id:freshId(), kind, name:'', phase:'draft', iconId:'', group:'', customGroup:'', section:'', customSection:'',
    classId:'', owner:'', level:kind === 'spell' ? '0' : '', points:'', tags:'', role:'',
    description:'', requirements:'', limits:'', example:'', scaling:'', notes:'',
    rules:newRules(kind), effects:[]
  };
}
export function title(d) { return d.name.trim() || types[d.kind].name + ' ohne Namen'; }
export const levelLabel = d => d.kind === 'spell' ? 'Grad' : 'Ab Stufe';
export function destination(d) {
  const type = types[d.kind];
  const group = d.group === 'custom' ? d.customGroup : type.options.find(g=>g.id===d.group)?.name;
  const section = d.section === 'custom' || !branches(d).length ? d.customSection : branches(d).find(b=>b.id===d.section)?.name;
  const role = classes.find(c=>c.id===d.classId)?.name;
  return [type.book, group, section, role, d.owner].filter(Boolean).join(' › ');
}
export function shortInfo(d) {
  return [d.level && levelLabel(d)+' '+d.level, d.role, d.points && d.points+' Punkte', d.tags].filter(Boolean).join(' · ');
}

export function review(d) {
  const issues = [];
  if (!d.name.trim()) issues.push('Gib dem Entwurf einen Namen.');
  if (!d.group || (d.group==='custom' && !d.customGroup.trim())) issues.push('Lege eine genauere Zuordnung fest.');
  if (!d.description.trim() && !d.effects.length) issues.push('Beschreibe, was in der Szene geschieht, oder ergänze eine Wirkung.');
  if (d.kind==='spell' && !/^(?:[0-9]|10)$/.test(d.level)) issues.push('Für die reguläre Manastaffel wird ein Grad von 0 bis 10 benötigt.');
  if (d.kind==='ability' && d.group==='passive' && d.rules.activationType!=='passive') issues.push('Prüfe die Aktivierung der passiven Fähigkeit.');
  if (d.kind==='ability' && d.group==='reaction' && d.rules.activationType!=='reaction') issues.push('Prüfe die Aktivierung als Reaktion.');
  issues.push(...ruleIssues(d.rules,d.kind,d.level));
  d.effects.forEach((effect,i)=>{
    const prefix = 'Wirkung '+(i+1)+' · ';
    issues.push(...effectIssues(effect).map(issue=>prefix+issue));
    if (effect.on.startsWith('save-') && !hasSave(d.rules)) issues.push(prefix+'Wofür wird die Rettung gewürfelt?');
    if (['hit','miss','critical'].includes(effect.on) && !isAttack(d.rules) && !d.rules.phase) issues.push(prefix+'Prüfe, welcher Angriff die Wirkung auslöst.');
  });
  return [...new Set(issues)];
}
const searchKey = value => value.toLocaleLowerCase('de').normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('ß','ss');
export function matchingEntries(entries,filter) {
  const words = searchKey(filter.query).split(/\s+/).filter(Boolean);
  return entries.filter(d=>{
    if (filter.kind && d.kind!==filter.kind) return false;
    if (filter.phase && d.phase!==filter.phase) return false;
    if (!words.length) return true;
    const source = searchKey([title(d),destination(d),shortInfo(d),d.description,d.requirements,d.limits,d.example,d.notes,d.scaling,
      ...describeRules(d.rules,d.kind,d.level), ...d.effects.map(describeEffect)].join(' '));
    return words.every(w=>source.includes(w));
  });
}
