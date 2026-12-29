import { weaponReachSource } from './combat-attack-range.js';
import { getHealthTaskError } from '../character-health/health-trait-policy.js';
import { createCatalogSpell } from '../spell-catalog/spell-catalog.js';
import { validateSpellHitPoints } from '../spell-catalog/spell-catalog-targets.js';

// Named delivery rules replace fallbacks for non-numeric catalogue ranges.
// Only facts outside the scene model (e.g. familiarity) require an assertion.
const listeners = ['zwang','lied-der-zwietracht','ruf-zu-den-waffen','wort-der-ordnung','wort-des-chaos',
  'fesselnde-rede','stimme-des-schreckens','anfeuernde-rede','schlachthymne','entsetzensschrei'];
const understood = ['bezauberung-befehl','bezauberung-einfluesterung','bezauberung-masseneinfluesterung',
  'bezauberung-magischer-auftrag','toene-maechtiger-befehl'];
const rules = new Map([
  ...['celestial-glaubenswaechter','celestial-tempel-der-goetter','infernal-feuerrune','infernal-hoellenhund']
    .map(id => [id, { mode:'free', point:'Freies Feld' }]),
  ['celestial-tageslicht', { mode:'location', point:'Lichtquelle' }],
  ['verzauberung-licht', { mode:'location', point:'Leuchtender Gegenstand' }],
  ['verzauberung-dauerhafte-flamme', { mode:'location', point:'Leuchtender Gegenstand' }],
  ['illusion-dunkelheit', { mode:'location', point:'Dunkelheit' }],
  // Named exceptions whose visible impact or target is only described in prose.
  ...['elemente-feuerball','elementarismus-feuerball','elemente-blitzruf','elemente-blitzgriff',
    'elemente-gegenknall','elemente-rueckentladung','elementarismus-magmabett','elemente-meteorschwarm',
    'elemente-feuerregen','verzauberung-tanzende-geschosse','entzauberung-untote-stoeren',
    'erkenntnis-luegen-erkennen','restitution-grosse-genesungswelle'].map(id=>[id,{mode:'sight'}]),
  ['verzauberung-rune-der-erzuernung', {mode:'sight',point:'Fester Untergrund für die Rune'}],
  ['elementarismus-donnerstoss',{mode:'cone',maxPush:1.5}],
  ['elementarismus-flutstoss',{mode:'material',maxPush:3,
    fact:'An der gewählten Quelle stehen mindestens 3 m³ zusammenhängendes Wasser bereit.'}],
  ['celestial-goettliches-wort', { mode:'voice', hearing:true }],
  ['infernal-rudelruf', { mode:'voice', hearing:true }],
  ['infernal-tierhetze', { mode:'sight', fact:'Das Ziel ist ein gewöhnliches Tier.' }],
  ['infernal-traumfessel', { mode:'sight', fact:'Das Ziel schläft auf natürliche Weise.' }],
  ['infernal-ketten-der-hoelle', { mode:'sight', fact:'Das Ziel ist ein Dämon, ein Elementar oder ein celestiales Wesen.' }],
  ['infernal-ebbe', { mode:'sight', fact:'Die gewählten Ziele schwimmen in offenem Wasser.' }],
  ['infernal-blutzoll', { mode:'sight', fact:'Das Ziel blutet und ich habe den Blutzoll von 5 TP geleistet.' }],
  ['celestial-hueterin', { mode:'sight', fact:'Tier und vertraute Person sind bei Bewusstsein und maximal 3 m voneinander entfernt.' }],
  ...listeners.map(name=>['toene-'+name,{mode:'voice',hearing:true}]),
  ...understood.map(id=>[id,{mode:'voice',hearing:true,fact:'Alle gewählten Ziele verstehen meine Worte.'}]),
  ['schwarze-magie-verdorren',{mode:'sight',fact:'Gewählt sind die bis zu acht nächsten Lebenden. Untote und Konstrukte bleiben verschont.'}],
  ['elementarismus-erdgriff',{mode:'material',fact:'Alle Ziele stehen auf mindestens 20 cm lockerer Erde oder Lehm und sind höchstens groß.'}],
  ['elementarismus-schlammbrand',{mode:'material',fact:'Die gewählte Fläche besteht aus Schlamm.'}],
  ['elementarismus-stroemungsgriff',{mode:'material',fact:'Die gewählten Ziele befinden sich im selben Gewässerabschnitt.'}],
  ['elemente-erdbruch',{mode:'material',requiresSight:true,fact:'Der Boden besteht aus Erde oder Fels und kann aufbrechen.'}],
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
  ['erkenntnis-gedankengespraech', { mode:'remote', fact:'Das Wesen ist mir vertraut. Die Person, die es spielt, hat zugestimmt.' }],
  ['erkenntnis-seelenschau', { mode:'remote', fact:'Ich kenne das Wesen.' }],
  ['bezauberung-seelenherrschaft', { mode:'remote', fact:'Ich kenne das Wesen.' }]
]);

