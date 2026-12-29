import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newMap,emptyBook,makeItem} from '../Kartenwerkstatt/catalog.mjs';
import {checkedProjection,projectField} from '../Kartenwerkstatt/field.mjs';
import {walkCost} from '../../AleriaAlmanach/modules/battlefield/field-walk.js';
import {onMap} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';
import {checkBook} from '../Kartenwerkstatt/project.mjs';
import {length,around,obstacle,traceShot,exitPoint} from '../Kartenwerkstatt/movement/clearance.mjs';
import {buildWorld,imageCalibration} from '../Kartenwerkstatt/movement/world.mjs';
import {navigatorFor} from '../Kartenwerkstatt/movement/navigation.mjs';
import {region,measurePath} from '../Kartenwerkstatt/movement/terrain.mjs';
import {courseFor,charge} from '../Kartenwerkstatt/movement/course.mjs';
import {createTrial} from '../Kartenwerkstatt/movement/trial.mjs';
import {aimAt,approach,reaction} from '../Kartenwerkstatt/movement/range.mjs';
import {defaults} from '../Kartenwerkstatt/movement/options.mjs';
import {imagePoint,dimensions} from '../../AleriaAlmanach/modules/battlefield/field-hex.js';

const p=(x,y)=>({x,y});
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
const board=()=>({...newMap('Halle','maps/halle.png',2050,1800),ambient:'bright',cols:20,rows:20,metresPerHex:1});
const room=(...obstacles)=>({width:20,height:20,obstacles,areas:[]});

test('Gerade Strecken behalten in allen Richtungen Anfang, Ziel und metrische Länge',()=>{
  const map=board(),world=buildWorld(map),start=p(10,9);
  const c=courseFor(map,world,defaults);
  for(let angle=0;angle<360;angle+=3){
    const target=around(start,8.36,angle*Math.PI/180);
    const plan=c.plan(start,[target]);
    assert.deepEqual(plan.points,[start,target]);
    approx(plan.distance,8.36);approx(plan.cost,8.36);
  }
  assert.equal(imageCalibration(map,p(.2,.3),p(.2,.3+300/1800),3),1);
  assert.throws(()=>imageCalibration(map,p(.1,.1),p(.1,.1),3));
  assert.equal(imageCalibration(map,p(0,0),p(.01,0),.41),2);
});

test('Das Hilfsraster verändert keinen Weg, die Hexprobe misst den Umweg des Versatzrasters',()=>{
  const map={...board(),gridOffset:{x:.27,y:-.18}};
  map.height=dimensions(map).height*100;
  const w=buildWorld(map);
  const start=w.toMetres(imagePoint(map,p(5,2))),target=w.toMetres(imagePoint(map,p(5,12)));
  const plan=mode=>courseFor(map,w,{...defaults,mode}).plan(start,[target]);
  assert.deepEqual(plan('free'),plan('overlay'));
  approx(plan('free').cost,Math.sqrt(75));
  assert.equal(plan('hex').cost,10);
});

test('Eine Linie mit beliebiger Orientierung stoppt den ganzen Körper, auch zwischen freien Endpunkten',()=>{
  for(const angle of [0,.16,.41,1.1,1.58,2.4]){
    const center=p(10,10),wall=obstacle(around(center,4,angle),around(center,-4,angle));
    const a=around(center,3,angle+Math.PI/2),b=around(center,-3,angle+Math.PI/2);
    const nav=navigatorFor(room(wall),.5);
    assert.ok(!nav.clear(a,b));
    const steps=nav.route(a,b);
    assert.ok(steps?.length>1);
    steps.forEach((v,i)=>assert.ok(nav.clear(i?steps[i-1]:a,v)));
  }
});

