import { FAMILY_ROLES } from './family-colors.js';

const FRAME_ASSET_ROOT = 'assets/images/frames';

export const DEFAULT_CREST_FRAME = 'gold';

const SPECIAL_PERSON_CARD_FRAMES = new Set(['holy', 'infernal', 'druid']);

export const CREST_FRAMES = Object.freeze({
  gold: Object.freeze({
    id: 'gold',
    label: 'Gold · königlich / Standard',
    asset: `${FRAME_ASSET_ROOT}/crest-gold.png`
  }),
  silver: Object.freeze({
    id: 'silver',
    label: 'Silber · adelig',
    asset: `${FRAME_ASSET_ROOT}/crest-silver.png`
  }),
  bronze: Object.freeze({
    id: 'bronze',
    label: 'Bronze · bürgerlich',
    asset: `${FRAME_ASSET_ROOT}/crest-bronze.png`
  }),
  iron: Object.freeze({
    id: 'iron',
    label: 'Eisen · niedrig geboren',
    asset: `${FRAME_ASSET_ROOT}/crest-iron.png`
  })
});

export const TIME_JUMP_FRAME = Object.freeze({
  asset: `${FRAME_ASSET_ROOT}/time-jump.png`
});

export const EXTINCT_LINE_FRAME = Object.freeze({
  asset: `${FRAME_ASSET_ROOT}/AusgestorbenKnotenendpunkt.png`
});

export function getPersonCardFrame(roleId, lineageRole = 'branch', legitimacy = 'unknown', overrideFrameId = '') {
  const overrideIsSpecial = SPECIAL_PERSON_CARD_FRAMES.has(overrideFrameId);
  const rolePalette = Object.hasOwn(FAMILY_ROLES, roleId) ? roleId : 'core';
  const palette = overrideIsSpecial || Object.hasOwn(FAMILY_ROLES, overrideFrameId) ? overrideFrameId : rolePalette;
  let variant = 'standard';
  if (lineageRole === 'head') variant = 'head';
  else if (overrideIsSpecial) variant = overrideFrameId;
  else if (legitimacy === 'legitimized') variant = 'legitimized';
  return { palette, variant };
}

export function getCrestFrame(frameId) {
  return CREST_FRAMES[frameId] || CREST_FRAMES[DEFAULT_CREST_FRAME];
}

export function isCrestFrameId(frameId) {
  return Object.hasOwn(CREST_FRAMES, frameId);
}
