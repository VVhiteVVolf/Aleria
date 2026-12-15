import { getSceneElementType } from './scene-element-model.js';

export function getSceneElementIconUrl(type) { return `./assets/scene-elements/icons/web/${getSceneElementType(type).id}-v1.webp`; }

// The art catalogue keeps the original files. The handbook uses its own presentation set.
const handbookSigns = Object.freeze({
  challenge: './public/assets/archive-handbook/werkzeuge/forderung-v1.svg',
  narration: './public/assets/archive-handbook/werkzeuge/quill-v1.webp',
  puzzle: './public/assets/archive-handbook/werkzeuge/raetsel-v1.svg',
  item: './public/assets/archive-handbook/werkzeuge/bag-v1.webp',
  danger: './public/assets/archive-handbook/werkzeuge/gefahr-v1.svg'
});

export function getHandbookSceneIconUrl(type) {
  return handbookSigns[getSceneElementType(type).id] || getSceneElementIconUrl(type);
}

export function renderSceneElementIcon(type, { className = '' } = {}) {
  return `<img class="scene-element-icon ${className}" src="${getHandbookSceneIconUrl(type)}" width="40" height="40" alt="" decoding="async">`;
}
