import { combatActionArt } from '../combat-action-art.js';
import { characterIconThumbnail } from '../character-icon-art.js';
import { resolveCombatImageSource } from '../combat-image-sources.js';
import { torchItems } from '../combat-torch-inventory.js';
import { canUseCombatOffHand, isPairedCombatWeapon, getCombatWeaponLoadout } from '../combat-weapon-loadout.js';
import { getCombatSupportEquipment } from '../combat-support-equipment.js';
import { renderCombatSupportEquipment } from './combat-support-equipment-view.js?v=20261215-combat-icons-v1';
import { handleCombatImageError, renderEquipmentIcon } from './combat-presentation-icons.js?v=20261215-combat-icons-v1';
import { hasPairedCombatTraining } from '../combat-paired-weapons.js';
import { getDroppedCombatWeapon } from '../combat-weapon-availability.js';
import { describeEquipmentPreparationCosts, getEquipmentPreparationCosts } from '../../character-equipment/equipment-preparation-costs.js';

const glyphs = Object.freeze({ unarmed: '✦', sword: '⚔', dagger: '†', axe: '⚒', mace: '◆', spear: '↟', polearm: 'Ψ', bow: '➳', crossbow: '⌖', staff: '⌇', shield: '⬙' });
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);

function weaponSlot(weapon, { hand = '', active = false, free = false, actor = {} } = {}) {
  const dropped = !!getDroppedCombatWeapon(actor, weapon);
  const label = dropped ? 'Entwaffnet · am Boden · zuerst aufheben' : active ? `${hand} · Aktiv geführt` : free ? 'Als Startwaffe wählen · kostenlos' : 'Wechseln · 1 Bonusaktion';
  return `<button type="button" class="combat-weapon-slot" data-state="${dropped ? 'dropped' : active ? 'active' : 'stowed'}" data-weapon-id="${escape(weapon.id)}" data-combat-controller-action="${active ? 'keep-weapon' : 'select-weapon'}" aria-pressed="${active && !dropped}"${dropped ? ' disabled' : ''} title="${escape(`${weapon.name} · ${label}`)}">
    <span class="combat-weapon-slot-icon" aria-hidden="true"><span>${glyphs[weapon.weaponType] || '•'}</span>${renderEquipmentIcon(weapon)}</span>
    <span class="combat-weapon-slot-copy"><strong>${escape(weapon.name)}</strong><small>${escape(label)}</small></span>
  </button>`;
}

function torchChoice(stock) {
  if (!stock.length) return '';
  const held = stock.find(t=>t.hand);
  const options = stock.flatMap(t => {
    const status = t.lit ? 'brennt' : t.seconds ? 'aus' : 'abgebrannt';
    const name = (stock.length === 1 ? 'Fackel' : t.item.name || 'Fackel') + (t.quantity>1 ? ' × ' + t.quantity : '');
    return ['left','right'].map(hand => `<option value="${hand}:${escape(t.id)}"${t.hand===hand?' selected':''}>${hand==='left'?'Links':'Rechts'} · ${escape(name)} · ${status}</option>`);
  });
  const image = resolveCombatImageSource(characterIconThumbnail(combatActionArt('torch:hand')));
  const hint = !held ? 'In der anderen Hand kannst du eine Einhandwaffe führen.' :
    held.seconds ? 'Restzeit ' + Math.floor(held.seconds/60) + ' min ' + held.seconds%60 + ' s · Verstauen löscht die Flamme.' :
      held.quantity>1 ? 'Abgebrannt. Beim Entzünden nimmst du eine frische Fackel.' : 'Abgebrannt. Du kannst diese Fackel verstauen.';
  return `<label class="combat-offhand-choice"><img src="${escape(image)}" width="32" height="32" alt="">Fackel<select data-combat-loadout="torch"><option value="">Verstaut</option>${options.join('')}</select></label>
    <small class="combat-loadout-hint">${hint}</small>`;
}

