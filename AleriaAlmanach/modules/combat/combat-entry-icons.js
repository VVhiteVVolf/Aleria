import { getArchiveTraitIconSource } from '../character-archive/character-archive-trait-icons.js';
import { characterIconDisplaySource, getCharacterIconArt, isInheritedIcon } from './character-icon-art.js';
import { getCombatTechniqueIconSource, getWeaponAttackIconSource } from '../combat-styles/combat-technique-icons.js?v=20261215-combat-icons-v1';
import { resolveCombatImageSource } from './combat-image-sources.js';
import { getCombatResourceIconPresentation } from './combat-resource-icons.js?v=20261218-oekonomie-v1';
import { getCharacterAbilityIconSource } from '../character-archive/character-archive-ability-icons.js';
import { getCombatConditionIconId, getCombatConditionIconSource } from '../combat-status/combat-condition-icons.js';

const ICON_ROOT = '../../../IconOrdner';
const CARD_ICON_ROOT = '../../../IconOrdner/Zauberkarten Icons';

function assetUrl(path) {
  return new URL(`${ICON_ROOT}/${path}`, import.meta.url).href;
}

function cardIconUrl(path) {
  return new URL(`${CARD_ICON_ROOT}/${path}`, import.meta.url).href;
}

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('de');
}

function entrySearchText(entry = {}) {
  return normalizeSearchText([
    entry.name,
    entry.school,
    entry.type,
    entry.delivery,
    entry.damageType,
    entry.tags,
    entry.description,
    entry.appliesWhen,
    entry.source
  ].filter(Boolean).join(' '));
}

function matchAsset(searchText, mappings, fallbackPath) {
  const match = mappings.find(([keywords]) => keywords.some(keyword => searchText.includes(keyword)));
  return assetUrl(match?.[1] || fallbackPath);
}

const SPELL_ICON_MAPPINGS = Object.freeze([
  [['sonne', 'sun', 'strahlend', 'radiant', 'heilig'], 'meisterzauber/sonnenfeuer'],
  [['feuer', 'fire', 'flamme', 'brand', 'brenn'], 'elemente/f15'],
  [['frost', 'kalte', 'kalt', 'cold', 'eis'], 'meisterzauber/froststrahl'],
  [['blitz', 'lightning', 'shock', 'donner', 'thunder', 'sturm'], 'elemente/bl05'],
  [['heil', 'restore', 'regeneration', 'lebenskraft'], 'restitution/r05'],
  [['schild', 'schutz', 'barriere', 'shield'], 'grundzauber/schild'],
  [['absorb', 'entzieh', 'raub'], 'schnellzauber/lebensentzug'],
  [['unsichtbar', 'invisible', 'invisibility'], 'zauberausbau/unsichtbarkeit'],
  [['schatten', 'dunkel', 'darkness'], 'zauberausbau/dunkelheit'],
  [['licht', 'light'], 'verzauberung/vz25'],
  [['gift', 'poison', 'saure', 'acid'], 'zauberausbau/giftgriff'],
  [['lahm', 'paraly', 'stun', 'erstarr'], 'zauberausbau/person-festhalten'],
  [['bezauber', 'charm', 'verfuhr'], 'bezauberung/bz29'],
  [['ruhe', 'calm', 'besanftig'], 'bezauberung/bz42'],
  [['zorn', 'frenzy', 'raserei', 'rage'], 'divinity/kampfrausch'],
  [['beschwor', 'summon', 'rufung'], 'schnellzauber/beschworenes-schwert'],
  [['untot', 'undead', 'seele', 'nekro', 'necrotic'], 'schnellzauber/seelenfalle'],
  [['bann', 'dispel', 'aufheb'], 'entzauberung/ez24'],
  [['entdeck', 'detect', 'aufspur'], 'erkenntnis/er15'],
  [['telekin', 'fernbeweg'], 'zauberausbau/telekinese'],
  [['wasser', 'water'], 'zauberausbau/wasser-formen'],
  [['stark', 'fortify', 'verstark', 'buff', 'aura'], 'zauberausbau/staerke-wiederherstellen'],
  [['schwach', 'weakness', 'debuff', 'schwach'], 'zauberausbau/symbol-der-schwaeche']
]);

function spellSuggestion(searchText) {
  const match = SPELL_ICON_MAPPINGS.find(([keywords]) => keywords.some(keyword => searchText.includes(keyword)));
  if (match) return new URL(`../../../Magie/assets/zauberzeichen/${match[1]}-v1.webp`, import.meta.url).href;
  return searchText.trim() ? resolveCombatImageSource(getCharacterIconArt('spell', { id: 'zauberbuch' })) : '';
}

