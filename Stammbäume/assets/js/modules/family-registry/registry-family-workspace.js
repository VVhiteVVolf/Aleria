import { createFamilyAssetUploadController } from '../family-assets/family-asset-upload-controller.js';
import { createFamilySyncController } from '../family-sync/family-sync-controller.js?v=20261104-content-lore-v1';
import { createLatestLocalFamilySource } from '../family-sync/latest-local-family-source.js?v=20261104-content-lore-v1';
import { createLocalFamilyRepository } from '../family-sync/local-family-repository.js?v=20261104-content-lore-v1';
import { resolveProjectFamilyOrigin } from '../family-sync/family-origin-resolver.js?v=20261104-content-lore-v1';
import { reconcileInitialFamilyDraft } from '../family-sync/project-origin-reconciliation.js?v=20261104-content-lore-v1';
import * as familyLibrary from '../../services/family-library.js?v=20261104-content-lore-v1';
import { loadPersistedFamily } from '../../services/family-persistence.js';
import { RETIRED_FAMILY_IDS } from './family-id-aliases.js';

/**
 * Resolves the complete registry and local draft precedence for editing and
 * for installations without generated read-only family data.
 */
export function loadRegistryFamilyWorkspace({ familyId, editing, storage }) {
  const localRepository = createLocalFamilyRepository(storage);
  const latestLocalFamilySource = createLatestLocalFamilySource({ draftRepository: localRepository, storage });
  const registeredOrSavedFamily = familyId ? familyLibrary.loadFamilyById(familyId, storage) : null;
  const projectOriginFamily = familyId ? resolveProjectFamilyOrigin(familyId) : null;
  const storedLocalDraft = familyId ? localRepository.loadDraft(familyId) : null;
  const { draft, upgraded } = reconcileInitialFamilyDraft({ draft: storedLocalDraft, projectOriginFamily });
  if (upgraded) {
    if (storedLocalDraft.dirty) localRepository.archiveDraft(familyId, 'registry-upgrade-before-edit');
    localRepository.persistDraft(draft.family, draft);
  }
  const requestedFamily = editing
    ? draft || registeredOrSavedFamily
    : registeredOrSavedFamily || draft;
  const persistedFamily = requestedFamily ? null : loadPersistedFamily(storage);
  const usablePersistedFamily = persistedFamily && !RETIRED_FAMILY_IDS.includes(persistedFamily.document.id)
    ? persistedFamily
    : null;

  function startEditorServices({ store, assetRepository, cloudRepository }) {
    const syncController = createFamilySyncController({
      store,
      localRepository,
      cloudRepository,
      editing,
      resolveOriginFamily: resolveProjectFamilyOrigin,
      relatedFamilySource: latestLocalFamilySource
    });
    const assetUploadController = createFamilyAssetUploadController({ store, assetRepository, editing });
    void syncController.init();
    assetUploadController.init();
    return () => {
      assetUploadController.destroy();
      syncController.destroy();
    };
  }

  return {
    family: requestedFamily?.family || usablePersistedFamily,
    familyLibrary,
    latestLocalFamilySource,
    listLocalDrafts: editing ? localRepository.listDrafts : null,
    projectOriginFamily,
    startEditorServices
  };
}