export function renderWeaponLoadout(actor = {}, { freeEquipment = false, requestedLoadout = null } = {}) {
  const stock = torchItems(actor.inventory,actor.torchClock);
  if (!stock.length && !(actor.actions || []).some(action => action.kind === 'equipment-switch')) return '';
  const loadout = actor.weaponLoadout || getCombatWeaponLoadout(actor);
  const weapons = (actor.weapons || []).filter(weapon => weapon.name);
  const leftOptions = weapons.filter(weapon => !getDroppedCombatWeapon(actor, weapon) && canUseCombatOffHand(weapon)
    && (weapon.id !== loadout.rightWeaponId || isPairedCombatWeapon(weapon))
    && hasPairedCombatTraining(actor, loadout.right, weapon));
  const canPair = !actor.torchHand && canUseCombatOffHand(loadout.right || {}) && leftOptions.length > 0;
  const preparation = actor.equipmentPreparation;
  const preparationCosts = Array.isArray(preparation?.costs) ? preparation.costs : getEquipmentPreparationCosts();
  const support = getCombatSupportEquipment(actor);
  const shield = !loadout.dualWield && (actor.armorItems || []).find(item => item.id === support.shieldId);
  return `<section class="combat-weapon-loadout" aria-label="Waffenführung" data-current-right="${escape(loadout.rightWeaponId)}" data-current-left="${escape(loadout.leftWeaponId)}">
    <div class="combat-weapon-active"><span class="combat-field-caption">Geführte Waffen</span>
      <label class="combat-dual-toggle"><input type="checkbox" data-combat-loadout="dual"${loadout.dualWield ? ' checked' : ''}${canPair || loadout.dualWield ? '' : ' disabled'}> Zwei Waffen · rechts und links</label>
      ${!canPair && !loadout.dualWield ? '<small class="combat-loadout-hint">Zwei passende Waffen und eine erlernte Zweiwaffentechnik erforderlich.</small>' : ''}
      <div class="combat-active-hands">${loadout.right ? weaponSlot(loadout.right, { hand: actor.torchHand==='right'?'Links':'Rechts', active: true, actor }) : ''}${loadout.left ? weaponSlot(loadout.left, { hand: 'Links', active: true, actor }) : shield ? weaponSlot({ ...shield, weaponType: 'shield' }, { hand: 'Links · Schild', active: true }) : ''}</div>
      ${torchChoice(stock)}
      ${loadout.dualWield ? `<label class="combat-offhand-choice">Linke Hand<select data-combat-loadout="left">${leftOptions.map(weapon => `<option value="${escape(weapon.id)}"${weapon.id === loadout.leftWeaponId ? ' selected' : ''}>${escape(weapon.name)}</option>`).join('')}</select></label><small class="combat-loadout-hint">${canPair ? 'Gemeinsame Angriffe verwenden beide Waffenwürfel und feste Boni einmal. Ausdrückliche Angriffsfolgen würfeln jeden Hieb einzeln.' : 'Keine passende Zweiwaffenausbildung: kein gemeinsamer Angriff.'} Die zweite Waffe ersetzt den Schild.</small>` : ''}
    </div>
    <div class="combat-weapon-alternatives"><span class="combat-field-caption">Waffenwechsel <small>· ${freeEquipment ? 'Startausrüstung kostenlos' : '1 Bonusaktion'}</small></span>
      <div class="combat-weapon-slots">${weapons.filter(weapon => weapon.id !== loadout.rightWeaponId).map(weapon => weaponSlot(weapon, { free: freeEquipment, actor })).join('')}</div>
      ${requestedLoadout ? `<div class="combat-equipment-preparation" role="status"><span>${escape(preparation?.error || (preparation?.free ? 'Startausrüstung gewählt · kostenlos' : preparation ? `Ausrüstung gewechselt · ${describeEquipmentPreparationCosts(preparationCosts)} im Entwurf verbraucht` : 'Ausrüstung entspricht der vorherigen Auswahl'))}</span><button type="button" data-combat-controller-action="cancel-equipment">Wechsel aufheben</button></div>` : ''}
    </div>
    ${renderCombatSupportEquipment(actor, loadout, { freeEquipment })}
  </section>`;
}

export function bindWeaponImageFallback(composer) {
  composer.addEventListener('error', event => {
    if (event.target.matches?.('[data-combat-weapon-image]')) handleCombatImageError(event);
  }, true);
}
