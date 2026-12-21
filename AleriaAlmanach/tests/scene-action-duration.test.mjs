import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../modules/core/aleria-calendar.js';
import { parseSceneEffectSeconds, sceneEffectDuration } from '../modules/scene-time/scene-effect-duration.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { deriveCombatStateFromComments, overlayCombatHitPointState } from '../modules/combat/combat-state-model.js';
import { advanceTimedCombatState } from '../modules/combat/combat-scene-effects.js';
import { DEVELOPMENT_TRAITS } from '../modules/character-development/development-traits.js';
import { createCatalogSpell, listSpellCatalogEntries } from '../modules/spell-catalog/spell-catalog.js';
import { renderCombatStatusChips, renderCombatCondition } from '../modules/combat-status/combat-status-view.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';

const clock = { sceneId: 'clock', sceneClockSeconds: 100 };
const anchor = seconds => ({ entryId: 'clock', serverValidatedMechanics: true, sceneTimeEvent: { anchorDay: 1, anchorSeconds: seconds } });
const segment = (durationSeconds, combatResolution) => ({
  entryId: 'clock', serverValidatedMechanics: true, characterId: 'caster',
  commentSegments: [{ actorId: 'caster', text: 'Ein Atemzug.', durationSeconds, combatResolution }]
});
// This duration was issued in edition 1. Old comments must keep that edition's clock.
const byId = code => listSpellCatalogEntries({ catalog:'verwandlung', revision:1, includeRetired:true }).find(entry => entry.sourceId === code);

function magicActor(spell, castLevel) {
  return resolveCombatProfile({ id: 'caster', name: 'Zauberin',
    combatProfile: { progression: { level: 20 }, magic: { casterTier: 'full', enabled: true, spells: [spell] } }
  }, { actionId: 'spell:' + spell.id, castLevel });
}
function abilityActor(extra = {}) {
  const skill = { id: 'warp', name: 'Ans Licht', duration: 'Eine Minute', combatUsable: true, active: true,
    effects: [{ type: 'narrative', target: 'self', notes: 'Ein Schimmer.' }], ...extra };
  return resolveCombatProfile({ id: 'caster', name: 'Wächter', combatProfile: { abilities: [skill] } }, { actionId: 'ability:warp' });
}
function cast(actor, options = clock, targetId = 'target') {
  const target = resolveCombatProfile({ id: targetId, name: 'Ziel', combatProfile: { hitPoints: { current: 30, maximumOverride: 30 } } });
  return new CombatResolutionService(new SeededCombatDice(1, 10)).resolveAttack({ actor, target }, options);
}

test('Feste Wirkzeiten einschließlich Aleria-Kalender und Zahlwörtern', () => {
  const { daysPerWeek, daysPerMonth, daysPerYear } = globalThis.AleriaCalendar;
  for (const [label, expected] of [
    ['Konzentration, bis zu 1 Minute', 60], ['Konzentration, bis zu 1 Stunde', 3600],
    ['10 Min. (Konzentration)', 600], ['max. 20 Sekunden', 20], ['Eine Minute', 60], ['Zehn Minuten.', 600], ['30 Sekunden.', 30], ['1 Min.', 60], ['1,5 Stunden', 5400],
    ['Bis zu einem Tag', 86400], ['eine halbe Stunde', 1800], ['Eine Viertelstunde', 900],
    ['Zwei Stunden und fünf Minuten', 7500], ['Höchstens eine Stunde.', 3600], ['10 Minuten; ohne Konzentration', 600],
    ['Eine Woche', daysPerWeek * 86400], ['Ein Monat', daysPerMonth * 86400], ['Ein Jahr und ein Tag.', (daysPerYear + 1) * 86400],
    ['Ritual mindestens 2 Stunden; Wirkung 7 Tage', 604800], ['Eine Minute oder eine Probe.', 60]
  ]) assert.equal(parseSceneEffectSeconds(label), expected, label);
  for (const label of ['Sofort.', 'Eine Runde', 'bis zur Rast', 'Ritual mindestens 10 Minuten; danach Wasser',
    '10 Minuten Vorbereitung', 'Zehn Sekunden Untersuchung; einmaliger Befund.', 'Einmalig.', 'Eine Stunde oder zwei Stunden',
    '2 eigene Beiträge, höchstens zehn Minuten', '-1 Minute', '0 Minuten', '1–3 Stunden']) {
    assert.equal(parseSceneEffectSeconds(label), 0, label);
  }
  assert.equal(sceneEffectDuration('Eine Minute', { sceneId: 'clock' }), null);
  assert.equal(sceneEffectDuration('Eine Minute', { sceneId: 'clock', sceneClockSeconds: 0 }).expiresAtSeconds, 60);
});

