export const ARENA_ID = 'gwynthor-kampfarena';
export const arenaPlan = './assets/kampfkarte/gwynthor-arena-v2.webp';
export const arenaSandThread = `${ARENA_ID}::session:gwynthor-arena-kampfflaeche`;

const width = 1536, height = 1024;

// Measured on the marker-free v2 artwork. Each sample records x and the
// north/south limits of the sand. The recess in the middle is the honor box.
const leftHalf = [
  [116, 466, 542], [122, 423, 583], [137, 381, 629], [162, 338, 674],
  [201, 294, 718], [252, 257, 755], [310, 226, 785], [371, 204, 809],
  [434, 190, 825], [502, 184, 834], [560, 183, 836], [702, 183, 836],
  [703, 207, 836]
];

function boundary() {
  const edges = [], solids = [];
  const samples = leftHalf.concat(leftHalf.slice().reverse().map(([x, top, bottom]) => [width - x, top, bottom]));
  const wall = (a, b) => edges.push({ a, b, radius: 0, kind: 'solid' });
  const point = (x, y) => ({ x, y });
  // Edges stop movement and sight. Clockwise solid strips also prevent
  // placing a new combatant directly in the stands behind the wall.
  for (let i = 1; i < samples.length; i++) {
    const [x, top, bottom] = samples[i - 1], [next, north, south] = samples[i];
    const a = point(x, top), b = point(next, north);
    const c = point(next, south), d = point(x, bottom);
    wall(a, b);
    wall(c, d);
    solids.push({ points: [point(x, 0), point(next, 0), b, a] },
      { points: [d, c, point(next, height), point(x, height)] });
  }
  for (const [x, top, bottom] of [samples[0], samples.at(-1)]) {
    wall(point(x, top), point(x, bottom));
    const [left, right] = x < width / 2 ? [0, x] : [x, width];
    solids.push({ points: [point(left, 0), point(right, 0), point(right, height), point(left, height)] });
  }
  return { width, aspect: height / width, edges, solids };
}

export function arenaTerrain() {
  return {
    name: 'Kampfarena von Gwynthor', background: arenaPlan,
    cols: 39, rows: 30, metresPerHex: 2, geometry: boundary(),
    entrances: [
      { side: 'party', u: 1386 / width, v: 505 / height },
      { side: 'enemy', u: 150 / width, v: 505 / height }
    ]
  };
}
