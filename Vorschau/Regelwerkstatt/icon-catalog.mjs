import { iconGroups } from './icon-index.generated.mjs';
import { getLegacyResourceSign } from '../../AleriaAlmanach/modules/combat/combat-resource-icons.js?v=20261218-oekonomie-v1';

const preferred = { spell: 'Zauber', attack: 'Attacken', ability: 'Fähigkeiten', trait: 'Eigenschaften' };
const tools = 'AleriaAlmanach/public/assets/archive-handbook/werkzeuge/';
const defaults = new Map([
  ['spell', ['Magie/assets/zauberzeichen/schulen/magie-v1.webp', 'Zauber']],
  ['attack', ['AleriaAlmanach/public/assets/combat-arsenal-icons/universal.webp', 'Attacke']],
  ['ability', [tools + 'star-v1.webp', 'Fähigkeit']],
  ['trait', [tools + 'leaf-v1.webp', 'Eigenschaft']]
]);

const titles = new Map(Object.entries({
  action: 'Aktion', 'bonus-action': 'Bonusaktion', reaction: 'Reaktion', 'special-action': 'Besondere Aktion',
  'combat-action': 'Kampfhandlung', 'magic-action': 'Zauberhandlung', 'aura-focus': 'Aurafokus',
  'pact-points': 'Paktpunkte', 'celestial-points': 'Celestiale Punkte', 'infernal-points': 'Infernale Punkte',
  'spell-grade': 'Zaubergrad',
  duration: 'Dauer', range: 'Reichweite', 'saving-throw': 'Rettungswurf', concentration: 'Konzentration', effect: 'Wirkung',
  hit: 'Treffer', critical: 'Kritischer Treffer', miss: 'Verfehlt', failure: 'Patzer', self: 'Selbstwirkung', support: 'Unterstützung',
  'hit-points': 'Trefferpunkte', 'spell-slot-empty': 'Leerer Zauberplatz', 'spell-slot-full': 'Voller Zauberplatz',
  'sword-slash': 'Schwerthieb', parry: 'Parade', 'shield-guard': 'Schilddeckung', 'spear-thrust': 'Speerstoß',
  'bow-shot': 'Bogenschuss', 'axe-cleave': 'Axthieb', 'hammer-strike': 'Hammerschlag', 'harpoon-pull': 'Harpunenzug',
  'crossbow-shot': 'Armbrustschuss', 'mounted-charge': 'Berittener Ansturm', sidestep: 'Ausfallschritt',
  focus: 'Fokus', 'staff-strike': 'Stabschlag', 'trident-lock': 'Dreizack', 'rapier-thrust': 'Rapierstoß',
  'paired-swords': 'Doppelklingen', 'shield-bash': 'Schildstoß', 'bow-volley': 'Pfeilhagel',
  'flail-swing': 'Flegelschwung', 'dagger-strike': 'Dolchstoß', 'spear-sweep': 'Speerschwung',
  'attack-melee': 'Nahkampfangriff', axe: 'Axt', bow: 'Bogen', counter: 'Konter', dagger: 'Dolch',
  mace: 'Streitkolben', magic: 'Magie', 'one-handed': 'Einhändig', paired: 'Beidhändig', 'roll-d20': 'W20',
  shield: 'Schild', spear: 'Speer', 'two-handed': 'Zweihändig', unarmed: 'Waffenlos', universal: 'Arsenal',
  berserk: 'Berserkergang', channeling: 'Kanalisierung', charmed: 'Bezaubert', condition: 'Zustand',
  dead: 'Tot', disarmed: 'Entwaffnet', healing: 'Heilung', invisible: 'Unsichtbar', marked: 'Markiert',
  acid: 'Säure', bludgeoning: 'Wucht', cold: 'Kälte', fire: 'Feuer', force: 'Energie', lightning: 'Blitz',
  necrotic: 'Nekrotisch', piercing: 'Stich', poison: 'Gift', psychic: 'Psychisch', radiant: 'Strahlend',
  slashing: 'Hieb', thunder: 'Donner', star: 'Stern', leaf: 'Blatt'
}));

function fileTitle(name) {
  const stem = name.replace(/\.[^.]+$/, '').replace(/(?:-v\d+|-\d{8}|\.bmp|_Icon)$/i, '')
    .replace(/^(?:\d+px-)?(?:OB[R]?-icon-|Trait_)?/i, '').replace(/_(?:Damage|Condition|Unfaded)$/i, '');
  return titles.get(stem.toLowerCase()) || stem.replace(/^d(\d+)$/i, 'W$1')
    .replace(/[_-]+/g, ' ').replace(/^./, c => c.toLocaleUpperCase('de'));
}

function normalize(text) {
  return text.toLowerCase().replaceAll('ß', 'ss').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

const byId = new Map();
const byPath = new Map();
const categories = new Map();
// Alte Entwürfe behalten ihre Kennungen. Die Auswahl zeigt jedes aktuelle Ressourcenzeichen einmal.
const legacyPaths = new Map();
for (const [group, folder, files] of iconGroups) {
  for (const [key, file, title, keywords] of files) {
    const id = 'ic-' + key;
    const source = folder + '/' + file;
    byPath.set(source, id);
    const replacement = getLegacyResourceSign(source)?.file;
    if (replacement) {
      legacyPaths.set(id, replacement.replace(/^\.\.\//, ''));
      continue;
    }
    categories.set(group, (categories.get(group) || 0) + 1);
    const label = title || fileTitle(file);
    const src = '../../' + source.split('/').map(encodeURIComponent).join('/');
    const icon = Object.freeze({ id, src, label });
    byId.set(id, { icon, group, keywords, file });
  }
}

export function iconFor(kind, iconId = '') {
  const replacement = legacyPaths.get(iconId);
  const entry = byId.get(replacement ? byPath.get(replacement) : iconId);
  if (entry) return entry.icon;
  const [path, name] = defaults.get(kind) || defaults.get('ability');
  return { id: '', src: '../../' + path, label: 'Platzhalter · ' + name };
}

// Existing game catalogues use both relative and site-root paths, never accept an arbitrary URL.
export function iconIdForSource(src) {
  if (typeof src !== 'string') return '';
  try {
    const path = decodeURIComponent(src.split(/[?#]/)[0]).replace(/^(?:\.{1,2}\/|\/)+/, '');
    return byPath.get(path) || '';
  } catch { return ''; }
}

export function iconCategories() {
  return [...categories].map(([label, count]) => ({ label, count }));
}

let searchIndex;
function indexedIcons() {
  if (!searchIndex) {
    const compare = new Intl.Collator('de', { numeric: true });
    searchIndex = [...byId.values()].map(({ icon, group, keywords, file }) => ({
      icon: Object.freeze({ ...icon, group }), group, terms: normalize([icon.label, file, keywords, group].join(' '))
    })).sort((a, b) => compare.compare(a.icon.label, b.icon.label));
  }
  return searchIndex;
}

export const PAGE_SIZE = 30;

export function iconPage({ kind, category = '', search = '', page = 1 } = {}) {
  const tokens = normalize(search).split(' ').filter(Boolean);
  const primary = [], other = [];
  for (const { group, icon, terms } of indexedIcons()) {
    if (category && category !== group) continue;
    if (!tokens.every(token => terms.includes(token))) continue;
    (group === preferred[kind] ? primary : other).push(icon);
  }
  const total = primary.length + other.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pages);
  const start = (current - 1) * PAGE_SIZE;
  const entries = primary.concat(other).slice(start, start + PAGE_SIZE);
  return { total, pages, page: current, entries };
}
