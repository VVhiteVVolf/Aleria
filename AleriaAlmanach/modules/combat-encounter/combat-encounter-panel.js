import { fieldButtons } from '../battlefield/field-encounter.js';
import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';
import { ENCOUNTER_STATUS_LABELS } from '../combat/combat-encounter-outcome.js';
import { escapeCombatHtml as escape } from '../combat/ui/combat-presentation-markup.js';
import { encounterIcon } from './combat-encounter-roster.js';

export function renderEncounterActions(encounter, threadId) {
  const trigger = (operation, motif, label) => `<button type="button" data-combat-encounter-action="open"
    data-operation="${operation}" data-thread-id="${escape(threadId)}" data-encounter-id="${escape(encounter.encounterId)}"
    title="${label}" aria-label="${label}">${encounterIcon(motif)}<span>${label}</span></button>`;
  return `<div class="combat-encounter-actions">
    ${trigger('add', 'partei', 'Beteiligte verwalten')}
    ${trigger('end', 'abschluss', 'Kampf abschließen')}
  </div>`;
}

// Owns only its adjacent panel. The comments renderer supplies the current host
// and complete timeline, independently of comment pagination.
export function renderActiveEncounterPanel(scroll, threadId, comments) {
  if (!scroll?.parentElement) return;
  let panel = scroll.previousElementSibling?.matches('[data-combat-encounter-panel]') ? scroll.previousElementSibling : null;
  const encounter = getActiveCombatEncounter(comments);
  const buttons = fieldButtons(comments, encounter, threadId);
  if (!encounter && !buttons) { panel?.remove(); return; }
  if (!panel) {
    panel = document.createElement('section');
    panel.dataset.combatEncounterPanel = '';
    panel.className = 'combat-encounter-active-panel';
    scroll.before(panel);
  }
  panel.setAttribute('aria-label', encounter ? 'Laufender Kampf' : 'Kampfkarte');
  if (!encounter) {
    panel.dataset.encounterId = '';
    panel.innerHTML = buttons;
    return;
  }
  const roster = [...encounter.participants.values()].map(participant => `${participant.name}${participant.godMode ? ' · GOD-Modus' : ''}: ${ENCOUNTER_STATUS_LABELS[participant.status] || participant.status}`).join(' · ');
  const expanded = panel.dataset.encounterId === encounter.encounterId && panel.querySelector('details')?.open;
  panel.dataset.encounterId = encounter.encounterId;
  panel.innerHTML = `<details${expanded ? ' open' : ''}>
    <summary>${encounterIcon('auftakt')}<span><small>Laufender Kampf · ${encounter.participants.size}</small>
      <strong>${escape(encounter.title)}</strong></span></summary>
    <p>${escape(roster)}</p>
  </details>${buttons}${renderEncounterActions(encounter, threadId)}`;
}
