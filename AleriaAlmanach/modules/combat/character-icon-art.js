import {
  ABILITY_ART, BACKGROUND_ART, MANEUVER_ART, QUIRK_ART, SPELL_ART, TECHNIQUE_ART, WEAPON_ART
} from './character-icon-motifs.js';

const root = '/AleriaAlmanach/public/assets/character-icons/';
const techniqueNames = new Set(TECHNIQUE_ART.values());

export function characterIconKey(value) {
  return String(value || '').normalize('NFC').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function registered(group, keys, key) {
  return keys.has(key) ? getCharacterIconPath(group, key) : '';
}

function getCharacterIconPath(group, key) {
  return root + group + '/' + key + '.webp';
}

// An existing full-resolution house asset is shared with the inventory. Only
// this exact approved revision has a local display pair. Retain the stored URL.
export function characterIconDisplaySource(source) {
  return /\/family-assets%2Fhaus-gafyr%2Fhouse-signets-3d0ba0b07e90bdb6%2Foriginal\.png(?:\?|$)/i.test(source)
    ? getCharacterIconPath('traits', 'gildas-siegelring') : source;
}

// Only opt our own atlas frames into the smaller variant. A hand-picked image,
// a remote URL or an older Aleria collection has its own delivery contract.
export function characterIconThumbnail(source) {
  return source?.includes(root) ? source.replace(/(?<!-thumb)\.webp$/, '-thumb.webp') : source;
}

export function isInheritedIcon(source, kind) {
  if (!source) return false;
  const path = String(source).replace(/%20/gi, ' ');
  if (/\/(?:Platzhalter|placeholder)\.(?:png|webp|svg)(?:[?#]|$)/i.test(path)) return true;
  if (/(?:^|\/)IconOrdner\/Traits Icon\//i.test(path)) return true;
  // The spell picker also offers these illustrations as deliberate choices.
  if (kind !== 'spell' && /(?:^|\/)IconOrdner\/Zauber Icons\/Oblivion Style\//i.test(path)) return true;
  // Cultural packages used to copy the origin's crest into every single trait.
  return kind === 'quirk' && /\/(?:Stammb(?:ä|%C3%A4)ume\/assets\/images\/(?:regions|houses)|Vorschau\/Blutstadt\/assets\/crests|AleriaAlmanach\/public\/assets\/character-origins)\//i.test(path);
}

export function getCharacterIconArt(kind, item = {}) {
  const name = characterIconKey(item.name || item.label);
  switch (kind) {
    case 'background':
      return registered('traits', BACKGROUND_ART, item.id) || registered('traits', BACKGROUND_ART, name);
    case 'quirk':
      return registered('traits', QUIRK_ART, name);
    case 'ability':
      // The Lehensritter and Gildas have different abilities called Schutzpflicht.
      // Personal art is resolved by owner in the ability registry.
      if (name === 'schutzpflicht'
        && ![item.id, item.catalogAbilityId, item.sourceAbilityId].includes('draig-lehensritter-schutzpflicht')) return '';
      return registered('traits', ABILITY_ART, name) || registered('attacks', MANEUVER_ART, name);
    case 'technique': {
      const id = String(item.catalogTechniqueId || item.sourceId || item.id || '').replace(/^technique:/, '');
      const key = TECHNIQUE_ART.get(id);
      if (key) return getCharacterIconPath('attacks', key);
      // Old purchased or copied techniques sometimes retain only a display name.
      return id.startsWith('combat-style-') ? '' : registered('attacks', techniqueNames, name);
    }
    case 'weapon':
      return registered('attacks', WEAPON_ART, name);
    case 'spell':
      // An unlinked legacy arsenal entry and a learned spell can have the same title.
      if (item.catalogReference || item.catalogOrigin || item.userAuthored) return '';
      // Picking a template in the archive replaces its ID with a profile UUID.
      // Keep that known image without matching arbitrary free text by title.
      if (item.icon && registered('spells', SPELL_ART, name) === item.icon) return item.icon;
      return registered('spells', SPELL_ART, item.id);
    default:
      return '';
  }
}
