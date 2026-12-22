import { projectCharacterArchiveCompanionAliases } from './character-archive-companion-aliases.js';
import { normalizeSpellCatalogReference } from '../spell-catalog/spell-catalog.js';
import { projectLearnedSpellForArchive } from '../spell-catalog/spell-catalog-archive.js';
import { getDevelopmentTraitId, getDevelopmentTechniqueId } from '../character-development/development-entry-reference.js';
import { getCharacterClassIds } from '../character-development/character-training-state.js';
import { getCharacterCreationTemplate } from '../combat/character-creation-templates.js';
import { normalizeCombatSpell } from '../combat/combat-profile-model.js?v=20260928-equipment-art-v4';
import { resolveEquipmentImage, projectEquipmentArtwork } from '../character-equipment/equipment-artwork.js?v=20260928-equipment-art-v4';
import { getCharacterArchiveCanonicalKey } from './character-archive-identity.js';
import { getCharacterArchiveEntrySignature, getCharacterArchiveLogicalIdentity, isExplicitCharacterArchiveVariant } from './character-archive-entry-equivalence.js';

export const CHARACTER_ARCHIVE_SCHEMA_VERSION = 2;
export const CHARACTER_ARCHIVE_ICON_ASSIGNMENT_VERSION = 1;

export const CHARACTER_ARCHIVE_KINDS = Object.freeze([
  { id: 'spell', label: 'Zauber', singular: 'Zauber', group: 'Magie', collection: 'magic.spells', editorKind: 'spell', symbol: '✦' },
  { id: 'trait', label: 'Traits & Marotten', singular: 'Trait', group: 'Persönlichkeit', collection: 'quirks', editorKind: 'quirk', symbol: '◆' },
  { id: 'ability', label: 'Fähigkeiten', singular: 'Fähigkeit', group: 'Können', collection: 'abilities', editorKind: 'ability', symbol: '★' },
  { id: 'technique', label: 'Kampftechniken, Formen & Attacken', singular: 'Attacke / Technik', group: 'Kampf', collection: 'techniques', editorKind: 'technique', symbol: '⚔' },
  { id: 'attack', label: 'Waffen', singular: 'Waffe', group: 'Kampf', collection: 'weapons', editorKind: 'weapon', symbol: '†' },
  { id: 'condition', label: 'Zustände & Effekte', singular: 'Zustand', group: 'Regeln', collection: 'conditions', symbol: '◈' },
  { id: 'skill', label: 'Fertigkeiten', singular: 'Fertigkeit', group: 'Können', collection: 'skills', symbol: '◇' },
  { id: 'combat-style', label: 'Kampftechnik / Form', singular: 'Kampftechnik / Form', group: 'Kampf', navigationKind: 'technique', symbol: '♜' },
  { id: 'class', label: 'Klassen', singular: 'Klasse', group: 'Herkunft', symbol: '♛' },
  { id: 'ancestry', label: 'Völker', singular: 'Volk', group: 'Herkunft', symbol: '♟' },
  { id: 'background', label: 'Herkünfte', singular: 'Herkunft', group: 'Herkunft', symbol: '⌂' },
  { id: 'origin', label: 'Regionale Herkunft', singular: 'Herkunft', group: 'Herkunft', symbol: '⌖' },
  { id: 'register-pferde', label: 'Pferde', singular: 'Pferd', group: 'Register', registerCategory: 'pferde', symbol: '♞' },
  { id: 'register-vieh', label: 'Vieh', singular: 'Vieh', group: 'Register', registerCategory: 'vieh', symbol: '❖' },
  { id: 'register-alchemie', label: 'Alchemie & Tränke', singular: 'Alchemie', group: 'Register', registerCategory: 'alchemie', symbol: '⚗' },
  { id: 'register-speisen', label: 'Speisen', singular: 'Speise', group: 'Register', registerCategory: 'speisen', symbol: '❧' },
  { id: 'register-arkanes', label: 'Arkanes', singular: 'Arkanum', group: 'Register', registerCategory: 'arkanes', symbol: '☄' },
  { id: 'register-waffen', label: 'Waffen (Register)', singular: 'Ware', group: 'Register', registerCategory: 'waffen', symbol: '⚒' },
  { id: 'register-ruestungen', label: 'Rüstungen (Register)', singular: 'Rüstung', group: 'Register', registerCategory: 'ruestungen', symbol: '◇' },
  { id: 'register-getraenke', label: 'Getränke', singular: 'Getränk', group: 'Register', registerCategory: 'getraenke', symbol: '♜' },
  { id: 'register-werkzeuge', label: 'Werkzeuge', singular: 'Werkzeug', group: 'Register', registerCategory: 'werkzeuge', symbol: '⚒' },
  { id: 'register-sonstiges', label: 'Sonstige Güter', singular: 'Ware', group: 'Register', registerCategory: 'sonstiges', symbol: '◈' }
]);

