import test from 'node:test';
import assert from 'node:assert/strict';
import { database } from './fixtures/combat-transaction-database.js';
import { commitSceneElementOperation } from '../src/scene-elements/commit-scene-element.js';
import { commitHerausforderungOperation } from '../src/mechanics/commit-herausforderung.js';
import { createField, fieldFromHistory } from '../src/generated/battlefield/field-state.js';
import { rememberedFinds } from '../src/generated/battlefield/field-sight-memory.js';
import { distance, metricPoint, onMap } from '../src/generated/battlefield/field-hex.js';
import { arenaSandThread, arenaPlan } from '../../../AleriaAlmanach/modules/gwynthor-arena/arena-map.js';
import { createSceneField } from '../../../AleriaAlmanach/modules/battlefield/field-scene-templates.js';

const player = {uid:'spieler', token:{aleriaRole:'player'}};
const director = {uid:'leitung', token:{aleriaRole:'moderator'}};
const gate = {x:2, y:6, side:'party'};
const character = (name, ownerUid = player.uid) => ({
  name, ownerUid, combatProfile:{hitPoints:{current:20, maximumOverride:20}}
});
function fixture(layout) {
  const data = {'characters/a':character('Alis'), 'characters/b':character('Bryn')};
  if (layout) data['comments/saved'] = {
    entryId:arenaSandThread, serverValidatedMechanics:true, orderKey:1,
    battlefield:{...createField(), name:'Bisheriger Platz', entries:[gate], ...layout}
  };
  return database(data);
}
const call = (db, data, auth = player) => commitSceneElementOperation(
  {auth, data:{entryId:arenaSandThread, ...data}}, {database:db, now:100}
);
const enter = (db, data = {}, auth) => call(db, {
  action:'enter-field', actorId:'a', revision:'', operationId:'eintritt-a', ...data
}, auth);
const saved = (db, id) => db.data.get('comments/' + id);

test('A director can prepare an item before the first visit and its explorer can investigate before writing a comment', async () => {
  const {x,y} = createSceneField(arenaSandThread).entries.find(e => e.side === 'party');
  const prepare = (database, entryId = arenaSandThread, auth = director) => commitHerausforderungOperation({
    auth, data:{entryId, text:'Glocke', metadata:{operationId:'glocke-am-tor',herausforderung:{
      elementType:'item',title:'Glocke',publicDescription:'Neben dem Tor hängt eine Glocke.',approaches:[],
      activation:{enabled:true,mode:'any',field:{mode:'inspect',x,y},conditions:[{type:'interaction',sourceId:''}]}
    }}}
  },{database,now:20});
  await assert.rejects(prepare(fixture(),'other::session:map'), /aktiven Karte/);
  await assert.rejects(prepare(fixture({enabled:false})), /aktiven Karte/);
  await assert.rejects(prepare(fixture(),arenaSandThread,player), {code:'permission-denied'});
  const db = fixture();
  const {sceneElementId} = await prepare(db);
  assert.ok(![...db.data.values()].some(record => record.battlefield));
  const investigate = () => call(db,{action:'interact',operationId:'untersuchen-am-tor',
    actorId:'a',sourceId:sceneElementId,fromField:true});
  await assert.rejects(investigate(), /nicht aktiv/);
  await enter(db);
  await investigate();
  const event = saved(db,'reveal-'+sceneElementId).herausforderung;
  assert.equal(event.title,'Glocke');
  assert.equal(event.reaction,undefined);
  assert.deepEqual(event.approaches,[]);
});

