import { inferInventoryUseMode } from '../inventory-use/inventory-use-model.js';
import { inventoryValuation, formatInventoryPrice } from './character-inventory-valuation.js';
import { describeEquipmentDamageProtection } from '../character-equipment/equipment-damage-protection.js';
import { normalizeEquipmentPassiveEffects } from '../character-equipment/equipment-passive-effects.js';
import { balanceArmorInventoryItem } from '../character-equipment/equipment-armor-rules.js';
import { materializeInventoryItem } from '../item-definitions/item-definition-resolver.js';
import { inventoryDocument } from '../inventory-documents/document-item-model.js';

const signed = value => Number(value) ? `${Number(value) > 0 ? '+' : '−'}${Math.abs(Number(value))}` : '';
const dice = value => String(value || '').replace(/d/gi, 'W');

export function inventoryCardKind(item = {}) {
  item = materializeInventoryItem(item);
  if (inventoryDocument(item)) return 'document';
  if (item.creatureId || ['pferde', 'vieh'].includes(item.registerCategory)) return 'companion';
  if (item.combatDefinition?.kind === 'weapon' || item.category === 'weapon') return 'weapon';
  if (item.combatDefinition?.kind === 'armor' || item.category === 'armor') return 'armor';
  if (inferInventoryUseMode(item) === 'consume') return 'consumable';
  if (item.registerCategory === 'arkanes' || /artefakt|reliquie|arkan/i.test(`${item.type} ${item.category}`)) return 'artifact';
  if (item.category === 'documents') return 'document';
  return 'equipment';
}

function inventoryCardRows(item, rules) {
  const ruleLabels = new Set(rules.map(row => row.label.toLocaleLowerCase('de')));
  const info = (item.infoRows || []).filter(row => !ruleLabels.has(String(row.label).toLocaleLowerCase('de'))
    && !/^(?:Status|Wert|Preis|Handelspreis|Handelswert)$/i.test(row.label));
  const isEffect = row => /effekt|wirkung|qualität|verbesserung/i.test(row.label);
  const primary = [
    ...rules,
    ...(item.mechanicsStatus === 'provisional' ? [{ label: 'Regelstand', value: 'Vorläufige Standardwerte' }] : [])
  ];
  const price = { label: 'Handelspreis / Stück', value: formatInventoryPrice(inventoryValuation(item)) };
  const note = item.valuationNote ? [{ label: 'Preisgrundlage', value: item.valuationNote }] : [];
  const paid = item.purchase?.unitCopper;
  const purchase = paid == null ? [] : [{ label: 'Gezahlter Kaufpreis', value: formatInventoryPrice({ minCopper: paid, maxCopper: paid }) }];
  const stock = [
    ...(item.weight && item.weight !== 'Noch festlegen' ? [{ label: 'Gewicht', value: item.weight }] : []),
    { label: 'Bestand', value: `${item.quantity ?? 1} Stück` }
  ];
  // Keep the original row order for compact readers. The sheet has dedicated
  // sections for price notes and effects and must only show them once.
  return {
    rows: [...primary, price, ...note, ...purchase, ...info, ...stock],
    facts: [...primary, ...info.filter(row => !isEffect(row)), ...stock, price, ...purchase],
    price: price.value, valuationNote: item.valuationNote, effects: info.filter(isEffect)
  };
}