test('Laufprobe meldet dieselbe Höhenkante und Giftwolke wie die Kampfkarte',()=>{
  for(const kind of ['height','poison','clear']){
    const map=board();
    if(kind==='height')map.items=[makeItem('height',.5,.5,{size:4,z:3})];
    if(kind==='poison')map.terrain=Array.from({length:20},(_,y)=>({x:10,y,kind:'poison'}));
    const t=createTrial(map),a=p(4,9),b=p(16,9);
    for(const [tool,point]of [['start',a],['enemy',b]]){t.set('tool',tool);t.place(point)}
    t.set('weapon','bow');t.set('tool','aim');t.place(b);
    assert.equal(t.state.aim.hit,kind==='clear');
    assert.equal(t.state.aim.ray.obstacle?.kind,kind==='clear'?undefined:kind);
    approx(t.state.aim.ray.end.y,a.y);
    if(kind!=='clear')assert.match(t.state.aim.error,/Giftwolke|Geländekante/);
  }
});

test('Schmale Flächen warnen beim Export, und die Probe rechnet mit der wirklich übernommenen Höhe',()=>{
  for(const type of ['height','shadow','water']){
    const map=board(),start=p(4,9),target=p(16,9);
    map.items=[makeItem(type,.5,.5,{size:.65,z:4})];
    const t=createTrial(map),{field,warnings}=checkedProjection(map);
    assert.match(warnings.join(' '),/keine Feldmitte/);
    t.set('tool','start');t.place(start);t.refresh(target);
    const actor={id:'a',...onMap(field,start)};
    assert.equal(t.state.plan.cost,walkCost(field,actor,[onMap(field,target)]));
    assert.equal(t.state.plan.cost,12);
  }
});

test('Arbeitslicht verleiht weder Nachtsicht noch ein Ziel im verdeckten Raum',()=>{
  const map={...board(),ambient:'dark',fog:'party'};
  for(const mode of ['hex','free']){
    const t=createTrial(map),a=p(4,9),b=p(16,9);
    t.set('mode',mode);
    for(const [tool,point]of [['start',a],['enemy',b]]){t.set('tool',tool);t.place(point)}
    for(const weapon of ['bow','fireball']){
      t.set('weapon',weapon);t.set('tool','aim');t.place(b);
      assert.equal(t.state.aim.hit,false);
      assert.match(t.state.aim.error,/Sicht|sehen/);
    }
  }
});

test('Säulen und enge Durchgänge berücksichtigen die Standfläche, nicht den Porträtrahmen',()=>{
  const gap=room(obstacle(p(10,0),p(10,9.4)),obstacle(p(10,10.6),p(10,20)));
  const a=p(4,10),b=p(16,10);
  assert.deepEqual(navigatorFor(gap,.5).route(a,b),[b]);
  assert.equal(navigatorFor(gap,1).route(a,b),null);
  const col=room(obstacle(p(10,10),undefined,1.5));
  const small=navigatorFor(col,.25),large=navigatorFor(col,1.5);
  const detour=n=>measurePath(col,[a,...n.route(a,b)]).cost;
  assert.ok(detour(large)>detour(small)&&detour(small)>length(a,b));
  assert.ok(!large.canStand(p(12.99,10)));
  assert.ok(large.canStand(p(13,10)));
  const t=createTrial(board());t.place(p(13,10));
  const original=structuredClone(t.state.plan);
  t.set('portrait',3);assert.deepEqual(t.state.plan,original);
});

test('Geöffnete Tür, Fenster, Mauern und halbhohe Deckung haben unterschiedliche Schussregeln',()=>{
  const a=p(1,9),b=p(15,9);
  const map=board(),door=makeItem('trapdoor',.4,.5,{rule:'door',on:false});
  map.items=[door];
  const check=()=>traceShot(buildWorld(map).obstacles,a,b);
  assert.ok(check().blocked);
  door.on=true;assert.ok(!check().blocked);
  const wall=makeItem('wall',.4,.1,{x2:.4,y2:.8,barrier:'low'});
  map.items=[wall];assert.ok(check().cover&&!check().blocked);
  wall.barrier='window';assert.ok(!check().cover&&!check().blocked);
  assert.ok(!navigatorFor(buildWorld(map),.5).clear(a,b));
  wall.barrier='solid';approx(check().end.x,.4*20.5);
});