test('Katalogzauber verwenden den gewirkten Grad und überstehen den gespeicherten Szenenverlauf', async () => {
  const entry = byId('VW12');
  const spell = createCatalogSpell(entry.id, { revision:entry.revision });
  const resolved = await cast(magicActor(spell, 5));
  const history = JSON.parse(JSON.stringify([anchor(100), segment(5, resolved), segment(55)]));
  const timed = deriveCombatStateFromComments(history).get('target').temporaryConditions[0];
  assert.equal(timed.durationModel.sceneId, 'clock');
  assert.equal(timed.durationModel.startedAtSeconds, 100);
  assert.equal(timed.durationModel.expiresAtSeconds, 1900);
  assert.equal(timed.durationModel.remainingSeconds, 1740);
  assert.ok(timed.timedAction);
  assert.match(renderCombatStatusChips([timed]), /29 Min\./);
  assert.match(renderCombatStatusChips([timed]), /vw12-v1.webp/);
  const end = deriveCombatStateFromComments([...history, anchor(1900), anchor(150)]);
  assert.deepEqual(end.get('target').temporaryConditions, []);
  assert.equal(deriveCombatStateFromComments(history, { sceneId: 'elsewhere' }).get('target').temporaryConditions[0].durationModel.remainingSeconds, 1800);
  assert.equal((await cast(magicActor(spell), {})).targetConditionSnapshot, null);
});

test('Temporäre Fähigkeiten mit eigener Wirkung, Auffrischen und Konzentrationsende', async () => {
  const actor = abilityActor({ concentration: true });
  const first = await cast(actor);
  assert.equal(first.actorConditionSnapshot.after.length, 1);
  assert.equal(first.targetConditionSnapshot, null);
  const last = deriveCombatStateFromComments([anchor(100), segment(59, first)]).get('caster');
  assert.ok(last.concentration);
  assert.match(renderCombatCondition(last.temporaryConditions[0], { temporary: true }), /1 Sek\./);
  const second = await cast({ ...actor, temporaryConditions: last.temporaryConditions }, { ...clock, sceneClockSeconds: 159 });
  assert.equal(second.actorConditionSnapshot.after.length, 1);
  assert.equal(second.actorConditionSnapshot.after[0].durationModel.expiresAtSeconds, 219);
  const expired = deriveCombatStateFromComments([anchor(100), segment(60, first)]).get('caster');
  assert.deepEqual(expired.temporaryConditions, []);
  assert.equal(expired.concentration, null);
});

test('Mechanische Zustände enden zur Szenenzeit, explizite Beitragsuhren bleiben bestehen', async () => {
  const actor = abilityActor({ effects: [
    { type: 'buff', target: 'target', condition: { id: 'one', name: 'Licht', mechanics: { armorClass: 2 } } },
    { type: 'buff', target: 'target', condition: { id: 'two', name: 'Wärme', durationModel: { kind: 'actor-comments', amount: 2 } } }
  ] });
  const resolved = await cast(actor);
  const [a, b] = resolved.targetConditionSnapshot.after;
  assert.equal(a.durationModel.kind, 'scene-time');
  assert.equal(a.mechanics.armorClass, 2);
  assert.equal(b.durationModel.kind, 'actor-comments');
  const end = deriveCombatStateFromComments([anchor(100), segment(60, resolved)]).get('target');
  assert.deepEqual(end.temporaryConditions.map(c => c.name), ['Wärme']);
});

test('Eine gelungene Rettung erzeugt keine falsche Restzeit', async () => {
  const actor = abilityActor({ resolutionType: 'saving-throw', saveAttribute: 'wisdom', saveDc: 1,
    effects: [{ type: 'narrative', target: 'target', notes: 'Schweigen.', on: 'always' }] });
  const resolved = await cast(actor);
  assert.equal(resolved.attack.saveSucceeded, true);
  assert.equal(resolved.targetConditionSnapshot, null);
});

test('Bei einer Kanalisierung beginnt die Wirkzeit erst beim Abschluss', async () => {
  const actor = abilityActor({ channelComments: 2 });
  const first = await cast(actor, { ...clock, rulePeriods: { comment: 'start' } });
  assert.equal(first.actionType, 'channeling');
  assert.equal(first.actorConditionSnapshot?.after?.length || 0, 0);
  const completed = await cast({ ...actor, channeling: first.actorChannelingSnapshot.after },
    { ...clock, sceneClockSeconds: 115, rulePeriods: { comment: 'end' } });
  const duration = completed.actorConditionSnapshot.after[0].durationModel;
  assert.equal(duration.startedAtSeconds, 115);
  assert.equal(duration.expiresAtSeconds, 175);
});

