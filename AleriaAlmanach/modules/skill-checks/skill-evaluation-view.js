import { renderChallengeManeuverReceipts, formatChallengeStandaloneRewards } from '../herausforderung/herausforderung-maneuver-receipts-view.js?v=20261218-oekonomie-v1';
import { getChallengeNarration, isChallengeResolution } from '../herausforderung/herausforderung-narration.js';
import { renderSkillRecordedRoll } from './skill-attempt-view.js?v=20261016-check-policy-v1';
import { describeSkillSaveContext } from './skill-save-context-view.js';
import { isSuccessfulSkillOutcome } from './skill-check-model.js?v=20261016-guided-checks-v1';

const outcomes = new Map([
  ['success', ['pass', 'Erfolg']],
  ['critical-success', ['critical', 'Kritischer Erfolg']],
  ['failure', ['fail', 'Fehlschlag']],
  ['critical-failure', ['fumble', 'Kritischer Fehlschlag']],
  ['kritischer-erfolg', ['critical', 'Kritischer Erfolg']],
  ['erfolg', ['pass', 'Erfolg']],
  ['knapp', ['fail', 'Knappes Scheitern']],
  ['deutlich', ['fail', 'Deutliches Scheitern']]
]);

function outcomeHeading(resolution, escapeHtml) {
  const [icon, label] = outcomes.get(resolution.herausforderungTier) || outcomes.get(resolution.outcome) || outcomes.get('failure');
  return `<div class="skill-evaluation-heading">
    <img alt="" width="42" height="42" src="./public/assets/combat-arsenal-icons/check-${icon}.webp">
    <div><span>Probenauswertung</span><strong>${escapeHtml(resolution.herausforderungLabel || label)}</strong></div>
    <b>${escapeHtml(resolution.skillName)}</b>
  </div>`;
}

function renderValues(resolution, escapeHtml) {
  const roll = renderSkillRecordedRoll(resolution);
  const modifiers = [
    ['Bogen', resolution.profileModifier],
    ['Frei', resolution.customModifier],
    ['Lösung', resolution.affinityModifier],
    ['Regeln', resolution.ruleModifier]
  ].filter(([label, value]) => label === 'Bogen' || Number(value))
   .map(([label, value]) => `${label} ${value == null ? '–' : (Number(value) >= 0 ? '+' : '') + escapeHtml(value)}`);
  return `<dl class="skill-evaluation-values">
    ${roll ? `<div><dt>Wurf</dt><dd>${roll}</dd></div>` : ''}
    <div><dt>Modifikatoren</dt><dd>${modifiers.join(' · ')}</dd></div>
    <div><dt>Gesamt</dt><dd>${escapeHtml(resolution.total ?? '–')}</dd></div>
    <div><dt>Schwierigkeit</dt><dd>SG ${escapeHtml(resolution.difficulty ?? '–')}</dd></div>
  </dl>`;
}

function renderEffects(resolution, escapeHtml) {
  const rewardReceipt = formatChallengeStandaloneRewards(resolution.herausforderungReward, resolution.herausforderungCombatResults);
  const challengeModifier = Number(resolution.challengeModifier || 0);
  const save = describeSkillSaveContext(resolution);
  const ruleLedger = (Array.isArray(resolution.ruleApplications) ? resolution.ruleApplications : []).map(rule => (
    `<span class="skill-rule-ledger"><b>${escapeHtml(rule.sourceActorName || 'Regelquelle')} · ${escapeHtml(rule.ruleName)}</b><small>${escapeHtml(rule.before?.total ?? rule.before?.modifier ?? '')} → ${escapeHtml(rule.after?.total ?? rule.after?.modifier ?? '')}</small></span>`
  )).join('');
  const ruleCosts = (Array.isArray(resolution.ruleResourceSnapshots) ? resolution.ruleResourceSnapshots : []).flatMap(snapshot => (snapshot.changes || []).map(change => `<span>${escapeHtml(snapshot.sourceActorName || 'Unterstützung')} · ${escapeHtml(change.name || 'Ressource')}: <b>${escapeHtml(change.before)} → ${escapeHtml(change.after)}</b></span>`)).join('');
  const abilityCosts = (Array.isArray(resolution.ruleAbilitySnapshots) ? resolution.ruleAbilitySnapshots : []).map(snapshot => `<span>${escapeHtml(snapshot.change?.name || 'Fähigkeit')}: <b>${escapeHtml(snapshot.change?.before ?? '')} → ${escapeHtml(snapshot.change?.after ?? '')}</b> Nutzungen</span>`).join('');
  const opposedDefense = resolution.opposedDefense
    ? `<span>Gegenprobe: <b>${escapeHtml(resolution.opposedDefense.actorName)} · passive ${escapeHtml(resolution.opposedDefense.skillName)} ${escapeHtml(resolution.opposedDefense.passiveTotal)}</b></span>`
    : '';
  const effects = [
    save && `<span>${escapeHtml(save)}</span>`,
    opposedDefense,
    challengeModifier ? `<span>Ansatz-Malus: <b>${escapeHtml(challengeModifier)}</b> · ${escapeHtml(resolution.challengeModifierReason || 'Vom Ersteller festgelegt')}</span>` : '',
    ruleLedger, ruleCosts, abilityCosts,
    rewardReceipt && `<span class="skill-reward-receipt">${isSuccessfulSkillOutcome(resolution.outcome) ? 'Belohnung' : 'Folgen'}: <b>${escapeHtml(rewardReceipt)}</b></span>`
  ].filter(Boolean);
  return effects.length ? `<div class="skill-evaluation-mechanics">${effects.join('')}</div>` : '';
}

export function renderSkillEvaluation(source, escapeHtml) {
  const resolution = source?.skillResolution || source?.resolution;
  if (!resolution?.resolutionId) return '';
  const sourceLabel = resolution.narration?.source === 'aleria-gpt' ? 'AleriaGPT-Auswertung' : 'Systemauswertung · ohne KI';
  const challenge = isChallengeResolution(resolution);
  const narrative = challenge ? getChallengeNarration(resolution) : resolution.narration?.text;
  return `
    <aside class="skill-evaluation${challenge ? ' is-challenge' : ''}" data-state="${escapeHtml(resolution.herausforderungTier || resolution.outcome || 'failure')}" aria-label="Fertigkeitsauswertung">
      ${outcomeHeading(resolution, escapeHtml)}
      ${resolution.animalSpeechAdvantage ? '<div class="skill-animal-speech-note">Tiersprache · Vorteil auf Mit Tieren umgehen</div>' : ''}
      ${narrative ? `<p>${escapeHtml(narrative)}</p>` : ''}
      ${challenge ? '<details class="skill-evaluation-details"><summary>Wurf &amp; Auswirkungen ansehen</summary>' : ''}
      ${renderValues(resolution, escapeHtml)}
      ${renderEffects(resolution, escapeHtml)}
      ${renderChallengeManeuverReceipts(resolution.herausforderungCombatResults)}
      <div class="skill-evaluation-source">${escapeHtml(sourceLabel)}</div>
      ${challenge ? '</details>' : ''}
    </aside>`;
}
