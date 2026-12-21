import { getHealthTaskError } from '../character-health/health-trait-policy.js';
import { createCatalogSpell } from '../spell-catalog/spell-catalog.js';

// Named delivery rules replace fallbacks for non-numeric catalogue ranges.
// Only facts outside the scene model (e.g. familiarity) require an assertion.
const listeners = ['zwang','lied-der-zwietracht','ruf-zu-den-waffen','wort-der-ordnung','wort-des-chaos',
  'fesselnde-rede','stimme-des-schreckens','anfeuernde-rede','schlachthymne','entsetzensschrei'];
const understood = ['bezauberung-befehl','bezauberung-einfluesterung','bezauberung-masseneinfluesterung',
  'bezauberung-magischer-auftrag','toene-maechtiger-befehl'];
const rules = new Map([
  ...listeners.map(name=>['toene-'+name,{mode:'voice',hearing:true}]),
  ...understood.map(id=>[id,{mode:'voice',hearing:true,fact:'Alle gewählten Ziele verstehen meine Worte.'}]),
  ['schwarze-magie-klage-der-todesfee',{mode:'voice',hearing:true}],
  ['verwandlung-fabrizieren',{mode:'material',point:'Rohmaterial',fact:'Genügend unbelebtes, nichtmagisches Rohmaterial liegt am gewählten Ort bereit.'}],
  ['beschwoerung-elementarschwarm',{mode:'free',point:'Freie Felder'}],
  ['verwandlung-einfaches-schloss-oeffnen', { mode:'lock', point:'Einfaches Schloss' }],
  ['beschwoerung-schutzgeist-beschwoeren', { mode:'free', point:'Freies Feld' }],
  ['illusion-schattenhervorrufung', { mode:'shadow', grade:3, divisor:5 }],
  ['illusion-grosse-schattenhervorrufung', { mode:'shadow', grade:7, divisor:2, limit:36 }],
  ['verzauberung-zielsicherer-schlag', { mode:'weapon' }],
  ['toene-ohrwurm', { mode:'sight' }],
  ['bezauberung-einnehmender-blick', { mode:'sight', fact:'Das Ziel ist eine Person.' }],
  ['bezauberung-heldenmut', { mode:'sight', ally:true }],
  ['illusion-traumbotschaft', { mode:'remote', fact:'Ich kenne die Person und sie schläft.' }],
  ['illusion-albtraum', { mode:'remote', fact:'Das Ziel schläft und hatte in dieser Schlafphase noch keinen Albtraum.' }],
  ['toene-verstaendigung', { mode:'remote', fact:'Das Wesen ist mir vertraut.' }],
  ['erkenntnis-ausspaehung', { mode:'world', fact:'Ich kenne das Wesen und wir sind in derselben Welt.' }],
  ['erkenntnis-grosse-ausspaehung', { mode:'world', fact:'Das Wesen ist mir vertraut und wir sind in derselben Welt.' }],
  ['erkenntnis-aufenthaltsort-ergruenden', { mode:'remote' }],
  ['erkenntnis-gedankengespraech', { mode:'remote', fact:'Das Wesen ist mir vertraut und willigt ein.' }],
  ['erkenntnis-seelenschau', { mode:'remote', fact:'Ich kenne das Wesen.' }],
  ['bezauberung-seelenherrschaft', { mode:'remote', fact:'Ich kenne das Wesen.' }]
]);

export function spellDelivery(action) {
  return rules.get(action?.catalogReference?.id);
}

// Only direct hits without riders, reactions, terrain or persistent effects.
// A new catalogue spell needs a deliberate eligibility review.
const pureAttacks = new Set([
  ...['feuerball','brandgasse','glutpfeil','flammenkrone','eislanze','flutstoss','hagelschauer',
    'frostfaecher','druckstoss','sturmfront','knisterknall','schallbolzen','donnerkuppel','resonanzlanze',
    'halllinie','donnerkranz','kontaktfunke','blitzpfeil','blitzbahn','funkenkreis','gabelblitz',
    'blitzlanze','kettenblitz','splitterfaecher','geroellsturz','feuerpfeil','wasserpfeil','windpfeil',
    'steinpfeil','brennende-haende','feuerbiss','schneeballschwarm','kaeltekegel'].map(id=>'elemente-'+id),
  ...['feuerball','flammenkrone','blitzbahn','kieselstoss'].map(id=>'elementarismus-'+id)
]);

function shadowChoices(actions, rule) {
  const sources = new Map();
  for (const known of actions) {
    const ref = known.catalogReference;
    if (!pureAttacks.has(ref?.id) || known.spellLevel > rule.grade || known.channelComments > 1) continue;
    const spell = createCatalogSpell(ref.id,{revision:ref.revision,level:known.spellLevel});
    if (!spell || spell.level > rule.grade || spell.effects.some(e=>!['narrative','damage'].includes(e.type))) continue;
    if (spell.effects.some(e=>e.type === 'damage')) sources.set(known.id,spell);
  }
  return sources;
}

