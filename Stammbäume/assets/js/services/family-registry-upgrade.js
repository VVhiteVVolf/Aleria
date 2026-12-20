import { normalizeFamily } from '../domain/family-schema.js';
import { upgradeCeltigernsWachtDraft } from '../data/celtigerns-wacht-families/legacy-structure-upgrade.js';
import { withCwingodHouseNameUpgrade } from '../data/cwingod-house-name-upgrade.js';
import { houseBiographyDefaultUpgrade } from '../modules/house-biography/house-biography-default-upgrade.js?v=20261104-content-lore-v1';
import { correctRegisteredExtensionValue } from './family-registry-extension-corrections.js';

const ENTITY_COLLECTIONS = Object.freeze([
  'persons',
  'partnerships',
  'parentages',
  'houses',
  'cadetBranches',
  'timeJumps'
]);

function sourceRevision(family) {
  const revision = Number(family?.extensions?.sourceRevision);
  return Number.isInteger(revision) && revision >= 0 ? revision : 0;
}

function shouldApplyManagedEntityFields(registeredFamily, localFamily) {
  // Eine spätere reine Metadatenrevision darf bereits übernommene Genealogie
  // nicht erneut überschreiben. Ohne explizite Grenze gilt das bisherige Verhalten.
  const entitySourceRevision = registeredFamily.extensions?.registryManagedEntitySourceRevision;
  return !Number.isInteger(entitySourceRevision) || sourceRevision(localFamily) < entitySourceRevision;
}

function tombstonesFor(family, collection) {
  return new Set(family?.extensions?.registryTombstones?.[collection] || []);
}

function mergedTombstonesFor(registeredFamily, localFamily, collection) {
  return new Set([
    ...tombstonesFor(registeredFamily, collection),
    ...tombstonesFor(localFamily, collection)
  ]);
}

function registryManagedFieldNames(family, extensionKey) {
  const fieldNames = family?.extensions?.[extensionKey];
  return Array.isArray(fieldNames) ? fieldNames : [];
}

// Optional field revisions let later metadata releases preserve intervening local edits.
function metadataFieldsForUpgrade(registered, localRevision, key, fallback = true) {
  const revisions = registered.extensions?.[key.replace(/Fields$/, 'FieldRevisions')] || {};
  return registryManagedFieldNames(registered, key).filter(field => Number.isInteger(revisions[field])
    ? localRevision < revisions[field] : fallback);
}

function matchesRegisteredDefault(current, registered, previousValues) {
  if (!Array.isArray(previousValues)) return true;
  const serialized = JSON.stringify(current);
  return serialized === JSON.stringify(registered) || previousValues.some(value => JSON.stringify(value) === serialized);
}

function mergeRegisteredManagedFields(registeredValue = {}, localValue = {}, fieldNames = [], previousValues = {}) {
  const result = { ...registeredValue, ...localValue };
  fieldNames.forEach(fieldName => {
    if (Object.hasOwn(registeredValue, fieldName)
      && matchesRegisteredDefault(localValue[fieldName], registeredValue[fieldName], previousValues[fieldName])) {
      result[fieldName] = registeredValue[fieldName];
    }
  });
  return result;
}

function mergeEntityExtensions(registeredExtensions = {}, localExtensions = {}, localSourceRevision = 0, applyManagedFields = true) {
  const result = { ...registeredExtensions, ...localExtensions };
  const managedExtensionFields = metadataFieldsForUpgrade(
    { extensions: registeredExtensions }, localSourceRevision, 'registryManagedExtensionFields', applyManagedFields
  );

  managedExtensionFields.forEach(fieldName => {
    if (Object.hasOwn(registeredExtensions, fieldName)) {
      const mode = registeredExtensions.registryManagedExtensionFieldMergeModes?.[fieldName];
      if (!applyManagedFields && ['remove-known-values', 'replace-known-paths'].includes(mode)) {
        result[fieldName] = correctRegisteredExtensionValue({ mode,
          registered: registeredExtensions[fieldName], local: localExtensions[fieldName],
          corrections: registeredExtensions.registryManagedExtensionFieldCorrections?.[fieldName]
        });
        return;
      }
      if (registeredExtensions.registryManagedExtensionFieldMergeModes?.[fieldName] === 'append-unique'
        && Array.isArray(registeredExtensions[fieldName]) && Array.isArray(localExtensions[fieldName])) {
        result[fieldName] = [...new Set([...localExtensions[fieldName], ...registeredExtensions[fieldName]])];
        return;
      }
      result[fieldName] = registeredExtensions[fieldName];
      return;
    }
    delete result[fieldName];
  });
  return result;
}

