import { getCombatProfileSummary, renderCombatProfileResource } from '../combat-status/combat-profile-summary-view.js?v=20261218-oekonomie-v1';
import { renderCombatArsenalSummary } from '../combat-status/combat-profile-actions-view.js?v=20261221-kampfleiste-v1';
import { renderCombatProfileAttributes, renderCombatProfileTraits } from '../combat-status/combat-profile-details-view.js';
import { escapeCombatMarkup as e, formatCombatModifier as signed, renderCombatCondition, renderCombatIcon, safeCombatImage } from '../combat-status/combat-status-view.js';
import { getCombatConditionIconSource } from '../combat-status/combat-condition-icons.js?v=20261218-oekonomie-v1';
import { getVoluntaryCombatActionBlock } from '../combat/combat-action-permission.js';
import { summarizeRuleEffects } from '../combat/ui/combat-rule-presentation.js';

export { escapeCombatMarkup, safeCombatImage } from '../combat-status/combat-status-view.js';

const actionOrder = ['action', 'bonus-action', 'reaction', 'inspiration', 'special-action'];
const voluntaryIds = new Set(['action', 'bonus-action', 'reaction', 'special-action', 'aura-focus']);

function renderIdentity(profile, name, summary, options) {
  const portrait = safeCombatImage(options.portrait) || safeCombatImage(profile.portrait);
  const initials = String(name).trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toLocaleUpperCase('de');
  const label = profile.creatureSpecies || profile.identity?.archetype;
  const level = (Number(profile.progression?.level) || Number(profile.effectiveLevel) || 1) + (Number(profile.progression?.specialLevels) || 0);
  const context = options.contextLabel || (options.historical ? 'Vor diesem Beitrag' : 'Aktueller Szenenstand');
  return `<div class="comment-combat-card-avatar" aria-hidden="true"><span>${e(initials || '?')}</span>
      ${portrait ? `<img src="${e(portrait)}" alt="" data-combat-avatar decoding="async">` : ''}</div>
    <div class="comment-combat-card-name">
      <h3>${e(name)}</h3>
      <p>Stufe ${e(level)}${label ? ` · ${e(label)}` : ''} · ${e(context)}${summary.incapacitated ? ' · <strong>Kampfunfähig</strong>' : ''}</p>
    </div>`;
}

function renderLife({ maximum, current, temporary }) {
  return `<div class="comment-combat-card-hp">
    <div>Lebenspunkte <b>${e(current)}/${e(maximum)}</b></div>
    <meter min="0" max="${e(maximum || 1)}" value="${e(current)}" aria-label="Lebenspunkte"></meter>
    ${temporary ? `<em>+${e(temporary)} temporär</em>` : ''}
  </div>`;
}

function renderStats(profile, { attackModifier, damageModifier, held, weapon }) {
  const weaponArt = safeCombatImage(weapon.icon) || safeCombatImage(weapon.image) || './public/assets/combat-encounter/handlungen-v1.webp';
  const damage = [weapon.damageFormula, damageModifier ? signed(damageModifier) : ''].filter(Boolean).join(' ');
  const stats = [
    ['RK', profile.totalDefense ?? '–', './public/assets/combat-arsenal-icons/shield.png'],
    ['Angriff', held.length ? signed(attackModifier) : '–', './public/assets/combat-encounter/auftakt-v1.webp'],
    ['Initiative', signed(profile.initiative), './public/assets/topic-board/sanduhr-v1.webp'],
    ['Bewegung', `${profile.movement ?? profile.combat?.movement ?? 0} m`, './public/assets/combat-encounter/abgang-v1.webp'],
    [weapon.name || 'Keine Waffe', damage || '–', weaponArt]
  ];
  return `<dl class="comment-combat-card-stats" aria-label="Kampfwerte">${stats.map(([label, value, icon]) =>
    `<div><dt>${renderCombatIcon(icon)}<span>${e(label)}</span></dt><dd><b>${e(value)}</b></dd></div>`).join('')}</dl>`;
}

function renderResources(profile, { mainResources, otherResources, spellSlots, abilities }, wide) {
  const conditions = [...(profile.conditions || []), ...(profile.temporaryConditions || [])];
  const actionsBlocked = getVoluntaryCombatActionBlock({ ...profile, conditions, profileActionKind: '' });
  const blocked = new Set(conditions.filter(condition => condition.active !== false).map(condition => condition.blockedResource));
  const pools = (items, listClass = 'comment-combat-profile-resources') => items.length ? `<ul class="${listClass}">${items.map(resource =>
    renderCombatProfileResource(resource, { blocked: blocked.has(resource.id)
      || Boolean(actionsBlocked && voluntaryIds.has(resource.id)) })).join('')}</ul>` : '';
  const actions = actionOrder.map(id => mainResources.find(resource => resource.id === id)).filter(Boolean);
  const focus = mainResources.filter(resource => !actionOrder.includes(resource.id));
  const more = wide ? [
    ['resources', 'Weitere Vorräte', otherResources],
    ['spell-slots', 'Zauberplätze', spellSlots],
    ['abilities', 'Begrenzte Fähigkeiten', abilities.map(a => ({ ...a, current: a.usesCurrent, maximum: a.usesMaximum }))]
  ].filter(([, , items]) => items.length).map(([key, title, items]) =>
    `<details data-profile-details-key="${key}"><summary>${title} (${items.length})</summary>${pools(items)}</details>`).join('') : '';
  if (!mainResources.length && !more) return '';
  return `<section class="comment-combat-card-economy">
    <h4>Aktionsökonomie</h4>
    ${pools(actions, 'comment-combat-card-actions')}${pools(focus)}${more}
  </section>`;
}

