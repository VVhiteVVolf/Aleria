import { markerArt } from './field-marker-art.js';
// The generated atlases have three equal columns. See docs/art/kampfkarte-20261221 for the originals.
const objects = ['block','barrel','chest','wall','cover','target','loot','rough','ivy'];

export function sprite(name, extra = '') {
  if (name==='urn') return markerArt('urn');
  if (name==='pillar') return '<span class="bf-art" data-motif="pillar" aria-hidden="true"></span>';
  const idx = objects.indexOf(name);
  if (idx < 0) return '';
  const position = (idx % 3 * 50) + '% ' + (Math.floor(idx / 3) * 50) + '%';
  return '<span aria-hidden="true" class="bf-art ' + extra + '" data-motif="' + name +
    '" style="background-position:' + position + '"></span>';
}

export function propMarkup(obj, map) {
  const { x, y, kind } = obj;
  if (obj.feature==='pillar') return '<span class="bf-prop">'+sprite('pillar')+'</span>';
  const vertical = kind === 'wall' && (x === 0 || x === map.cols - 1) && y !== 0 && y !== map.rows - 1;
  const turn = (vertical ? 90 : 0) + (kind === 'wall' && (x + y) % 3 === 1 ? 180 : 0);
  const plants = map.style === 'draig' && kind === 'wall' && ((x + 3*y) % 7 === 0 || (x === 0 || x === map.cols - 1) && (y === 0 || y === map.rows - 1));
  return '<span class="bf-prop" style="--turn:' + turn + 'deg">' + sprite(kind === 'lock' ? 'chest' : kind) +
    (plants ? sprite('ivy', 'bf-leaves') : '') + '</span>';
}

const signs = { walk:'path', focus:'compass', aim:'map', undo:'undo', reset:'back', map:'map', clear:'close' };
export function glyph(name) {
  return '<span class="bf-sign" aria-hidden="true" style="--bf-sign:var(--hb-icon-' + signs[name] + ')"></span>';
}
