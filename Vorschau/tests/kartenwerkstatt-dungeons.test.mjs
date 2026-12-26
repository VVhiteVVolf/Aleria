import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {checkBook} from '../Kartenwerkstatt/project.mjs';
import {checkedProjection} from '../Kartenwerkstatt/field.mjs';

const root=new URL('../Kartenwerkstatt/dungeons/',import.meta.url);
const book=checkBook(JSON.parse(await readFile(new URL('projekt.json',root),'utf8')));

test('Die drei Kartenvorlagen enthalten nur Gelände, Licht, freie Startplätze und leere sichtbare Behälter',()=>{
  assert.deepEqual(book.maps.map(map=>map.id),['krypta','hoehle','heiligtum']);
  assert.deepEqual(book.catalog,[]);
  assert.deepEqual(book.tokens,[]);
  const types=new Set(['wall','occluder','height','water','torch','party','cache']);
  for(const item of book.maps.flatMap(map=>map.items)){
    assert.ok(types.has(item.type),item.id);
    assert.equal(item.note,'');
    assert.deepEqual(item.contents,[]);
    if(item.type==='cache')assert.ok(!item.secret&&!item.hidden);
  }
  const stands=book.maps.flatMap(map=>map.items.filter(item=>item.type==='torch'));
  assert.equal(stands.length,30);
  assert.equal(stands.filter(item=>item.on).length,3);
});

for(const map of book.maps)test(map.name+' öffnet sich ohne Begegnung als frei begehbare Karte',async()=>{
  assert.equal(map.src,'maps/'+map.id+'.webp');
  const bytes=await readFile(new URL(map.src,root));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.equal(map.darkness,90);
  const {field,warnings}=checkedProjection(map);
  assert.deepEqual(warnings,[]);
  assert.equal(field.movement,'free');
  assert.deepEqual(field.entries.map(e=>e.side),['party','party','party','party']);
});