test('Dasselbe Ziel kann einen früheren Effekt bei Konzentrationsverlust vorzeitig verlieren', async () => {
  const actor = abilityActor({ concentration: true });
  const first = await cast(actor);
  const interruption = { actorId: 'caster', targetId: 'target', actorConcentrationSnapshot: {
    before: first.actorConcentrationSnapshot.after, after: null, reason: 'interrupted'
  } };
  const end = deriveCombatStateFromComments([anchor(100), segment(5, first), segment(2, interruption)]).get('caster');
  assert.deepEqual(end.temporaryConditions, []);
  assert.equal(end.concentration, null);
});

test('Vor einem späteren Segment zählt auch die Zeit reiner Erzählabschnitte', async () => {
  const first = await cast(abilityActor({ concentration: true }));
  const next = { ...segment(54), id: 'later' };
  next.commentSegments.push(...segment(1).commentSegments, ...segment(3).commentSegments);
  const history = [anchor(100), segment(5, first), next];
  const before = segmentIndex => deriveCombatStateFromComments(history, { commentId: next.id, segmentIndex }).get('caster');
  assert.equal(before(0).temporaryConditions[0].durationModel.remainingSeconds, 55);
  assert.equal(before(1).temporaryConditions[0].durationModel.remainingSeconds, 1);
  assert.deepEqual(before(2).temporaryConditions, []);
  assert.equal(before(2).concentration, null);
});

test('Importierte Segmente setzen die Uhr auch vor einer enthaltenen Handlung nicht vor', async () => {
  const first = await cast(abilityActor({ concentration: true }));
  const imported = { ...segment(600), importedHistoricalMechanics: true };
  imported.commentSegments.push(...segment(0, { actorId: 'other', targetId: 'other' }).commentSegments);
  const state = deriveCombatStateFromComments([anchor(100), segment(5, first), imported]).get('caster');
  assert.equal(state.temporaryConditions[0]?.durationModel.remainingSeconds, 55);
  assert.ok(state.concentration);
});

test('Mehrzielwirkung teilt eine Konzentration bis das letzte Ziel sie verliert', async () => {
  const actor = abilityActor({ concentration: true, effects: [
    { type: 'buff', target: 'target', condition: { id: 'light', name: 'Licht', mechanics: { armorClass: 2 } } }
  ] });
  const first = await cast(actor, clock, 'a');
  const concentration = first.actorConcentrationSnapshot.after;
  const second = await cast({ ...actor, concentration }, {
    ...clock, skipResourceCosts: true, skipSelfEffects: true, skipChanneling: true, startedAction: first
  }, 'b');
  const start = segment(5);
  start.commentSegments[0].combatResolutions = [first, second];
  const history = JSON.parse(JSON.stringify([anchor(100), start]));
  for (const id of ['a', 'b']) {
    const [active] = deriveCombatStateFromComments(history).get(id).temporaryConditions;
    assert.equal(active.concentrationInstanceId, concentration.instanceId);
    assert.equal(active.durationModel.remainingSeconds, 55);
  }
  history.push(segment(1, { actorId: 'other', targetId: 'a', targetConditionSnapshot: {
    before: first.targetConditionSnapshot.after, after: []
  } }));
  const partial = deriveCombatStateFromComments(history);
  assert.deepEqual(partial.get('a').temporaryConditions, []);
  assert.equal(partial.get('b').temporaryConditions[0].durationModel.remainingSeconds, 54);
  assert.equal(partial.get('caster').concentration.instanceId, concentration.instanceId);
  const end = deriveCombatStateFromComments([...history, segment(54), anchor(120)]);
  assert.deepEqual(end.get('b').temporaryConditions, []);
  assert.equal(end.get('caster').concentration, null);
});

