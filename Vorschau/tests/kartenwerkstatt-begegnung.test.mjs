import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newMap,makeItem} from '../Kartenwerkstatt/catalog.mjs';
import {inspectEncounter} from '../Kartenwerkstatt/movement/encounter.mjs';
import {createTrial} from '../Kartenwerkstatt/movement/trial.mjs';
import {imagePoint} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';

const room=()=>({...newMap('Testraum','maps/raum.png',2050,1800),cols:20,rows:20,metresPerHex:1});
function prepare(map){
  const t=createTrial(map);
  for(const [tool,x] of [['start',4],['enemy',16]]){
    t.set('tool',tool);assert.equal(t.place({x,y:9}),undefined);
  }
  return t;
}

test('Begegnungsvergleich nutzt eine ganze Bewegung, Spurten und den aktuellen Waffenabstand ohne Spielbuchung',()=>{
  const map=room(),t=prepare(map);
  t.set('speed',5);t.place({x:4,y:12});
  const before=JSON.stringify([map,t.state]);
  const check=inspectEncounter(map,t.state);
  assert.equal(check.rows.length,7);
  assert.equal(check.rows[0].cost,10.5);
  assert.equal(check.rows[0].tone,'far');
  assert.equal(check.rows[0].shot.cost,0);
  assert.equal(check.rows[1].tone,'sprint');
  assert.equal(JSON.stringify([map,t.state]),before);
  t.set('weapon','spear');
  const spear=inspectEncounter(map,t.state);
  assert.equal(spear.rows[0].cost,9);
  assert.equal(spear.rows[0].tone,'sprint');
  t.set('speed',9);
  assert.equal(inspectEncounter(map,t.state).rows[0].tone,'walk');
});

test('Nur freie Nahkampfstarts sind sofortige Treffergelegenheiten, die Waffenwahl zählt',()=>{
  const map=room();
  map.items=[13.5,14.9,16].map(x=>makeItem('party',x/20.5,.5));
  const t=prepare(map);
  let result=inspectEncounter(map,t.state);
  assert.deepEqual(result.starts.filter(p=>!p.blocked&&p.immediate).map(p=>p.n),[2]);
  assert.equal(result.starts[2].blocked,true);
  t.set('weapon','spear');
  result=inspectEncounter(map,t.state);
  assert.deepEqual(result.starts.filter(p=>!p.blocked&&p.immediate).map(p=>p.n),[1,2]);
});

test('Engpass markiert den ersten Größenkonflikt und erlaubt Schüsse durch den Spalt',()=>{
  const map=room();
  map.items=[makeItem('wall',.5,0,{x2:.5,y2:.46}),makeItem('wall',.5,1,{x2:.5,y2:.54})];
  const result=inspectEncounter(map,prepare(map).state);
  assert.equal(result.bottleneck.diameter,2);
  assert.ok(result.bottleneck.point.x>9&&result.bottleneck.point.x<10.25);
  assert.equal(result.rows[0].tone,'walk');
  assert.match(result.rows[2].error,/Zugang/);
  assert.equal(result.rows[2].shot.cost,0);
});

test('Pfeiler verzögert den ersten Bogenschuss, niedrige Deckung lässt ihn ab Start zu',()=>{
  const map=room();
  map.items=[makeItem('pillar',.48,.5,{size:2,obstacle:'wall'})];
  const t=prepare(map);
  const primary=inspectEncounter(map,t.state).rows[0];
  assert.ok(primary.shot.cost>3&&primary.shot.cost<primary.cost);
  map.items=[makeItem('wall',.5,0,{x2:.5,y2:1,barrier:'low'})];
  const low=inspectEncounter(map,prepare(map).state).rows[0];
  assert.equal(low.shot.cost,0);
  assert.equal(low.shot.cover,2);
  map.items[0].barrier='solid';
  const blocked=inspectEncounter(map,prepare(map).state).rows[0];
  assert.equal(blocked.shot,undefined);
  assert.match(blocked.error,/Zugang/);
});

test('Schwieriger Boden erhöht Wegkosten im Kampfmodell, Flug und Hexwechsel werden neu geprüft',()=>{
  const map=room();
  map.terrain=Array.from({length:20},(_,y)=>({x:8,y,kind:'difficult'}));
  const t=prepare(map);
  const primary=()=>inspectEncounter(map,t.state).rows[0];
  assert.ok(primary().extra>.5);
  t.set('flying',true);
  assert.equal(primary().extra,0);
  t.set('flying',false);
  t.set('mode','hex');
  for(const [tool,x] of [['start',4],['enemy',16]]){
    t.set('tool',tool);t.place(t.state.world.toMetres(imagePoint(map,{x,y:10})));
  }
  assert.equal(primary().extra,1);
  assert.equal(primary().cost,12);
  assert.equal(primary().shot.cost,0);
});

test('Ohne Gegner gibt es nur einen Platzierungshinweis',()=>{
  const map=room();
  assert.match(inspectEncounter(map,createTrial(map).state).error,/Gegner/);
});
