import test from 'node:test';
import assert from 'node:assert/strict';
import { listSpellCatalogEntries, createCatalogSpell, detachCatalogSpell } from '../src/generated/spell-catalog/spell-catalog.js';
import { listSpellCatalogSchools } from '../src/generated/spell-catalog/spell-catalog-schools.js';
import { resolveCombatProfile as serverProfile } from '../src/generated/combat/combat-profile-resolver.js';
import { overlayCombatHitPointState as serverState } from '../src/generated/combat/combat-state-model.js';
import { CombatResolutionService as ServerResolver } from '../src/generated/combat/combat-resolution-service.js';
import { ProvidedDiceAdapter } from '../src/mechanics/provided-dice-adapter.js';
import { resolveCombatProfile } from '../../../AleriaAlmanach/modules/combat/combat-profile-resolver.js';
import { overlayCombatHitPointState } from '../../../AleriaAlmanach/modules/combat/combat-state-model.js';
import { CombatResolutionService } from '../../../AleriaAlmanach/modules/combat/combat-resolution-service.js';
import { createCharacterArchiveProfileItem, normalizeCharacterArchiveEntry } from '../../../AleriaAlmanach/modules/character-archive/character-archive-model.js';
import { SeededCombatDice } from '../../../AleriaAlmanach/tests/support/combat-seeded-dice.mjs';

const targetRecord = { id: 'audit-target', name: 'Prüfziel', combatProfile: {
  hitPoints: { current: 5000, maximumOverride: 5000 }, armorClass: { override: 5 }
} };
const caster = spell => ({ id: 'audit-caster', name: 'Prüfmagier', combatProfile: {
  progression: { level: 20 }, hitPoints: { current: 100, maximumOverride: 100 },
  attributes: [{ key: 'charisma', score: 18, modifierOverride: 5 }],
  magic: { enabled: true, casterTier: 'full', castingAttribute: 'charisma', spells: [spell] }
} });

test('eigene Zauberfassungen behalten ihre Zielgrenze auch in der autoritativen Profilauflösung', () => {
  const own = detachCatalogSpell({ ...createCatalogSpell('elementarismus-feuerball', { revision: 1 }),
    id: 'own-limited-spell', maximumTargets: 2 });
  const actor = serverProfile(caster(own), { actionId: `spell:${own.id}` });
  assert.equal(actor.selectedAction.maximumTargets, 2);
  assert.equal(actor.selectedAction.catalogReference, undefined);
});

for (const revision of [1, 2]) test(`Katalogfassung ${revision}: Server berechnet jeden Archivzauber und Grad aus Einzelwürfeln erneut`, async () => {
  for (const entry of listSpellCatalogEntries({ revision, includeRetired: true })) {
    const item = createCharacterArchiveProfileItem(normalizeCharacterArchiveEntry({ kind: 'spell', name: entry.name,
      data: createCatalogSpell(entry.id, { revision }) }), 'magic.spells');
    const record = caster(item);
    for (const level of [entry.level, ...entry.forms.map(form => form.level)]) {
      const context = `${entry.id}@${revision}:${level}`;
      const options = { actionId: `spell:${item.id}`, castLevel: level };
      const state = { temporaryConditions: [{ id: 'audit-buff', name: 'Allgemeine und Waffenboni', active: true,
        mechanics: { attack: 1, spellAttack: 2, spellSaveDc: 1, damage: 20, weaponBonusDamageFormula: '1d12' } }] };
      const browserActor = overlayCombatHitPointState(resolveCombatProfile(record, options), state);
      const serverActor = serverState(serverProfile(record, options), state);
      assert.deepEqual(serverActor.resourceCosts, browserActor.resourceCosts, context);
      assert.equal(serverActor.attackModifier, 14, context);
      assert.equal(serverActor.actionSpellSaveDc, 20, context);
      assert.equal(serverActor.damageModifier, 0, context);
      if (entry.channelComments > 1) {
        const channeling = { actionId: browserActor.profileActionId, progress: entry.channelComments - 1,
          requiredComments: entry.channelComments, lastProgressCommentKey: 'earlier' };
        browserActor.channeling = channeling; serverActor.channeling = channeling;
      }
      const browserResult = await new CombatResolutionService(new SeededCombatDice(1, 10))
        .resolveAttack({ actor: browserActor, target: entry.selfOnly ? browserActor : resolveCombatProfile(targetRecord) }, { rulePeriods: { comment: 'complete' } });
      const submitted = structuredClone(browserResult);
      if (submitted.damage) submitted.damage.total = 9999;
      submitted.effectResults.forEach(effect => { if (effect.roll) effect.roll.total = 9999; });
      const result = await new ServerResolver(new ProvidedDiceAdapter(submitted))
        .resolveAttack({ actor: serverActor, target: entry.selfOnly ? serverActor : serverProfile(targetRecord) }, { rulePeriods: { comment: 'complete' } });
      assert.equal(result.targetSnapshot.hitPointsAfter, browserResult.targetSnapshot.hitPointsAfter, context);
      assert.deepEqual(result.effectResults.map(effect => effect.amount), browserResult.effectResults.map(effect => effect.amount), context);
      assert.deepEqual(result.actorResourceSnapshot, browserResult.actorResourceSnapshot, context);
      assert.equal(result.damage?.total, browserResult.damage?.total, context);
    }
  }
});