function mergeEntities(registeredEntities = [], localEntities = [], tombstones = new Set(), applyManagedFields = true, localSourceRevision = 0) {
  const localById = new Map(localEntities.map(entity => [entity.id, entity]));
  const merged = registeredEntities.filter(entity => !tombstones.has(entity.id)).map(entity => {
    const localEntity = localById.get(entity.id);
    if (!localEntity) return entity;

    // Einzelne Quellenkorrekturen dürfen bereits übernommene Nachbardaten erhalten.
    const entityRevision = entity.extensions?.registryManagedSourceRevision;
    const applyEntityFields = Number.isInteger(entityRevision)
      ? localSourceRevision < entityRevision : applyManagedFields;
    const fieldRevisions = entity.extensions?.registryManagedFieldRevisions || {};
    // Feldgenaue spätere Korrekturen gelten auch nach der strukturellen Revision;
    // bereits übernommene Nachbardaten und Ansichtseinstellungen bleiben lokal.
    const registryManagedFields = Array.isArray(entity.extensions?.registryManagedFields)
      ? entity.extensions.registryManagedFields.filter(field => Number.isInteger(fieldRevisions[field])
        ? localSourceRevision < fieldRevisions[field] : applyManagedFields && applyEntityFields)
      : [];
    const result = {
      ...entity,
      ...localEntity,
      // A later layout-only extension can be upgraded independently of an
      // already adopted biography or the person's other managed fields.
      extensions: mergeEntityExtensions(entity.extensions, localEntity.extensions, localSourceRevision, applyEntityFields)
    };
    registryManagedFields.forEach(fieldName => {
      if (fieldName !== 'id' && fieldName !== 'extensions' && Object.hasOwn(entity, fieldName)) {
        // Editorial defaults may be replaced only while the saved value still
        // matches a known former default. Personal research remains local.
        const previousValues = entity.extensions?.registryManagedFieldPreviousValues?.[fieldName];
        if (!matchesRegisteredDefault(localEntity[fieldName], entity[fieldName], previousValues)) {
          return;
        }
        // A source revision that only fills missing data preserves locally
        // supplied values. Later explicit corrections keep their usual rules.
        const fillOnlyRevision = entity.extensions?.registryManagedFieldFillOnlyRevisions?.[fieldName];
        if (Number.isInteger(fillOnlyRevision) && fillOnlyRevision === fieldRevisions[fieldName] && localEntity[fieldName]) return;
        result[fieldName] = entity[fieldName];
      }
    });
    return result;
  });
  const registeredIds = new Set(registeredEntities.map(entity => entity.id));
  localEntities.forEach(entity => {
    if (!registeredIds.has(entity.id) && !tombstones.has(entity.id)) merged.push(entity);
  });
  return merged;
}

function resemblesRegisteredSnapshot(registeredFamily, localFamily) {
  if (registeredFamily?.document?.id !== localFamily?.document?.id) return false;
  const founderPartnership = (registeredFamily.partnerships || []).find(partnership => (
    partnership.id === registeredFamily.lineage?.founderPartnershipId
  ));
  if (!founderPartnership?.participantIds?.length) return false;
  const localPersonIds = new Set((localFamily.persons || []).map(person => person.id));
  return founderPartnership.participantIds.every(personId => localPersonIds.has(personId));
}

