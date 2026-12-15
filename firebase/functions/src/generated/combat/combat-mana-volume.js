import { getDevelopmentTraitId } from '../character-development/development-entry-reference.js';

const HIGH_VOLUME = 'development-trait-hohes-manavolumen';
const LOW_VOLUME = 'development-trait-niedriges-manavolumen';

function volumeAdjustment(quirks, levelMaximum) {
  if (!levelMaximum) return 0;
  const active = new Set(quirks.filter(entry => entry.active !== false).map(getDevelopmentTraitId));
  // An archive duplicate never stacks. Conflicting legacy choices cancel out.
  const direction = Number(active.has(HIGH_VOLUME)) - Number(active.has(LOW_VOLUME));
  return direction * Math.max(2, Math.round(levelMaximum * 0.15));
}

// Keep mana spent, including when a live profile overlays a previous scene.
// In particular, cycling a smaller pool through zero cannot restore mana.
export function manaAfterVolumeChange(previous, maximum, levelUp = false) {
  if (!levelUp && previous.maximum > 0 && previous.current <= 0) return 0;
  return Math.max(0, Math.min(maximum, previous.current + maximum - previous.maximum));
}

// Only the freshly sanitized pool is mutated. Its saved maximum includes the
// previous trait, whereas any additional points granted by the GM are base mana.
export function applyManaVolume(resources, levelMaximum, quirks) {
  const mana = resources.find(resource => resource.id === 'mana-focus');
  if (!mana) return;
  const previous = mana.manaVolumeAdjustment || 0;
  const adjustment = volumeAdjustment(quirks, levelMaximum);
  const previousBase = mana.maximum - previous;
  const base = Math.min(9999, Math.max(levelMaximum, previousBase));
  const maximum = Math.min(9999, base + adjustment);
  if (maximum !== mana.maximum) {
    // Retain ordinary level-up recovery even for an exhausted caster.
    mana.current = manaAfterVolumeChange(mana, maximum, levelMaximum > previousBase);
    mana.maximum = maximum;
  }
  if (maximum !== base) mana.manaVolumeAdjustment = maximum - base;
  else delete mana.manaVolumeAdjustment;
}