test('Konzentration ohne eigenes Zeitlimit übernimmt die Wirkzeit für Angriffe und Zauber', async () => {
  const resolved = await cast(abilityActor({ effects: [
    { type: 'buff', target: 'target', condition: {
      id: 'focus', name: 'Fokus', durationModel: { kind: 'concentration', label: 'Konzentration' },
      mechanics: { attack: 2, spellAttack: 1, spellSaveDc: 2 }
    } },
    { type: 'buff', target: 'target', condition: { id: 'light', name: 'Licht', duration: '30 Sekunden' } }
  ] }));
  const target = resolveCombatProfile({ id: 'target', name: 'Ziel', combatProfile: {} });
  const at = seconds => deriveCombatStateFromComments([anchor(100), segment(seconds, resolved)]);
  const active = overlayCombatHitPointState(target, at(59).get('target'));
  assert.deepEqual(active.temporaryConditions.map(effect => effect.name), ['Fokus']);
  assert.equal(active.attackModifier, target.attackModifier + 2);
  assert.equal(active.spellAttackModifier, target.spellAttackModifier + 3);
  assert.equal(active.spellSaveDc, target.spellSaveDc + 2);
  const expired = overlayCombatHitPointState(target, at(60).get('target'));
  assert.equal(expired.attackModifier, target.attackModifier);
  assert.equal(expired.spellAttackModifier, target.spellAttackModifier);
  assert.equal(expired.spellSaveDc, target.spellSaveDc);
  assert.equal(at(60).get('caster').concentration, null);
});

test('Gespeicherter Konzentrationsbezug im Dauermodell endet schon am Segmentwechsel', () => {
  const durationModel = { ...sceneEffectDuration('Eine Minute', clock), concentrationOwnerId: 'caster' };
  const states = new Map([
    ['caster', { concentration: { tracksConditions: true, instanceId: 'focus' } }],
    ['target', { temporaryConditions: [{ id: 'light', durationModel }] }]
  ]);
  advanceTimedCombatState(states, 160, 'other');
  assert.ok(states.get('caster').concentration);
  advanceTimedCombatState(states, 160, 'clock');
  assert.deepEqual(states.get('target').temporaryConditions, []);
  assert.equal(states.get('caster').concentration, null);
});

test('Nur die implizite Standarddauer einer Zustandsvorlage weicht der festen Wirkzeit', async () => {
  const actor = abilityActor({ effects: [
    { type: 'apply-condition', condition: { id: 'implicit', presetId: 'wet' } },
    { type: 'apply-condition', condition: { id: 'explicit', presetId: 'blessed', durationModel: { kind: 'actor-comments', amount: 1 } } },
    { type: 'apply-condition', condition: { id: 'legacy', presetId: 'protected', remainingActorComments: 1 } }
  ] });
  const resolved = await cast(actor);
  const [wet, blessed, protectedEffect] = resolved.targetConditionSnapshot.after;
  assert.equal(wet.durationModel.kind, 'scene-time');
  assert.equal(wet.remainingActorComments, 0);
  assert.equal(blessed.durationModel.kind, 'actor-comments');
  assert.equal(protectedEffect.durationModel.kind, 'actor-comments');
  const noClock = await cast(actor, {});
  assert.equal(noClock.targetConditionSnapshot.after[0].durationModel.kind, 'actor-comments');
  assert.equal(noClock.targetConditionSnapshot.after[0].remainingActorComments, 1);
});

test('Flüchtige und Eiserne Konzentration betreffen nur die Konzentrationsprobe des Ziels', async () => {
  const actor = abilityActor({ resolutionType: 'saving-throw', saveAttribute: 'constitution', saveDc: 20,
    duration: 'Sofort', effects: [{ type: 'damage', amount: 4, target: 'target', on: 'hit' }] });
  for (const [suffix, expectedRolls, kept] of [
    ['', [4], 4], ['fluechtige-konzentration', [4, 19], 4], ['konzentriert', [4, 19], 19]
  ]) {
    const quirks = DEVELOPMENT_TRAITS.filter(trait => trait.id === 'development-trait-' + suffix);
    assert.equal(quirks.length, suffix ? 1 : 0);
    const profile = resolveCombatProfile({ id: 'target', name: 'Ziel', combatProfile: {
      quirks, hitPoints: { current: 30, maximumOverride: 30 }
    } });
    const target = { ...profile, concentration: { instanceId: 'ongoing' } };
    const dice = new SeededCombatDice();
    const rolls = [5, 4, 19];
    dice.die = () => rolls.shift();
    const result = await new CombatResolutionService(dice).resolveAttack({ actor, target }, clock);
    assert.deepEqual(result.attack.diceResults, [5]);
    assert.equal(result.attack.saveSucceeded, false);
    const save = result.secondarySaves.find(entry => entry.type === 'concentration');
    assert.deepEqual(save.diceResults, expectedRolls);
    assert.equal(save.naturalRoll, kept);
    assert.equal(save.succeeded, kept === 19);
    assert.equal(Boolean(result.targetConcentrationSnapshot.after), save.succeeded);
  }
});