export function spellDelivery(action) {
  if (action?.catalogReference?.id==='elementarismus-erdgriff' && action.catalogReference.revision!==2) return;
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
  const rangeWeapon = weaponReachSource(weapon);
  return { ...action, choice:choice==='radiant'?'radiant':'weapon', choiceLabel:weapon.name,
    choices:[{value:'weapon',label:weapon.name + ' · ' + (weapon.damageType || 'Waffenschaden')},{value:'radiant',label:'Gleißend'}],
    range:weapon.range, formula:weapon.damageFormula, resolutionMode:'spell-attack',
    weapon:{...action.weapon,rangeWeapon,range:weapon.range,damageFormula:weapon.damageFormula,damageType,
      ...(weapon.ammunition ? {ammunition:weapon.ammunition} : {})},
    effects:[{id:'aimed-strike',type:'damage',on:'hit',target:'target',formula:weapon.damageFormula,
      damageType,magical:true,bonusAttribute:action.weapon.attackAttribute}] };
}

// The published spells already describe the displacement. Translate it at cast time so
// that learning, archiving or comparing a character still uses the original edition verbatim.
const shockwaves = new Map([
  ['toene-donnerwoge', {meters:3,note:'Lose Gegenstände und Hörweite beachten. Ohne Karte den Schub am ersten Hindernis beenden.'}],
  ['toene-unerbittliche-macht', {meters:12,prone:true,note:'Ohne Karte die freie Strecke für jedes Wesen einzeln bestimmen.'}]
]);

function shockwaveAction(action,rule) {
  if (action.effects.some(e=>e.type==='move')) return action;
  const id=action.catalogReference.id;
  const failed={target:'selected',magical:true,on:'save-failure'};
  const push={...failed,id:id+'-push',type:'move',movementKind:'push',movementMeters:rule.meters};
  if (!rule.note) return {...action,effects:[...action.effects,push]};
  const effects=action.effects.filter(e=>e.type!=='narrative');
  effects.push(push);
  if (rule.prone) effects.push({...failed,id:id+'-fall',type:'apply-condition',
    condition:{name:'Liegend',statusKind:'debuff',presetId:'prone',tags:'liegend',blockedResource:'bonus-action',
      durationModel:{kind:'actor-comments',remainingActorComments:1}}});
  for (const effect of action.effects) if (effect.type==='narrative') effects.push({...effect,notes:rule.note});
  return {...action,effects,mechanicNotes:[action.mechanicNotes?.[0],rule.note].filter(Boolean)};
}

export function resolveSpellDelivery(action, actions, choice) {
  const wave = action?.catalogReference?.revision===2 && shockwaves.get(action.catalogReference.id);
  if (wave) return shockwaveAction(action,wave);
  const rule = spellDelivery(action);
  if (rule?.maxPush) {
    // Choose once per cast. Only failed saves receive the move effect.
    const meters = Number(choice || 0);
    if (!Number.isFinite(meters) || meters<0 || meters>rule.maxPush)
      return {...action,compatible:false,disabledReason:'Wähle einen Rückstoß zwischen 0 und '+String(rule.maxPush).replace('.',',')+' m.'};
    const selected = {...action,choice:String(meters)};
    return meters ? shockwaveAction(selected,{meters}) : selected;
  }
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
  const rule = spellDelivery(action) || (action?.targetFact && { fact:action.targetFact });
  if (!rule) return;
  if (rule.hearing) {
    if (getHealthTaskError(actor,{requiresVoice:true}) || carries(actor,/^(silenced|verstummt|silentium|lautlosigkeit)$/i))
      throw Error('Für diesen Zauber brauchst du eine hörbare Stimme.');
    if (getHealthTaskError(target,{sense:'hearing'}) || carries(target,/^(deafened|taub|geräuschschutz|silentium)$/i))
      throw Error((target.name || 'Das Ziel') + ' kann dich nicht hören.');
  }
  if (rule.fact && (!ids.includes(target?.characterId) || !confirmedFor || confirmedFor !== factTargets(ids)))
    throw Error('Bestätige die Zielvoraussetzung. ' + rule.fact);
  const id = action.catalogReference?.id;
  validateSpellHitPoints(id,target);
  if (id === 'erkenntnis-aufenthaltsort-ergruenden' && carries(target,/^(erkenntnis-|verzauberung-)?gedankenleere$/i))
    throw Error('Gedankenleere schützt das Ziel vor dieser Ortung.');
}
