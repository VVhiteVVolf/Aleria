import test from 'node:test';
import assert from 'node:assert/strict';
import { listCombatTechniqueCatalog } from '../modules/combat-styles/combat-technique-catalog.js';
import { COMBAT_CONDITION_RULES } from '../modules/combat-status/combat-condition-rules.js';
import { WEAPON_STANDARD_CATALOG } from '../modules/weapon-standards/weapon-standard-catalog.js';
import { listSpellCatalogSchools } from '../modules/spell-catalog/spell-catalog-schools.js';
import { listSpellCatalogEntries, createCatalogSpell } from '../modules/spell-catalog/spell-catalog.js';
import { actionGeometry } from '../modules/battlefield/field-actions.js';
import { availableMovement } from '../modules/battlefield/field-turn.js';
import { areaPolicy } from '../modules/battlefield/field-targets.js';
import { measure } from '../modules/battlefield/field-reach.js';

test('Battlefield · authored spell ranges, templates and level changes', t => {
  const schools=listSpellCatalogSchools();
  const spells=schools.flatMap(s=>listSpellCatalogEntries({catalog:s.id}));
  let variants=0, automatic=0, selective=0, contextual=0;
  for (const entry of spells) {
    const spell={ ...createCatalogSpell(entry.id),kind:'spell' };
    const policy=areaPolicy(spell);
    if (policy?.automatic) automatic++;
    else if (policy) selective++;
    for (const form of [entry,...entry.forms || []]) {
      const spec=actionGeometry({...spell,castLevel:form.level});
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
  assert.ok(spells.length >= 756);
  assert.ok(spells.length + variants >= 918);
  t.diagnostic(JSON.stringify({ schools:schools.length, spells:spells.length, variants, automatic, selective, resolvedByRule:contextual }));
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
