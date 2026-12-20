import { describeEncounterOutcome, ENCOUNTER_REASON_LABELS } from '../combat/combat-encounter-outcome.js';
import { reconcileEncounterSummaryMetrics } from '../combat/combat-encounter-summary.js';
import { escapeCombatHtml as escape } from '../combat/ui/combat-presentation-markup.js';
import { renderCombatStatIcon } from '../combat/ui/combat-presentation-icons.js?v=20261215-combat-icons-v1';
import { encounterIcon, renderRoster } from './combat-encounter-roster.js';
import { renderEncounterLedger, renderPartyTotals } from './combat-encounter-ledger.js';
import { renderEncounterComparison } from './combat-encounter-comparison.js';

export { escape as escapeEncounterMarkup };

function renderResult(event, summary, preview) {
  const motif = { victory: 'sieg', draw: 'gleichstand', aborted: 'abbruch' }[event.outcome] || 'abschluss';
  const reason = ENCOUNTER_REASON_LABELS[event.endReason];
  const outcome = preview && !event.outcome ? 'Ergebnis noch offen' : describeEncounterOutcome(event);
  const total = summary?.participants.reduce((sum, item) => sum + item.damage, 0);
  return `<div class="encounter-outcome">
    <div class="encounter-verdict">${encounterIcon(motif)}
      <div><h3>${preview ? 'Vorschau · ' : ''}${escape(outcome)}</h3>
      ${reason && event.outcome ? `<span>${escape(reason)}</span>` : ''}</div>
    </div>
    ${summary ? `<div class="encounter-totals">
      <span>${encounterIcon('handlungen')}<b>${escape(summary.actionCount)}</b>${summary.actionCount === 1 ? 'Handlung' : 'Handlungen'}</span>
      ${summary.participants.length ? `<span title="Verursachter Schaden der erfassten Figuren">${renderCombatStatIcon('damage')}<b>${escape(total)}</b>Schaden</span>` : ''}
    </div>` : ''}
  </div>`;
}

function renderHighlights(highlights = []) {
  if (!highlights.length) return '';
  const lines = highlights.map(item => {
    const defeat = item.type === 'defeat';
    return `<li>${defeat ? encounterIcon('niederlage') : renderCombatStatIcon('attack')}
      <span><b>${defeat ? 'Kampfunfähigkeit' : 'Kritischer Treffer'}</b>
      ${escape(item.actorName)} · ${escape(item.actionName)}${item.targetName ? ` gegen ${escape(item.targetName)}` : ''}</span></li>`;
  });
  return `<details class="encounter-fold" data-encounter-section="moments"><summary>${encounterIcon('momente')} Besondere Momente · ${lines.length}</summary>
    <ol class="encounter-moments">${lines.join('')}</ol></details>`;
}

function renderChallenge(effects) {
  if (!effects) return '';
  const values = [['Versuche', effects.attempts], ['Wirkungen', effects.effects], ['Schaden', effects.damage],
    ['Heilung', effects.healing], ['Temporäre TP', effects.temporaryHitPoints]];
  return `<div class="encounter-challenges"><strong>${encounterIcon('herausforderung')} Herausforderungen</strong>
    ${values.map(([label, amount]) => `<span>${label} <b>${escape(amount)}</b></span>`).join('')}</div>`;
}

function renderAwards({ total = 0, awards = [] } = {}, preview) {
  const label = awards.length
    ? `${escape(total)} EP ${preview ? 'vorgesehen' : 'aus dem Sieg'}`
    : preview ? 'Keine EP vorgesehen' : 'Es wurden keine EP vergeben.';
  const lines = awards.map(award => `<li><b>${escape(award.name)}</b>
    <span>+${escape(award.experience)} EP · ${escape(award.beforeExperience)} → ${escape(award.afterExperience)}${award.levelUpAvailable ? ` · Stufe ${escape(award.availableLevel)} verfügbar` : ''}</span></li>`);
  return `<div class="combat-encounter-awards"><strong>${encounterIcon('erfahrung')}${label}</strong>
    ${lines.length ? `<ul>${lines.join('')}</ul>` : ''}</div>`;
}

export function renderEncounterSummary(event, { preview = false, comments = [] } = {}) {
  const summary = reconcileEncounterSummaryMetrics(event, comments);
  const metrics = summary?.participants || [];
  // Legacy encounters may lack the summary or individual rows. Never turn absent evidence into a zero.
  const recorded = new Set(metrics.map(item => item.actorId));
  const others = (event.participants || []).filter(person => !recorded.has(person.actorId));
  return `<section class="combat-encounter-summary" aria-label="${preview ? 'Vorschau des Fazits' : 'Kampffazit'}">
    ${renderResult(event, summary, preview)}
    ${renderEncounterLedger(metrics, event)}
    ${renderRoster(others, 'end')}
    ${renderChallenge(summary?.challengeEffects)}
    ${renderPartyTotals(metrics, event.participants)}
    ${renderHighlights(summary?.highlights)}
    ${renderEncounterComparison(metrics)}
    ${renderAwards(event.experience, preview)}
    <p class="combat-encounter-summary-note">Kampfgebundene Zustände, Konzentration und Kanalisierung enden. TP und verbrauchte Ressourcen werden nicht aufgefüllt.</p>
  </section>`;
}