function missesRegisteredStructure(registeredFamily, localFamily) {
  return ENTITY_COLLECTIONS.some(collection => {
    const localIds = new Set((localFamily[collection] || []).map(entity => entity.id));
    const tombstones = tombstonesFor(localFamily, collection);
    return (registeredFamily[collection] || []).some(entity => !localIds.has(entity.id) && !tombstones.has(entity.id));
  });
}

export function isUntouchedBlankFamily(record) {
  const family = record?.family;
  if (family?.extensions?.blankFamily !== true) return false;

  const persons = family.persons || [];
  const partnerships = family.partnerships || [];
  const parentages = family.parentages || [];
  if (!persons.length && !partnerships.length && !parentages.length) return true;

  const familyId = family.document?.id || record?.id || '';
  const founderIds = [`${familyId}-gruender`, `${familyId}-gruenderin`];
  const founderPartnershipId = `marriage-${familyId}-founders`;
  const onlyFactoryFounders = persons.length === 2
    && persons.every(person => founderIds.includes(person.id) && person.name === '???');
  const onlyFactoryPartnership = partnerships.length === 1
    && partnerships[0].id === founderPartnershipId
    && founderIds.every(personId => partnerships[0].participantIds?.includes(personId));

  return onlyFactoryFounders
    && onlyFactoryPartnership
    && !parentages.length
    && !(family.cadetBranches || []).length
    && !(family.timeJumps || []).length
    && family.lineage?.founderPartnershipId === founderPartnershipId;
}

export function needsRegisteredFamilyUpgrade(registeredFamily, localFamily) {
  const localRevision = sourceRevision(localFamily);
  const registeredRevision = sourceRevision(registeredFamily);
  if (registeredRevision <= 0) return false;
  const knownRegistrySnapshot = localRevision > 0 || resemblesRegisteredSnapshot(registeredFamily, localFamily);
  if (!knownRegistrySnapshot) return false;
  return registeredRevision > localRevision
    || missesRegisteredStructure(registeredFamily, localFamily)
    || (shouldApplyManagedEntityFields(registeredFamily, localFamily) && (
      Number(localFamily.view?.ancestorDepth || 0) < Number(registeredFamily.view?.ancestorDepth || 0)
      || Number(localFamily.view?.descendantDepth || 0) < Number(registeredFamily.view?.descendantDepth || 0)
    ));
}