test('Teilkosten folgen den Grenzen selbst sehr schmaler Zonen und den Reisefähigkeiten',()=>{
  const world=room(),a=p(1,10),b=p(9,10);
  const cost=combat=>measurePath(world,[a,b],{combat}).cost;
  world.areas.push(region(p(4,10),4,.3,90,true,{kind:'swim'}));
  approx(cost({}),8.3);approx(cost({swimming:true}),8);
  world.areas.push(region(p(7,10),2,3,0,false,{z:1}));
  approx(cost({}),10.3);approx(cost({flying:true}),8);
  world.areas.push(region(p(2,10),.3,1,0,false,{z:5}));
  assert.match(measurePath(world,[a,b]).error,/Höhe/);
  const map=board();
  map.terrain=[{...p(3,4),kind:'mud'}];
  const w=buildWorld(map);
  approx(measurePath(w,[2,4].map(x=>w.toMetres(imagePoint(map,p(x,4))))).cost,3);
});

test('Nahkampfschwelle, Einrasten und Reaktion beziehen sich auf die tatsächliche Austrittsposition',()=>{
  const enemy=p(5,5),a=p(6,5),b=p(10,5),world=buildWorld(board());
  approx(exitPoint(a,b,enemy,1.5).x,6.5);
  assert.equal(reaction(world,[b,a],enemy,defaults),undefined);
  approx(reaction(world,[a,b],enemy,defaults).x,6.5);
  approx(reaction(world,[a,b],enemy,{...defaults,threat:'spear'}).x,8);
  const wall=makeItem('wall',5.5/20.5,0,{x2:5.5/20.5,y2:1,barrier:'solid'});
  assert.equal(reaction(buildWorld({...board(),items:[wall]}),[a,b],enemy,defaults),undefined);
  assert.ok(length(approach(b,enemy,enemy,defaults),enemy)<1.5);
  assert.deepEqual(approach(b,enemy,enemy,{...defaults,snap:false}),enemy);
});

test('Beim Vorbeilaufen zählt der Austritt auch innerhalb eines einzigen langen Wegsegments',()=>{
  const enemy=p(5,5),world=buildWorld(board());
  const exit=y=>reaction(world,[p(2,y),p(8,y)],enemy,defaults);
  approx(exit(6.2).x,5.9);
  assert.equal(exit(6.5),undefined);
  assert.equal(exit(8),undefined);
  assert.equal(reaction(world,[p(1,5),p(3,5)],enemy,defaults),undefined);
  assert.equal(reaction(world,[p(7,5),p(10,5)],enemy,defaults),undefined);
  const close=p(6.1,5);
  assert.deepEqual(approach(p(9,5),close,enemy,{...defaults,weapon:'spear'}),close);
  assert.deepEqual(approach(close,enemy,enemy,{...defaults,weapon:'spear'}),close);
});

test('Nur Einzelziele rasten am Übungsgegner ein. Ein ungültiges Ende sperrt auch Enter.',()=>{
  const t=createTrial(board());
  t.set('tool','start');t.place(p(3,5));
  t.set('tool','enemy');t.place(p(8,5));
  const near=p(8.35,5.1);
  t.set('weapon','bow');t.set('tool','aim');t.place(near);
  assert.deepEqual(t.state.aim.to,p(8,5));
  for(const key of ['fireball','hands']){
    t.set('weapon',key);t.place(near);
    assert.deepEqual(t.state.aim.to,near);
  }
  t.action('clear');t.place(p(4,5));t.place(p(.1,2));
  assert.ok(t.state.plan.error);
  assert.equal(t.action('step'),false);
  assert.deepEqual(t.state.start,p(3,5));
  t.place(p(6,5));
  assert.ok(t.action('step'));
});

