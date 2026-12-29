import { geographicKey } from '../../../shared/world-directory/geographic-key.mjs';

export function isUnassignedGroup(title = '') {
  return /\b(?:nicht\s+(?:zugeteilt|vergeben|zugeordnet)|un(?:zugeteilt|vergeben|zugeordnet))(?:e[rns]?)?\b/iu.test(title)
    || /\b(?:offene[rn]?|ohne)\s+Zuordnung\b|\bZuordnung\s+offen\b/iu.test(title);
}

// Some older map pins replaced each umlaut with a hyphen in the filename.
const landmarks = new Set([
  'POI', 'Höhle', 'Hoehle', 'h-hle', 'Grotte', 'Hügelgrab', 'h-gelgrab', 'Grabstätte',
  'Ahnenbaum', 'Heiße Quellen', 'hei-e-quellen', 'Gipfel', 'Wahrzeichen', 'Schlachtfeld',
  'Ausgrabung', 'Kreaturenlager', 'Kreaturenhort', 'Goblinlager', 'Banditenlager',
  'Piratenversteck', 'Piratenlager', 'Lagerplatz',
].map(geographicKey));

const sites = new Set([
  'Einzelort', 'Taverne', 'Herberge', 'Gasthaus', 'Poststation', 'Handelskontor', 'Kontor',
  'Handelsposten', 'Gildenhaus', 'Gildenzentrale', 'Diebesgilde', 'Methalle', 'Schule',
  'Schmiede', 'Bauernhof', 'Familienhof', 'Landgut', 'Gestüt', 'gest-t', 'Anwesen', 'Wohnhaus',
  'Turnierplatz', 'Turnierfeld', 'Mine', 'Einzelne Mine', 'Heiligtum', 'Kultstätte', 'Orden',
  'Magierturm', 'Leuchtturm', 'Wachturm', 'Außenposten', 'au-enposten', 'Heerlager',
  'Heereslager', 'Jägerlager', 'j-gerlager',
].map(geographicKey));

function kindForLabel(label, independent) {
  const key = geographicKey(label?.split(/[·:]/u)[0]).replace(/\d+$/u, '');
  if (/(?:ruinen?|wracks?(?:pin)?)$/u.test(key) || /^zerst(?:oe?)?rt/u.test(key) || landmarks.has(key)) return 'poi';
  if (/(?:siedlung(?:en)?|stadt|dorf|burg|festung|sitz|exklave)$/u.test(key)) return 'settlement';
  if (key === 'turm' || key === 'hafen') return independent ? 'settlement' : 'site';
  if (sites.has(key)) return 'site';
}

function iconLabel(src) {
  const filename = String(src || '').split(/[?#]/u)[0].split('/').pop().replace(/\.[^.]+$/u, '');
  try { return decodeURIComponent(filename); }
  catch { return ''; }
}

// Group titles are a last resort. Mixed groups such as "Ruinen und
// Wiederaufbau" say nothing definite about the individual entry.
function groupKind(title) {
  const label = String(title || '').split('·')[0].trim();
  if (/^(?:Ruinen|Siedlungsruinen|Turmruinen|Höhlen|(?:Schiffs)?wracks|Grabstätten|POIs)$/iu.test(label)) return 'poi';
  if (/^(?:Tavernen(?: und Herbergen)?|Herbergen|Einzelorte|Einzelgebäude)$/iu.test(label)) return 'site';
}

// A registered Turmsiedlung can still carry a destroyed tower pin in the
// old table. Never infer a ruin from a place name or an unknown category.
export function classifySettlementPlace(place, sectionTitle = '') {
  const independent = place.hasBannkreis || isUnassignedGroup(sectionTitle) || isUnassignedGroup(place.type);
  return kindForLabel(place.registeredType, independent)
    || kindForLabel(place.type, independent)
    || kindForLabel(iconLabel(place.iconSrc), independent)
    || kindForLabel(place.iconAlt, independent)
    || groupKind(sectionTitle)
    || 'settlement';
}