export function resolveRegisteredFamilyUpgrade(registeredInput, localInput) {
  const sourceFamily = normalizeFamily(registeredInput);
  const local = upgradeCeltigernsWachtDraft(sourceFamily, normalizeFamily(localInput));
  const applyManagedEntityFields = shouldApplyManagedEntityFields(sourceFamily, local);
  // Biography-only revisions must not add fresh naming-upgrade metadata to
  // otherwise unchanged house nodes. Explicit source field patches remain on
  // the registered entities and are handled by their existing field revisions.
  const registered = applyManagedEntityFields ? withCwingodHouseNameUpgrade(sourceFamily) : sourceFamily;
  const registeredRevision = sourceRevision(registered);
  const localRevision = sourceRevision(local);
  if (!needsRegisteredFamilyUpgrade(registered, local)) return local;

  const mergedTombstones = Object.fromEntries(ENTITY_COLLECTIONS.map(collection => [
    collection,
    mergedTombstonesFor(registered, local, collection)
  ]));
  const mergedCollections = Object.fromEntries(ENTITY_COLLECTIONS.map(collection => [
    collection,
    mergeEntities(registered[collection], local[collection], mergedTombstones[collection], applyManagedEntityFields, localRevision)
  ]));
  const mergedRegistryTombstones = Object.fromEntries(ENTITY_COLLECTIONS.flatMap(collection => {
    const ids = [...mergedTombstones[collection]];
    return ids.length ? [[collection, ids]] : [];
  }));
  const mergedHouseProfile = mergeRegisteredManagedFields(
    registered.document.houseProfile,
    local.document.houseProfile,
    metadataFieldsForUpgrade(registered, localRevision, 'registryManagedHouseProfileFields'),
    registered.extensions?.registryManagedHouseProfileFieldPreviousValues
  );
  const mergedDocument = mergeRegisteredManagedFields(
    registered.document,
    local.document,
    metadataFieldsForUpgrade(registered, localRevision, 'registryManagedDocumentFields'),
    registered.extensions?.registryManagedDocumentFieldPreviousValues
  );
  const mergedView = mergeRegisteredManagedFields(
    registered.view,
    local.view,
    metadataFieldsForUpgrade(registered, localRevision, 'registryManagedViewFields', applyManagedEntityFields),
    registered.extensions?.registryManagedViewFieldPreviousValues
  );
  const managedLineageFields = metadataFieldsForUpgrade(registered, localRevision, 'registryManagedLineageFields', applyManagedEntityFields);
  const mergedLineage = mergeRegisteredManagedFields(
    registered.lineage,
    local.lineage,
    managedLineageFields,
    registered.extensions?.registryManagedLineageFieldPreviousValues
  );
  const mergedExtensions = mergeRegisteredManagedFields(
    registered.extensions,
    local.extensions,
    metadataFieldsForUpgrade(registered, localRevision, 'registryManagedExtensionFields')
  );
  const registryManagedUpgradeMetadata = Object.fromEntries([
    'registryManagedDocumentFields',
    'registryManagedDocumentFieldPreviousValues',
    'registryManagedDocumentFieldRevisions',
    'registryManagedEntitySourceRevision',
    'registryManagedExtensionFields',
    'registryManagedExtensionFieldRevisions',
    'registryManagedHouseProfileFields',
    'registryManagedHouseProfileFieldRevisions',
    'registryManagedHouseProfileFieldPreviousValues',
    'registryManagedLineageFields',
    'registryManagedLineageFieldRevisions',
    'registryManagedLineageFieldPreviousValues',
    'registryManagedRecordFields',
    'registryManagedViewFields',
    'registryManagedViewFieldRevisions',
    'registryManagedViewFieldPreviousValues'
  ].flatMap(extensionKey => {
    const fieldNames = registered.extensions?.[extensionKey];
    if (extensionKey === 'registryManagedEntitySourceRevision') {
      return Number.isInteger(fieldNames) ? [[extensionKey, fieldNames]] : [];
    }
    if (extensionKey.endsWith('FieldRevisions') || extensionKey.endsWith('FieldPreviousValues')) return fieldNames && typeof fieldNames === 'object'
      ? [[extensionKey, { ...fieldNames }]] : [];
    return Array.isArray(fieldNames) ? [[extensionKey, [...fieldNames]]] : [];
  }));

  return normalizeFamily({
    ...registered,
    ...local,
    ...mergedCollections,
    document: {
      ...mergedDocument,
      houseProfile: mergedHouseProfile
    },
    lineage: {
      ...mergedLineage,
      originHouse: managedLineageFields.includes('originHouse')
        ? mergedLineage.originHouse
        : registeredRevision > localRevision && applyManagedEntityFields
        ? registered.lineage.originHouse
        : {
            ...registered.lineage.originHouse,
            ...local.lineage.originHouse
          }
    },
    presentation: {
      ...registered.presentation,
      ...local.presentation,
      relationshipColors: {
        ...registered.presentation.relationshipColors,
        ...local.presentation.relationshipColors
      }
    },
    view: {
      ...mergedView,
      ancestorDepth: applyManagedEntityFields
        ? Math.max(registered.view.ancestorDepth, local.view.ancestorDepth) : mergedView.ancestorDepth,
      descendantDepth: applyManagedEntityFields
        ? Math.max(registered.view.descendantDepth, local.view.descendantDepth) : mergedView.descendantDepth
    },
    extensions: {
      ...mergedExtensions,
      ...houseBiographyDefaultUpgrade(registered, local),
      ...registryManagedUpgradeMetadata,
      registryTombstones: mergedRegistryTombstones,
      sourceRevision: registeredRevision,
      registryUpgrade: {
        fromRevision: localRevision,
        toRevision: registeredRevision
      }
    }
  });
}
