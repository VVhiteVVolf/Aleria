import { YSGELLFOR_WORKSITES } from '../../../shared/caer-ysgellfor/worksites.mjs';

// Bezugspunkt ist die Spitze des Zeichens im gelieferten Ortsplan, von links oben gemessen.
export const YSGELLFOR_PLAN_SIZE = { width: 4096, height: 3032 };

export function planPoint([x, y]) {
  const { width, height } = YSGELLFOR_PLAN_SIZE;
  if (![x, y].every(Number.isFinite) || x < 0 || y < 0 || x > width || y > height) {
    throw new RangeError(`Punkt außerhalb des Ortsplans: ${x}, ${y}`);
  }
  return { x: x / width, y: y / height };
}

export const placePinId = key => `ysgellfor-${key}`;

const positions = [
  { key: 'gestuet', at: [2780, 1787], category: 'vorraete', type: 'landwirtschaft' },
  { key: 'sattlerei', at: [2619, 902], category: 'gewerbe', type: 'handwerk' },
  { key: 'baeckerei', at: [2253, 1591], category: 'gewerbe', type: 'handwerk' },
  { key: 'kueferei', at: [1845, 889], category: 'gewerbe', type: 'handwerk' },
  { key: 'schafott', at: [2007, 1626], category: 'burg', type: 'verwaltung' },
  { key: 'lagerhaus-bau', at: [1701, 1421], category: 'vorraete', type: 'gebaeude' },
  { key: 'zimmerei', at: [2535, 1275], category: 'gewerbe', type: 'handwerk' },
  { key: 'muehle', at: [435, 1605], category: 'vorraete', type: 'handwerk' }
];

export const YSGELLFOR_MAP_PLACES = positions.map(point => ({
  ...YSGELLFOR_WORKSITES.find(place => place.key === point.key), ...point, scene: point.key
}));