export function inventoryCardModel(item = {}) {
  item = balanceArmorInventoryItem(materializeInventoryItem(item));
  const kind = inventoryCardKind(item);
  const labels = { weapon: ['Waffe', '⚔'], armor: ['Rüstung', '◇'], consumable: ['Verbrauchsgut', '⚗'],
    artifact: ['Artefakt', '✧'], document: ['Dokument', '▤'], equipment: ['Ausrüstung', '⚒'], companion: ['Gefährte', '♞'] };
  const definition = item.combatDefinition || {};
  const rules = [];
  const actions = [];
  if (kind === 'weapon') {
    if (definition.damageFormula) rules.push({ label: 'Schaden', value: `${dice(definition.damageFormula)}${signed(definition.damageBonus)} ${definition.damageType || ''}`.trim() });
    if (definition.versatileDamageFormula) rules.push({ label: 'Zweihändig', value: `${dice(definition.versatileDamageFormula)}${signed(definition.damageBonus)}` });
    if (Number(definition.attackBonus)) rules.push({ label: 'Trefferbonus', value: signed(definition.attackBonus) });
    actions.push({ name: 'Angreifen', description: [definition.range || 'Nahkampf', definition.properties].filter(Boolean).join(' · ') });
  } else if (kind === 'armor') {
    if (definition.baseArmorClass != null) rules.push({ label: 'Rüstungsklasse', value: `${definition.baseArmorClass}${signed(definition.armorClassBonus)} RK` });
    else if (Number(definition.armorClassBonus)) rules.push({ label: 'Rüstungsbonus', value: `${signed(definition.armorClassBonus)} RK` });
    if (definition.armorCategory === 'medium') rules.push({ label: 'Rüstungsroutine', value: 'GES bis +2; ab Stufe 10 bis +4, ab Stufe 16 unbegrenzt' });
    else if (definition.armorCategory === 'light') rules.push({ label: 'Rüstungsroutine', value: 'Voller GES-Bonus ab Stufe 1' });
    else if (definition.armorCategory === 'heavy') rules.push({ label: 'Rüstungsroutine', value: 'Kein GES-Bonus' });
    else if (definition.dexterityUnlockLevel) rules.push({ label: 'Rüstungsroutine', value: `Geschicklichkeit ab Stufe ${definition.dexterityUnlockLevel}` });
    actions.push({ name: 'Anlegen', description: definition.properties || 'Schutz wirkt, solange die Rüstung getragen wird.' });
  } else if (kind === 'document' && inventoryDocument(item)) {
    actions.push({ name: 'Dokument lesen', description: 'Öffnet das Dokument aus der Werkstatt. Das Exemplar bleibt im Inventar.' });
  } else {
    actions.push({ name: kind === 'consumable' ? 'Verbrauchen' : 'Benutzen', description: kind === 'consumable'
      ? 'Im Abschnitt „Konsumieren“ einsetzen. Der Bestand wird beim Eintragen abgezogen.'
      : 'Im Abschnitt „Interagieren“ benutzen. Der Gegenstand bleibt erhalten.' });
  }
  const { rows, facts, price, valuationNote, effects } = inventoryCardRows(item, rules);
  effects.push(...normalizeEquipmentPassiveEffects(item.passiveEffects).map(effect => ({ label: effect.name, featured: true,
    value: `${effect.amount} weniger magischer Schaden ${effect.activation === 'equipped' ? 'bei angelegtem Gegenstand' : 'solange im Besitz'}.` })));
  const protection = describeEquipmentDamageProtection(definition.damageProtection);
  if (protection) effects.push({ label: definition.damageProtection.name || 'Rüstungsschutz', value: protection, featured: true });
  const saveLabels = { poison: 'Gift', fear: 'Furcht', prone: 'Niederwerfen', 'forced-movement': 'erzwungene Bewegung' };
  effects.push(...(definition.mechanics?.saveModifiers || []).filter(m => saveLabels[m.kind] && m.bonus)
    .map(m => ({ label: 'Widerstand', value: `${signed(m.bonus)} auf Rettungswürfe gegen ${saveLabels[m.kind]}, solange angelegt.` })));
  effects.push(...(definition.triggerRules || []).filter(rule => rule.enabled !== false && rule.description)
    .map(rule => ({ label: rule.name || 'Ausrüstungseffekt', value: rule.description, featured: true, ruleId: rule.id })));
  return { kind, label: labels[kind][0], symbol: labels[kind][1], rows, facts, actions, effects,
    price, valuationNote, primaryFactCount: rules.length, equipped: Boolean(item.equipped),
    status: item.equipped ? (kind === 'armor' ? 'Angelegt' : 'Ausgerüstet') : 'Im Inventar',
    description: item.flavorText || item.description || 'Zu diesem Gegenstand ist noch keine Beschreibung hinterlegt.' };
}
