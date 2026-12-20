import {
  actions, attackAttributes, attributes, checks, conditions, dcModes, deliveries, extraActions, followTriggers,
  hasActionCost, hasSave, isAttack, needsDc, outcomes, phases, recoveries, resolutions, resources, rollModes, saveTimings, skills,
  frequencies, recipients, relations, spellDeliveries
} from './rule-options.mjs';

// A flat draft keeps edited values when a conditional field is temporarily hidden.
// The same definitions drive import, visibility, form controls and advisory checks.
const select = (key, label, options, initial, when, refresh = false) => ({ key, label, options, initial, when, refresh });
const text = (key, label, placeholder, when, initial = '') => ({ key, label, placeholder, when, initial });
const check = (key, label, when, refresh = false, initial = false) => ({ key, label, when, initial, refresh });
const number = (key, label, min, max, when, initial = '') => ({ key, label, min, max, when, initial });
const rolled = r => !['automatic', 'manual'].includes(r.resolutionType);
const dynamicDc = r => needsDc(r) && ['attribute', 'weapon'].includes(r.dcMode);
const secondary = r => isAttack(r) && r.secondarySave;
const followUp = r => isAttack(r) && r.followUp;
const hasPhase = r => Boolean(r.phase);
const awakened = r => r.activationType !== 'passive';

function costFields(kind) {
  const mana = { manual: 'Eigener Betrag', none: 'Keine Manakosten' };
  return [
    select('activationType', 'Aktivierung', actions, kind === 'trait' ? 'passive' : 'action', null, true),
    select('delivery', 'Ausführung', kind === 'spell' ? spellDeliveries : deliveries,
      kind === 'spell' ? 'spell' : 'ability', () => ['spell','ability'].includes(kind)),
    ...extraActions.map(({ key, label, id }) => check(key, 'Zusätzlich ' + label,
      r => hasActionCost(r) && id !== r.activationType && (!r.spendAllRegularActions || id === 'special-action'))),
    check('spendAllRegularActions', 'Alle regulären Aktionen verbrauchen', hasActionCost, true),
    select('manaMode', 'Mana', kind === 'spell' ? { grade: 'Nach Zaubergrad', ...mana } : mana,
      kind === 'spell' ? 'grade' : 'none', null, true),
    number('manaCost', 'Manakosten', 0, 9999, r => r.manaMode === 'manual'),
    select('manaResourceId', 'Zahlung aus', { 'mana-focus': 'Mana', 'pact-points': 'Paktpunkten' },
      'mana-focus', r => r.manaMode !== 'none', true),
    text('trigger', 'Auslöser oder Bedingung', 'Wenn sich ein Verbündeter nähert …')
  ];
}

const limits = [
  select('resourceId', 'Weitere Ressource', resources, '', null, true),
  text('resourceName', 'Name der Ressource', 'Z. B. Sternenstaub', r => r.resourceId === 'custom'),
  number('resourceCost', 'Verbrauch je Einsatz', 1, 9999, r => Boolean(r.resourceId), '1'),
  text('additionalCosts', 'Sonstige Kosten', 'Material, weitere Kosten oder Alternativen'),
  number('usesMaximum', 'Einsätze bis zur Erneuerung', 0, 999),
  select('recovery', 'Erneuerung', recoveries, 'none'),
  text('cooldown', 'Abklingzeit', 'Z. B. 2 eigene Beiträge'),
  check('auraBypass', 'Ersatzzahlung mit Aura zulassen', hasActionCost, true),
  number('auraCost', 'Aura-Fokuspunkte', 1, 999, r => hasActionCost(r) && r.auraBypass, '1')
];