test('Zaubermitte, Eigentreffer, Kegelrichtung, Sicht und Fernreichweite bleiben frei wählbar',()=>{
  const map=board(),center=p(6.8,5.1),a=p(5,5),enemy=p(8,5);
  let world=buildWorld(map);
  const aim=(weapon,to)=>aimAt(world,a,to,{...defaults,weapon},enemy);
  assert.ok(aim('fireball',center).hit&&aim('fireball',center).self);
  assert.ok(aim('hands',p(8,5.4)).hit&&!aim('hands',p(4,5)).hit);
  assert.ok(aim('bow',p(30,5)).long);
  assert.ok(aim('sword',enemy).error&&!aim('spear',enemy).error);
  map.items=[makeItem('wall',7/20.5,0,{x2:7/20.5,y2:1,barrier:'solid'})];
  world=buildWorld(map);
  assert.ok(aim('bow',enemy).ray.blocked);
  assert.ok(!aim('fireball',center).hit&&!aim('hands',enemy).hit);
});

test('Im Hexmodus folgen Reichweite, Deckung, Gegenangriffe und Zauber den Zellen des Spielfelds',()=>{
  const map=board(),t=createTrial(map),s=t.state;
  const hex=(x,y=8)=>s.world.toMetres(imagePoint(map,p(x,y)));
  t.set('mode','hex');t.set('tool','start');t.place(hex(5));
  t.set('tool','enemy');t.place(hex(7));
  t.set('tool','aim');
  for(const [weapon,tiles,hits] of [['sword',6,false],['dagger',6,false],['spear',18,true],['polearm',18,true]]){
    t.set('weapon',weapon);t.place(hex(7));
    assert.equal(s.plan.contactTiles.length,tiles);assert.equal(s.aim.hit,hits);
  }
  t.set('weapon','hands');t.place(hex(7));assert.ok(s.aim.hit&&s.aim.tiles.length>1);
  t.set('weapon','fireball');t.place(hex(6));assert.ok(s.aim.self&&s.aim.hit);
  t.action('clear');t.set('threat','spear');t.place(hex(4));assert.deepEqual(s.plan.reaction,hex(5));
  const cover=board();cover.terrain=[{...p(6,8),kind:'low'}];
  const ray=()=>courseFor(cover,buildWorld(cover),{...defaults,mode:'hex',weapon:'bow'}).aim(hex(5),hex(7)).ray;
  assert.ok(ray().cover&&!ray().blocked);
  cover.terrain[0].kind='wall';assert.ok(ray().blocked);
});

test('Wegpunkte, Spurten, Rücknahme und Erkundung bleiben von echten Karten getrennt',()=>{
  const map=board(),original=structuredClone(map),t=createTrial(map);
  assert.equal(defaults.speed,18);
  t.set('speed',9);
  t.set('tool','start');t.place(p(2,3));
  t.place(p(8,3));t.place(p(8,8));assert.equal(t.state.plan.cost,11);
  assert.equal(t.state.payment.tone,'sprint');
  assert.equal(t.action('step'),true);
  assert.equal(t.state.spent,11);
  t.set('mode','overlay');assert.equal(t.state.spent,11);
  t.place(p(16,8));assert.equal(t.action('step'),false);
  t.action('clear');t.action('undo');assert.deepEqual(t.state.start,p(2,3));
  assert.equal(charge(9,0,9).tone,'walk');assert.equal(charge(18,0,9).tone,'sprint');
  assert.equal(charge(18.001,0,9).tone,'far');
  t.set('explore',true);t.place(p(19,16));assert.ok(t.action('step'));
  assert.deepEqual(map,original);
});

test('Alte Projekte bleiben gültig. Nur die geprüfte Vorgabe bleibt im Projekt, der Kampfexport ist unverändert',()=>{
  const map=board(),book={...emptyBook(),maps:[map]},before=projectField(map);
  checkBook(book);
  map.walkPreview={...defaults,mode:'overlay',speed:7};
  assert.deepEqual(checkBook(JSON.parse(JSON.stringify(book))),book);
  assert.deepEqual(projectField(map),before);
  map.walkPreview.diameter=-1;assert.throws(()=>checkBook(book));
  map.walkPreview={...defaults,enemy:{}};assert.throws(()=>checkBook(book));
});
