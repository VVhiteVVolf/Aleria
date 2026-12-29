import test from 'node:test';
import assert from 'node:assert/strict';
import { auth, entryId, game } from './fixtures/loot-game.js';
import { distributeLoot } from '../src/mechanics/loot-distribution.js';
import { creatureClaimRef, remainingAfterSingleClaim } from '../src/mechanics/loot-sources.js';
import { fieldFromHistory } from '../src/generated/battlefield/field-state.js';
import { walletMinor } from '../src/generated/item-register/item-wallet.js';
import { manageSession } from '../src/scene-elements/field-session.js';

const director = {uid:'leitung', token:{aleriaRole:'moderator'}};
const list = (db,who=auth) => distributeLoot(db,who,{entryId,action:'list-loot'});
const give = (db,lines,operationId='plan',who=auth) => distributeLoot(db,who,{entryId,action:'distribute-loot',lines,operationId});
const line = (row,receiverId,quantity=1) => ({id:row.id,receiverId,quantity});

test('only the director receives hidden finds and only defeated enemies are eligible', async () => {
  const db = game(), {rows, canReveal} = await list(db,director);
  assert.equal(canReveal,true);
  assert.deepEqual(rows.filter(r=>r.seen).map(r=>r.name).sort(),['Fackel','Feder','Kupfer','Silber']);
  assert.deepEqual(rows.filter(r=>!r.seen).map(r=>r.name),['Ring']);
  assert.equal(rows.filter(r=>r.source==='bear').length,0);
  assert.equal(rows.length,5);
  const player = await distributeLoot(db,auth,{entryId,action:'list-loot',canReveal:true});
  assert.equal(player.canReveal,false);
  assert.deepEqual(player.rows,rows.filter(r=>r.seen));
});

test('forged reveal flags and known hidden IDs cannot book even part of a mixed player plan', async () => {
  const db = game(), {rows} = await list(db,director);
  const hidden = rows.find(row=>!row.seen);
  const visible = rows.find(row=>row.seen);
  const before = structuredClone(db.data);
  const lines = [line(visible,'one'),{...line(hidden,'one'),seen:true}];
  await assert.rejects(distributeLoot(db,auth,{entryId,action:'distribute-loot',operationId:'forged',lines,canReveal:true}),
    {code:'aborted'});
  assert.deepEqual(db.data,before);
});

test('a session lock revokes disclosure and booking even for a director with a previous preview', async () => {
  const db = game();
  const session = (mode,code) => manageSession(db,entryId,director,{mode,code},Date.now());
  const {code} = await session('create');
  const preview = await list(db,director);
  const hidden = preview.rows.find(row=>!row.seen);
  assert.equal(preview.canReveal,true);
  await session('lock');
  const locked = await list(db,director);
  assert.equal(locked.canReveal,false);
  assert.deepEqual(locked.rows,preview.rows.filter(row=>row.seen));
  const before = structuredClone(db.data);
  const submit = () => give(db,[line(hidden,'one')],'session',director);
  await assert.rejects(submit(), {code:'aborted'});
  assert.deepEqual(db.data,before);
  await session('unlock',code);
  assert.equal((await list(db,director)).canReveal,true);
  assert.equal((await list(db)).canReveal,false);
  assert.equal((await submit()).count,1);
});

test('distribute items, hidden map loot and coins together, retry exactly and preserve remaining stacks', async () => {
  const db = game(), {rows} = await list(db,director);
  const by = name=>rows.find(r=>r.name===name);
  const input = [line(by('Ring'),'one'),line(by('Feder'),'one',2),line(by('Feder'),'two',3),
    line(by('Silber'),'two',2),line(by('Kupfer'),'one',4)];
  const result = await give(db,input,'plan',director);
  assert.deepEqual(await give(db,input,'plan',director),result);
  const one = db.data.get('characters/one').inventory, two = db.data.get('characters/two').inventory;
  assert.equal(walletMinor(one.moneyState),500); assert.equal(walletMinor(two.moneyState),20100);
  assert.ok(one.items.some(item=>item.name==='Ring'));
  assert.equal(Number(two.items[0].quantity),3);
  assert.ok(db.data.has(creatureClaimRef(db,entryId,'fight','wolf').path));
  const history = [...db.data].filter(([key,v])=>key.startsWith('comments/')&&v.entryId===entryId).map(([id,v])=>({...v,id}));
  assert.deepEqual(fieldFromHistory(history).loot.map(p=>p.id),['torch']);
  const left = (await list(db)).rows;
  assert.deepEqual(left.map(r=>[r.name,r.quantity]),[['Fackel',1],['Feder',1],['Kupfer',1]]);
  await assert.rejects(give(db,input,'again',director));
  await give(db,left.map(row=>line(row,'two')),'rest');
  assert.equal((await list(db)).rows.length,0);
});

test('reject stale, overdrawn or unauthorized plans without a partial inventory change', async () => {
  const db=game(), {rows}=await list(db);
  db.data.get('characters/two').ownerUid='other';
  const previous = structuredClone([...db.data]);
  for (const lines of [[line(rows[0],'one'),line(rows[1],'two')],[line(rows[0],'one'),line(rows[0],'one')],
    [line(rows[0],'one',1.5)],[{id:'fake',receiverId:'one',quantity:1}]]) {
    await assert.rejects(give(db,lines)); assert.deepEqual([...db.data],previous);
  }
  db.data.set(creatureClaimRef(db,entryId,'fight','wolf').path,{actorUid:'a'});
  assert.equal((await list(db)).rows.length,1);
});