function evaluationFields(kind) {
  return [
    select('resolutionType', 'Auswertung', resolutions, kind === 'attack' ? 'weapon-attack' : 'automatic', null, true),
    select('rollMode', 'Wurfmodus', rollModes, 'normal', rolled),
    select('attribute', 'Attribut', attributes, 'strength', r => r.resolutionType === 'attribute'),
    select('skill', 'Fertigkeit', skills, 'perception', r => r.resolutionType === 'skill'),
    select('actorCheck', 'Eigene Probe', checks, 'stealth', r => r.resolutionType === 'opposed'),
    select('opponentCheck', 'Gegenprobe', checks, 'perception', r => r.resolutionType === 'opposed'),
    number('checkBonus', 'Zusatz auf die Probe', -99, 99, r => ['skill','attribute','opposed'].includes(r.resolutionType)),
    select('attackAttribute', 'Angriffsattribut', attackAttributes, '', isAttack),
    number('attackBonus', 'Trefferbonus', -99, 99, isAttack),
    number('targetDefenseModifier', 'Änderung der Zielabwehr', -99, 99, isAttack),
    number('criticalThreshold', 'Kritischer Treffer ab', 2, 20, isAttack, '20'),
    check('secondarySave', 'Zusätzliche Rettung', isAttack, true),
    select('saveTiming', 'Wann wird gerettet?', saveTimings, 'hit', secondary),
    select('saveAttribute', 'Rettung auf', attributes, 'dexterity', hasSave),
    select('dcMode', 'Schwierigkeitsgrad (SG)', dcModes, kind === 'spell' ? 'spell' : 'fixed', needsDc, true),
    number('saveDc', 'Fester SG', 1, 99, r => needsDc(r) && r.dcMode === 'fixed', '12'),
    number('dcBase', 'SG-Grundwert', 0, 99, dynamicDc, '8'),
    select('dcAttribute', 'SG aus Attribut', attributes, 'strength', r => needsDc(r) && r.dcMode === 'attribute'),
    check('addProficiency', 'Übungsbonus zum SG addieren', dynamicDc, false, true),
    check('halfDamageOnSave', 'Halber Schaden bei Rettung', hasSave),
    text('customRoll', 'Eigener Wurf oder Vergleich', 'Z. B. 2W6 + Ansehen gegen 9', r => r.resolutionType === 'manual'),
    text('onSuccess', 'Bei Erfolg', 'Folge einer gelungenen Probe', r => r.resolutionType !== 'automatic'),
    text('onFailure', 'Bei Misserfolg', 'Folge einer misslungenen Probe', r => r.resolutionType !== 'automatic')
  ];
}

const sequence = [
  check('followUp', 'Folgeangriffe', isAttack, true),
  select('followTrigger', 'Folgeangriff', followTriggers, 'hit', followUp),
  number('repeatCount', 'Weitere Angriffswürfe', 1, 5, followUp, '1'),
  number('followBonus', 'Trefferbonus der Folge', -99, 99, followUp),
  check('sameTarget', 'Auf dasselbe Ziel beschränkt', followUp, false, true),
  text('followNotes', 'Verlauf der Angriffsfolge', 'Reihenfolge, Wechsel und Sonderregeln', followUp)
];

function targetFields(kind) {
  const trait = kind === 'trait';
  return [
    text('target', 'Ziel', 'Z. B. ein williger Verbündeter', null, trait ? 'Selbst' : ''),
    number('maximumTargets', 'Maximale Zielzahl', 1, 20, null, '1'),
    text('range', 'Reichweite', 'Berührung, 9 m, Sichtweite …'),
    text('area', 'Fläche und Form', 'Z. B. Kreis mit 3 m Radius'),
    text('duration', 'Wirkungsdauer', 'Eine Minute, 3 Beiträge …', null, trait ? 'Dauerhaft' : 'Sofort'),
    text('castingTime', 'Vorbereitungszeit', 'Z. B. eine Stunde', awakened),
    number('channelComments', 'Kanalisierung in Beiträgen', 0, 99, awakened),
    check('concentration', 'Konzentration erforderlich', awakened),
    check('requiresVoice', 'Stimme erforderlich', awakened),
    text('ritual', 'Ritual', 'Ablauf, Zeit und Hilfsmittel', awakened),
    text('endCondition', 'Endet vorzeitig bei', 'Z. B. wenn die Tür geöffnet wird')
  ];
}

const triggers = [
  select('phase', 'Zeitpunkt der Regel', phases, '', null, true),
  select('condition', 'Ereignisbedingung', conditions, 'always', hasPhase),
  select('frequency', 'Häufigkeit', frequencies, 'always', hasPhase),
  select('recipient', 'Wirkt auf', recipients, 'target', hasPhase),
  select('relation', 'Beziehung zur Quelle', relations, 'any', hasPhase),
  select('outcome', 'Ergebnis der Regel', outcomes, 'none', hasPhase),
  text('restriction', 'Einschränkungen', 'Z. B. nur Zauber der Schule Töne', hasPhase),
  number('priority', 'Priorität', -99, 99, hasPhase)
];

export function ruleGroups(kind) {
  return [
    { title: 'Einsatz & Kosten', fields: costFields(kind) },
    { key: 'limits', title: 'Ressourcen, Nutzungen & Erholung', fields: limits },
    { title: 'Probe & Ergebnis', fields: [...evaluationFields(kind), ...sequence] },
    { key: 'trigger', title: 'Ereignis & Reaktion', fields: triggers },
    { title: 'Ziele & Dauer', fields: targetFields(kind) }
  ];
}
