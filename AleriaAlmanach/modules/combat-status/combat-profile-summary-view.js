import { getCombatResourceIconPresentation } from '../combat/combat-resource-icons.js?v=20261218-oekonomie-v1';
import { renderSpellGradeSeal } from '../combat-sheet/spell-grade-seal.js';
import { renderCombatArsenalSummary } from './combat-profile-actions-view.js?v=20261218-oekonomie-v1';
import { renderCombatProfileAttributes, renderCombatProfileTraits } from './combat-profile-details-view.js';
import { getCombatWeaponLoadout } from '../combat/combat-weapon-loadout.js';
import { getDroppedCombatWeapon } from '../combat/combat-weapon-availability.js';
import { getCombatWeaponAttackValues } from '../combat/combat-weapon-attack-values.js';
import { getCombatMounts, getCombatSupportEquipment } from '../combat/combat-support-equipment.js';
import { getEquipmentPassiveDamageProtection } from '../character-equipment/equipment-passive-effects.js';
import { summarizeRuleEffects } from '../combat/ui/combat-rule-presentation.js';
import { getCombatConditionGroups } from './combat-status-model.js?v=20260906-effect-rolls-v1';
import { escapeCombatMarkup as e, formatCombatModifier as modifier, renderCombatIcon as image, renderCombatCondition as renderMiniProfileCondition } from '../combat-status/combat-status-view.js?v=20260906-effect-rolls-v1';
export { escapeCombatMarkup, safeCombatImage } from '../combat-status/combat-status-view.js?v=20260906-effect-rolls-v1';

export function renderCombatProfileResource(resource, { blocked = false } = {}) {
  const icon = getCombatResourceIconPresentation(resource);
  const sign = 'spellLevel' in icon ? renderSpellGradeSeal(icon.spellLevel) : image(icon.source, icon.fallback);
  return `<li class="${Number(resource.current) <= 0 ? 'is-depleted' : ''}${blocked ? ' is-blocked' : ''}" title="${e(resource.name)}${blocked ? ' · gesperrt' : ''}">
    ${sign}<span>${e(resource.name)}${blocked ? '<small>Gesperrt</small>' : ''}</span><b>${e(resource.current)}/${e(resource.maximum)}</b></li>`;
}
const renderResource = resource => renderCombatProfileResource(resource);

export function getCombatProfileSummary(profile) {
  const maximum = Math.max(0, Number(profile.maximumHitPoints) || 0);
  const current = Math.max(0, Number(profile.currentHitPoints ?? maximum) || 0);
  const temporary = Math.max(0, Number(profile.temporaryHitPoints) || 0);
  const incapacitated = current === 0 && profile.combat?.canActAtZeroHitPoints !== true;
  const slotIds = new Set(profile.magic?.slotResourceIds || []);
  const hasBalance = resource => resource.maximum > 0 || resource.current > 0;
  const isSlot = resource => slotIds.has(resource.id) || /^spell-slot-/.test(resource.id);
  const resources = (profile.resources || []).filter(resource => !isSlot(resource) && hasBalance(resource));
  const spellSlots = (profile.resources || []).filter(resource => isSlot(resource) && hasBalance(resource));
  const mainResourceIds = new Set(['action', 'bonus-action', 'reaction', 'special-action', 'aura-focus', 'inspiration', 'mana-focus', 'mana', 'focus', 'pact-points', 'celestial-points', 'infernal-points']);
  const mainResources = resources.filter(resource => mainResourceIds.has(resource.id));
  const otherResources = resources.filter(resource => !mainResourceIds.has(resource.id));
  const { temporary: temporaryConditions, permanent: permanentConditions } = getCombatConditionGroups(profile);
  const abilities = (profile.abilities || []).filter(ability => ability.active !== false && ability.usesMaximum > 0);
  const loadout = getCombatWeaponLoadout(profile);
  const right = loadout.right || profile.weapon;
  const held = [right, loadout.left].filter(entry => entry && !getDroppedCombatWeapon(profile, entry));
  const main = held[0];
  const selectedWeapon = main && profile.weapon?.id === main.id && !getDroppedCombatWeapon(profile, profile.weapon);
  const handValues = main && !selectedWeapon ? getCombatWeaponAttackValues(profile, main) : null;
  const weapon = selectedWeapon ? profile.weapon : main || {};
  const attackModifier = handValues?.attackModifier ?? profile.attackModifier;
  const damageModifier = main ? handValues?.damageModifier ?? profile.damageModifier : 0;
  const support = getCombatSupportEquipment(profile);
  const mounts = getCombatMounts(profile);
  const mount = mounts.find(item => item.id === support.mountId);
  const mountLabel = profile.combat?.mounted ? ['Beritten', mount?.name].filter(Boolean).join(' · ') : mounts.length ? 'Zu Fuß' : '';
  const shield = (profile.armorItems || []).find(item => item.id === support.shieldId);
  const documentation = profile.sceneDocumentation || {};
  const magicProtection = getEquipmentPassiveDamageProtection(profile, { magical: true });
  const activeProtection = Math.max(0, ...magicProtection.map(effect => effect.amount));
  const protectionSources = magicProtection.filter(effect => effect.amount === activeProtection).map(effect => effect.itemName || effect.name);
  return { current, maximum, temporary, incapacitated, mainResources, otherResources, spellSlots,
    temporaryConditions, permanentConditions, abilities, held, weapon, attackModifier, damageModifier,
    mountLabel, shield, documentation, activeProtection, protectionSources };
}