const CONDITION_ICON_MAPPINGS = Object.freeze([
  [['brenn', 'feuer', 'burning'], 'Zauber Icons/Baldurs Gate/Condition Icons/Burning_Condition_Icon.webp'],
  [['blut', 'bleed'], 'Zauber Icons/Baldurs Gate/Condition Icons/Bleeding_Condition_Icon.webp'],
  [['blind'], 'Zauber Icons/Baldurs Gate/Condition Icons/Blinded_Condition_Icon.webp'],
  [['gift', 'poison'], 'Zauber Icons/Baldurs Gate/Condition Icons/Poisoned_Condition_Icon.webp'],
  [['gelahmt', 'paralys'], 'Zauber Icons/Baldurs Gate/Condition Icons/Paralysed_Condition_Icon.webp'],
  [['betäubt', 'betaubt', 'stun'], 'Zauber Icons/Baldurs Gate/Condition Icons/Stunned_Condition_Icon.webp'],
  [['liegend', 'prone', 'niedergeschlagen'], 'Zauber Icons/Baldurs Gate/Condition Icons/Prone_Condition_Icon.webp'],
  [['gefesselt', 'restrain'], 'Zauber Icons/Baldurs Gate/Condition Icons/Restrained_Condition_Icon.webp'],
  [['verstrickt', 'ensnar'], 'Zauber Icons/Baldurs Gate/Condition Icons/Ensnared_Condition_Icon.webp'],
  [['schlaf', 'sleep'], 'Zauber Icons/Baldurs Gate/Condition Icons/Sleeping_Condition_Icon.webp'],
  [['bewusstlos', 'unconscious'], 'Zauber Icons/Baldurs Gate/Condition Icons/Unconscious_Condition_Icon.webp'],
  [['tot', 'dead'], 'Zauber Icons/Baldurs Gate/Condition Icons/Dead_Condition_Icon.webp'],
  [['nass', 'wet'], 'Zauber Icons/Baldurs Gate/Condition Icons/Wet_Condition_Icon.webp'],
  [['kalt', 'frost', 'eis', 'chilled'], 'Zauber Icons/Baldurs Gate/Condition Icons/Chilled_Condition_Icon.webp'],
  [['versteinert', 'petrif'], 'Zauber Icons/Baldurs Gate/Condition Icons/Petrified_Condition_Icon.webp'],
  [['bezaubert', 'charmed'], 'Zauber Icons/Baldurs Gate/Condition Icons/Charmed_Condition_Icon.webp'],
  [['gesegnet', 'segen', 'bless'], 'Zauber Icons/Baldurs Gate/Condition Icons/Bless_Condition_Icon.webp'],
  [['überrascht', 'uberrascht', 'surpris'], 'Zauber Icons/Baldurs Gate/Condition Icons/Surprised_Condition_Icon.webp'],
  [['benommen', 'dazed'], 'Zauber Icons/Baldurs Gate/Condition Icons/Dazed_Condition_Icon.webp']
]);

const DAMAGE_TYPE_MAPPINGS = Object.freeze([
  [['saure', 'acid'], 'Acid'],
  [['wucht', 'bludgeon'], 'Bludgeoning'],
  [['kalte', 'kalt', 'frost', 'cold', 'eis'], 'Cold'],
  [['feuer', 'fire', 'brand'], 'Fire'],
  [['energie', 'force', 'magie', 'arkan'], 'Force'],
  [['blitz', 'lightning', 'shock'], 'Lightning'],
  [['nekro', 'necrotic', 'tod'], 'Necrotic'],
  [['stich', 'piercing'], 'Piercing'],
  [['gift', 'poison'], 'Poison'],
  [['psych', 'mental'], 'Psychic'],
  [['strahl', 'radiant', 'heilig'], 'Radiant'],
  [['hieb', 'schnitt', 'schneid', 'slashing'], 'Slashing'],
  [['donner', 'thunder', 'schall'], 'Thunder']
]);

function getDamageAssetKey(damageType, fallback = 'Force') {
  const searchText = normalizeSearchText(damageType);
  return DAMAGE_TYPE_MAPPINGS.find(([keywords]) => keywords.some(keyword => searchText.includes(keyword)))?.[1] || fallback;
}

function getAutomaticEntryIconSource(kind, entry = {}, ownerContext = {}) {
  if (kind === 'ability') {
    const abilityIcon = getCharacterAbilityIconSource(entry, ownerContext);
    if (abilityIcon) return resolveCombatImageSource(abilityIcon);
  }
  if (kind === 'technique' || kind === 'ability') {
    const techniqueIcon = getCombatTechniqueIconSource(entry);
    if (techniqueIcon) return techniqueIcon;
  }
  if (kind === 'weapon' || kind === 'attack') return getWeaponAttackIconSource(entry);
  const art = getCharacterIconArt(kind, entry);
  if (art) return resolveCombatImageSource(art);
  const searchText = entrySearchText(entry);
  if (kind === 'spell') {
    return spellSuggestion(searchText);
  }
  if (kind === 'condition') {
    if (entry.presetId && getCombatConditionIconId({ presetId: entry.presetId }) !== 'condition') {
      return getCombatConditionIconSource({ presetId: entry.presetId });
    }
    return matchAsset(searchText, CONDITION_ICON_MAPPINGS, 'Zauber Icons/Baldurs Gate/Condition Icons/Dazed_Condition_Icon.webp');
  }
  if (kind === 'ability' && /zauber|magie|arkan|aura|gebet|spell|prayer/.test(searchText)) {
    return resolveCombatImageSource(getCharacterIconArt('spell', { id: 'arkaner-impuls' }));
  }
  if (kind === 'technique') return getWeaponAttackIconSource({ ...entry, weaponType: entry.weaponTypes?.[0] });
  return resolveCombatImageSource(getArchiveTraitIconSource(entry));
}

