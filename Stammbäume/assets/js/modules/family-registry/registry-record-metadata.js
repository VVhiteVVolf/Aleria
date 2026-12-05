export function getRegistryRecordMetadata(record) {
  if (record?.registryMetadata) return record.registryMetadata;
  const { document, extensions } = record?.family || {};
  return {
    emblem: document?.emblem,
    houseProfile: document?.houseProfile,
    rankId: document?.houseProfile?.rankId,
    historicalStatus: extensions?.historicalStatus,
    managedProfileFields: extensions?.registryManagedHouseProfileFields,
    managedProfileFieldRevisions: extensions?.registryManagedHouseProfileFieldRevisions,
    managedRecordFields: extensions?.registryManagedRecordFields,
    managedDocumentFields: extensions?.registryManagedDocumentFields,
    managedDocumentFieldRevisions: extensions?.registryManagedDocumentFieldRevisions,
    previousEmblems: extensions?.registryManagedDocumentFieldPreviousValues?.emblem
  };
}

export function createRegistryListingRecord(record) {
  const { id, title, listing, folderPath, additionalPlacements, houseProfile, rankId, family } = record;
  const { houseProfile: documentProfile, ...metadata } = getRegistryRecordMetadata(record);
  const registryMetadata = documentProfile && documentProfile !== houseProfile
    ? { ...metadata, houseProfile: documentProfile }
    : metadata;
  return {
    id, title, listing, folderPath, additionalPlacements, houseProfile, rankId, registryMetadata,
    emblem: record.emblem || family?.document?.emblem || family?.houses?.[0]?.emblem,
    personCount: record.personCount ?? family?.persons?.length ?? 0,
    source: 'registry'
  };
}