export function renderMiniCombatProfile(profile, displayName, options = {}) {
  const { current, maximum, temporary, incapacitated, mainResources, otherResources, temporaryConditions, permanentConditions,
    abilities, held, weapon, attackModifier, damageModifier, mountLabel, shield, documentation, activeProtection, protectionSources
  } = getCombatProfileSummary(profile);
  const canManage = options.canManage && !options.historical;
  return `<header class="comment-combat-profile-head"><strong>${e(displayName || profile.name)}</strong><span>Stufe ${e(profile.effectiveLevel || 1)}</span></header>
    <div class="comment-combat-profile-context" role="status" aria-live="polite"><span>${e(options.contextLabel || (options.historical ? 'Vor diesem Beitrag' : 'Aktueller Szenenstand'))}${incapacitated ? ' · Kampfunfähig' : ''}</span></div>
    <div class="comment-combat-profile-vitals"><span><small>Lebenspunkte</small><b>${e(current)}/${e(maximum)}${temporary ? ` <em>+${e(temporary)} temporär</em>` : ''}</b><meter min="0" max="${e(maximum || 1)}" value="${e(current)}" aria-label="Lebenspunkte"></meter></span><span><small>RK</small><b>${e(profile.totalDefense ?? 10)}</b></span></div>
    <div class="comment-combat-profile-stats"><span><small>Angriff</small><b>${e(modifier(attackModifier))}</b></span><span><small>Initiative</small><b>${e(modifier(profile.initiative))}</b></span><span><small>Bewegung</small><b>${e(profile.movement ?? profile.combat?.movement ?? 0)} m</b></span></div>
    <div class="comment-combat-profile-weapon">${image(weapon.icon || weapon.image, '⚔')}<span><small>Geführte Waffe</small>${e(weapon.name || 'Keine Waffe')}</span><b>${e(weapon.damageFormula || '')}${damageModifier ? ` ${e(modifier(damageModifier))}` : ''}</b></div>
    ${held[1] ? `<p class="comment-combat-profile-note">Zweite Hand: ${e(held[1].name)}</p>` : ''}
    ${shield || mountLabel ? `<p class="comment-combat-profile-note">${[shield && 'Schild · ' + shield.name, mountLabel].filter(Boolean).map(e).join(' · ')}</p>` : ''}
    ${activeProtection ? `<p class="comment-combat-profile-note">${e(protectionSources.join(' · '))} · ${activeProtection} weniger magischer Schaden</p>` : ''}
    ${profile.droppedWeapons?.length ? `<p class="comment-combat-profile-note">Nicht im Griff: ${profile.droppedWeapons.map(entry => e(entry.item?.name || entry.weaponName || 'Entwaffnete Waffe')).join(' · ')}</p>` : ''}
    <section class="comment-combat-profile-section"><h4>Ressourcen</h4><ul class="comment-combat-profile-resources">${mainResources.map(renderResource).join('')}</ul>
      <p class="comment-combat-profile-note">Aktion, Bonusaktion und Reaktion erneuern sich beim nächsten regulären Beitrag. Die übrigen Vorräte folgen ihrer Erholungsregel.</p>
      ${otherResources.length ? `<details data-profile-details-key="resources"><summary>Weitere Vorräte (${otherResources.length})</summary><ul class="comment-combat-profile-resources comment-combat-profile-resources-wide">${otherResources.map(renderResource).join('')}</ul></details>` : ''}
      ${abilities.length ? `<details data-profile-details-key="abilities"><summary>Begrenzte Fähigkeiten (${abilities.length})</summary><ul class="comment-combat-profile-resources">${abilities.map(ability => renderResource({ ...ability, current: ability.usesCurrent, maximum: ability.usesMaximum })).join('')}</ul></details>` : ''}
      ${documentation.limitedRules?.length ? `<details data-profile-details-key="item-rules"><summary>Begrenzte Ausrüstungseffekte (${documentation.limitedRules.length})</summary><ul class="comment-combat-conditions">${documentation.limitedRules.map(rule => `<li class="comment-combat-condition"><div><strong>${e(rule.name)}</strong><small>${e(rule.source)} · ${e(rule.period)}: ${rule.spent ? 'verbraucht' : 'verfügbar'}</small><small>${e(summarizeRuleEffects(rule.effects))}</small></div></li>`).join('')}</ul></details>` : ''}
    </section>
    ${renderCombatArsenalSummary(profile)}
    ${renderCombatProfileAttributes(profile)}
    ${renderCombatProfileTraits(profile)}
    <section class="comment-combat-profile-section"><div class="comment-combat-profile-section-head"><h4>Temporäre Effekte <span>${temporaryConditions.length}</span></h4>${canManage ? '<button type="button" data-action="add-comment-combat-condition">+ Hinzufügen</button>' : ''}</div>
      ${profile.concentration ? `<p class="comment-combat-profile-focus">◎ Konzentration: ${e(profile.concentration.name || profile.concentration.actionName || 'Aktiv')}</p>` : ''}
      ${profile.channeling ? `<p class="comment-combat-profile-focus">✦ Kanalisierung: ${e(profile.channeling.actionName || profile.channeling.name || 'Aktiv')}${profile.channeling.requiredComments ? ` · ${e(profile.channeling.progress || 0)}/${e(profile.channeling.requiredComments)} Beiträge` : ''}</p>` : ''}
      ${temporaryConditions.length ? `<ul class="comment-combat-conditions">${temporaryConditions.map(condition => renderMiniProfileCondition(condition, { temporary: true, removable: canManage && !condition.encounterAura })).join('')}</ul>` : '<p class="comment-combat-profile-empty">Keine temporären Effekte</p>'}
      <p class="comment-combat-profile-note">Bedingte Angriffs- und Schadensboni gelten erst beim jeweiligen Auslöser; sie stehen bei den Effekten.</p>
      ${permanentConditions.length ? `<details data-profile-details-key="permanent"><summary>Dauerhafte Einträge (${permanentConditions.length})</summary><ul class="comment-combat-conditions">${permanentConditions.map(condition => renderMiniProfileCondition(condition)).join('')}</ul></details>` : ''}
    </section>
    ${documentation.activity?.length ? `<section class="comment-combat-profile-section"><details data-profile-details-key="activity"><summary>Letzte bestätigte Vorgänge</summary><ol class="comment-combat-profile-activity">${documentation.activity.map(entry => `<li><strong>${e(entry.name)}</strong>${entry.actorName ? `<small>${e(entry.actorName)}</small>` : ''}${entry.details.length ? `<small>${entry.details.map(e).join(' · ')}</small>` : ''}</li>`).join('')}</ol></details></section>` : ''}
    ${canManage ? `<footer class="comment-combat-profile-footer"><span>${options.encounter ? 'Kampfphase läuft' : 'Außerhalb einer Kampfphase'}</span><button type="button" data-action="reset-comment-combat-profile" ${options.encounter ? 'disabled title="Erst nach Ende der Kampfphase verfügbar"' : ''}>Zurücksetzen</button></footer>` : ''}`;
}