const KIND_BY_ID = new Map(CHARACTER_ARCHIVE_KINDS.map(kind => [kind.id, kind]));
const PROFILE_COLLECTIONS = Object.freeze([
  ['attack', 'weapons'],
  ['technique', 'techniques'],
  ['trait', 'quirks'],
  ['condition', 'conditions'],
  ['ability', 'abilities'],
  ['skill', 'skills']
]);
const REGISTER_KIND_BY_CATEGORY = new Map(
  [...CHARACTER_ARCHIVE_KINDS.filter(kind => kind.registerCategory).map(kind => [kind.registerCategory, kind.id]),
    ['cenyr-ruestungen', 'register-ruestungen']]
);

export function cloneArchiveValue(value, fallback = null) {
  if (value == null) return fallback;
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

export function normalizeArchiveSearchText(value) {
  return String(value ?? '')
    .toLocaleLowerCase('de')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function slugifyArchiveValue(value, fallback = 'eintrag') {
  return normalizeArchiveSearchText(value).replace(/\s+/g, '-').slice(0, 90) || fallback;
}

export function getCharacterArchiveKind(kindId) {
  return KIND_BY_ID.get(String(kindId || '')) || KIND_BY_ID.get('ability');
}

export function makeCharacterArchiveKey(kind, name) {
  return `${String(kind || 'ability')}::${normalizeArchiveSearchText(name)}`;
}

export function makeCharacterArchiveId(kind, name) {
  return `${slugifyArchiveValue(kind, 'entry')}--${slugifyArchiveValue(name)}`.slice(0, 150);
}

function normalizeTags(value) {
  const list = Array.isArray(value) ? value : String(value || '').split(/[;,·]/g);
  return [...new Set(list.map(item => String(item || '').trim()).filter(Boolean))].slice(0, 40);
}

function normalizeSources(value) {
  const list = Array.isArray(value) ? value : [];
  const byKey = new Map();
  list.forEach(source => {
    const kind = String(source?.kind || 'archive').trim();
    const id = String(source?.id || '').trim();
    const name = String(source?.name || '').trim();
    const key = `${kind}::${id || normalizeArchiveSearchText(name)}`;
    if (!id && !name) return;
    byKey.set(key, { kind, id, name });
  });
  return [...byKey.values()].slice(0, 80);
}

function getDescription(data = {}, fallback = '') {
  return String(
    fallback
    || data.description
    || data.effect
    || data.notes
    || data.subtitle
    || data.appliesWhen
    || ''
  ).trim();
}

export function normalizeCharacterArchiveEntry(value = {}) {
  const kind = KIND_BY_ID.has(String(value.kind || '')) ? String(value.kind) : 'ability';
  const data = value.data && typeof value.data === 'object' ? cloneArchiveValue(value.data, {}) : {};
  if (kind === 'spell' && Object.keys(data).length) {
    Object.assign(data, normalizeCombatSpell(data));
  }
  const name = String((kind === 'spell' && data.catalogReference ? data.name : '') || value.name || data.name || data.label || '').trim();
  const canonicalKey = getCharacterArchiveCanonicalKey(kind, data, name);
  const id = String(value.id || '').trim() || (canonicalKey ? `${kind}--${canonicalKey}` : makeCharacterArchiveId(kind, name));
  const iconAssignmentVersion = Number(value.iconAssignmentVersion) === CHARACTER_ARCHIVE_ICON_ASSIGNMENT_VERSION ? CHARACTER_ARCHIVE_ICON_ASSIGNMENT_VERSION : 0;
  const resetSpellIcon = kind === 'spell' && !iconAssignmentVersion;
  // Resolving catalogue rules supplies default artwork again. A saved empty
  // choice belongs to the archive and must survive subsequent normalization.
  const clearedCatalogIcon = kind === 'spell' && data.catalogReference && data.userAuthored === true
    && value.icon === '' && !value.iconOverride;
  if (resetSpellIcon || clearedCatalogIcon) delete data.icon;
  const iconOverride = resetSpellIcon ? '' : String(value.iconOverride || '').trim();
  const equipmentKind = ['attack', 'register-waffen', 'register-ruestungen'].includes(kind);
  let equipmentIcon = '';
  if (equipmentKind) {
    const characterId = data.ownerCharacterId || (value.sources || []).find(source => source.kind === 'character')?.id || '';
    data.image = resolveEquipmentImage(data, { characterId });
    equipmentIcon = resolveEquipmentImage({ ...data, image: value.icon || data.icon || data.image }, { characterId });
  }
  const dataIcon = String(data.icon || (equipmentKind ? data.image : '') || '').trim();
  const updatedAt = String(value.updatedAt || '').trim();
  return {
    schemaVersion: CHARACTER_ARCHIVE_SCHEMA_VERSION,
    id,
    key: canonicalKey || (kind === 'spell' && normalizeSpellCatalogReference(data.catalogReference)
      ? `spell::catalog::${data.catalogReference.id}@${data.catalogReference.revision}`
      : kind === 'spell' && normalizeSpellCatalogReference(data.catalogOrigin)
        ? `spell::custom::${data.catalogOrigin.id}@${data.catalogOrigin.revision}::${normalizeArchiveSearchText(name)}`
      : makeCharacterArchiveKey(kind, name)),
    kind,
    name,
    description: getDescription(data, kind === 'spell' ? data.description || value.description : value.description),
    icon: resetSpellIcon ? '' : iconOverride || equipmentIcon || String(value.icon || dataIcon).trim(),
    iconOverride,
    iconAssignmentVersion,
    tags: normalizeTags(value.tags?.length ? value.tags : data.tags),
    sources: normalizeSources(value.sources),
    data,
    builtin: value.builtin === true,
    archivedFromProfile: value.archivedFromProfile === true,
    createdAt: String(value.createdAt || updatedAt || '').trim(),
    updatedAt
  };
}

function mergeArchiveEntry(current, incoming) {
  const left = normalizeCharacterArchiveEntry(current);
  const right = normalizeCharacterArchiveEntry(incoming);
  const explicitLeft = isExplicitCharacterArchiveVariant(left);
  const explicitRight = isExplicitCharacterArchiveVariant(right);
  const newerLeftEdit = left.updatedAt && right.updatedAt && left.updatedAt > right.updatedAt;
  // Source copies carry timestamps too. Only actual manual edits outrank a
  // current catalog; equivalent legacy copies contribute provenance, not rules.
  const preferRight = explicitRight !== explicitLeft ? explicitRight
    : explicitRight ? !newerLeftEdit
    : right.builtin !== left.builtin ? right.builtin
    : Object.keys(right.data).length > Object.keys(left.data).length;
  const preferred = preferRight ? right : left;
  const secondary = preferRight ? left : right;
  const combinesBuiltinAndLiveProjection = (left.builtin || right.builtin)
    && !explicitLeft && !explicitRight;
  const iconOwner = preferred.iconAssignmentVersion ? preferred : secondary.iconAssignmentVersion ? secondary : null;
  const data = Object.keys(preferred.data || {}).length ? { ...preferred.data } : { ...secondary.data };
  if (iconOwner) {
    if (iconOwner.icon) data.icon = iconOwner.icon;
    else delete data.icon;
  }
  return normalizeCharacterArchiveEntry({
    ...secondary,
    ...preferred,
    id: preferred.id || secondary.id,
    description: preferred.description || secondary.description,
    icon: iconOwner ? iconOwner.icon : preferred.icon || secondary.icon,
    iconOverride: iconOwner ? iconOwner.iconOverride : preferred.iconOverride || secondary.iconOverride,
    iconAssignmentVersion: iconOwner?.iconAssignmentVersion || 0,
    data,
    tags: [...(left.tags || []), ...(right.tags || [])],
    sources: [...(left.sources || []), ...(right.sources || [])],
    builtin: combinesBuiltinAndLiveProjection || (left.builtin && right.builtin),
    archivedFromProfile: !((explicitLeft && !left.archivedFromProfile) || (explicitRight && !right.archivedFromProfile))
      && (left.archivedFromProfile || right.archivedFromProfile)
  });
}

const IDENTITY_ONLY_KINDS = new Set(['class', 'ancestry', 'background', 'origin']);
const REFERENCE_FIELDS = new Set(['id', 'name', 'label', 'catalogTechniqueId', 'catalogAbilityId',
  'sourceAbilityId', 'developmentTraitId', 'icon', 'image']);

function resolveMinimalArchiveReferences(entries) {
  const families = new Map(), byKey = new Map();
  for (const entry of entries) {
    if (isExplicitCharacterArchiveVariant(entry)) continue;
    if (!families.has(entry.key)) families.set(entry.key, []);
    families.get(entry.key).push(entry);
  }
  for (const [key, family] of families) {
    if (family.length < 2 || !family.some(entry => Object.keys(entry.data).every(field => REFERENCE_FIELDS.has(field)))) continue;
    const published = family.filter(entry => entry.builtin);
    const candidates = published.length ? published : family;
    const full = candidates.filter(entry => !Object.keys(entry.data).every(field => REFERENCE_FIELDS.has(field)));
    if (!IDENTITY_ONLY_KINDS.has(candidates[0].kind) && full.length
      && new Set(full.map(getCharacterArchiveEntrySignature)).size > 1) continue;
    byKey.set(key, [...candidates].sort((a, b) => Object.keys(b.data).length - Object.keys(a.data).length)[0]);
  }
  return entries.map(entry => {
    const canonical = byKey.get(entry.key);
    if (!canonical || canonical === entry || isExplicitCharacterArchiveVariant(entry)
      || !Object.keys(entry.data).every(key => REFERENCE_FIELDS.has(key))) return entry;
    if (entry.kind === 'ability' && JSON.stringify(JSON.parse(getCharacterArchiveLogicalIdentity(entry)).owner)
      !== JSON.stringify(JSON.parse(getCharacterArchiveLogicalIdentity(canonical)).owner)) return entry;
    return normalizeCharacterArchiveEntry({ ...entry, name: canonical.name,
      description: canonical.description, data: canonical.data });
  });
}

export function mergeCharacterArchiveEntries(...entryLists) {
  // A saved manual row is mutable by its own persisted ID. Generated/catalog
  // IDs are references and must never swallow a different rule/form/owner.
  const persisted = new Map(), projections = [];
  for (const raw of projectCharacterArchiveCompanionAliases(entryLists.flat().filter(Boolean))) {
    const entry = normalizeCharacterArchiveEntry(raw);
    if (!entry.name) continue;
    if (!entry.builtin && !entry.archivedFromProfile && (entry.createdAt || entry.updatedAt)) {
      const current = persisted.get(entry.id);
      persisted.set(entry.id, current ? mergeArchiveEntry(current, entry) : entry);
    } else projections.push(entry);
  }
  const groups = new Map();
  for (const entry of resolveMinimalArchiveReferences([...projections, ...persisted.values()])) {
    const identityProjection = IDENTITY_ONLY_KINDS.has(entry.kind)
      && !isExplicitCharacterArchiveVariant(entry);
    const signature = identityProjection ? `identity::${entry.key}` : getCharacterArchiveEntrySignature(entry);
    const current = groups.get(signature);
    groups.set(signature, current ? mergeArchiveEntry(current, entry) : entry);
  }
  return [...groups.values()].sort((a, b) => (
    getCharacterArchiveKind(a.kind).label.localeCompare(getCharacterArchiveKind(b.kind).label, 'de')
    || a.name.localeCompare(b.name, 'de', { sensitivity: 'base', numeric: true })
  ));
}

function entryFromProfileItem(kind, item, source) {
  const name = String(item?.name || item?.label || '').trim();
  if (!name) return null;
  return normalizeCharacterArchiveEntry({
    kind,
    name,
    description: getDescription(item),
    icon: item.icon || '',
    tags: item.tags || [],
    data: item,
    sources: [source],
    archivedFromProfile: true
  });
}

function identityEntry(kind, name, source, data = {}) {
  const label = String(name || '').trim();
  if (!label) return null;
  return normalizeCharacterArchiveEntry({ kind, name: label, data: { name: label, ...data }, sources: [source], archivedFromProfile: true });
}

export function extractCharacterArchiveEntries(record = {}, sourceKind = '') {
  const entityKind = sourceKind || (record.entityType === 'creature' ? 'creature' : 'character');
  const source = {
    kind: entityKind,
    id: String(record.id || '').trim(),
    name: String(record.name || record.displayName || '').trim()
  };
  const profile = record.combatProfile && typeof record.combatProfile === 'object'
    ? projectEquipmentArtwork(record).combatProfile : {};
  const entries = [];

  PROFILE_COLLECTIONS.forEach(([kind, collection]) => {
    (Array.isArray(profile[collection]) ? profile[collection] : []).forEach(item => {
      const entry = entryFromProfileItem(kind, item, source);
      if (entry) entries.push(entry);
    });
  });
  (Array.isArray(profile.magic?.spells) ? profile.magic.spells : []).forEach(item => {
    const entry = entryFromProfileItem('spell', projectLearnedSpellForArchive(item), source);
    if (entry) entries.push(entry);
  });

  const ancestry = profile.identity?.ancestry || record.species || '';
  const className = profile.identity?.archetype || '';
  const classEntries=profile.templateSelections?.classIds?.length>1||profile.templateSelections?.customClass?.name
    ?getCharacterClassIds(profile).map(id=>identityEntry('class',id==='custom'?profile.templateSelections.customClass?.name:getCharacterCreationTemplate('class',id)?.label||id,source,{id}))
    :[identityEntry('class',className,source)];
  const background = profile.identity?.background || '';
  [
    identityEntry('ancestry', ancestry, source),
    ...classEntries,
    identityEntry('background', background, source),
    identityEntry('origin', record.origin, source)
  ].filter(Boolean).forEach(entry => entries.push(entry));

  return mergeCharacterArchiveEntries(entries);
}

function entryFromRegisterItem(item = {}) {
  const kind = REGISTER_KIND_BY_CATEGORY.get(String(item.category || '').trim());
  if (!kind) return null;
  const name = String(item.title || '').trim();
  if (!name) return null;
  return normalizeCharacterArchiveEntry({
    id: `register--${String(item.canonicalKey || makeCharacterArchiveId(kind, name))}`,
    kind,
    name,
    description: item.description || item.details || '',
    icon: item.image || '',
    tags: [item.categoryLabel, item.type, ...(item.tags || [])],
    data: item,
    sources: [{ kind: 'item-register', id: item.canonicalKey, name: item.ownerCharacterName || item.listName || 'Standardgüter' }],
    builtin: true
  });
}

// Spiegelt Waren aus dem Inventar-Register (Markt/Items und Güter) als eigene Bereiche ins
// Charakterbogen-Archiv, damit z.B. Pferderassen oder Alchemie-Waren dort neben den
// Kampfregel-Bausteinen auffindbar sind. Fehlt der globale Registerindex (Modul noch nicht
// geladen), bleibt die Liste einfach leer statt zu werfen.
export function projectItemRegisterArchiveEntries(items = []) {
  return mergeCharacterArchiveEntries((Array.isArray(items) ? items : []).map(entryFromRegisterItem).filter(Boolean));
}

export function extractItemRegisterArchiveEntries() {
  const buildIndex = globalThis.itemDbBuildIndex;
  if (typeof buildIndex !== 'function') return [];
  let items = [];
  try {
    items = buildIndex();
  } catch (error) {
    console.info('Inventar-Register konnte nicht ins Charakterbogen-Archiv gespiegelt werden.', error);
    return [];
  }
  return projectItemRegisterArchiveEntries(items);
}

export function createCharacterArchiveProfileItem(entry, collection = '') {
  const normalized = normalizeCharacterArchiveEntry(entry);
  const data = cloneArchiveValue(normalized.data, {});
  const traitId=normalized.kind==='trait'?getDevelopmentTraitId(data):'';
  if(traitId)data.developmentTraitId=traitId;
  const abilityId = normalized.kind === 'ability' ? String(data.catalogAbilityId || data.sourceAbilityId || data.id || '') : '';
  if (abilityId) data.catalogAbilityId = abilityId;
  if(normalized.kind==='technique'&&getDevelopmentTechniqueId(data).startsWith('combat-style-'))data.catalogTechniqueId=getDevelopmentTechniqueId(data);
  const prefix = collection || getCharacterArchiveKind(normalized.kind).collection || normalized.kind;
  const id = globalThis.crypto?.randomUUID?.()
    || `${slugifyArchiveValue(prefix)}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  data.id = id;
  data.name = normalized.name;
  if (normalized.description && !data.description) data.description = normalized.description;
  if (normalized.icon) data.icon = normalized.icon;
  delete data.sourceCharacter;
  delete data.sourceCharacterId;
  delete data.sourceClassId;
  return data;
}

export function getCharacterArchiveEntrySearchText(entry = {}) {
  const kind = getCharacterArchiveKind(entry.kind);
  return normalizeArchiveSearchText([
    entry.name,
    entry.description,
    kind.label,
    kind.group,
    ...(entry.tags || []),
    ...(entry.sources || []).flatMap(source => [source.name, source.kind]),
    entry.data?.school,
    entry.data?.catalogReference?.id,
    entry.data?.damageType,
    entry.data?.trainingForm,
    entry.data?.group,
    entry.data?.subtitle,
    ...Object.values(entry.data?.archivePlacement || {})
  ].join(' '));
}