export function getCombatEntryIconPresentation(kind, entry = {}, ownerContext = {}) {
  // Archive imports can carry the inventory image in both fields.
  const equipmentImage = (kind === 'weapon' || kind === 'attack') && entry.image && entry.image === entry.icon;
  const selected = entry.iconOverride || (equipmentImage ? '' : entry.icon);
  const customSource = resolveCombatImageSource(kind === 'ability' ? characterIconDisplaySource(selected) : selected);
  if (kind === 'spell' && entry.catalogReference) {
    return { source: customSource, fallbackSource: '', custom: Boolean(customSource) };
  }
  const inherited = !entry.iconOverride && isInheritedIcon(customSource, kind);
  const fallbackSource = getAutomaticEntryIconSource(kind, inherited ? { ...entry, icon: '' } : entry, ownerContext);
  const useArtwork = inherited && Boolean(fallbackSource);
  return {
    source: useArtwork ? fallbackSource : customSource || fallbackSource,
    fallbackSource,
    custom: !useArtwork && Boolean(customSource)
  };
}

export function getDamageTypeIconSource(damageType) {
  return assetUrl(`Zauber Icons/Baldurs Gate/Schadensarten/${getDamageAssetKey(damageType)}_Damage_Icon.png`);
}

export function getActivationIconSource(activationType) {
  const id = String(activationType || '').toLowerCase();
  if (id === 'passive') return cardIconUrl('Aktionskosten/Passiv.svg');
  const base = new URL('../../', import.meta.url);
  return getCombatResourceIconPresentation({ id }, base).source
    || getCombatResourceIconPresentation({ id: 'action' }, base).source;
}

// "Auflösung" beschreibt WIE ein Zauber/eine Technik entschieden wird (Zauberangriff vs.
// Rettungswurf vs. automatische Wirkung) - vorher zeigte diese Kachel faelschlich ein
// Schadenstyp-Icon (getDamageTypeIconSource), obwohl das Label "Auflösung" nie den Schaden meint.
export function getResolutionIconSource({ resolutionType, saveAttribute } = {}) {
  if (resolutionType === 'saving-throw') {
    const fileName = {
      strength: 'Rettungswurf Staerke.svg',
      dexterity: 'Rettungswurf Geschicklichkeit.svg',
      constitution: 'Rettungswurf Konstitution.svg',
      intelligence: 'Rettungswurf Intelligenz.svg',
      wisdom: 'Rettungswurf Weisheit.svg',
      charisma: 'Rettungswurf Charisma.svg'
    }[String(saveAttribute || '').toLocaleLowerCase('de')] || 'Rettungswurf Allgemein.svg';
    return cardIconUrl(`Rettungswurf und Angriff/${fileName}`);
  }
  if (resolutionType === 'automatic') return cardIconUrl('Rettungswurf und Angriff/Rettungswurf Allgemein.svg');
  return cardIconUrl('Rettungswurf und Angriff/Angriff Fernkampf.svg');
}

export function getRangeIconSource() {
  return cardIconUrl('Reichweite und Ziel/Reichweite.svg');
}

// Dauer-Icon: Konzentration hat Vorrang (eigene, staerker sichtbare Ressourcen-Optik),
// sonst wird aus dem freien Dauer-Text auf eine der sechs Dauer-Kategorien geraten.
export function getDurationIconSource({ duration, concentration } = {}) {
  if (concentration) return cardIconUrl('Ressourcen/Konzentration.svg');
  const searchText = normalizeSearchText(duration);
  if (!searchText || /sofort|instant/.test(searchText)) return cardIconUrl('Dauer/Sofort.svg');
  if (/runde/.test(searchText)) return cardIconUrl('Dauer/Runden.svg');
  if (/minute/.test(searchText)) return cardIconUrl('Dauer/Minuten.svg');
  if (/stunde/.test(searchText)) return cardIconUrl('Dauer/Stunden.svg');
  if (/tag/.test(searchText)) return cardIconUrl('Dauer/Tage.svg');
  if (/dauerhaft|permanent|bis (?:aufgehoben|widerruf)/.test(searchText)) return cardIconUrl('Dauer/Dauerhaft.svg');
  return cardIconUrl('Dauer/Sofort.svg');
}

export function getRollIconSource(formula, damageType) {
  const sides = String(formula || '').match(/[dw](4|6|8|10|12)\b/i)?.[1];
  if (!sides) return assetUrl('Zauber Icons/Baldurs Gate/Würfel Icons/D20.png');
  const damageKey = getDamageAssetKey(damageType, 'Physical');
  const dieKey = ['Bludgeoning', 'Piercing', 'Slashing'].includes(damageKey) ? 'Physical' : damageKey;
  return assetUrl(`Zauber Icons/Baldurs Gate/Würfel Icons/D${sides}_${dieKey}.png`);
}

export const combatEntryIconInternals = Object.freeze({ normalizeSearchText, getDamageAssetKey });
