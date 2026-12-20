import { escapeCombatHtml as escape } from './combat-presentation-markup.js';
import { getCombatResourceIconPresentation } from '../combat-resource-icons.js?v=20261218-oekonomie-v1';
import { renderSpellGradeSeal } from '../../combat-sheet/spell-grade-seal.js';

// Kosten und gespeicherte Änderungen haben eine eigene ID neben der Ressourcenkennung.
export function renderCombatCostSign(cost) {
  return renderCombatResourceSign({ id: cost.resourceId || cost.id, name: cost.name });
}

// Die Beschriftung gehört zur umgebenden Kostenzeile. Der Ersatz ist nur
// sichtbar, wenn kein Bild vorliegt oder die Ansicht ein defektes entfernt.
export function renderCombatResourceSign(resource, className = '', icon = getCombatResourceIconPresentation(resource)) {
  const sign = 'spellLevel' in icon ? renderSpellGradeSeal(icon.spellLevel)
    : `<b>${escape(icon.fallback)}</b>${icon.source ? `<img src="${escape(icon.source)}" alt="" decoding="async" data-combat-picker-image>` : ''}`;
  return `<span class="${escape(className)}" data-combat-resource-sign="${escape(icon.kind)}" aria-hidden="true">${sign}</span>`;
}