function shadowAction(action, rule, actions, choice) {
  const sources = shadowChoices(actions,rule);
  const choices = [...sources].map(([value,s])=>({value,label:s.name + ' · Grad ' + s.level}));
  const chosen = choice || choices[0]?.value;
  const source = sources.get(chosen);
  if (!source) return { ...action, compatible:false, choices, disabledReason:
    'Ein bekannter direkter Elementarangriff bis Grad ' + rule.grade + ' ohne Folgewirkung ist erforderlich.' };
  const damage = source.effects.filter(e=>e.type==='damage');
  return { ...action, choices, choice:chosen, choiceLabel:source.name,
    range:source.range, formula:source.rollFormula, maximumTargets:source.maximumTargets, effects:damage,
    imitation:{ ...source.catalogReference, level:source.level }, shadowDivisor:rule.divisor,
    resolutionMode:source.resolutionType, saveAttribute:source.saveAttribute, halfDamageOnSave:source.halfDamageOnSave,
    secondarySave:{enabled:true,attributeKey:'wisdom',dc:action.spellSaveDc,requiresHit:!source.halfDamageOnSave},
    weapon:{ ...action.weapon, range:source.range, damageFormula:source.rollFormula, damageType:source.damageType } };
}

function weaponSpell(action, actions, choice) {
  const equipped = actions.find(a=>a.kind==='weapon' && a.default && a.compatible && a.weapon?.weaponType !== 'unarmed');
  if (!equipped) return { ...action, compatible:false, disabledReason:'Zielsicherer Schlag benötigt eine geführte Waffe.' };
  const weapon = equipped.weapon;
  const damageType = choice==='radiant' ? 'Gleißend' : weapon.damageType;
  const rangeWeapon = { range:weapon.range, weaponType:weapon.weaponType, weaponProfileId:weapon.weaponProfileId,
    name:weapon.name, attackRange:weapon.attackRange };
  return { ...action, choice:choice==='radiant'?'radiant':'weapon', choiceLabel:weapon.name,
    choices:[{value:'weapon',label:weapon.name + ' · ' + (weapon.damageType || 'Waffenschaden')},{value:'radiant',label:'Gleißend'}],
    range:weapon.range, formula:weapon.damageFormula, resolutionMode:'spell-attack',
    weapon:{...action.weapon,rangeWeapon,range:weapon.range,damageFormula:weapon.damageFormula,damageType,
      ...(weapon.ammunition ? {ammunition:weapon.ammunition} : {})},
    effects:[{id:'aimed-strike',type:'damage',on:'hit',target:'target',formula:weapon.damageFormula,
      damageType,magical:true,bonusAttribute:action.weapon.attackAttribute}] };
}

export function resolveSpellDelivery(action, actions, choice) {
  const rule = spellDelivery(action);
  if (rule?.mode === 'shadow') return shadowAction(action,rule,actions,choice);
  if (rule?.mode === 'weapon') return weaponSpell(action,actions,choice);
  return action;
}

export function factTargets(ids) {
  const values = [...new Set(ids || [])].filter(Boolean).map(String);
  return values.length > 1 ? JSON.stringify(values.sort()) : values[0] || '';
}

function carries(profile,pattern) {
  return [...(profile.conditions || []),...(profile.temporaryConditions || [])].some(c=>c.active !== false &&
    [c.presetId,c.sourceConditionId,c.name].some(v=>pattern.test(v || '')));
}

export function checkSpellFacts(action, confirmedFor, target, actor={}, ids=[target?.characterId]) {
  const rule = spellDelivery(action);
  if (!rule) return;
  if (rule.hearing) {
    if (getHealthTaskError(actor,{requiresVoice:true}) || carries(actor,/^(silenced|verstummt|silentium|lautlosigkeit)$/i))
      throw Error('Für diesen Zauber brauchst du eine hörbare Stimme.');
    if (getHealthTaskError(target,{sense:'hearing'}) || carries(target,/^(deafened|taub|geräuschschutz|silentium)$/i))
      throw Error((target.name || 'Das Ziel') + ' kann dich nicht hören.');
  }
  if (rule.fact && (!ids.includes(target?.characterId) || !confirmedFor || confirmedFor !== factTargets(ids)))
    throw Error('Bestätige die Zielvoraussetzung. ' + rule.fact);
  const id = action.catalogReference.id;
  if (id === 'erkenntnis-aufenthaltsort-ergruenden' && carries(target,/^(erkenntnis-|verzauberung-)?gedankenleere$/i))
    throw Error('Gedankenleere schützt das Ziel vor dieser Ortung.');
}
