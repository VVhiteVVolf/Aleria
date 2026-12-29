import test from 'node:test';
import assert from 'node:assert/strict';
import { comparisonColumn, comparisonRows } from '../modules/characters/character-comparison-model.js';

test('equipment without a combat profile remains comparable without inventing combat scores', () => {
  const a = {name:'Anna', id:'a', inventory:{items:[{name:'Ring',equipped:true},{name:'Kette',equipped:false}]}};
  const b = {name:'Bert', id:'b',combatProfile:{attributes:[{key:'strength',score:14}]}};
  const original = structuredClone([a,b]);
  const columns = [a,b].map(comparisonColumn);
  const rows = comparisonRows(columns);
  assert.equal(columns[0].hasProfile,false);
  const strength = rows.find(row=>row.label==='Kraft');
  assert.deepEqual(strength.values,[null,14]);
  assert.equal(strength.best,undefined);
  assert.deepEqual(comparisonRows(columns,{search:' RING ',section:'Ausrüstung'})[0].values,['Ring',null]);
  assert.equal(comparisonRows(columns,{search:'Kette'}).length,0);
  assert.deepEqual([a,b],original);
});

test('compare different attribute values, ignore ties and keep skill rows distinct', () => {
  const columns = [10,18,18].map((score,i)=>comparisonColumn({id:String(i),combatProfile:{
    attributes:[{key:'strength',score}],skills:[{name:'Klettern',attributeKey:'strength',bonus:1},
      {name:'Klettern',attributeKey:'strength',bonus:3}]
  }}));
  const strength = comparisonRows(columns,{section:'Attribute',differences:true});
  assert.equal(strength.length,1);
  assert.equal(strength[0].best,18);
  assert.deepEqual(strength[0].values,[10,18,18]);
  assert.equal(comparisonRows(columns.slice(1),{differences:true}).length,0);
  const skills = comparisonRows(columns,{section:'Fertigkeiten',search:'klettern'});
  assert.equal(skills.length,2);
  assert.notDeepEqual(skills[0].values,skills[1].values);
});