test('Schnellzauber und alle Grundgrade im Charakterbogen und in der serverseitigen Nachrechnung', async () => {
  const entries = listSpellCatalogSchools().flatMap(school => listSpellCatalogEntries({ catalog: school.id }))
    .filter(spell => spell.catalog !== 'elemente' || /^G01-/.test(spell.sourceId));
  assert.equal(entries.filter(entry => entry.level === 0).length, 73);
  assert.equal(entries.filter(entry => entry.level > 0 && entry.level <= 4).length, 287);
  assert.equal(entries.filter(entry => entry.level >= 5).length, 226);
  for (const entry of entries) {
    for (const level of [entry.level, ...entry.forms.map(form => form.level)]) await verifySpellReplay(entry, level);
  }
});

async function verifySpellReplay(entry, castLevel) {
  const record = caster(createCatalogSpell(entry.id));
  // These spells derive their roll and reach from another known attack or the equipped weapon.
  if (['illusion-schattenhervorrufung','illusion-grosse-schattenhervorrufung'].includes(entry.id)) {
    record.combatProfile.magic.spells.push(createCatalogSpell('elemente-feuerball'));
  }
  if (entry.id === 'verzauberung-zielsicherer-schlag') {
    record.combatProfile.weapons = [{id:'spear',name:'Speer',equipped:true,weaponType:'spear',
      range:'Nahkampf',damageFormula:'1d8',damageType:'Stich'}];
  }
  record.combatProfile.hitPoints.current = 40;
  const pair = resolve => {
    const actor = resolve(record, { actionId: 'spell:' + entry.id, castLevel });
    actor.resources = actor.resources.map(resource => ({ ...resource, current: resource.maximum }));
    const target = entry.selfOnly ? actor : resolve(targetRecord);
    if (!entry.selfOnly) target.currentHitPoints = entry.requiresZeroHp ? 0 : 25;
    if (entry.targetPolicy === 'undead') target.creatureGenus = 'Untote';
    return { actor, target };
  };
  const browser = pair(resolveCombatProfile);
  const server = pair(serverProfile);
  assert.deepEqual(server.actor.resourceCosts, browser.actor.resourceCosts, entry.id);
  assert.equal(server.actor.selectedAction.isCantrip, entry.level === 0, entry.id);
  const local = await new CombatResolutionService(new SeededCombatDice(1, 10)).resolveAttack(browser);
  const replay = await new ServerResolver(new ProvidedDiceAdapter(local)).resolveAttack(server);
  assert.equal(replay.targetSnapshot.hitPointsAfter, local.targetSnapshot.hitPointsAfter, entry.id);
  assert.deepEqual(replay.actorHitPointSnapshot, local.actorHitPointSnapshot, entry.id);
  assert.deepEqual(replay.effectResults.map(row => row.amount), local.effectResults.map(row => row.amount), entry.id);
  assert.deepEqual(replay.actorResourceSnapshot, local.actorResourceSnapshot, entry.id);
}
