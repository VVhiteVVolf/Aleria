import { GWYNTHOR_CITY_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';

export const SCHWARZBOTE_GWYNTHOR_ID = 'schwarzbote-gwynthor';
export const SCHWARZBOTE_GWYNTHOR_TITLE = 'Der Schwarzbote – Gwynthor';
export const SCHWARZBOTE_EMBLEM = '../Fraktionen/assets/emblems/gilden/schwarzbote.webp';
export const SCHWARZBOTE_SECTION = Object.freeze({
  key: SCHWARZBOTE_GWYNTHOR_TITLE,
  tab: 'Völker & Kulturen',
  path: [...GWYNTHOR_CITY_PATH, SCHWARZBOTE_GWYNTHOR_TITLE],
  desc: 'Hauptzentrale des Schwarzboten für Celtigerns Wacht.',
  iconUrl: SCHWARZBOTE_EMBLEM
});

export function schwarzboteSceneImage(scene) {
  return `./assets/schwarzbote-gwynthor/scenes/${scene}-v1.webp`;
}
