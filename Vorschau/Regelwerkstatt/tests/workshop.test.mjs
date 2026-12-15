import test from 'node:test';
import assert from 'node:assert/strict';
import { PREPARATIONS,filterPreparations } from '../../overview/preparation-catalog.mjs';
import { catalog } from '../destinations.generated.mjs';
import { types, newEntry, review, destination, matchingEntries } from '../entries.mjs';
import { fromExample } from '../examples.mjs';
import { decodeEntries,encodeEntries,planImport } from '../draft-file.mjs';
import { openStore } from '../draft-store.mjs';
import { editEntry, editEffects } from '../editing.mjs';
import { editor,readCard } from '../editor.mjs';
import { renderShelf,importSummary } from '../workshop-view.mjs';
import { iconPage } from '../icon-catalog.mjs';
import { addDie, diceHint } from '../dice.mjs';

const samples=Object.keys(types).map(fromExample);
const roundtrip=drafts=>decodeEntries(encodeEntries(drafts,true));
test('Würfel ergänzen und den reinen Wurf mit festem Bonus prüfen',()=>{
  assert.equal(addDie('',6),'1W6');
  assert.equal(addDie('1d6+2W8-1',6),'2W6+2W8-1');
  assert.match(diceHint('1W4+1W6+1'),/3 bis 11 · Ø 7/);
  assert.throws(()=>addDie('20W6',6));
  assert.throws(()=>addDie('ungeklärt',4));
});
test('Über Konzepte und über alle vier Bezeichnungen erreichbar',()=>{
  for (const word of ['Zauber','Fähigkeiten','Attacken','Eigenschaften','Marotten','Würfel','Regeln']) {
    assert.ok(filterPreparations(PREPARATIONS,word,'concepts').some(row=>row.href==='./Regelwerkstatt/'),word);
  }
  assert.equal(catalog.schools.length,11);
  assert.ok(catalog.classes.some(c=>c.id==='cenyr-milwr'));
  assert.ok(catalog.traits['magic-school']);
});

test('Vollständiger Rundlauf und Suche in allen vier Vorlagen einschließlich Icon, Wirkung und Zielbereich',()=>{
  const drafts=structuredClone(samples);
  for (const d of drafts) {
    d.iconId=iconPage({kind:d.kind}).entries[0].id;
    assert.deepEqual(review(d),[],d.name);
    assert.ok(readCard(d).includes(d.name));
    assert.deepEqual(roundtrip([d]),[d]);
  }
  assert.deepEqual(roundtrip(drafts),drafts);
  assert.equal(matchingEntries(drafts,{query:'Nass wasser'}).length,1);
  assert.equal(matchingEntries(drafts,{query:'',phase:'test'}).length,0);
  assert.equal(matchingEntries(drafts,{kind:'trait',query:'athletik'}).length,1);
});

test('Teilweise ausgefüllte Formulare bleiben exportierbar. Der Import überspringt identische Daten und schützt lokale Varianten.',()=>{
  const original=newEntry('attack');
  const draft=editEffects(original,'add-effect',0,'damage');
  assert.ok(review(draft).length);
  assert.deepEqual(roundtrip([draft]),[draft]);
  const duplicate=planImport([draft],roundtrip([draft]));
  assert.equal(duplicate.identical,1);
  assert.equal(duplicate.additions.length,0);
  const p=planImport([original],roundtrip([draft]));
  assert.equal(p.copies,1);
  assert.notEqual(p.additions[0].id,draft.id);
  assert.deepEqual(p.additions[0].effects,draft.effects);
  assert.deepEqual(original.effects,[]);
});

test('Die Umordnung übernimmt passende Proben und trennt fremde Katalogfelder',()=>{
  const change=d=>editEntry(d,{field:'kind'},'ability');
  const blank=newEntry('spell');
  blank.customSection='Restitution';
  const empty=change(blank);
  assert.equal(empty.level,'');
  assert.ok(!destination(empty).includes('Restitution'));
  const spell=change(fromExample('spell'));
  assert.equal(spell.rules.dcMode,'spell');
  assert.equal(spell.rules.manaMode,'none');
  const attack=change(fromExample('attack'));
  assert.equal(attack.rules.resolutionType,'weapon-attack');
  assert.deepEqual(roundtrip([spell,attack]),[spell,attack]);
  const noAttack=editEntry(attack,{rule:'resolutionType'},'automatic');
  assert.ok(review(noAttack).some(x=>x.includes('Angriff')));
});

test('Unbekannte Dateien, fremde Versionen, doppelte Kennungen und untypisierte Felder werden verworfen',()=>{
  const d=fromExample('spell');
  for(const payload of ['{','{}',JSON.stringify({...JSON.parse(encodeEntries([d])),version:7}),encodeEntries([d,d]),
    encodeEntries([{...d,kind:'constructor'}]),encodeEntries([{...d,rules:{manaMode:'script'}}]),
    encodeEntries([{...d,effects:[{type:'damage',on:1}]}]),encodeEntries([{...d,iconId:'https://example.org/a.png'}])]){
    assert.throws(()=>decodeEntries(payload));
  }
});

test('Texte und importierte Daten werden in Maske, Lesefassung, Seitenleiste und Importvorschau maskiert',()=>{
  const d=fromExample('spell');
  d.name=d.description=d.notes=d.effects[0].notes=d.rules.target='"><img src=x onerror=alert(1)>';
  const items=roundtrip([d]);
  const views=['entry','rules','effects','story'].map(step=>editor(items[0],step));
  views.push(readCard(d),renderShelf(items,d.id,{query:''}),importSummary(planImport([],items)));
  for (const html of views) {
    assert.doesNotMatch(html,/<img src=x/i);
    assert.ok(html.includes('&quot;&gt;&lt;img src=x onerror=alert(1)&gt;'));
  }
});

test('Beschädigte, blockierte oder gleichzeitig geänderte Mappen werden nicht überschrieben',()=>{
  let raw=null;
  const storage={getItem:()=>raw, setItem:(_,s)=>{raw=s;}};
  const first=openStore(()=>storage);
  const second=openStore(()=>storage);
  first.save(samples);
  assert.deepEqual(openStore(()=>storage).entries,samples);
  second.save([]);
  assert.ok(second.error);
  assert.deepEqual(decodeEntries(raw),samples);
  raw='{';
  const corrupt=openStore(()=>storage);
  corrupt.save(samples);
  assert.equal(raw,'{');
  assert.ok(corrupt.error);
  const blocked=openStore(()=>{throw Error('Storage disabled');});
  blocked.save(samples);
  assert.deepEqual(roundtrip(blocked.entries),samples);
  assert.ok(blocked.error);
});
