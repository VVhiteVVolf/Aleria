import test from 'node:test';
import assert from 'node:assert/strict';
import { COMBAT_EFFECT_TYPES } from '../../../AleriaAlmanach/modules/combat/combat-effect-model.js';
import { COMBAT_STATUS_PRESETS } from '../../../AleriaAlmanach/modules/combat-status/combat-status-catalog.js';
import { SKILL_DEFINITIONS } from '../../../AleriaAlmanach/modules/skill-checks/skill-definitions.js';
import { describeEffect, effectIssues, newEffect, normalizeEffect, renderEffects } from '../effects.mjs';
import { types, damageTypes } from '../effect-options.mjs';

const valid = value => assert.deepEqual(effectIssues(value), []);
const invalid = value => assert.ok(effectIssues(value).length, value.type);
const rendered = (fields, kind = 'spell') => renderEffects([fields], kind);

test('Alle Laufzeitwirkungen und zusätzlichen Entwurfsarten lassen sich direkt auswählen und wieder laden', () => {
  const ui = renderEffects([], 'trait');
  assert.match(ui, /<select data-add-type aria-label="Neue Wirkungsart">/);
  assert.match(ui, /<button type="button" data-action="add-effect">\+ Wirkung hinzufügen/);
  assert.match(ui, /<option value="modifier" selected>/);
  for (const id of [...COMBAT_EFFECT_TYPES, 'modifier', 'affinity', 'protection', 'roll-mode']) {
    assert.ok(ui.includes('value="' + id + '"'));
    const e = newEffect(id);
    assert.deepEqual(normalizeEffect(JSON.parse(JSON.stringify(e))), e);
    assert.ok(rendered(e).includes('value="' + id + '" selected>'));
    assert.equal(typeof describeEffect(e), 'string');
  }
  assert.equal(new Set(types.map(([k]) => k)).size, types.length);
  assert.deepEqual(normalizeEffect({ type: 'invalid' }), newEffect());
});

test('Gemischte Würfel, Festwerte, Attribute, eigene Schadensarten und weiche Hinweise', () => {
  const flame = { type: 'damage', on: 'save-failure', formula: '2W6+1d4+2', bonusAttribute: 'wisdom', damageType: 'Feuer', magical: true };
  valid(flame);
  assert.match(describeEffect(flame), /2W6\+1W4\+2 \+ Weisheit-Mod\. Feuer \(magisch\).*Rettung misslungen/);
  const html = rendered(flame);
  for (const [type] of damageTypes) assert.ok(html.includes('value="' + type + '"'));
  assert.doesNotMatch(html, /data-effect-field="conditionId"/);
  assert.match(rendered({ ...flame, damageType: 'custom' }), /data-effect-field="damageName"/);
  assert.match(describeEffect({ ...flame, damageType: 'custom', damageName: 'Sternenlicht' }), /Sternenlicht/);
  valid({ type: 'healing', amount: '8' });
  valid({ type: 'temporary-hit-points', bonusAttribute: 'charisma' });
  for (const formula of ['21W6', '1W20', '1W8++', '0', '-4']) invalid({ ...flame, formula });
  invalid({ ...flame, amount: '6' });
  invalid({ type: 'damage', damageType: 'custom', amount: '6' });
});

test('Zustände beziehen sich auf die echten Vorlagen und erlauben eine eigene zeitliche Vorgabe', () => {
  const base = { type: 'apply-condition', durationKind: 'scene-time', durationAmount: '1', timeUnit: 'minutes' };
  const ui = rendered(base);
  for (const { id, name } of COMBAT_STATUS_PRESETS) {
    const e = { ...base, conditionId: id };
    assert.ok(ui.includes('value="' + id + '"'));
    valid(e);
    assert.ok(describeEffect(e).includes(name));
  }
  assert.match(rendered({ ...base, conditionId: 'burning' }), /Feuerschaden/);
  assert.match(describeEffect({ ...base, conditionId: 'wet' }), /Nass.*1 Min\./);
  assert.match(describeEffect({ ...base, conditionName: 'Sternenmal', repeat: 'interval', repeatAmount: '10', repeatUnit: 'seconds' }), /Sternenmal.*Alle 10 Sek\./);
  valid({ type: 'remove-condition', conditionTags: 'gift' });
  invalid(base);
  invalid({ ...base, conditionId: 'burning', durationAmount: '-1' });
  invalid({ ...base, conditionId: 'wet', repeat: 'interval' });
  invalid({ ...base, conditionId: 'wet', repeat: 'scene', durationKind: 'instant' });
});

test('Werteboni, Fertigkeiten, Abwehr und Wurfmodi werden getrennt beschrieben', () => {
  const perception = { type: 'modifier', stat: 'skill', skillId: 'perception', amount: '2' };
  const form = rendered(perception, 'trait');
  for (const { id } of SKILL_DEFINITIONS) assert.ok(form.includes('value="' + id + '"'));
  assert.match(describeEffect(perception), /Wahrnehmung.*\+2.*Selbst/);
  valid(perception);
  assert.match(describeEffect({ ...perception, type: 'debuff' }), /Wahrnehmung.*-2/);
  assert.match(describeEffect({ type: 'roll-mode', roll: 'skill', skillId: 'perception', mode: 'expertise' }), /Expertise.*Wahrnehmung/);
  assert.match(describeEffect({ type: 'affinity', damageType: 'Blitz', magicScope: 'magical' }), /Resistenz gegen Blitz · Nur magisch/);
  valid({ type: 'protection', protection: 'deflect', deflectChance: '50', charges: '2' });
  invalid({ type: 'protection', protection: 'deflect', deflectChance: '120' });
  invalid({ ...perception, stat: 'attribute', attributeKey: '' });
  const cost = { type: 'modifier', stat: 'manaCost', amount: '-1', manaScope: 'element:gewitter' };
  assert.match(describeEffect(cost), /Manakosten.*Blitz und Donner -1/);
  assert.match(rendered(cost, 'trait'), /value="school:restitution"/);
  assert.match(describeEffect({ ...cost, stat: 'maximumMana', amount: '15', changeUnit: 'percent' }), /Maximales Mana \+15 %/);
  assert.doesNotMatch(describeEffect({ ...cost, stat: 'maximumMana' }), /Blitz/);
});

test('Wirkungen bleiben unabhängig und Einträge aus Importdateien werden als Text ausgegeben', () => {
  const text = '</textarea><img src=x>' + ' Abbruchbedingung'.repeat(12);
  const effects = [{ type: 'narrative', notes: text }, { type: 'move', movementMeters: '3', on: 'hit' }];
  const ui = renderEffects(effects, 'attack');
  assert.match(ui, /data-effect-index="0" data-effect-field="notes"/);
  assert.match(ui, /data-effect-index="1" data-effect-field="movementMeters"/);
  assert.match(ui, /data-action="remove-effect" data-index="1"/);
  assert.match(ui, /data-action="copy-effect" data-index="0"/);
  assert.doesNotMatch(ui, /<img|onclick=|onchange=/);
  assert.ok(describeEffect(effects[0]).includes(text));
  assert.doesNotMatch(rendered({ type: 'damage', damageType: '"><script>' }), /<script>/);
  invalid({ type: 'summon' });
  valid({ type: 'restore-resource', resourceId: 'mana-focus', amount: '1' });
  invalid({ type: 'spend-resource', resourceId: 'custom', amount: '1' });
});