test('remembering the floor alone never reveals a find, while actual sightings persist', async () => {
  const db = game(), map = db.data.get('comments/map').battlefield;
  const ring = map.loot.find(p=>p.id === 'ring');
  const bit = ring.y * map.cols + ring.x;
  map.discovered = [{id:'one',bits:'0'.repeat(bit)+'1'+'0'.repeat(map.cols*map.rows-bit-1)}];
  const findRing = async who => (await list(db,who)).rows.find(row=>row.name === 'Ring');
  assert.equal(await findRing(),undefined);
  assert.equal((await findRing(director)).seen,false);
  const sighting = structuredClone(db.data.get('comments/map'));
  sighting.battlefield.tokens[0].x = ring.x - 1;
  sighting.battlefield.tokens[0].y = ring.y;
  sighting.orderKey = 3;
  db.data.set('comments/sighting',sighting);
  assert.equal((await findRing()).seen,true);
  ring.container='chest';
  map.fixtures=[{id:'chest',kind:'chest',x:ring.x,y:ring.y,on:false}];
  assert.equal(await findRing(),undefined);
  const hidden = await findRing(director);
  assert.equal(hidden.seen,false);
  await assert.rejects(give(db,[line(hidden,'one')]), {code:'aborted'});
  await give(db,[line(hidden,'one')],'chest',director);
  assert.equal(await findRing(director),undefined);
});

test('completed encounters retain separate loot even for two opponents with the same template', async () => {
  const db = game();
  db.data.set('comments/end',{entryId,serverValidatedMechanics:true,orderKey:6,
    combatEncounter:{operation:'end',encounterId:'fight'}});
  const first = (await list(db)).rows.find(row=>row.name==='Feder');
  assert.equal(first.quantity,6);
  const next = structuredClone(db.data.get('comments/start'));
  next.orderKey=7;
  next.combatEncounter.encounterId='again';
  db.data.set('comments/next',next);
  const feathers = async () => (await list(db)).rows.filter(row=>row.name==='Feder');
  assert.equal((await feathers()).length,2);
  await give(db,[line(first,'two',6)]);
  const [rest] = await feathers();
  assert.notEqual(rest.id,first.id);
  assert.equal(rest.quantity,6);
});

test('a dropped weapon moves from its holder with equipment and reports both affected sheets', async () => {
  const db = game(), owner = db.data.get('characters/one');
  const blade = {id:'blade',name:'Schwert',category:'weapon',equipped:true,quantity:'1',
    combatDefinition:{kind:'weapon',name:'Schwert',weaponType:'sword'}};
  owner.inventory.items.push(blade);
  owner.combatProfile={weapons:[{id:'sword',name:'Schwert',inventoryItemId:'blade',equipped:true}]};
  db.data.set('comments/disarm',{entryId,serverValidatedMechanics:true,orderKey:6,sceneItemEvent:{
    operation:'drop', sceneItemId:'dropped:blade', sourceActorId:'one',weaponId:'sword',
    sourcePersistence:{kind:'character',recordId:'one'},item:blade
  }});
  const sword = (await list(db)).rows.find(row=>row.name==='Schwert');
  const result = await give(db,[line(sword,'two')]);
  assert.deepEqual(result.changedCharacters.sort(),['one','two']);
  assert.equal(db.data.get('characters/one').inventory.items.length,0);
  assert.equal(db.data.get('characters/one').combatProfile.weapons.length,0);
  const target = db.data.get('characters/two');
  assert.equal(target.inventory.items[0].name,'Schwert');
  assert.equal(target.combatProfile.weapons[0].inventoryItemId,target.inventory.items[0].id);
  assert.equal((await list(db)).rows.some(row=>row.name==='Schwert'),false);
});

test('a single claim leaves unclaimed quantities and coins and keeps its receipt across retries', async () => {
  const db = game(), path = creatureClaimRef(db,entryId,'fight','wolf').path;
  const remaining = remainingAfterSingleClaim(db.data.get('creatures/beast').loot,[{id:'feather',quantity:2}]);
  db.data.set(path,{distribution:true, version:1,remaining,actorUid:'original',fingerprint:'first',result:{id:'original'}});
  const rows = (await list(db)).rows.filter(row=>row.source==='wolf');
  assert.deepEqual(rows.map(row=>[row.name,row.quantity]),[['Feder',4],['Silber',2],['Kupfer',5]]);
  await give(db,rows.map(row=>line(row,'two',row.quantity)));
  assert.equal((await list(db)).rows.some(row=>row.source==='wolf'),false);
  assert.equal(db.data.get(path).actorUid,'original');
  assert.equal(db.data.get(path).result.id,'original');
  assert.equal(db.data.get(path).fingerprint,'first');
});

test('concurrent attempts cannot pick up a single map item twice', async () => {
  const db=game(), {rows}=await list(db);
  const torch=rows.find(row=>row.name==='Fackel');
  const results = await Promise.allSettled(['one','two'].map(id=>give(db,[line(torch,id)],id)));
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(['one','two'].flatMap(id=>db.data.get('characters/'+id).inventory.items).length,1);
});

test('unreadable currency does not invent a value or expose a concealed opponent', async () => {
  const db=game();
  db.data.get('comments/map').battlefield.tokens.push({id:'wolf',x:13,y:4,concealed:true});
  db.data.get('creatures/beast').loot.currency='ein paar Münzen';
  const player = await list(db);
  assert.deepEqual(player.warnings,[]);
  assert.deepEqual(player.rows.map(row=>row.name),['Fackel']);
  const {rows,warnings}=await list(db,director);
  assert.equal(rows.some(row=>row.kind==='money'),false);
  const feather = rows.find(row=>row.name==='Feder');
  assert.equal(feather.seen,false);
  await assert.rejects(give(db,[line(feather,'one')]), {code:'aborted'});
  assert.equal(warnings.length,1);
  assert.doesNotMatch(warnings[0],/wolf/);
});
