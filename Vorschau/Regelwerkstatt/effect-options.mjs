import { COMBAT_EFFECT_TYPES } from '../../AleriaAlmanach/modules/combat/combat-effect-model.js';
import { COMBAT_ACTION_RESOURCE_DEFINITIONS } from '../../AleriaAlmanach/modules/combat/combat-action-economy.js';
import { COMBAT_STATUS_PRESETS, STATUS_MODIFIERS, STATUS_ROLL_MODES } from '../../AleriaAlmanach/modules/combat-status/combat-status-catalog.js';
import { STATUS_DURATIONS } from '../../AleriaAlmanach/modules/combat-status/combat-status-model.js';
import * as rules from './rule-options.mjs';
import { catalog } from './destinations.generated.mjs';

// Keep the game's identifiers. Additional planning options describe mechanics
// attached to a trait or condition, not new effect types for the combat resolver.
const labels = {
  damage: 'Schaden', healing: 'Heilung', 'temporary-hit-points': 'Temporäre TP',
  'apply-condition': 'Zustand geben', 'remove-condition': 'Zustand entfernen',
  'restore-resource': 'Ressource auffüllen', 'spend-resource': 'Ressource abziehen',
  move: 'Bewegung', summon: 'Beschwörung', buff: 'Stärkung', debuff: 'Schwächung',
  interrupt: 'Unterbrechung', narrative: 'Freie Wirkung'
};
export const types = [
  ...COMBAT_EFFECT_TYPES.map(key => [key, labels[key] || key]),
  ['modifier', 'Wert verändern'], ['roll-mode', 'Vorteil, Nachteil oder Übung'],
  ['protection', 'Schaden abfangen'], ['affinity', 'Resistenz, Immunität oder Anfälligkeit']
];
export const targets = [
  ['target', 'Ziel'], ['self', 'Selbst'], ['allies', 'Verbündete'], ['enemies', 'Gegner'],
  ['all', 'Alle im Bereich'], ['selected', 'Ausgewählte Ziele'], ['object', 'Objekt oder Ort']
];
export const triggers = [
  ['always', 'Immer'], ['hit', 'Bei Treffer'], ['miss', 'Bei Fehlschlag'],
  ['save-failure', 'Rettung misslungen'], ['save-success', 'Rettung gelungen'],
  ['critical', 'Kritischer Treffer'], ['fumble', 'Kritischer Fehlschlag'],
  ['check-success', 'Probe gelungen'], ['check-failure', 'Probe misslungen'],
  ['start', 'Zu Kampfbeginn'], ['receive-hit', 'Bei erlittenem Treffer'],
  ['expire', 'Bei Ablauf'], ['other', 'Eigener Auslöser']
];
export const durations = [
  ['inherit', 'Wie im Eintrag'], ['instant', 'Sofort'],
  ...STATUS_DURATIONS.map(([id, name]) => [id, id === 'scene-time' ? 'Szenenzeit' : name]),
  ['concentration', 'Konzentration'], ['channeling', 'Kanalisierung'],
  ['actor-start', 'Bis zum nächsten eigenen Beitrag'], ['next-attack', 'Nächster Angriff'],
  ['next-action', 'Nächste Kampfaktion'], ['other', 'Andere Dauer']
];
export const units = [['seconds', 'Sek.'], ['minutes', 'Min.'], ['hours', 'Std.'], ['days', 'Tage'], ['weeks', 'Wochen'], ['months', 'Monate'], ['years', 'Jahre']];
export const repeats = [
  ['once', 'Keine zusätzliche Wiederholung'], ['actor-start', 'Zu Beginn eigener Beiträge'],
  ['actor-end', 'Am Ende eigener Beiträge'], ['scene', 'Je Szenenbeitrag'],
  ['interval', 'Festes Zeitintervall'], ['other', 'Eigener Rhythmus']
];
export const stats = [
  ['attribute', 'Attributswert'], ['skill', 'Eine Fertigkeit'], ['save-attribute', 'Eine Attributsrettung'],
  ...STATUS_MODIFIERS.map(([key, name]) => [key === 'skill' ? 'all-skills' : key, key === 'skill' ? 'Alle Fertigkeiten' : name]),
  ['maximumHitPoints', 'Maximale TP'], ['maximumMana', 'Maximales Mana'], ['manaCost', 'Manakosten'],
  ['combatStartTemporaryHitPoints', 'Temporäre TP zu Kampfbeginn'],
  ['passivePerception', 'Passive Wahrnehmung'], ['other', 'Eigener Wert']
];
export const manaScopes = [
  ['', 'Alle Zauber'],
  ...catalog.schools.map(({ id, name }) => ['school:' + id, 'Schule · ' + name]),
  ...catalog.elements.map(({ id, name }) => ['element:' + id, 'Element · ' + name])
];
export const changeUnits = [['points', 'Punkte'], ['percent', 'Prozent']];
export const rolls = [
  ...STATUS_ROLL_MODES, ['savingThrowRollMode', 'Rettungswürfe'], ['save-attribute', 'Eine Attributsrettung'],
  ['skill', 'Eine Fertigkeit'], ['attribute', 'Eine Attributsprobe']
];
export const modes = [['advantage', 'Vorteil'], ['disadvantage', 'Nachteil']];
export const training = [['trained', 'Übung'], ['expertise', 'Expertise'], ['half', 'Halbe Übung']];
export const attributes = Object.entries(rules.attributes);
export const skills = Object.entries(rules.skills);
export const resources = [
  ['mana-focus', 'Mana'],
  ...COMBAT_ACTION_RESOURCE_DEFINITIONS.filter(({ id }) => !Object.hasOwn(rules.resources, id)).map(({ id, name }) => [id, name]),
  ...Object.entries(rules.resources).filter(([id]) => id)
];
export const conditions = [['', 'Eigener Zustand'], ...COMBAT_STATUS_PRESETS.map(({ id, name }) => [id, name])];
export const conditionRule = id => COMBAT_STATUS_PRESETS.find(item => item.id === id);
export const damageTypes = [
  'physisch', 'Hieb', 'Stich', 'Wucht', 'Feuer', 'Kälte', 'Blitz', 'Donner', 'Schall', 'Gift', 'Säure',
  'Nekrotisch', 'Psychisch', 'Strahlend', 'Licht', 'Arkan', 'Magie', 'Force', 'Eis', 'Frost', 'Wasser', 'Wind', 'Erde'
].map(name => [name, name === 'physisch' ? 'Physisch' : name]);
export const responses = [['resistant', 'Resistenz'], ['vulnerable', 'Anfälligkeit'], ['immune', 'Immunität']];
export const scopes = [['any', 'Jede Quelle'], ['magical', 'Nur magisch'], ['nonmagical', 'Nur nichtmagisch']];
export const movements = [['move', 'Bewegen'], ['push', 'Wegstoßen'], ['pull', 'Heranziehen']];
export const guards = [['reduce', 'Schaden verringern'], ['deflect', 'Treffer ablenken']];
export const interruptions = [['action', 'Handlung'], ['concentration', 'Konzentration'], ['channeling', 'Kanalisierung'], ['other', 'Anderer Vorgang']];
export const labelOf = (options, key) => options.find(([id]) => id === key)?.[1] ?? key;
