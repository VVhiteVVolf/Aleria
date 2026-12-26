import test from 'node:test';
import assert from 'node:assert/strict';
import { listCombatTechniqueCatalog } from '../modules/combat-styles/combat-technique-catalog.js';
import { COMBAT_CONDITION_RULES } from '../modules/combat-status/combat-condition-rules.js';
import { WEAPON_STANDARD_CATALOG } from '../modules/weapon-standards/weapon-standard-catalog.js';
import { listSpellCatalogSchools } from '../modules/spell-catalog/spell-catalog-schools.js';
import { listSpellCatalogEntries, createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { actionGeometry, assessAction } from '../modules/battlefield/field-actions.js';
import { availableMovement } from '../modules/battlefield/field-turn.js';
import { areaPolicy, projectArea, checkAreaSelection } from '../modules/battlefield/field-targets.js';
import { createField } from '../modules/battlefield/field-state.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { measure } from '../modules/battlefield/field-reach.js';

test('Battlefield · authored spell ranges, templates and level changes', t => {
  const schools=listSpellCatalogSchools({includeBound:true});
  assert.ok(schools.some(s=>s.id==='celestial') && schools.some(s=>s.id==='infernal'));
  const spells=schools.flatMap(s=>listSpellCatalogEntries({catalog:s.id}));
  const map=createField(true);
  map.revision='test';
  const from={id:'a',x:5,y:5,partyId:'a'};
  map.tokens=[from,{id:'b',x:6,y:5,partyId:'b'}];
  map.ground=[{x:6,y:5,kind:'blood',seconds:60}];
  let variants=0, automatic=0, selective=0, contextual=0, projected=0, narrated=0;
  for (const entry of spells) {
    const spell={ ...createCatalogSpell(entry.id),kind:'spell' };
    const policy=areaPolicy(spell);
    if (policy?.automatic) automatic++;
    else if (policy) selective++;
    for (const form of [entry,...entry.forms || []]) {
      const selected = createCatalogSpell(entry.id,{level:form.level});
      const action={...selected,kind:'spell',castLevel:form.level,resolutionMode:selected.resolutionType};
      const spec=actionGeometry(action);
      const damage=action.effects?.some(e=>e.type==='damage');
      const selection=areaPolicy(action,spec);
      if (spec.shape!=='single' || (damage && spec.self && action.maximumTargets>1)) {
        assert.ok(selection,entry.id+' braucht eine Flächenauswahl');
      }
      if (spec.templateOnly) {
        narrated++;
        assert.ok(!damage && selection.point && selection.automatic,entry.id);
      }
      if (selection && !selection.spec.delivery?.point && !spec.pattern?.free) {
        const pos=x=>({x,y:5});
        const aim=selection.centered ? pos(5) : pos(6);
        const additionalAims=Array.from({length:(spec.pattern?.min || 1)-1},(_,i)=>pos(7+i));
        const result=projectArea(map,from,selection,aim,additionalAims);
        assert.ok(!result.error && result.area.length,entry.id+' '+form.level+' '+result.error);
        const ids=selection.automatic ? result.ids : result.possible.filter(t=>t.id!=='a').slice(0,1).map(t=>t.id);
        const order={actorId:'a',revision:map.revision,path:[],aim,additionalAims};
        if (spec.templateOnly) assert.deepEqual(ids,['a'],entry.id);
        if (ids.length) {
          checkAreaSelection(map,{characterId:'a',selectedAction:action},order,ids);
          projected++;
        }
      }
      if (form !== entry) variants++;
      if (measure.test(spec.raw)) assert.ok(Number.isFinite(spec.reach),entry.id);
      if (spec.shape === 'circle') assert.ok(spec.radius > 0,entry.id);
      if (spec.reach == null) {
        assert.ok(spec.delivery?.mode, 'Fehlende Reichweitenregel für ' + entry.id);
        contextual++;
      }
      else assert.ok(spec.reach >= 0,entry.id);
    }
  }
  // A retired revision must not mask missing active forms in the broader resolution suite.
  assert.ok(spells.length >= 836);
  assert.ok(spells.length + variants >= 998);
  t.diagnostic(JSON.stringify({ schools:schools.length, spells:spells.length, variants, automatic, selective, projected, narrated, resolvedByRule:contextual }));
});

test('Battlefield · Schweifkreis measures 3 m from the attacker, never from another victim',()=>{
  const technique=listCombatTechniqueCatalog().find(t=>t.id==='combat-style-drachentanz-jungdrache-04-schweifkreis');
  const weapon={id:'w',name:'Schwert',weaponType:'sword',range:'Nahkampf',damageFormula:'1d8',equipped:true};
  const actor=resolveCombatProfile({id:'c',name:'Wache',combatProfile:{progression:{level:20},weapons:[weapon],
    techniques:[{...technique,active:true}]}},{actionId:'technique:'+technique.id,segmentKind:'combataction'});
  const map=createField(true);
  map.revision='r';
  map.tokens=[{id:'c',x:5,y:5,partyId:'a'},{id:'ally',x:6,y:5,partyId:'a'},
    {id:'near',x:8,y:5,partyId:'b'},{id:'far',x:9,y:5,partyId:'b'}];
  const policy=areaPolicy(actor.selectedAction);
  assert.ok(policy.centered && !policy.automatic);
  const order={actorId:'c',revision:'r',aim:{x:5,y:5},path:[]};
  const result=projectArea(map,map.tokens[0],policy,order.aim);
  assert.deepEqual(result.possible.map(t=>t.id),['near']);
  checkAreaSelection(map,actor,order,['near']);
  assert.throws(()=>checkAreaSelection(map,actor,order,['near','far']),/Ziele/);
  assert.match(assessAction(map,actor,'ally',order).error,/Gegner/);
  assert.throws(()=>checkAreaSelection(map,actor,{...order,aim:{x:8,y:5}},['far']),/Kampfkarte/);
});

test('Battlefield · abilities inherit weapon reach without inheriting weapon damage',()=>{
  for (const [weaponType,range,expected] of [
    ['spear','Nahkampf',{rings:2}],['sword','Nahkampf',{rings:1}],
    ['bow','Fernkampf 24/96 m',{normal:24,reach:96,ranged:true}]
  ]) {
    const weapon={id:'w',name:'Waffe',weaponType,range,equipped:true,damageFormula:'2d8'};
    const ability={id:'test',name:'Finte',active:true,rollFormula:'1d6',range:'Waffenreichweite',
      combatUsable:true,delivery:'ability',activationType:'action'};
    const actor=resolveCombatProfile({id:'c',name:'Wache',combatProfile:{weapons:[weapon],abilities:[ability]}},
      {actionId:'ability:test',segmentKind:'combataction'});
    assert.equal(actor.profileActionId,'ability:test');
    assert.equal(actor.selectedAction.weapon.damageFormula,'1d6');
    const spec=actionGeometry(actor.selectedAction);
    for (const [key,value] of Object.entries(expected)) assert.equal(spec[key],value,weaponType);
  }
});

test('Battlefield · weapon families and techniques inherit the equipped reach', t => {
  const techniques=listCombatTechniqueCatalog();
  for (const {combatDefinition:weapon} of WEAPON_STANDARD_CATALOG) {
    const spec=actionGeometry({kind:'weapon',weapon});
    if (['spear','polearm','lance'].includes(weapon.weaponType)) assert.equal(spec.rings,2,weapon.weaponProfileId);
    if (/^(Fernkampf|Wurf)/i.test(weapon.range)) assert.ok(spec.ranged && spec.reach >= spec.normal,weapon.weaponProfileId);
    else assert.ok(spec.melee && spec.rings,weapon.weaponProfileId);
  }
  for (const technique of techniques) {
    const types=technique.weaponTypes?.length ? technique.weaponTypes : ['sword'];
    for (const weaponType of types) {
      const standard = WEAPON_STANDARD_CATALOG.find(w=>w.combatDefinition.weaponType===weaponType)?.combatDefinition;
      const range = technique.range === 'Waffenreichweite' ? standard?.range || 'Waffenreichweite' : technique.range;
      const spec=actionGeometry({kind:'technique',weapon:{weaponType,range,attackRange:technique.attackRange}});
      if (/^Selbst/i.test(technique.range)) assert.equal(spec.reach,0,technique.id);
      else assert.ok(spec.reach > 0,technique.id);
      if (technique.attackRange === 'ranged') {
        assert.equal(spec.ranged,true,technique.id);
        if (weaponType==='spear') assert.deepEqual([spec.normal,spec.reach],[6,18],technique.id);
      } else if (technique.range==='Waffenreichweite' && ['polearm','spear','lance'].includes(weaponType)) assert.equal(spec.rings,2,technique.id);
    }
  }
  const presets=Object.entries(COMBAT_CONDITION_RULES);
  for (const [presetId,condition] of presets) {
    const budget = availableMovement({ movement:9, conditions:[{ ...condition,presetId }] });
    assert.ok(Number.isFinite(budget) && budget>=0, presetId);
    if (condition.blocksMovement) assert.equal(budget,0,presetId);
  }
  t.diagnostic(JSON.stringify({ weapons:WEAPON_STANDARD_CATALOG.length, techniques:techniques.length, presets:presets.length }));
});
