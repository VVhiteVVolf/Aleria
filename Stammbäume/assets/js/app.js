import { configureFamilyEmbedView } from './modules/family-embed/family-embed-view.js';
import { createLocalImageDraftRepository } from './modules/family-assets/local-image-draft-repository.js';
import { createGitHubFamilyRepository } from './modules/github-publication/github-family-repository.js';
import { createAlmanachCharacterRepository } from './modules/almanach-bridge/almanach-character-repository.js';
import { resolveCanonicalFamilyId, RETIRED_FAMILY_IDS } from './modules/family-registry/family-id-aliases.js';
import { createLocalFamilyLinkResolver } from './modules/family-registry/family-navigation.js';
import { createProjectFamilyLinkResolver, loadProjectFamilyPayload, loadProjectFamilyRecord } from './modules/family-registry/project-family-payload.js';
import { applyPublishedFamilyPriority } from './modules/family-sync/published-family-priority.js?v=20261104-content-lore-v1';
import { hasLocalFamilyWork } from './services/family-persistence.js';
import {
  hasPendingTreeGeneratorLaunch,
  markPendingTreeGeneratorLaunch,
  resolveWorkspaceAccess,
  WORKSPACE_MODE
} from './services/workspace-access.js';
import { createFamilyStore } from './state/family-store.js';

const requestedQuery = new URLSearchParams(globalThis.location.search);
configureFamilyEmbedView({ documentRef: document, locationRef: globalThis.location });
const requestedFamilyId = resolveCanonicalFamilyId(requestedQuery.get('family'));
const requestedPersonId = requestedQuery.get('person');

// Die Landingpage-Kachel "＋ Neue Familie beginnen" verlinkt hierher mit
// ?action=start-tree-generator. Der Parameter wird sofort aus der Adresszeile
// entfernt (verhindert ein erneutes Auslösen beim späteren Aufruf derselben
// Adresse aus der Historie) und stattdessen als Ein-Schuss-Merker in
// sessionStorage abgelegt — er überlebt so den Seiten-Reload, den die
// Passwort-Freigabe für den Bearbeitungsmodus auslöst.
if (requestedQuery.get('action') === 'start-tree-generator') {
  markPendingTreeGeneratorLaunch(globalThis.sessionStorage);
  const cleanedUrl = new URL(globalThis.location.href);
  cleanedUrl.searchParams.delete('action');
  globalThis.history.replaceState({}, '', cleanedUrl.href);
}
const workspaceAccess = resolveWorkspaceAccess(globalThis.location, globalThis.sessionStorage);
const editing = workspaceAccess.mode === WORKSPACE_MODE.edit;
const storage = globalThis.localStorage;

async function loadWorkspaceData() {
  const canUseProjectPayload = !editing && !RETIRED_FAMILY_IDS.includes(requestedFamilyId) && !hasLocalFamilyWork(storage);
  const projectPayload = canUseProjectPayload && await loadProjectFamilyPayload(requestedFamilyId || 'haus-arwydd');
  if (projectPayload) return { projectPayload, registryWorkspace: null };
  const { loadRegistryFamilyWorkspace } = await import('./modules/family-registry/registry-family-workspace.js');
  return {
    projectPayload: null,
    registryWorkspace: loadRegistryFamilyWorkspace({ familyId: requestedFamilyId, editing, storage })
  };
}

const [{ createAppController }, { projectPayload, registryWorkspace }] = await Promise.all([
  import('./ui/app-controller.js?v=20261205-relationship-matrix-links'),
  loadWorkspaceData()
]);
const projectOriginFamily = registryWorkspace?.projectOriginFamily || projectPayload?.family;
const loadedFamily = projectPayload?.family || registryWorkspace?.family
  || (await import('./data/house-arwydd-family.js?v=hausbio-20260911c')).HOUSE_ARWYDD_FAMILY;

const cloudRepository = createGitHubFamilyRepository();
const assetRepository = createLocalImageDraftRepository();
const resolveFamilyLink = projectPayload && createProjectFamilyLinkResolver(async () => {
  const { loadRegistryFamilyWorkspace } = await import('./modules/family-registry/registry-family-workspace.js');
  const { latestLocalFamilySource } = loadRegistryFamilyWorkspace({ familyId: '', editing: false, storage });
  return createLocalFamilyLinkResolver(latestLocalFamilySource);
});
const store = createFamilyStore(loadedFamily);
if (requestedPersonId && loadedFamily.persons.some(person => person.id === requestedPersonId)) {
  store.selectPerson(requestedPersonId);
}
const controller = createAppController({
  store,
  almanachCharacterRepository: editing ? createAlmanachCharacterRepository() : null,
  assetRepository,
  latestLocalFamilySource: registryWorkspace?.latestLocalFamilySource,
  listLocalDrafts: registryWorkspace?.listLocalDrafts,
  familyLibrary: registryWorkspace?.familyLibrary,
  resolveFamilyLink,
  loadLinkedFamilyRecord: projectPayload
    ? loadProjectFamilyRecord
    : familyId => registryWorkspace.familyLibrary.loadFamilyById(familyId, storage)
      || registryWorkspace.latestLocalFamilySource.loadById(familyId),
  resolveHouse: projectPayload?.resolveHouse,
  workspaceMode: workspaceAccess.mode,
  requestEditOnInit: workspaceAccess.shouldRequestPassword,
  autoOpenTreeGenerator: editing && hasPendingTreeGeneratorLaunch(globalThis.sessionStorage),
  entryFocus: { familyId: requestedFamilyId, personId: requestedPersonId }
});

controller.init();
const stopEditorServices = editing
  ? registryWorkspace.startEditorServices({ store, assetRepository, cloudRepository })
  : null;
if (!editing && requestedFamilyId) {
  void applyPublishedFamilyPriority({
    requestedFamilyId,
    initialFamilyId: loadedFamily.document.id,
    projectOriginFamily,
    store,
    cloudRepository,
    onUnavailable(error) {
      console.info('Die veröffentlichte GitHub-Fassung ist derzeit nicht erreichbar.', error);
    }
  });
}
globalThis.addEventListener('beforeunload', () => {
  stopEditorServices?.();
  controller.destroy();
}, { once: true });