function renderEffects(profile, { temporaryConditions, permanentConditions }, { canManage, wide }) {
  const channel = profile.channeling;
  const concentration = profile.concentration;
  const focus = [concentration && ['concentration', `Konzentration · ${concentration.name || concentration.actionName || 'Aktiv'}`],
    channel && ['channeling', `Kanalisierung · ${channel.actionName || channel.name || 'Aktiv'}${channel.requiredComments ? ` · ${channel.progress || 0}/${channel.requiredComments} Beiträge` : ''}`]]
    .filter(Boolean).map(([id, label]) => `<p class="comment-combat-profile-focus">${renderCombatIcon(getCombatConditionIconSource({ presetId: id }), '◆')} ${e(label)}</p>`).join('');
  return `<section class="comment-combat-card-effects">
    <div class="comment-combat-card-status"><h4>Szenenzustände <span>${temporaryConditions.length}</span></h4>
      ${canManage ? '<button type="button" data-action="add-comment-combat-condition">Hinzufügen</button>' : ''}</div>
    ${focus}
    ${temporaryConditions.length ? `<ul class="comment-combat-conditions">${temporaryConditions.map(condition => renderCombatCondition(condition, {
      temporary: true, removable: canManage && !condition.encounterAura && !condition.restraint
    })).join('')}</ul>` : ''}
    ${wide && permanentConditions.length ? `<details data-profile-details-key="permanent"><summary>Dauerhafte Zustände (${permanentConditions.length})</summary><ul class="comment-combat-conditions">${permanentConditions.map(condition => renderCombatCondition(condition, { diamond: true })).join('')}</ul></details>` : ''}
  </section>`;
}

function renderExtendedProfile(profile, summary) {
  const { held, shield, mountLabel, activeProtection, protectionSources, documentation } = summary;
  const equipment = [profile.armor?.name && ['Rüstung', profile.armor.name], held[1] && ['Zweite Hand', held[1].name],
    shield && ['Schild', shield.name], mountLabel && ['Reitsitz', mountLabel],
    profile.droppedWeapons?.length && ['Entwaffnet', profile.droppedWeapons.map(entry => entry.item?.name || entry.weaponName || 'Waffe').join(', ')],
    activeProtection && ['Magischer Schutz', `−${activeProtection} Schaden · ${protectionSources.join(', ')}`]]
    .filter(Boolean).map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('');
  const limitedRules = (documentation.limitedRules || []).map(rule => `<li class="comment-combat-condition"><div><strong>${e(rule.name)}</strong>
    <small>${e(rule.source)} · ${e(rule.period)} · ${rule.spent ? 'verbraucht' : 'verfügbar'}</small><small>${e(summarizeRuleEffects(rule.effects))}</small></div></li>`).join('');
  const activity = (documentation.activity || []).map(entry => `<li><strong>${e(entry.name)}</strong>${entry.actorName ? `<small>${e(entry.actorName)}</small>` : ''}
    ${entry.details?.length ? `<small>${entry.details.map(e).join(' · ')}</small>` : ''}</li>`).join('');
  const menus = renderCombatArsenalSummary(profile, { arsenalLabel: 'Arsenal' }) + renderCombatProfileAttributes(profile);
  const traits = renderCombatProfileTraits(profile);
  return `${equipment ? `<dl class="comment-combat-card-equipment" aria-label="Ausrüstung">${equipment}</dl>` : ''}
    ${menus ? `<div class="comment-combat-card-menus">${menus}</div>` : ''}
    ${traits}
    ${limitedRules ? `<details data-profile-details-key="item-rules"><summary>Begrenzte Ausrüstungseffekte</summary><ul class="comment-combat-conditions">${limitedRules}</ul></details>` : ''}
    ${activity ? `<details data-profile-details-key="activity"><summary>Letzte bestätigte Vorgänge</summary><ol class="comment-combat-profile-activity">${activity}</ol></details>` : ''}`;
}

export function renderMiniCombatProfile(profile, displayName, options = {}) {
  const summary = getCombatProfileSummary(profile);
  const canManage = options.canManage && !options.historical;
  return `<div class="comment-combat-card">
    <div class="comment-combat-card-overview">
      ${renderIdentity(profile, displayName || profile.name || 'Figur', summary, options)}
      ${renderLife(summary)}
      ${renderStats(profile, summary)}
    </div>
    ${renderResources(profile, summary, options.wide)}
    ${renderEffects(profile, summary, { canManage, wide: options.wide })}
    ${options.wide ? renderExtendedProfile(profile, summary) : ''}
    ${canManage ? `<footer class="comment-combat-card-footer"><span>${options.encounter ? 'Kampfphase läuft' : 'Szenenwerte'}</span>
      <button type="button" data-action="reset-comment-combat-profile" ${options.encounter ? 'disabled title="Erst nach Ende der Kampfphase verfügbar"' : ''}>Zurücksetzen</button></footer>` : ''}
  </div>`;
}
