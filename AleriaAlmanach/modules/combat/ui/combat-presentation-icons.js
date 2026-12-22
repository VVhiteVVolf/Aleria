import { escapeCombatHtml as escape, combatTooltipAttributes } from './combat-presentation-markup.js';
import { characterIconThumbnail } from '../character-icon-art.js';
import { getCombatEntryIconPresentation } from '../combat-entry-icons.js?v=20261215-combat-icons-v1';
import { resolveCombatImageSource } from '../combat-image-sources.js';
import { getCombatConditionIconSource } from '../../combat-status/combat-condition-icons.js';
import { getActionWeaponPresentation } from './combat-action-taxonomy.js?v=20261015-scenarios-v2';

const crestFiles = new Set(['bow', 'one-handed', 'spear', 'universal', 'two-handed', 'unarmed', 'shield', 'magic', 'axe', 'dagger', 'mace', 'paired']);
const statFiles = Object.freeze({
  attack: 'roll-d20.png',
  damage: 'attack-melee.png',
  defense: 'shield.png',
  hp: 'hit-points.png',
  save: 'saving-throw.webp',
  effect: 'effect.webp',
  counter: 'counter.webp',
  duration: 'duration.png'
});

function crestUrl(weapon = {}) {
  const id = crestFiles.has(weapon.icon) ? weapon.icon : 'universal';
  return new URL(`../../../public/assets/combat-arsenal-icons/${id}.webp`, import.meta.url).href;
}

export function combatHandbookIcon(magic) {
  return magic ? crestUrl({ icon: 'magic' })
    : new URL('../../../public/assets/archive-handbook/werkzeuge/szenenkampf-v1.svg', import.meta.url).href;
}

export function renderEquipmentIcon(item, kind = item.weaponType) {
  const image = resolveCombatImageSource(item.image);
  const fallback = kind === 'mount' ? '' : crestUrl(getActionWeaponPresentation({}, { kind: 'weapon' }, { ...item, weaponType: kind }));
  if (!image && !fallback) return '';
  return `<img src="${escape(image || fallback)}" data-combat-weapon-image data-combat-fallback="${escape(image ? fallback : '')}" alt="" decoding="async">`;
}

function choiceArtwork({ action, entry = action }, actor) {
  if (action.kind === 'technique') return getCombatEntryIconPresentation('technique', entry, actor);
  if (action.kind === 'weapon') {
    const weapon = { ...action.weapon, ...entry };
    const art = getCombatEntryIconPresentation('weapon', weapon, actor);
    if (art.source) return art;
  }
  if (['spell', 'prayer', 'song'].includes(action.kind)) {
    return getCombatEntryIconPresentation('spell', entry, actor);
  }
  if (action.kind === 'ability') return getCombatEntryIconPresentation('ability', entry, actor);
  return { source: resolveCombatImageSource(entry.image || entry.icon || action.weapon?.image) };
}

// The list, card and detail view must agree on both the image and the fallback.
export function renderCombatChoiceIcon(choice, { actor = {}, detail = false } = {}) {
  const { action, weaponCategory } = choice;
  const artwork = choiceArtwork(choice, actor);
  const source = detail ? artwork.source : characterIconThumbnail(artwork.source);
  const fallbackSource = source === artwork.source ? artwork.fallbackSource : artwork.source;
  if (!source) return detail ? '' : renderWeaponCrest(weaponCategory);
  const fallback = fallbackSource && fallbackSource !== source ? fallbackSource : crestUrl(weaponCategory);
  const name = action.kind === 'technique' ? 'combat-arsenal-technique-icon' : 'combat-arsenal-entry-icon';
  return `<img class="${name}${detail ? ` ${name}-detail` : ''}" src="${escape(source)}" data-combat-fallback="${escape(fallback)}" width="40" height="40" alt="" loading="lazy" decoding="async">`;
}

export function renderWeaponCrest(weapon = {}, { withLabel = false } = {}) {
  const label = weapon.title || weapon.label || 'Waffenbereich';
  const fallback = combatHandbookIcon(weapon.icon === 'magic');
  return `<span class="combat-weapon-badge" ${combatTooltipAttributes(label)} aria-label="${escape(label)}"><img src="${escape(crestUrl(weapon))}" data-combat-fallback="${escape(fallback)}" width="40" height="40" alt="" loading="lazy" decoding="async">${withLabel ? `<span>${escape(weapon.label)}</span>` : ''}</span>`;
}

// Capture on the owning view, never on document. A failed replacement is
// removed exactly once, leaving the neighbouring label or cost glyph intact.
export function handleCombatImageError({ target: image }) {
  if (!image.matches?.('img[data-combat-fallback], img[data-combat-picker-image], img[data-combat-weapon-image], img.combat-stat-icon')) return;
  const fallback = image.dataset.combatFallback;
  if (!fallback || image.src === fallback) return image.remove();
  image.dataset.combatFallback = '';
  image.src = fallback;
}

function statImage(url) {
  return `<img class="combat-stat-icon" src="${escape(url)}" width="24" height="24" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
}

export function renderCombatStatIcon(kind) {
  const file = Object.hasOwn(statFiles, kind) ? statFiles[kind] : statFiles.attack;
  return statImage(new URL(`../../../public/assets/combat-arsenal-icons/${file}`, import.meta.url).href);
}

export function renderCombatEffectIcon({ counter, condition }) {
  if (counter) return renderCombatStatIcon('counter');
  const source = condition && resolveCombatImageSource(getCombatConditionIconSource(condition));
  return source ? statImage(source) : renderCombatStatIcon('effect');
}
