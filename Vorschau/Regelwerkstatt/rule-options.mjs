import { COMBAT_ACTIVATION_TYPES, COMBAT_ACTION_RESOURCE_DEFINITIONS } from '../../AleriaAlmanach/modules/combat/combat-action-economy.js';
import { getRollModeLabel } from '../../AleriaAlmanach/modules/combat/combat-roll-mode.js';
import { ATTRIBUTE_ICON_DEFINITIONS } from '../../AleriaAlmanach/modules/skill-checks/attribute-icon-registry.js';
import { SKILL_DEFINITIONS } from '../../AleriaAlmanach/modules/skill-checks/skill-definitions.js';

// Use the lightweight registries so editing a draft does not load complete character profiles.
export const attributes = Object.fromEntries(ATTRIBUTE_ICON_DEFINITIONS.map(({ id, name }) => [id, name]));
export const skills = Object.fromEntries(SKILL_DEFINITIONS.map(({ id, label, attributeKey }) =>
  [id, `${label} (${attributes[attributeKey]})`]));
export const checks = { ...attributes, ...skills };
export const rollModes = Object.fromEntries(['normal', 'advantage', 'disadvantage'].map(id => [id, getRollModeLabel(id)]));
export const actions = { ...Object.fromEntries(COMBAT_ACTIVATION_TYPES.map(({ id, label }) => [id, label])), free: 'Freie Handlung' };
export const extraActions = COMBAT_ACTIVATION_TYPES.filter(item => item.resourceId).map(({ id, label }) => ({
  key: id.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), id, label,
  persistent: COMBAT_ACTION_RESOURCE_DEFINITIONS.find(resource => resource.id === id).scope === 'persistent'
}));
export const resolutions = {
  automatic: 'Automatisch · ohne Wurf', 'weapon-attack': 'Angriff gegen Rüstungsklasse',
  'spell-attack': 'Zauberangriff gegen Rüstungsklasse', 'saving-throw': 'Rettungswurf des Ziels',
  attribute: 'Attributsprobe', skill: 'Fertigkeitsprobe', opposed: 'Vergleichende Probe', manual: 'Eigene Auswertung'
};
export const recoveries = {
  none: 'Keine Erneuerung', comment: 'Je Beitrag', scene: 'Je Szene', combat: 'Je Kampf', day: 'Je Tag',
  'short-rest': 'Nach kurzer Rast', 'long-rest': 'Nach langer Rast', manual: 'Manuell'
};
export const resources = {
  '': 'Keine zusätzlichen Kosten', 'aura-focus': 'Aura-Fokuspunkte', focus: 'Fokus',
  'pact-points': 'Paktpunkte', 'celestial-points': 'Celestiale Punkte', 'infernal-points': 'Infernale Punkte',
  hp: 'Trefferpunkte', 'technique-use': 'Techniknutzungen', custom: 'Eigene Ressource'
};
export const phases = {
  '': 'Kein festes Ereignis', 'pre-roll': 'Vor dem Wurf', 'post-roll': 'Nach dem Wurf',
  'pre-secondary-save': 'Vor der Folgerettung', 'post-secondary-save': 'Nach der Folgerettung',
  'post-hit': 'Nach Treffer', 'pre-damage': 'Vor Schaden', 'pre-hit-damage': 'Vor Trefferschaden',
  'on-damaged': 'Bei erlittenem Schaden', 'post-damage': 'Nach Schaden', 'on-heal': 'Bei Heilung',
  'on-condition-applied': 'Bei neuem Zustand', 'on-condition-removed': 'Beim Ende eines Zustands',
  'on-resource-spent': 'Bei Ressourcenverbrauch', 'on-defeat': 'Bei Niederlage',
  'on-concentration-check': 'Bei Konzentrationsprobe', 'on-channel-progress': 'Bei Kanalisierung',
  'on-combat-start': 'Zu Kampfbeginn', 'on-combat-end': 'Am Kampfende'
};
export const conditions = {
  always: 'Immer', 'would-hit': 'Droht zu treffen', 'would-miss': 'Droht zu verfehlen',
  'critical-hit': 'Kritischer Treffer', 'critical-failure': 'Kritischer Fehlschlag',
  'save-failed': 'Rettung misslungen', 'save-succeeded': 'Rettung gelungen'
};
export const outcomes = {
  none: 'Ergebnis bleibt bestehen', 'force-hit': 'Treffer erzwingen', 'force-miss': 'Verfehlen erzwingen',
  'force-critical-hit': 'Kritischen Treffer erzwingen', 'force-save-success': 'Rettung gelingt',
  'force-save-failure': 'Rettung misslingt', 'force-skill-success': 'Fertigkeit gelingt',
  'force-skill-failure': 'Fertigkeit misslingt'
};
export const frequencies = { always: 'Jedes Mal', comment: 'Einmal je Beitrag', scene: 'Einmal je Szene', day: 'Einmal je Tag' };
export const recipients = { actor: 'Handelnde Person', target: 'Ziel' };
export const relations = { any: 'Beliebig', self: 'Selbst', ally: 'Verbündet', enemy: 'Gegnerisch' };
export const spellDeliveries = { spell: 'Zauber', prayer: 'Gebet', song: 'Lied' };
export const deliveries = { ability: 'Fähigkeit', ...spellDeliveries, weapon: 'Kampftechnik' };
export const dcModes = {
  fixed: 'Fester SG', spell: 'Zauber-SG der Figur', attribute: 'Grundwert + Attributsmodifikator',
  weapon: 'Grundwert + Angriffsattribut der Technik'
};
export const attackAttributes = { '': 'Aus dem Profil', ...attributes };
export const followTriggers = { hit: 'Bei Treffer', miss: 'Bei Fehlschlag', always: 'Unabhängig vom Ergebnis' };
export const saveTimings = { hit: 'Nach Treffer', always: 'Auch bei Fehlschlag', 'after-sequence': 'Nach der Angriffsfolge' };
export const isAttack = r => ['weapon-attack', 'spell-attack'].includes(r.resolutionType);
export const hasSave = r => r.resolutionType === 'saving-throw' || (isAttack(r) && r.secondarySave === true);
export const needsDc = r => hasSave(r) || ['attribute', 'skill'].includes(r.resolutionType);
export const hasActionCost = r => !['free', 'passive'].includes(r.activationType);
export const activeActions = r => extraActions.filter(({ key, id }) =>
  hasActionCost(r) && (id === r.activationType || r[key] || (r.spendAllRegularActions && id !== 'special-action')));
