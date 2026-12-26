import test from 'node:test';
import assert from 'node:assert/strict';
import {listSpellCatalogSchools} from '../modules/spell-catalog/spell-catalog-schools.js';
import {listSpellCatalogEntries,createCatalogSpell} from '../modules/spell-catalog/spell-catalog.js';
import {listCombatTechniqueCatalog} from '../modules/combat-styles/combat-technique-catalog.js';
import {WEAPON_STANDARD_CATALOG} from '../modules/weapon-standards/weapon-standard-catalog.js';
import {resolveCombatProfile} from '../modules/combat/combat-profile-resolver.js';
import {getSpellManaCost} from '../modules/combat/combat-resource-progression.js';
import {actionGeometry} from '../modules/battlefield/field-actions.js';
import {areaPolicy} from '../modules/battlefield/field-targets.js';

function select(combatProfile,actionId,options) {
  const subject={id:'training',name:'Wache',combatProfile};
  const actor=resolveCombatProfile(subject,{actionId,...options});
  assert.equal(actor.profileActionId,actionId,'Ersatzhandlung für '+actionId);
  const action=actor.selectedAction;
  assert.ok(action.compatible,actionId+' · '+action.disabledReason);
  return action;
}

test('All current grades resolve from the learned base with a legal targeting mode and the expected mana cost',t=>{
  const byGrade=Array(11).fill(0);
  for (const school of listSpellCatalogSchools({includeBound:true})) {
    for (const entry of listSpellCatalogEntries({catalog:school.id})) {
      const spells=[createCatalogSpell(entry.id)];
      const imitation=entry.id.includes('schattenhervorrufung');
      if (imitation) spells.push(createCatalogSpell('elemente-feuerball'));
      const profile={progression:{level:20},magic:{enabled:true,casterTier:'full',castingAttribute:'charisma',spells},
        weapons:[{id:'pike',name:'Speer',equipped:true,weaponType:'spear',range:'Nahkampf',damageFormula:'1d8'}]};
      for (const {level} of [entry,...(entry.forms || [])]) {
        const action=select(profile,'spell:'+entry.id,{segmentKind:'spell',castLevel:level,
          ...(imitation ? {spellChoice:'spell:elemente-feuerball'} : {})});
        assert.equal(action.castLevel,level,entry.id);
        const mana=action.costs.filter(c=>c.resourceId==='mana-focus').reduce((n,c)=>n+c.amount,0);
        assert.equal(mana,getSpellManaCost(level),entry.id);
        const spec=actionGeometry(action);
        assert.ok(Number.isFinite(spec.reach) || spec.delivery?.mode,entry.id);
        if (spec.shape!=='single') assert.ok(areaPolicy(action,spec),entry.id);
        byGrade[level]++;
      }
    }
  }
  assert.ok(byGrade.every(n=>n>0));
  t.diagnostic('Formen nach Grad 0 bis 10 · '+byGrade.join(', '));
});

// Isolate one learned technique per profile. Auto-training would replace the fixture
// with an entire class syllabus, including entries other than the technique under test.
function techniqueProfile(technique) {
  const rule=technique.cenyrTraining || technique.cultureTraining || {};
  const classId=rule.allowedClassIds?.[0] || '';
  const required=rule.classWeaponProfiles?.[classId]?.[0] || rule.weaponProfileIds?.[0];
  const standard=WEAPON_STANDARD_CATALOG.find(({combatDefinition:w})=>required
    ? w.weaponProfileId===required : w.weaponType===technique.weaponTypes[0])?.combatDefinition;
  const weaponType=technique.weaponTypes.includes(standard?.weaponType)
    ? standard.weaponType : technique.weaponTypes[0] || 'sword';
  const dual=rule.requiresDualWield || technique.followUpAttack?.alternateHands || required?.startsWith('dual-');
  const weapon={id:'main',name:'Übungswaffe',equipped:true,weaponType,
    weaponProfileId:required || standard?.weaponProfileId || weaponType,
    range:standard?.range || (['bow','crossbow'].includes(weaponType)?'Fernkampf':'Nahkampf'),
    damageFormula:standard?.damageFormula || '1d8',properties:rule.requiresTwoHands?'Zweihändig':''};
  return {progression:{level:20,development:{mode:'purchase'}},templateSelections:{classId},
    armorClass:{shieldBonus:rule.requiresShield?2:0},combat:{mounted:!!rule.requiresMounted,offHandWeaponId:dual?'second':''},
    weapons:dual?[weapon,{...weapon,id:'second',equipped:false}]:[weapon],techniques:[{...technique,active:true}]};
}

test('Every fighting technique reaches the map through a compatible equipped profile',t=>{
  const catalog=listCombatTechniqueCatalog();
  for (const technique of catalog) {
    const profile=techniqueProfile(technique);
    const action=select(profile,'technique:'+technique.id,{segmentKind:'combataction'});
    const spec=actionGeometry(action);
    assert.ok(Number.isFinite(spec.reach) && spec.reach>=0,technique.id);
    if (technique.attackRange==='ranged') assert.ok(spec.ranged,technique.id);
    else if (technique.range==='Waffenreichweite' && ['polearm','spear'].includes(profile.weapons[0].weaponType))
      assert.equal(spec.rings,2,technique.id);
    if (spec.shape!=='single') assert.ok(areaPolicy(action,spec),technique.id);
  }
  t.diagnostic(catalog.length+' Techniken mit jeweils einer passenden Ausrüstung');
});