test('First entry uses the registered scene, actual owner and server position, then permits ordinary exploration', async () => {
  const db = fixture();
  const forged = {battlefield:createField(), name:'Fremder', x:0, y:0, side:'enemy'};
  const {id} = await enter(db, forged);
  const receipt = saved(db, id);
  assert.equal(receipt.serverValidatedMechanics, true);
  assert.equal(receipt.fieldExploration.action, 'enter-field');
  assert.equal(receipt.battlefieldMoves, undefined);
  assert.equal(receipt.combatEncounter, undefined);
  const map = fieldFromHistory([{id, ...receipt}]);
  assert.equal(map.background, arenaPlan);
  assert.deepEqual(map.geometry, createSceneField(arenaSandThread).geometry);
  assert.equal(map.tokens.length, 1);
  const [token] = map.tokens;
  assert.equal(token.name, 'Alis');
  assert.equal(token.extra, true);
  assert.equal(distance(token, map.entries.find(e => e.side === 'party'), map), 0);
  const start = metricPoint(map, token);
  const target = onMap(map, {x:start.x - 3, y:start.y});
  const move = await call(db, {action:'move', actorId:'a', revision:id, operationId:'bewegung-a', path:[target]});
  assert.equal(saved(db, move.id).battlefield.tokens[0].u, target.u);
  assert.deepEqual(await enter(db, forged), {id});
  await assert.rejects(enter(db, {actorId:'b'}), /Wegauftrag/);
  await assert.rejects(enter(db, {revision:move.id, operationId:'erneuter-eintritt'}), /bereits/);
  assert.equal(db.data.size, 4);
});

test('The next explorer joins by the same gate without displacing an existing figure', async () => {
  const db = fixture();
  const {id} = await enter(db);
  const request = {actorId:'b', operationId:'eintritt-b'};
  await assert.rejects(enter(db, request), /geändert/);
  const second = await enter(db, {...request, revision:id});
  const map = saved(db, second.id).battlefield;
  assert.equal(map.tokens.length, 2);
  assert.deepEqual(map.tokens[0], saved(db, id).battlefield.tokens[0]);
  const gap = distance(map.tokens[0], map.tokens[1], map);
  assert.ok(gap >= 1 && gap <= 1.5);
});

test('A confirmed discovery is tied to actual night vision at the gate and the same placed object',async()=>{
  for(const night of [true,false]){
    const db=fixture({ambient:'dark',fog:'party',loot:[{id:'ring',x:5,y:6}]});
    db.data.get('characters/a').combatProfile.nightVision=night;
    const {id}=await enter(db,{revision:'saved',perception:'night'});
    const receipt=saved(db,id);
    assert.equal(receipt.fieldExploration.perception,night?'night':'normal');
    db.data.get('characters/a').combatProfile.nightVision=!night;
    const chart=structuredClone(receipt.battlefield);
    assert.equal(rememberedFinds([receipt],chart,'a').has('ring'),night);
    chart.loot[0].x++;
    assert.equal(rememberedFinds([receipt],chart,'a').has('ring'),false);
  }
});

test('Concurrent retries write one receipt and a stale second arrival must reload first', async () => {
  const db = fixture();
  const first = enter(db);
  const retry = enter(db);
  const other = enter(db, {actorId:'b', operationId:'eintritt-b'});
  const [a, b] = await Promise.all([first, retry]);
  assert.deepEqual(b, a);
  await assert.rejects(other, /geändert/);
  assert.equal(db.data.size, 3);
  assert.deepEqual(saved(db, a.id).battlefield.tokens.map(t => t.id), ['a']);
});

test('An active saved layout takes priority, retains exploration and uses its own group gate', async () => {
  const db = fixture({fog:'personal', entries:[{x:1,y:6,side:'enemy'},gate],
    tokens:[{id:'b', name:'Bryn', extra:true, x:2, y:6}], discovered:[{id:'b',bits:'0'.repeat(18*12)}]});
  const {id} = await enter(db, {revision:'saved'});
  const map = saved(db, id).battlefield;
  assert.equal(map.name, 'Bisheriger Platz');
  assert.deepEqual(map.discovered[0], saved(db, 'saved').battlefield.discovered[0]);
  assert.match(map.discovered[1].bits, /1/);
  assert.equal(distance(map.tokens[1], gate, map), 1);
  assert.equal(map.tokens[0].id, 'b');
});

