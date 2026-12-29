import { getWeaponAttackIconSource } from '../combat-styles/combat-technique-icons.js';
import { resolveCombatImageSource } from '../combat/combat-image-sources.js';
import { renderCombatStatIcon } from '../combat/ui/combat-presentation-icons.js';
import { escapeCombatHtml as escape } from '../combat/ui/combat-presentation-markup.js';
import { describeConditionalEquipmentDefense } from '../character-equipment/equipment-stat-description.js';

function summaryArt(item, weapon) {
  const attack = weapon && getWeaponAttackIconSource(item);
  const fallback = attack || resolveCombatImageSource(`./public/assets/combat-arsenal-icons/${weapon ? 'universal' : 'shield'}.webp`);
  const image = resolveCombatImageSource(item.image) || fallback;
  return `<span class="cs-gear-art" aria-hidden="true"><img src="${escape(image)}" alt="" data-combat-entry-icon
    data-fallback-src="${escape(fallback)}" decoding="async" loading="lazy"></span>`;
}

function weaponFacts(id) {
  return `<span class="cs-gear-facts">
    <span title="Angriffsbonus">${renderCombatStatIcon('attack')}Angriff <b data-combat-weapon-attack="${id}"></b></span>
    <span title="Schadenswurf und Bonus">${renderCombatStatIcon('damage')}<b data-gear-roll></b> <b data-combat-weapon-damage="${id}"></b> <span data-gear-type></span></span>
  </span>`;
}

function armorFacts() {
  return `<span class="cs-gear-facts"><span>${renderCombatStatIcon('defense')}<b data-gear-defense></b></span></span>`;
}

function gearSelection(item, weapon) {
  const id = escape(item.id);
  if (!weapon) return `<label class="cp-sheet-equipped"><input type="checkbox" data-combat-collection="armorItems"
    data-combat-item-id="${id}" data-combat-property="equipped"${item.equipped ? ' checked' : ''}> Angelegt</label>`;
  return item.equipped ? '<span class="cs-gear-active">Aktiv</span>'
    : `<button type="button" data-combat-action="equip-weapon" data-combat-item-id="${id}">Auswählen</button>`;
}

// Keep the expansion keys and the existing draft controls. Armour sits inside
// its own disclosure and is independent of the weapons/techniques search.
export function renderEquipmentCard(item, kind, editor) {
  const weapon = kind === 'weapon';
  const key = escape(`${kind}:${item.id}`);
  return `<details class="cp-sheet-item cs-gear-card" ${weapon ? 'data-sheet-entry' : 'data-sheet-disclosure'}="${key}">
    <summary class="cs-gear-summary${weapon ? ' cs-weapon-summary' : ''}">
      ${summaryArt(item, weapon)}
      <span class="cs-gear-description"><strong data-gear-name></strong><small data-gear-info></small>
        ${weapon ? weaponFacts(escape(item.id)) : armorFacts()}
      </span>
      <span class="cs-gear-actions">
        ${gearSelection(item, weapon)}
        <button type="button" data-scene-item-action="card" hidden>Itemkarte</button>
      </span>
    </summary>
    <div class="cs-weapon-body">${editor}</div>
  </details>`;
}

function armorDefense(item) {
  const parts = describeConditionalEquipmentDefense(item);
  if (item.baseArmorClass != null && item.baseArmorClass !== '') parts.unshift(`Basis-RK ${item.baseArmorClass}`);
  const bonus = Number(item.armorClassBonus) || 0;
  if (bonus || !parts.length) parts.push(`RK ${bonus >= 0 ? '+' : ''}${bonus}`);
  return parts.join(' · ');
}

function syncSummary(card, item, weapon) {
  const put = (key, text) => {
    const label = card.querySelector(`[data-gear-${key}]`);
    if (label.textContent !== text) label.textContent = text;
  };
  card.classList.toggle('equipped', item.equipped);
  put('name', item.name || (weapon ? 'Unbenannte Waffe' : 'Unbenannter Schutz'));
  if (weapon) {
    put('info', item.range || '');
    put('type', item.damageType || '');
    put('roll', (item.damageFormula || '').toUpperCase().replace(/D/g, 'W'));
    card.dataset.sheetSearchText = [item.name, item.damageType, item.range, item.properties].join(' ');
  } else {
    put('info', { armor: 'Rüstung', shield: 'Schild', ward: 'Schutz / Magie' }[item.kind] || 'Schutz');
    put('defense', armorDefense(item));
  }
}

// The scene-item dialogue hosts the existing, read-only inventory sheet.
// Prepare only the requested item, from the latest draft and rendered art,
// before the click reaches the shared dialogue controller.
export function mountEquipmentCardLinks(root, getItems) {
  root.querySelector('#cs-page-arsenal')?.addEventListener('click', event => {
    const button = event.target.closest('.cs-gear-actions [data-scene-item-action="card"]');
    if (!button) return;
    const item = getItems().find(entry => entry.id === button.dataset.gearItem);
    if (!item) {
      button.hidden = true;
      event.stopPropagation();
      return;
    }
    const image = button.closest('.cs-gear-summary').querySelector('.cs-gear-art img');
    button.dataset.sceneItemCard = JSON.stringify({ ...item, image: image.getAttribute('src') });
  });
}

export function refreshEquipmentCards(root, profile, character) {
  if (!root) return;
  const inventory = new Set((character?.inventory?.items || []).map(item => item.id));
  const update = (item, weapon) => {
    const key = weapon ? 'data-sheet-entry' : 'data-sheet-disclosure';
    const value = (weapon ? 'weapon:' : 'armor:') + item.id;
    const card = root.querySelector(`.cs-gear-card[${key}="${CSS.escape(value)}"]`);
    if (!card) return;
    syncSummary(card, item, weapon);
    const button = card.querySelector('[data-scene-item-action="card"]');
    button.hidden = !inventory.has(item.inventoryItemId);
    if (button.hidden) return;
    button.dataset.gearItem = item.inventoryItemId;
    button.dataset.sceneItemStatus = item.equipped ? (weapon ? 'Aktiv' : 'Angelegt') : 'Im Inventar';
  };
  profile.weapons.forEach(item => update(item, true));
  profile.armorItems.forEach(item => update(item, false));
}
