import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRules, newRules, describeRules, ruleIssues, renderRules, hasSave } from '../rules.mjs';
import { ruleGroups } from '../rule-fields.mjs';
import { activeActions, attributes, phases, skills, resolutions } from '../rule-options.mjs';
import { COMBAT_ATTRIBUTE_DEFINITIONS } from '../../../AleriaAlmanach/modules/combat/combat-profile-model.js';
import { COMBAT_RULE_PHASES } from '../../../AleriaAlmanach/modules/combat/combat-trigger-rules.js';
import { SPELL_GRADE_MANA_COST } from '../../../AleriaAlmanach/modules/combat/combat-resource-progression.js';
import { decodeSpellActions } from '../../../AleriaAlmanach/modules/spell-catalog/spell-action-codes.js';
import { SKILL_DEFINITIONS } from '../../../AleriaAlmanach/modules/skill-checks/skill-definitions.js';

const summary = (r, kind = 'spell', level = '1') => describeRules(r, kind, level).join('\n');

test('Alle Typen lassen sich unverändert durch JSON übertragen. Jedes Feld hat einen eindeutigen Schlüssel.', () => {
  for (const kind of ['attack','ability','spell','trait']) {
    const r = newRules(kind);
    assert.deepEqual(normalizeRules(JSON.parse(JSON.stringify(r)), kind), r);
    assert.ok(Object.values(r).every(value => ['string','boolean'].includes(typeof value)));
    assert.deepEqual(ruleIssues(r, kind, '0'), []);
    const keys = ruleGroups(kind).flatMap(group => group.fields.map(field => field.key));
    assert.deepEqual(keys, Object.keys(r));
    assert.equal(new Set(keys).size, keys.length);
    assert.equal(renderRules(r,kind,'0').includes('data-rule="manaCost"'), false);
  }
  assert.equal(newRules('trait').activationType, 'passive');
  assert.equal(newRules('attack').resolutionType, 'weapon-attack');
  assert.equal(newRules('spell').manaMode, 'grade');
});

test('Attribut-, Fertigkeits- und Ereignisoptionen decken die offiziellen Listen ab', () => {
  assert.deepEqual(Object.keys(attributes), COMBAT_ATTRIBUTE_DEFINITIONS.map(e => e.key));
  assert.deepEqual(Object.keys(skills), SKILL_DEFINITIONS.map(e => e.id));
  assert.deepEqual(new Set(Object.keys(phases).filter(Boolean)), new Set(COMBAT_RULE_PHASES));
});

test('Grundkosten folgen der Staffel und alle zehn Aktionspakete sind darstellbar', () => {
  for (const [level, mana] of SPELL_GRADE_MANA_COST.entries()) {
    assert.ok(summary({},'spell',String(level)).includes(`${mana} Mana`));
  }
  assert.match(summary({manaMode:'manual',manaCost:'0'}), /0 Mana/);
  assert.doesNotMatch(summary({manaMode:'none'}), /Mana/);
  assert.ok(ruleIssues({},'spell','11').length);
  for (const code of ['A','R','B','A+S','A+R','A+B','R+B','A+S+R','A+S+B','A+R+B']) {
    const ids = decodeSpellActions(code);
    const r = { activationType: ids[0], reaction: ids.slice(1).includes('reaction'),
      bonusAction: ids.slice(1).includes('bonus-action'), specialAction: ids.includes('special-action') };
    assert.deepEqual(new Set(activeActions(r).map(x => x.id)), new Set(ids));
  }
  const both = {activationType:'reaction', phase:'pre-roll', specialAction:true, bonusAction:true, auraBypass:true};
  assert.match(summary(both), /Reaktion \+ Bonusaktion \+ Besondere Aktion/);
  assert.doesNotMatch(summary({...both, activationType:'passive'}), /Bonusaktion|Aura-Fokuspunkte/);
});

test('Auswertungen und Gegenproben zeigen nur die jeweils wirksamen Werte', () => {
  for (const resolutionType of Object.keys(resolutions)) {
    const r = { resolutionType, saveAttribute:'constitution', attackBonus:'3' };
    const html = renderRules(r,'ability','');
    assert.equal(html.includes('data-rule="saveAttribute"'), hasSave(r));
    assert.equal(html.includes('data-rule="attackBonus"'), resolutionType.endsWith('-attack'));
    assert.doesNotMatch(summary(r), /undefined|NaN/);
  }
  assert.match(summary({resolutionType:'opposed'}), /Heimlichkeit .* gegen Wahrnehmung/);
  const r = {resolutionType:'weapon-attack', secondarySave:true, followUp:true, repeatCount:'2',
    saveAttribute:'constitution', dcMode:'attribute', dcAttribute:'dexterity', halfDamageOnSave:true};
  const text = summary(r,'attack');
  assert.match(text, /SG 8 \+ Modifikator \(Geschick\) \+ Übungsbonus/);
  assert.match(text, /Rettung auf Konstitution/);
  assert.match(text, /2 × Folgeangriff/);
  assert.match(text, /halber Schaden/);
  assert.doesNotMatch(summary({...r,resolutionType:'automatic'}), /SG 8|Folgeangriff|Rettung/);
});

test('Ereignisse, freie Kosten und Szenenzeit bleiben in Vorschau und Import verständlich', () => {
  const r = normalizeRules({activationType:'reaction',phase:'post-hit',condition:'critical-hit',outcome:'force-miss',
    duration:'Zehn Minuten',resourceId:'custom',resourceName:'Sternenstaub',resourceCost:'2',usesMaximum:'3',recovery:'day'}, 'ability');
  assert.deepEqual(ruleIssues(r,'ability',''), []);
  assert.match(summary(r,'ability'), /Nach Treffer · Kritischer Treffer/);
  assert.match(summary(r,'ability'), /Verfehlen erzwingen/);
  assert.match(summary(r,'ability'), /2 Sternenstaub/);
  assert.match(summary(r,'ability'), /Szenenzeit 600 s/);
  assert.doesNotMatch(summary({...r,duration:'Zwei Beiträge'}), /Szenenzeit/);
  assert.deepEqual(normalizeRules(JSON.parse(JSON.stringify(r)), 'ability'), r);
});

test('Hinweise verändern unvollständige Entwürfe nicht. Importierte Texte bleiben reine Texte.', () => {
  const r = normalizeRules({maximumTargets:'70',activationType:'reaction',trigger:'',secondarySave:'false',
    skill:'toString',range:'"><img src=x onerror=alert(1)>',phase:'__proto__',addProficiency:false,foreignKey:true},'attack');
  assert.equal(r.phase,'');
  assert.equal(r.secondarySave,false);
  assert.equal(r.addProficiency,false);
  assert.ok(!Object.hasOwn(r, 'foreignKey'));
  assert.ok(ruleIssues(r,'attack','').length >= 2);
  assert.equal(r.maximumTargets,'70');
  const html = renderRules(r,'attack','');
  const icons = html.match(/<img[^>]*>/g) || [];
  assert.ok(icons.length);
  for (const tag of icons) {
    assert.match(tag, /^<img class="rule-cost-icon" src="\.\.\/Magie\/assets\/zauberzeichen\/zeichen\/[a-z-]+-v1\.webp" alt="" width="24" height="24">$/);
  }
  assert.ok(!html.includes('<img src=x'));
  assert.match(html,/&quot;&gt;&lt;img/);
});
