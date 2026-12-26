import { metricPoint } from './field-hex.js';

// The training requirement is conditional ("für Anritte"). Ordinary mounted
// strikes, guards and counters are usable from a standstill.
const anritte = new Set([
  ...['sattelantritt', 'koenigsanritt', 'donnernder-lanzenstoss', 'hufschlag-des-kolosses',
    'stuermender-gerade-lanze', 'stuermender-meisterlicher-einzelanritt', 'galoppierende-drachenspur',
    'geteilte-zuegellinie', 'lanzendrache-durchgehender-anritt', 'lanzendrache-horizontstich']
    .map(id => 'combat-style-drachentanz-' + id),
  ...['streifender-anritt', 'felsgratstoss', 'kehrender-reiterspiess', 'reitkeil', 'felsgratkeil']
    .map(id => 'combat-style-sirenentanz-rhiddwyr-' + id),
  ...['grund-3', 'grund-6', 'grund-8', 'wahl-10', 'advance-1']
    .map(id => 'combat-style-huskarl-thegnar-' + id)
]);

export const needsApproach = action => action?.kind === 'technique' && anritte.has(action.catalogTechniqueId || action.sourceId);
const straight = Math.cos(20 * Math.PI / 180);
const epsilon = 1e-6;

// Only the last three physical metres count. Doubling a terrain cost cannot
// turn a short step into a charge. A passing strike may finish beside its victim.
export function validApproach(map, from, target, trail = []) {
  if (trail.length < 2) return false;
  const end = metricPoint(map,from), aim = metricPoint(map,target);
  let p = metricPoint(map,trail.at(-1)), heading;
  if (Math.hypot(end.x-p.x,end.y-p.y) > epsilon) return false;
  for (let i=trail.length-2; i>=0; i--) {
    const prev = metricPoint(map,trail[i]);
    const dx = p.x-prev.x, dy = p.y-prev.y, length = Math.hypot(dx,dy);
    p = prev;
    if (length < epsilon) continue;
    heading ||= { x:dx/length, y:dy/length };
    if ((dx*heading.x + dy*heading.y)/length < straight) return false;
    if (Math.hypot(end.x-p.x,end.y-p.y) >= 3-epsilon) {
      return (aim.x-end.x)*heading.x + (aim.y-end.y)*heading.y >= -epsilon;
    }
  }
  return false;
}