test('Neither a forged scene nor a disabled, unprepared or contested map admits a new figure', async () => {
  await assert.rejects(enter(fixture(), {entryId:'other::session:map', battlefield:createField()}), /keine Karte/);
  await assert.rejects(enter(fixture(), {path:[gate]}), {code:'invalid-argument'});
  await assert.rejects(enter(fixture(), {operationId:'x'}), {code:'invalid-argument'});
  await assert.rejects(enter(fixture(), {}, null), {code:'unauthenticated'});
  const disabled = fixture({enabled:false});
  await assert.rejects(enter(disabled, {revision:'saved'}), /geändert/);
  assert.equal(disabled.data.size, 3);
  await assert.rejects(enter(fixture({entries:[{...gate,side:'enemy'}]}), {revision:'saved'}), /Gruppeneingang/);
  const combat = fixture({});
  saved(combat, 'saved').combatEncounter = {operation:'start', encounterId:'kampf', participants:[
    {actorId:'b', name:'Bryn', status:'active', partyId:'b', persistence:{kind:'character', recordId:'b'}}
  ]};
  await assert.rejects(enter(combat, {revision:'saved'}), /Kampf läuft/);
});

test('Ownership is mandatory for players, including unclaimed records, and a session code narrows director access', async () => {
  const db = fixture();
  const other = {uid:'fremd',token:{aleriaRole:'player'}};
  await assert.rejects(enter(db, {ownerUid:'fremd'}, other), {code:'permission-denied'});
  delete db.data.get('characters/a').ownerUid;
  await assert.rejects(enter(db), {code:'permission-denied'});
  const session = mode => call(db, {action:'fieldSession',mode}, director);
  const {code} = await session('create');
  await session('lock');
  await assert.rejects(enter(db, {}, director), {code:'permission-denied'});
  await call(db, {action:'fieldSession',mode:'unlock',code}, director);
  assert.ok((await enter(db, {}, director)).id);
  const immobile = fixture();
  immobile.data.get('characters/a').combatProfile.hitPoints.current = 0;
  await assert.rejects(enter(immobile), /nicht bewegen/);
});

test('A distinct scene identity, missing record or pending reaction cannot be used to enter', async () => {
  const db = fixture();
  await assert.rejects(enter(db, {actorId:'missing'}), /gültige Akte/);
  db.data.set('comments/alias', {entryId:arenaSandThread, serverCommitted:true, orderKey:1,
    commentSegments:[{sceneActorId:'a', sceneActorSourceId:'b', actorType:'creature'}]});
  await assert.rejects(enter(db), /Charakterakte/);
  db.data.set('comments/pending', {entryId:arenaSandThread, serverValidatedMechanics:true, orderKey:2,
    herausforderung:{activation:{field:{mode:'enter',x:3,y:6}}, reaction:{actorId:'b'}, approaches:[{approachId:'dodge'}]}});
  await assert.rejects(enter(db, {actorId:'b'}), /Reagiere/);
});

test('A placement cannot bypass a private trigger, a trap, a hazard or an obstructed entrance', async () => {
  const trigger = fixture({});
  trigger.data.set('scene_elements/secret', {entryId:arenaSandThread, state:'armed',
    event:{activation:{field:{mode:'enter',x:3,y:6,radius:1}}}});
  const occupied = {id:'b', name:'Bryn', extra:true, x:gate.x, y:gate.y};
  const blocked = fixture({tokens:[occupied], objects:[
    [1,6], [3,6], [1,5], [2,5], [1,7], [2,7]
  ].map(([x,y]) => ({x,y,kind:'wall'}))});
  for (const db of [trigger, blocked, fixture({ground:[{x:2,y:6,kind:'fire'}]}),
    fixture({fixtures:[{id:'plate',kind:'plate',trigger:'enter',x:2,y:6}]})]) {
    const before = structuredClone(db.data);
    await assert.rejects(enter(db, {revision:'saved'}), /kein Platz/);
    assert.deepEqual(db.data, before);
  }
});
