    import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
    import { getAuth, onIdTokenChanged, signInAnonymously, EmailAuthProvider, linkWithCredential, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, sendEmailVerification, updateProfile, setPersistence, browserLocalPersistence, reload }
      from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
    import { getFunctions, httpsCallable }
      from "https://www.gstatic.com/firebasejs/10.12.0/firebase-functions.js";
    import { getFirestore, collection, addDoc, getDocs, getDocsFromServer, query, where, orderBy, limit, serverTimestamp, onSnapshot, doc, getDoc, getDocFromServer, setDoc, deleteDoc, writeBatch, runTransaction }
      from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
    import { createFirebaseAuthSession }
      from "./modules/auth/firebase-auth-session.js?v=20261012-guild-v2";
    import { createFirebaseAccountActions } from './modules/auth/firebase-account-actions.js';
    import { firebasePublicConfig } from './modules/auth/firebase-public-config.js';
    import { createCommentActivityRepository } from './modules/comments/comment-activity-repository.js?v=20261104-startup-v1';
    import { createCommentPageBundleRepository } from './modules/comments/comment-page-bundles-firebase.mjs?v=20261113-continuation-v2';
    import { compactMechanicalMetadata }
      from "./modules/combat/combat-resolution-storage.js?v=20260804-referee-v1";
    import { finalizeCommittedCommentNarration }
      from "./modules/comments/comments-narration-finalization.js";
    import { detectStaleCharacterFields, prepareCharacterDocumentWrite, sanitizeCharacterBiographyForFirestore, shouldBlockCharacterWriteDuringEncounter, stampFreshRevisions }
      from "./modules/characters/character-save-guard.js?v=20261006-regional-equipment-v2";

    import { createCalendarRepository } from './modules/calendar/calendar-repository.mjs';
    import { createCharacterDirectoryReader } from './modules/characters/character-directory-firebase.mjs?v=20261124-register-search';
    import { saveCharacterContent } from './modules/characters/character-content-firebase.js';
    import { createItemRegisterFirebase } from './modules/item-register/item-register-firebase.js';
    import { createItemDefinitionsFirebase } from './modules/item-definitions/item-definition-firebase.js';
    import { createQuestBackupClient } from './modules/quests/quest-backup-client.js';
    import { readFirebaseModuleEntry as decodeFirebaseModuleEntry } from './modules/module-store/module-entry-serialization.js';
    import { prepareInventoryCompanionWrites, saveLinkedCreature } from './modules/item-register/item-register-companion-firebase.js?v=20261006-regional-equipment-v2';
    import { parseModuleStoreRevision, getFirebaseModuleStoreRevision } from './modules/module-store/module-store-revision.js';
    import { assertServerModuleStoreSnapshot, subscribeServerModuleStore } from './modules/module-store/module-store-online-source.js';
    import { createServerModuleStoreLoader } from './modules/module-store/module-store-server-loader.js';
    import { createWorldDateReadRepository, WORLD_DATE_DOCUMENT } from './modules/world-date/world-date-read-repository.mjs';

    const app = initializeApp(firebasePublicConfig);
    const auth = getAuth(app);
    const authSession = createFirebaseAuthSession({ auth, onIdTokenChanged, signInAnonymously });
    const authReady = authSession.start();
    authReady.catch(error => {
      console.warn('Firebase authentication failed:', error);
      notifyAppStatus(getFirebaseErrorMessage(error, 'Firebase-Anmeldung fehlgeschlagen. Änderungen können noch nicht online gespeichert werden.'));
    });
    const db  = getFirestore(app);
    const loadCharacterDirectoryPage = createCharacterDirectoryReader({ projectId: firebasePublicConfig.projectId,
      getIdToken: () => authSession.getIdToken() });
    const worldDateReadRepository = createWorldDateReadRepository({ db, sdk: { doc, getDoc, onSnapshot } });
    const commentActivity = createCommentActivityRepository({
      readState: async () => (await getDoc(doc(db, 'comment_activity_meta', 'state'))).data(),
      readThreads: async () => (await getDocs(collection(db, 'comment_activity'))).docs.map(record => record.data()),
      readAll: async () => (await getDocs(collection(db, 'comments'))).docs.map(record => ({ id: record.id, ...record.data() }))
    });
    document.addEventListener('aleria:comments-updated', event => {
      if (event.detail?.threadId && Array.isArray(event.detail.comments)) commentActivity.update(event.detail.threadId, event.detail.comments);
    });
    const functions = getFunctions(app, 'europe-west1');
    const commentPageBundles = createCommentPageBundleRepository({ db, sdk: { doc, getDoc, onSnapshot },
      commit: httpsCallable(functions, 'commitCommentPageBundle', { timeout: 20000 }), requireUser: requireFirebaseUser });
    const commitCombatCommentCallable = httpsCallable(functions, 'commitCombatComment', { timeout: 30000 });
    const commitSkillCommentCallable = httpsCallable(functions, 'commitSkillComment', { timeout: 30000 });
    const commitSceneRestCallable = httpsCallable(functions, 'commitSceneRest', { timeout: 30000 });
    const commitSceneRegenerationCallable = httpsCallable(functions, 'commitSceneRegeneration', { timeout: 30000 });
    const commitCombatEncounterCallable = httpsCallable(functions, 'commitCombatEncounter', { timeout: 30000 });
    const commitSceneItemCallable = httpsCallable(functions, 'commitSceneItem', { timeout: 30000 });
    const commitUndoMechanicalCommentCallable = httpsCallable(functions, 'commitUndoMechanicalComment', { timeout: 30000 });
    const commitResetCombatParticipantsCallable = httpsCallable(functions, 'commitResetCombatParticipants', { timeout: 30000 });
    const commitCombatStatusCallable = httpsCallable(functions, 'commitCombatStatus', { timeout: 30000 });
    const commitEditCombatEncounterTextCallable = httpsCallable(functions, 'commitEditCombatEncounterText', { timeout: 30000 });
    const commitHerausforderungCallable = httpsCallable(functions, 'commitHerausforderung', { timeout: 30000 });
    const commitSceneElementCallable = httpsCallable(functions, 'commitSceneElement', { timeout: 60000 });
    const commitCombatPhaseCounterCallable = httpsCallable(functions, 'commitCombatPhaseCounter', { timeout: 40000 });
    const commitInventoryTransferCallable = httpsCallable(functions, 'commitInventoryTransfer', { timeout: 30000 });
    const commitItemRecordCallable = httpsCallable(functions, 'commitItemRecord', { timeout: 30000 });
    const commitLootClaimCallable = httpsCallable(functions, 'commitLootClaim', { timeout: 30000 });
    const commitNarrativeCommentCallable = httpsCallable(functions, 'commitNarrativeComment', { timeout: 20000 });
    const commitCommentProseEditCallable = httpsCallable(functions, 'commitCommentProseEdit', { timeout: 20000 });
    const finalizeCombatNarrationCallable = httpsCallable(functions, 'finalizeCombatNarration', { timeout: 15000 });
    const importBackupRecordsCallable = httpsCallable(functions, 'importBackupRecords', { timeout: 60000 });
    const endSceneSessionCallable = httpsCallable(functions, 'endSceneSession', { timeout: 60000 });
    const familyTreeDb = getFirestore(app, 'family-trees');
    const FAMILY_TREE_ENTITY_COLLECTIONS = Object.freeze([
      'persons',
      'partnerships',
      'parentages',
      'houses',
      'cadetBranches',
      'timeJumps'
    ]);
    const MODULE_STORE_COLLECTION = 'char_tabs';
    const MODULE_STORE_DOC = 'config';
    const MODULE_STORE_ENTRY_COLLECTION = 'module_store_entries';
    const MODULE_STORE_SPLIT_FORMAT = 'split-v1';
    const ITEM_DATABASE_COLLECTION = 'item_database';
    const ITEM_DATABASE_DOC = 'global';
    const ITEM_DATABASE_ENTRY_COLLECTION = 'item_database_entries';
    const ITEM_DATABASE_SPLIT_FORMAT = 'split-v1';
    const CHARACTER_ARCHIVE_ENTRY_COLLECTION = 'character_archive_entries';
    const TOPIC_PROPOSAL_COLLECTION = 'topic_proposals';
    const ALMANACH_SETTINGS_COLLECTION = WORLD_DATE_DOCUMENT.collection;
    const CURRENT_ALERIA_DATE_DOC = WORLD_DATE_DOCUMENT.id;

    async function requireFirebaseUser() {
      return authSession.requireUser();
    }

    function getFirebaseAccess() {
      return authSession.getAccess();
    }

    async function requireModerator() {
      await requireFirebaseUser();
      if (!getFirebaseAccess().canModerate) {
        throw new Error('Diese Änderung benötigt die Firebase-Rolle Moderator oder Admin.');
      }
    }

    function notifyAppStatus(message, type = 'error') {
      if (typeof window.showAppStatus === 'function') {
        window.showAppStatus(message, type);
      }
    }

    function assertCommentMutable(data, operation) {
      const policy = window.AleriaCommentTransactions;
      if (!policy?.assertMutable) throw new Error('Der Schutz mechanischer Beiträge ist nicht geladen.');
      return policy.assertMutable(data, operation);
    }

    function getFirebaseErrorMessage(error, fallback) {
      const code = String(error?.code || '');
      if (code.includes('permission-denied')) return 'Keine Berechtigung. Prüfe bitte die Firestore-Regeln oder deinen Zugriff.';
      if (code.includes('unavailable')) return 'Verbindung zu Firebase nicht verfügbar. Bitte später erneut versuchen.';
      if (code.includes('resource-exhausted')) return 'Firebase-Limit erreicht. Bitte später erneut versuchen.';
      return fallback;
    }

    function normalizeCommentModuleInsertForFirestore(source = {}) {
      const next = { ...(source || {}) };
      if (!Object.hasOwn(next, 'moduleInsert') && !Object.hasOwn(next, 'moduleInsertJson')) return next;
      if (typeof next.moduleInsert === 'string' && next.moduleInsert.trim()) {
        next.moduleInsertJson = typeof next.moduleInsertJson === 'string' && next.moduleInsertJson
          ? next.moduleInsertJson
          : next.moduleInsert;
        next.moduleInsert = null;
      } else if (next.moduleInsert && typeof next.moduleInsert === 'object') {
        next.moduleInsertJson = typeof next.moduleInsertJson === 'string' && next.moduleInsertJson
          ? next.moduleInsertJson
          : JSON.stringify(next.moduleInsert);
        next.moduleInsert = null;
      } else if (typeof next.moduleInsertJson !== 'string') {
        next.moduleInsertJson = '';
      }
      return next;
    }

    function cloneSerializableValue(value) {
      if (!value || typeof value !== 'object') return value;
      if (typeof structuredClone === 'function') return structuredClone(value);
      return JSON.parse(JSON.stringify(value));
    }

    function normalizeTopicProposalWrite(data = {}) {
      const allowedFields = [
        'title', 'description', 'category', 'timeframe', 'duration', 'location',
        'themeIconUrl', 'vehicle', 'vehicleIconUrl', 'schedule', 'travel', 'participants', 'status',
        'archivedAtClient', 'createdAtClient', 'updatedAtClient', 'schemaVersion'
      ];
      return allowedFields.reduce((next, field) => {
        if (Object.prototype.hasOwnProperty.call(data, field)) next[field] = cloneSerializableValue(data[field]);
        return next;
      }, {});
    }

    function normalizeCurrentAleriaDateWrite(data = {}) {
      const year = Math.round(Number(data.year));
      const month = Math.round(Number(data.month));
      const day = Math.round(Number(data.day));
      if (!Number.isFinite(year) || year < 1 || !Number.isFinite(month) || month < 1 || month > 13 || !Number.isFinite(day) || day < 1 || day > 36) {
        throw new Error('Das aktuelle Aleria-Datum ist ungültig.');
      }
      return {
        year,
        month,
        day,
        schemaVersion: 1,
        updatedAtClient: Math.max(0, Number(data.updatedAtClient) || Date.now())
      };
    }

    function normalizeFirebaseModuleStore(data) {
      return {
        version: data?.version || 1,
        updatedAtClient: parseModuleStoreRevision(data?.updatedAtClient) || Date.now(),
        customSections: Array.isArray(data?.customSections) ? data.customSections : [],
        moduleSectionNodes: Array.isArray(data?.moduleSectionNodes) ? data.moduleSectionNodes : [],
        moduleNodeAssignments: data?.moduleNodeAssignments && typeof data.moduleNodeAssignments === 'object' ? data.moduleNodeAssignments : {},
        moduleSectionMoves: data?.moduleSectionMoves && typeof data.moduleSectionMoves === 'object' ? data.moduleSectionMoves : {},
        hiddenModuleIds: data?.hiddenModuleIds && typeof data.hiddenModuleIds === 'object' ? data.hiddenModuleIds : {},
        archiveDashboardInsights: Array.isArray(data?.archiveDashboardInsights) ? data.archiveDashboardInsights : [],
        entryOverrides: data?.entryOverrides && typeof data.entryOverrides === 'object' ? data.entryOverrides : {}
      };
    }

    function getModuleEntryDocId(entryId) {
      return encodeURIComponent(String(entryId || '').trim()).replace(/\./g, '%2E');
    }

    function serializeFirebaseModuleEntry(entry) {
      return JSON.stringify(entry || null);
    }

    function readFirebaseModuleEntry(data) {
      try { return decodeFirebaseModuleEntry(data); }
      catch (error) { console.warn('module store entry JSON parse failed:', error); return null; }
    }

    function getItemDatabaseEntryDocId(kind, key) {
      const safeKind = String(kind || 'item').replace(/[^a-z0-9-]/gi, '-');
      const safeKey = encodeURIComponent(String(key || '').trim()).replace(/\./g, '%2E');
      return `${safeKind}--${safeKey}`;
    }

    function buildSplitItemDatabase(payload = {}) {
      const docs = [];
      const addEntries = (kind, items, getKey) => {
        (Array.isArray(items) ? items : []).forEach((item, index) => {
          const key = String(getKey(item, index) || '').trim();
          if (!key) return;
          docs.push({
            id: getItemDatabaseEntryDocId(kind, key),
            data: {
              kind,
              key,
              valueJson: JSON.stringify(item),
              updatedAtClient: Number(payload.updatedAtClient) || Date.now(),
              schemaVersion: 1
            }
          });
        });
      };
      addEntries('scan', payload.scanCache, (item, index) => item?.canonicalKey || item?.id || `scan-${index + 1}`);
      addEntries('custom', payload.customItems, (item, index) => item?.canonicalKey || item?.id || `custom-${index + 1}`);
      Object.entries(payload.overrides || {}).forEach(([key, value]) => {
        docs.push({
          id: getItemDatabaseEntryDocId('override', key),
          data: {
            kind: 'override',
            key,
            valueJson: JSON.stringify(value || {}),
            updatedAtClient: Number(payload.updatedAtClient) || Date.now(),
            schemaVersion: 1
          }
        });
      });
      return {
        docs,
        manifest: {
          format: ITEM_DATABASE_SPLIT_FORMAT,
          schema: payload.schema || 'aleria-item-db-export-v1',
          exportedAt: payload.exportedAt || new Date().toISOString(),
          updatedAtClient: Number(payload.updatedAtClient) || Date.now(),
          entryIds: docs.map(item => item.id),
          deletedKeys: Array.isArray(payload.deletedKeys) ? payload.deletedKeys : [],
          config: payload.config && typeof payload.config === 'object' ? payload.config : {}
        }
      };
    }

    function readSplitItemDatabaseValue(data) {
      try {
        return JSON.parse(String(data?.valueJson || 'null'));
      } catch(error) {
        console.warn('item database entry JSON parse failed:', data?.key, error);
        return null;
      }
    }

    async function loadSplitItemDatabase(data = {}) {
      const manifest = data?.itemDatabaseManifest;
      if (!manifest || manifest.format !== ITEM_DATABASE_SPLIT_FORMAT) return null;
      const ids = new Set(Array.isArray(manifest.entryIds) ? manifest.entryIds : []);
      const snap = await getDocs(collection(db, ITEM_DATABASE_ENTRY_COLLECTION));
      const scanCache = [];
      const customItems = [];
      const overrides = {};
      snap.docs.forEach(item => {
        if (!ids.has(item.id)) return;
        const entry = item.data();
        const value = readSplitItemDatabaseValue(entry);
        if (!value) return;
        if (entry.kind === 'scan') scanCache.push(value);
        else if (entry.kind === 'custom') customItems.push(value);
        else if (entry.kind === 'override' && entry.key) overrides[String(entry.key)] = value;
      });
      return {
        schema: manifest.schema || 'aleria-item-db-export-v1',
        exportedAt: manifest.exportedAt || new Date().toISOString(),
        updatedAtClient: Number(manifest.updatedAtClient) || 0,
        scanCache,
        customItems,
        overrides,
        deletedKeys: Array.isArray(manifest.deletedKeys) ? manifest.deletedKeys : [],
        config: manifest.config && typeof manifest.config === 'object' ? manifest.config : {}
      };
    }

    async function saveSplitItemDatabase(payload = {}) {
      const split = buildSplitItemDatabase(payload);
      const nextIds = new Set(split.docs.map(item => item.id));
      const existing = await getDocs(collection(db, ITEM_DATABASE_ENTRY_COLLECTION));
      await Promise.all(split.docs.map(item => setDoc(doc(db, ITEM_DATABASE_ENTRY_COLLECTION, item.id), {
        ...item.data,
        updatedAt: serverTimestamp()
      }, { merge: false })));
      await setDoc(doc(db, ITEM_DATABASE_COLLECTION, ITEM_DATABASE_DOC), {
        itemDatabaseType: 'almanach-item-database',
        itemDatabaseMode: ITEM_DATABASE_SPLIT_FORMAT,
        itemDatabaseManifest: split.manifest,
        updatedAtClient: split.manifest.updatedAtClient,
        updatedAt: serverTimestamp()
      }, { merge: true });
      await Promise.all(existing.docs
        .filter(item => !nextIds.has(item.id))
        .map(item => deleteDoc(doc(db, ITEM_DATABASE_ENTRY_COLLECTION, item.id))));
    }

    function buildSplitModuleStore(data) {
      const normalized = normalizeFirebaseModuleStore(data);
      const docs = [];
      const customSections = normalized.customSections.map((section, sectionIndex) => {
        const entries = Array.isArray(section?.entries) ? section.entries : [];
        const entryIds = [];
        entries.forEach((entry, entryIndex) => {
          const entryId = String(entry?.id || '').trim();
          if (!entryId) return;
          entryIds.push(entryId);
          docs.push({
            id: getModuleEntryDocId(entryId),
            data: {
              entryId,
              moduleKind: 'custom',
              section: {
                key: String(section?.key || '').trim(),
                tab: String(section?.tab || '').trim(),
                desc: String(section?.desc || '').trim(),
                ...(section?.iconUrl ? { iconUrl: String(section.iconUrl).trim() } : {}),
                nodeId: String(section?.nodeId || '').trim(),
                path: Array.isArray(section?.path) ? section.path.map(part => String(part || '').trim()).filter(Boolean) : []
              },
              sectionIndex,
              entryIndex,
              entry: null,
              entryJson: serializeFirebaseModuleEntry(entry),
              updatedAtClient: normalized.updatedAtClient,
              schemaVersion: 1
            }
          });
        });
        return {
          key: String(section?.key || '').trim(),
          tab: String(section?.tab || '').trim(),
          desc: String(section?.desc || '').trim(),
          ...(section?.iconUrl ? { iconUrl: String(section.iconUrl).trim() } : {}),
          nodeId: String(section?.nodeId || '').trim(),
          path: Array.isArray(section?.path) ? section.path.map(part => String(part || '').trim()).filter(Boolean) : [],
          entryIds
        };
      });

      const entryOverrideIds = [];
      Object.entries(normalized.entryOverrides).forEach(([entryId, entry]) => {
        const safeId = String(entryId || entry?.id || '').trim();
        if (!safeId) return;
        entryOverrideIds.push(safeId);
        docs.push({
          id: getModuleEntryDocId(safeId),
          data: {
            entryId: safeId,
            moduleKind: 'override',
            entry: null,
            entryJson: serializeFirebaseModuleEntry({ ...entry, id: safeId }),
            updatedAtClient: normalized.updatedAtClient,
            schemaVersion: 1
          }
        });
      });

      return {
        manifest: {
          format: MODULE_STORE_SPLIT_FORMAT,
          version: normalized.version,
          updatedAtClient: normalized.updatedAtClient,
          customSections,
          moduleSectionNodes: normalized.moduleSectionNodes || [],
          moduleNodeAssignments: normalized.moduleNodeAssignments || {},
          moduleSectionMoves: normalized.moduleSectionMoves || {},
          hiddenModuleIds: normalized.hiddenModuleIds || {},
          archiveDashboardInsights: normalized.archiveDashboardInsights || [],
          entryOverrideIds
        },
        docs
      };
    }

    async function loadSplitModuleStore(configData, { serverOnly = false } = {}) {
      const manifest = configData?.moduleStoreManifest;
      if (!manifest || manifest.format !== MODULE_STORE_SPLIT_FORMAT) return null;

      const snap = await (serverOnly ? getDocsFromServer : getDocs)(collection(db, MODULE_STORE_ENTRY_COLLECTION));
      if (serverOnly) assertServerModuleStoreSnapshot(snap);
      const docsByEntryId = new Map();
      snap.docs.forEach(item => {
        const data = item.data();
        const entry = readFirebaseModuleEntry(data);
        const entryId = String(data?.entryId || entry?.id || '').trim();
        if (entryId && entry) docsByEntryId.set(entryId, { ...data, entry });
      });

      const customSections = (Array.isArray(manifest.customSections) ? manifest.customSections : [])
        .map(section => ({
          key: String(section?.key || '').trim(),
          tab: String(section?.tab || section?.key || '').trim(),
          desc: String(section?.desc || '').trim(),
          ...(section?.iconUrl ? { iconUrl: String(section.iconUrl).trim() } : {}),
          nodeId: String(section?.nodeId || '').trim(),
          path: Array.isArray(section?.path) ? section.path.map(part => String(part || '').trim()).filter(Boolean) : [],
          entries: (Array.isArray(section?.entryIds) ? section.entryIds : [])
            .map(entryId => docsByEntryId.get(String(entryId || '').trim())?.entry)
            .filter(Boolean)
        }));

      const entryOverrides = {};
      (Array.isArray(manifest.entryOverrideIds) ? manifest.entryOverrideIds : []).forEach(entryId => {
        const safeId = String(entryId || '').trim();
        const entry = docsByEntryId.get(safeId)?.entry;
        if (safeId && entry) entryOverrides[safeId] = { ...entry, id: safeId };
      });

      return {
        version: manifest.version || 1,
        updatedAtClient: getFirebaseModuleStoreRevision(configData),
        customSections,
        moduleSectionNodes: Array.isArray(manifest.moduleSectionNodes) ? manifest.moduleSectionNodes : [],
        moduleNodeAssignments: manifest.moduleNodeAssignments || configData?.moduleNodeAssignments || {},
        moduleSectionMoves: manifest.moduleSectionMoves || configData?.moduleSectionMoves || {},
        hiddenModuleIds: manifest.hiddenModuleIds || configData?.hiddenModuleIds || {},
        archiveDashboardInsights: Array.isArray(manifest.archiveDashboardInsights) ? manifest.archiveDashboardInsights : [],
        entryOverrides
      };
    }

    const loadServerModuleStore = createServerModuleStoreLoader({ loadSplit: loadSplitModuleStore });

    async function saveSplitModuleStore(data) {
      const normalized = normalizeFirebaseModuleStore(data);
      const split = buildSplitModuleStore(normalized);
      const nextDocIds = new Set(split.docs.map(item => item.id));
      const entriesRef = collection(db, MODULE_STORE_ENTRY_COLLECTION);
      const existing = await getDocs(entriesRef);

      await Promise.all(existing.docs
        .filter(item => !nextDocIds.has(item.id))
        .map(item => deleteDoc(doc(db, MODULE_STORE_ENTRY_COLLECTION, item.id))));

      await Promise.all(split.docs.map(item => setDoc(
        doc(db, MODULE_STORE_ENTRY_COLLECTION, item.id),
        {
          ...item.data,
          updatedAt: serverTimestamp()
        },
        { merge: false }
      )));

      await setDoc(doc(db, MODULE_STORE_COLLECTION, MODULE_STORE_DOC), {
        moduleStoreData: null,
        moduleStore: null,
        moduleStoreMode: MODULE_STORE_SPLIT_FORMAT,
        moduleStoreType: 'almanach-module-store',
        moduleStoreManifest: split.manifest,
        moduleSectionNodes: normalized.moduleSectionNodes || [],
        moduleNodeAssignments: normalized.moduleNodeAssignments || {},
        moduleSectionMoves: normalized.moduleSectionMoves || {},
        hiddenModuleIds: normalized.hiddenModuleIds || {},
        archiveDashboardInsights: normalized.archiveDashboardInsights || [],
        moduleStoreUpdatedAtClient: normalized.updatedAtClient,
        moduleStoreUpdatedAt: serverTimestamp()
      }, { merge: true });
    }

    async function hashDeleteCode(code) {
      const normalized = String(code || '').trim().toUpperCase();
      if (!normalized) return '';
      if (!window.crypto?.subtle) {
        throw new Error('Sichere Code-Pruefung wird von diesem Browser nicht unterstuetzt.');
      }
      const bytes = new TextEncoder().encode(`aleria-comment-delete:v1:${normalized}`);
      const hash = await window.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
    }

    async function isMatchingDeleteCode(data, code) {
      const normalized = String(code || '').trim().toUpperCase();
      await authReady;
      if (getFirebaseAccess().canModerate) return true;
      if (!normalized) return false;
      if (data?.deleteCodeHash) return data.deleteCodeHash === await hashDeleteCode(normalized);
      // Legacy comments created before hashing still carry a clear-text deleteCode.
      return data?.deleteCode === normalized;
    }

    // ── PUBLIC API used by the rest of the page ──────────────────────────────
    function getTimestampMs(value) {
      if (!value) return null;
      if (typeof value.toMillis === 'function') {
        const ms = Number(value.toMillis());
        return Number.isFinite(ms) ? ms : null;
      }
      if (typeof value.toDate === 'function') {
        const ms = Number(value.toDate()?.getTime());
        return Number.isFinite(ms) ? ms : null;
      }
      if (typeof value === 'number') {
        return Number.isFinite(value) ? value : null;
      }
      if (typeof value === 'string') {
        const parsed = Date.parse(value);
        return Number.isFinite(parsed) ? parsed : null;
      }
      const seconds = Number(value?.seconds ?? value?._seconds);
      if (!Number.isFinite(seconds)) return null;
      const nanos = Number(value?.nanoseconds ?? value?._nanoseconds ?? 0);
      return (seconds * 1000) + (Number.isFinite(nanos) ? nanos / 1000000 : 0);
    }

    function getCommentTimestampMs(comment) {
      return getTimestampMs(comment?.ts);
    }

    function getCommentActivityMs(comment, fallbackIndex = 0) {
      const candidates = [
        Number(comment?.activityAtClient),
        getTimestampMs(comment?.activityAt),
        Number(comment?.updatedAtClient),
        getTimestampMs(comment?.updatedAt),
        getTimestampMs(comment?.editedAt),
        Number(comment?.createdAtClient),
        Number(comment?.createdAtMs),
        getTimestampMs(comment?.createdAt),
        getCommentTimestampMs(comment),
        getCommentSortValue(comment, fallbackIndex)
      ].filter(Number.isFinite);
      return candidates.length ? Math.max(...candidates) : fallbackIndex;
    }

    function getCommentSortValue(comment, fallbackIndex = 0) {
      const orderKey = Number(comment?.orderKey);
      if (Number.isFinite(orderKey)) return orderKey;
      const timestamp = getCommentTimestampMs(comment);
      return Number.isFinite(timestamp) ? timestamp : fallbackIndex * 1000;
    }

    function sortCommentsByTimeline(comments) {
      return (Array.isArray(comments) ? comments : []).slice().sort((a, b) => {
        const av = getCommentSortValue(a, 0);
        const bv = getCommentSortValue(b, 0);
        if (av !== bv) return av - bv;
        return (getCommentTimestampMs(a) || 0) - (getCommentTimestampMs(b) || 0);
      });
    }

    function sortCommentsByRecentActivity(comments) {
      return (globalThis.AleriaSceneRegenerationPolicy?.filterVisible(comments) || (Array.isArray(comments) ? comments : []))
        .map((comment, index) => ({ comment, index }))
        .sort((a, b) => {
          const av = getCommentActivityMs(a.comment, a.index);
          const bv = getCommentActivityMs(b.comment, b.index);
          if (av !== bv) return bv - av;
          return String(b.comment?.id || '').localeCompare(String(a.comment?.id || ''));
        })
        .map(item => item.comment);
    }

    window._fb = {
      ...commentPageBundles,
      calendar: createCalendarRepository({
        db, sdk: { collection, onSnapshot, doc, runTransaction, serverTimestamp },
        requireUser: requireFirebaseUser, getCalendar: () => globalThis.AleriaCalendar
      }),
      async loadComments(entryId) {
        try {
          const q = query(
            collection(db, 'comments'),
            where('entryId', '==', entryId)
          );
          const snap = await getDocs(q);
          // Sort client-side by ts to avoid needing a composite Firestore index
          const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          return sortCommentsByTimeline(docs);
        } catch(e) {
          console.error('loadComments error:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Kommentare konnten nicht geladen werden.'));
          return [];
        }
      },
      subscribeComments(entryId, onNext, onError) {
        const q = query(
          collection(db, 'comments'),
          where('entryId', '==', entryId)
        );
        return onSnapshot(q, snap => {
          const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          onNext(sortCommentsByTimeline(docs));
        }, error => {
          console.error('subscribeComments error:', error);
          notifyAppStatus(getFirebaseErrorMessage(error, 'Live-Kommentare konnten nicht verbunden werden.'));
          if (onError) onError(error);
        });
      },
      async addComment(entryId, charName, charTitle, portrait, text, deleteCode, narrator, metadata = {}) {
        await requireFirebaseUser();
        const deleteCodeHash = await hashDeleteCode(deleteCode);
        const committed = await commitNarrativeCommentCallable({
          entryId,
          charName,
          charTitle,
          portrait,
          text,
          deleteCodeHash,
          narrator: narrator === true,
          metadata: cloneSerializableValue(normalizeCommentModuleInsertForFirestore(metadata))
        });
        return committed.data;
      },
      async addSceneRest(entryId, text, deleteCode, metadata = {}) {
        await requireFirebaseUser();
        const deleteCodeHash = await hashDeleteCode(deleteCode);
        const committed = await commitSceneRestCallable({
          entryId,
          text,
          deleteCodeHash,
          metadata: cloneSerializableValue(normalizeCommentModuleInsertForFirestore(metadata))
        });
        return committed.data;


      },
      async regenerateSceneParticipants(data) {
        await requireFirebaseUser();
        return (await commitSceneRegenerationCallable(cloneSerializableValue(data))).data;
      },
      async addCombatEncounter(entryId, text, deleteCode, metadata = {}) {
        await requireFirebaseUser();
        const deleteCodeHash = await hashDeleteCode(deleteCode);
        const committed = await commitCombatEncounterCallable({
          entryId,
          text,
          deleteCodeHash,
          metadata: cloneSerializableValue(normalizeCommentModuleInsertForFirestore(metadata))
        });
        return committed.data;
      },
      async placeSceneItem(entryId, item) {
        await requireFirebaseUser();
        return (await commitSceneItemCallable({ ...item, entryId })).data;
      },
      async undoMechanicalComment(entryId, commentId, options = {}) {
        await requireFirebaseUser();
        const result = await commitUndoMechanicalCommentCallable({ entryId, commentId, force: options.force === true });
        return result.data;
      },
      async editCombatEncounterText(entryId, commentId, title, body) {
        await requireFirebaseUser();
        const result = await commitEditCombatEncounterTextCallable({ entryId, commentId, title, body });
        return result.data;
      },
      async resetCombatParticipants(participants) {
        await requireFirebaseUser();
        const result = await commitResetCombatParticipantsCallable({ participants });
        return result.data;
      },
      async changeCombatStatus(change) {
        await requireFirebaseUser();
        const result = await commitCombatStatusCallable(cloneSerializableValue(change));
        return result.data;
      },
      async getCreatureLootTable(recordId) {
        const safeId = String(recordId || '').trim();
        if (!safeId) return { currency: '', notes: '', items: [] };
        const snapshot = await getDoc(doc(db, 'creatures', safeId));
        const loot = snapshot.exists() ? snapshot.data()?.loot : null;
        return {
          currency: String(loot?.currency || ''),
          notes: String(loot?.notes || ''),
          items: Array.isArray(loot?.items) ? loot.items : []
        };
      },
      async claimCreatureLoot(entryId, encounterId, actorId, receiverId, items = []) {
        await requireFirebaseUser();
        const result = await commitLootClaimCallable({
          entryId, encounterId, actorId, receiverId,
          items: cloneSerializableValue(items)
        });
        return result.data;
      },
      async sceneElements(payload) {
        await requireFirebaseUser();
        const result = await commitSceneElementCallable(cloneSerializableValue(payload));
        return result.data;
      },
      async combatPhaseCounter(payload) {
        await requireFirebaseUser();
        return (await commitCombatPhaseCounterCallable(cloneSerializableValue(payload))).data;
      },
      async addHerausforderung(entryId, text, deleteCode, metadata = {}) {
        await requireFirebaseUser();
        const deleteCodeHash = await hashDeleteCode(deleteCode);
        const committed = await commitHerausforderungCallable({
          entryId,
          text,
          deleteCodeHash,
          metadata: cloneSerializableValue(normalizeCommentModuleInsertForFirestore(metadata))
        });
        return committed.data;
      },
      async addCombatComment(entryId, charName, charTitle, portrait, text, deleteCode, narrator, metadata = {}) {
        await requireFirebaseUser();
        const deleteCodeHash = await hashDeleteCode(deleteCode);
        const committed = await commitCombatCommentCallable({
          entryId,
          charName,
          charTitle,
          portrait,
          text,
          deleteCodeHash,
          narrator: narrator === true,
          metadata: cloneSerializableValue(compactMechanicalMetadata(normalizeCommentModuleInsertForFirestore(metadata)))
        });
        // Firestore's comment subscription delivers the later prose update.
        // Do not hold the successful mechanical commit behind text generation.
        void finalizeCommittedCommentNarration({
          committed: committed.data,
          narrators: [
            mechanics => window.AleriaCombat?.narrateCommittedMechanics?.(mechanics) || [],
            mechanics => window.AleriaSkillChecks?.narrateCommittedMechanics?.(mechanics) || []
          ],
          finalize: finalizeCombatNarrationCallable
        }).catch(narrationError => {
          console.warn('combat narration finalization failed after committed mechanics:', narrationError);
          notifyAppStatus('Der Kampfzustand ist sicher gespeichert; nur die erzählerische Auswertung konnte noch nicht ergänzt werden.', 'error');
        });
        return committed.data;


      },
      async addSkillComment(entryId, charName, charTitle, portrait, text, deleteCode, narrator, metadata = {}) {
        await requireFirebaseUser();
        const deleteCodeHash = await hashDeleteCode(deleteCode);
        const committed = await commitSkillCommentCallable({
          entryId,
          charName,
          charTitle,
          portrait,
          text,
          deleteCodeHash,
          narrator: narrator === true,
          metadata: cloneSerializableValue(compactMechanicalMetadata(normalizeCommentModuleInsertForFirestore(metadata)))
        });
        void finalizeCommittedCommentNarration({
          committed: committed.data,
          narrators: [mechanics => window.AleriaSkillChecks?.narrateCommittedMechanics?.(mechanics) || []],
          finalize: finalizeCombatNarrationCallable
        }).catch(narrationError => {
          console.warn('skill narration finalization failed after committed mechanics:', narrationError);
          notifyAppStatus('Die Fertigkeitsauswertung ist sicher gespeichert; nur ihre Erz\u00e4hlung konnte noch nicht erg\u00e4nzt werden.', 'error');
        });
        return committed.data;
      },
      async addSceneTransition(sourceThreadId, targetThreadId, text, deleteCode, metadata = {}) {
        await requireFirebaseUser();
        const deleteCodeHash = await hashDeleteCode(deleteCode);
        const committed = await commitNarrativeCommentCallable({
          entryIds: [sourceThreadId, targetThreadId],
          charName: 'Erzähler',
          charTitle: '',
          portrait: null,
          text,
          deleteCodeHash,
          narrator: true,
          metadata: cloneSerializableValue({
            commentMode: 'scene-transition',
            commentKind: 'scene-transition-event',
            sceneTransition: metadata.sceneTransition,
            sceneTransitionDateDefaults: metadata.sceneTransitionDateDefaults || null
          })
        });
        return committed.data;
      },
      async deleteSceneTransition(docId, transitionId, deleteCode) {
        await requireFirebaseUser();
        const selectedRef = doc(db, 'comments', String(docId || ''));
        const selected = await getDoc(selectedRef);
        if (!selected.exists()) throw new Error('Nicht gefunden');
        if (!(await isMatchingDeleteCode(selected.data(), deleteCode))) throw new Error('Falscher Code');
        const transitionQuery = query(
          collection(db, 'comments'),
          where('sceneTransition.transitionId', '==', String(transitionId || ''))
        );
        const matches = await getDocs(transitionQuery);
        const batch = writeBatch(db);
        matches.docs.forEach(item => batch.delete(item.ref));
        await batch.commit();
      },
      async deleteCommentsWithoutCode(commentIds) {
        await requireFirebaseUser();
        const ids = [...new Set((Array.isArray(commentIds) ? commentIds : []).map(id => String(id || '').trim()).filter(Boolean))];
        let deleted = 0;
        for (let index = 0; index < ids.length; index += 400) {
          const chunk = ids.slice(index, index + 400);
          const batch = writeBatch(db);
          chunk.forEach(id => batch.delete(doc(db, 'comments', id)));
          await batch.commit();
          deleted += chunk.length;
        }
        return { deleted };
      },
      async loadCommentTurn(threadId) {
        try {
          const snap = await getDoc(doc(db, 'comment_turns', String(threadId || '')));
          return snap.exists() ? snap.data() : null;
        } catch(e) {
          console.error('loadCommentTurn error:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Redestab-Status konnte nicht geladen werden.'));
          return null;
        }
      },
      subscribeCommentTurn(threadId, onNext, onError) {
        const ref = doc(db, 'comment_turns', String(threadId || ''));
        return onSnapshot(ref, snap => {
          onNext(snap.exists() ? snap.data() : null);
        }, error => {
          console.error('subscribeCommentTurn error:', error);
          notifyAppStatus(getFirebaseErrorMessage(error, 'Redestab-Status konnte nicht verbunden werden.'));
          if (onError) onError(error);
        });
      },
      async saveCommentTurn(threadId, current) {
        const user = await requireFirebaseUser();
        const value = ['erdi', 'patrick', 'ended'].includes(String(current || '')) ? String(current) : '';
        return setDoc(doc(db, 'comment_turns', String(threadId || '')), {
          threadId: String(threadId || ''),
          current: value,
          updatedBy: user.uid,
          updatedAt: serverTimestamp()
        }, { merge: true });
      },
      async endSceneSession(threadId, modulePayload) {
        // Pick up newly granted editing roles before the protected server call.
        await authSession.getIdToken(true);
        const result = await endSceneSessionCallable({ threadId, modulePayload });
        return result.data;
      },
      async deleteComment(docId, deleteCode) {
        await requireFirebaseUser();
        const { getDoc, deleteDoc, doc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
        const ref  = doc(db, 'comments', docId);
        const snap = await getDoc(ref);
        if (!snap.exists()) throw new Error('Nicht gefunden');
        if (!(await isMatchingDeleteCode(snap.data(), deleteCode))) throw new Error('Falscher Code');
        assertCommentMutable(snap.data(), 'gelöscht');
        return deleteDoc(ref);
      },
      loadCharacterDirectoryPage,
      async loadCharacters(options = {}) {
        try {
          if (Array.isArray(options.ids)) {
            const ids = [...new Set(options.ids.map(value => String(value || '').trim()).filter(Boolean))];
            const read = options.fromServer === true ? getDocFromServer : getDoc;
            const snapshots = await Promise.all(ids.map(id => read(doc(db, 'characters', id))));
            return snapshots.filter(snapshot => snapshot.exists()).map(snapshot => ({ ...snapshot.data(), id: snapshot.id }));
          }
          const q = query(collection(db, 'characters'), orderBy('name', 'asc'));
          const snap = await getDocs(q);
          return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch(e) {
          console.error('loadCharacters error:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Charaktere konnten nicht geladen werden.'));
          if (options.throwOnError === true) throw e;
          return [];
        }
      },
      async loadCharacterArchiveEntries() {
        try {
          const snap = await getDocs(collection(db, CHARACTER_ARCHIVE_ENTRY_COLLECTION));
          return snap.docs.map(entry => ({ id: entry.id, ...entry.data() }));
        } catch (error) {
          console.error('loadCharacterArchiveEntries error:', error);
          throw error;
        }
      },
      async saveCharacterArchiveEntries(entries = []) {
        await requireFirebaseUser();
        const records = (Array.isArray(entries) ? entries : []).filter(entry => {
          const id = String(entry?.id || '').trim();
          return id && id.length <= 180;
        });
        for (let offset = 0; offset < records.length; offset += 400) {
          const batch = writeBatch(db);
          records.slice(offset, offset + 400).forEach(entry => {
            const id = String(entry.id).trim();
            const data = { ...entry };
            delete data.id;
            batch.set(doc(db, CHARACTER_ARCHIVE_ENTRY_COLLECTION, id), data);
          });
          await batch.commit();
        }
        return records.length;
      },
      subscribeCharacterArchiveEntries(onNext, onError) {
        return onSnapshot(collection(db, CHARACTER_ARCHIVE_ENTRY_COLLECTION), snapshot => {
          onNext(snapshot.docs.map(entry => ({ id: entry.id, ...entry.data() })));
        }, error => {
          console.error('subscribeCharacterArchiveEntries error:', error);
          if (onError) onError(error);
        });
      },
      async loadCurrentAleriaDate() {
        return worldDateReadRepository.load();
      },
      subscribeCurrentAleriaDate(onNext, onError) {
        return worldDateReadRepository.subscribe(onNext, error => {
          console.error('subscribeCurrentAleriaDate error:', error);
          if (onError) onError(error);
        });
      },
      async initializeCurrentAleriaDate(data = {}) {
        const user = await requireFirebaseUser();
        const safe = normalizeCurrentAleriaDateWrite(data);
        const reference = doc(db, ALMANACH_SETTINGS_COLLECTION, CURRENT_ALERIA_DATE_DOC);
        return runTransaction(db, async transaction => {
          const snapshot = await transaction.get(reference);
          if (snapshot.exists()) return snapshot.data();
          const record = {
            ...safe,
            updatedBy: user.uid,
            updatedAt: serverTimestamp()
          };
          transaction.set(reference, record);
          return { ...record, updatedAt: null };
        });
      },
      async saveCurrentAleriaDate(data = {}) {
        const user = await requireFirebaseUser();
        const safe = normalizeCurrentAleriaDateWrite(data);
        const record = {
          ...safe,
          updatedBy: user.uid,
          updatedAt: serverTimestamp()
        };
        await setDoc(doc(db, ALMANACH_SETTINGS_COLLECTION, CURRENT_ALERIA_DATE_DOC), record, { merge: false });
        return { ...record, updatedAt: null };
      },
      getTopicProposalViewerId() {
        return auth.currentUser?.uid || '';
      },
      async loadTopicProposals() {
        const snapshot = await getDocs(collection(db, TOPIC_PROPOSAL_COLLECTION));
        return snapshot.docs.map(entry => ({ id: entry.id, ...entry.data() }));
      },
      subscribeTopicProposals(onNext, onError) {
        return onSnapshot(collection(db, TOPIC_PROPOSAL_COLLECTION), snapshot => {
          onNext(snapshot.docs.map(entry => ({ id: entry.id, ...entry.data() })));
        }, error => {
          console.error('subscribeTopicProposals error:', error);
          if (onError) onError(error);
        });
      },
      async createTopicProposal(data = {}) {
        const user = await requireFirebaseUser();
        const nowClient = Date.now();
        const safe = normalizeTopicProposalWrite(data);
        const record = {
          ...safe,
          status: 'open',
          archivedAtClient: 0,
          votes: {},
          voteCount: 0,
          createdBy: user.uid,
          createdAtClient: Number(safe.createdAtClient) || nowClient,
          updatedAtClient: nowClient,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        const reference = await addDoc(collection(db, TOPIC_PROPOSAL_COLLECTION), record);
        return { id: reference.id, ...record, createdAt: null, updatedAt: null };
      },
      async updateTopicProposal(proposalId, data = {}) {
        const user = await requireFirebaseUser();
        const safeId = String(proposalId || '').trim();
        if (!safeId) throw new Error('Themenvorschlag ohne ID kann nicht gespeichert werden.');
        const reference = doc(db, TOPIC_PROPOSAL_COLLECTION, safeId);
        const safe = normalizeTopicProposalWrite(data);
        return runTransaction(db, async transaction => {
          const snapshot = await transaction.get(reference);
          if (!snapshot.exists()) throw new Error('Der Themenvorschlag wurde nicht gefunden.');
          const current = snapshot.data();
          const next = {
            ...safe,
            votes: current.votes || {},
            voteCount: Object.keys(current.votes || {}).length,
            createdBy: current.createdBy,
            createdAtClient: current.createdAtClient,
            updatedBy: user.uid,
            updatedAtClient: Date.now(),
            updatedAt: serverTimestamp()
          };
          transaction.set(reference, next, { merge: true });
          return { id: safeId, ...current, ...next, updatedAt: null };
        });
      },
      async toggleTopicProposalVote(proposalId) {
        const user = await requireFirebaseUser();
        const safeId = String(proposalId || '').trim();
        if (!safeId) throw new Error('Themenvorschlag ohne ID kann nicht bewertet werden.');
        const reference = doc(db, TOPIC_PROPOSAL_COLLECTION, safeId);
        return runTransaction(db, async transaction => {
          const snapshot = await transaction.get(reference);
          if (!snapshot.exists()) throw new Error('Der Themenvorschlag wurde nicht gefunden.');
          const current = snapshot.data();
          const votes = current.votes && typeof current.votes === 'object' ? { ...current.votes } : {};
          if (votes[user.uid] === true) delete votes[user.uid];
          else votes[user.uid] = true;
          const update = {
            votes,
            voteCount: Object.keys(votes).length,
            updatedBy: user.uid,
            updatedAtClient: Date.now(),
            updatedAt: serverTimestamp()
          };
          transaction.set(reference, update, { merge: true });
          return {
            voted: votes[user.uid] === true,
            proposal: { id: safeId, ...current, ...update, updatedAt: null }
          };
        });
      },
      async loadCreatures() {
        try {
          const q = query(collection(db, 'creatures'), orderBy('name', 'asc'));
          const snap = await getDocs(q);
          return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch(e) {
          console.error('loadCreatures error:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Kreaturen konnten nicht geladen werden.'));
          return [];
        }
      },
      async listPublishedFamilyRegistry() {
        const snap = await getDocs(collection(familyTreeDb, 'publishedRegistryNodes'));
        return snap.docs.map(item => ({ id: item.id, ...item.data() }));
      },
      async loadPublishedFamily(familyId) {
        const safeFamilyId = String(familyId || '').trim();
        if (!/^[a-z0-9-]{2,120}$/.test(safeFamilyId)) {
          throw new Error('Die Familien-ID ist ungültig.');
        }
        const published = await getDoc(doc(familyTreeDb, 'publishedFamilies', safeFamilyId));
        const activeReleaseId = published.exists() ? String(published.data().activeReleaseId || '') : '';
        if (!activeReleaseId) return null;
        const releaseRef = doc(familyTreeDb, 'publishedFamilies', safeFamilyId, 'releases', activeReleaseId);
        const release = await getDoc(releaseRef);
        if (!release.exists()) return null;
        const entries = await Promise.all(FAMILY_TREE_ENTITY_COLLECTIONS.map(async collectionName => {
          const snapshot = await getDocs(collection(releaseRef, collectionName));
          return [collectionName, snapshot.docs.map(item => item.data())];
        }));
        return {
          family: { ...release.data(), ...Object.fromEntries(entries) },
          releaseId: activeReleaseId,
          publishedAt: published.data().publishedAt?.toDate?.()?.toISOString?.() || ''
        };
      },
      async saveCharacter(id, data, options = {}) {
        const user = await requireFirebaseUser();
        const sanitizedData = sanitizeCharacterBiographyForFirestore(data);
        const known = id && globalThis.getCharacterById?.(id);
        if ((sanitizedData?.inventory || sanitizedData?.combatProfile || options.replaceExisting) &&
          (sanitizedData?.inventory?.definitionSchemaVersion === 1 || sanitizedData?.inventory?.items?.some(item => item.definitionRef) || known?.inventory?.definitionSchemaVersion === 1
          || known?.inventory?.items?.some(item => item.definitionRef))) {
          const recordId = id || doc(collection(db, 'characters')).id;
          const result = (await commitItemRecordCallable({ kind: 'characters', id: recordId, data: cloneSerializableValue(sanitizedData),
            options: { replaceExisting: options.replaceExisting === true, replaceImageLibrary: options.replaceImageLibrary === true, forceOverwrite: options.forceOverwrite === true }, operationId: crypto.randomUUID() })).data;
          return options.returnWriteResult === true ? result : recordId;
        }
        if (id) {
          const ref = doc(db, 'characters', id);
          const lockRef = doc(db, 'combat_profile_locks', 'characters', 'records', id);
          const { ownerUid: ignoredOwnerUid, createdBy: ignoredCreatedBy, ...safeData } = sanitizedData || {};
          void ignoredOwnerUid;
          void ignoredCreatedBy;
          const needsProtectedTransaction = options.replaceExisting === true
            || options.createWithId === true
            || Object.prototype.hasOwnProperty.call(safeData, 'combatProfile')
            || Object.prototype.hasOwnProperty.call(safeData, 'inventory')
            || Object.prototype.hasOwnProperty.call(safeData, 'genealogy');

          // Auch veröffentlichte lokale Figuren können noch ohne Onlineakte sein.
          // Die erste Inhaltsspeicherung ergänzt Ersteller und Identität atomar.
          if (!needsProtectedTransaction) {
            const persisted = await saveCharacterContent({ db, reference: ref, getDoc, setDoc, runTransaction,
              data: safeData, source: known || {}, userId: user.uid });
            return options.returnWriteResult === true ? { id, data: persisted } : id;
          }
          // Manche Aufrufer (z. B. der Stammbaum-Import) vergeben für eine NEUE Figur bewusst eine
          // vorbestimmte ID (worldPersonId), damit Dokument-ID und Stammbaum-Identität übereinstimmen,
          // statt eine zufällige addDoc()-ID zu bekommen. Ohne existierendes Dokument zählt das für die
          // Firestore-Regeln als "create" (verlangt ownerUid == auth.uid) - deshalb muss hier genau wie
          // in saveCreature() geprüft werden, ob das Dokument schon existiert, statt das anhand der
          // bloßen Anwesenheit einer id anzunehmen.
          // Sperrprüfung, Revisionsvergleich und Schreibvorgang gehören in dieselbe Transaktion.
          // Sonst könnte ein zweiter Tab genau zwischen getDoc() und setDoc() schreiben und trotz
          // korrekter Einzelprüfungen einen neueren Inventar- oder Kampfstand verlieren.
          const preparedWrite = await runTransaction(db, async transaction => {
            const lockSnap = await transaction.get(lockRef);
            const existingSnap = await transaction.get(ref);
            if (shouldBlockCharacterWriteDuringEncounter(safeData, lockSnap.data()?.activeEncounterKeys || [])) {
              throw new Error('Diese Figur nimmt gerade an einem aktiven Kampf teil, deshalb ist das Kampfprofil gesperrt. Beende den Kampf zuerst über die Kampfliste ("Kampf beenden"), um den Bogen wieder speichern zu können.');
            }
            // Schutz gegen veraltete Browser-Tabs, die ein Kampfprofil/Inventar aus dem
            // Zwischenspeicher zurückschreiben und dabei z. B. einen frisch importierten
            // Charakterbogen wieder überschreiben würden. Ein expliziter Import (forceOverwrite)
            // setzt sich immer durch und wird dadurch selbst zum neuen, geschützten Stand.
            if (needsProtectedTransaction && !options.forceOverwrite && existingSnap.exists()) {
              const staleFields = detectStaleCharacterFields(existingSnap.data(), safeData);
              if (staleFields.length) {
                throw new Error(`Diese Figur wurde zwischenzeitlich anderswo aktualisiert (${staleFields.join(' und ')}, z. B. durch einen Import) und dein geöffneter Bogen ist veraltet. Bitte die Seite neu laden und den Bogen erneut öffnen, bevor du speicherst - sonst würde die neuere Version überschrieben.`);
              }
            }
            const write = prepareCharacterDocumentWrite(
              existingSnap.exists() ? existingSnap.data() : null,
              safeData,
              {
                characterId: id,
                userId: user.uid,
                replaceExisting: options.replaceExisting === true,
                replaceImageLibrary: options.replaceImageLibrary === true
              }
            );
            if (shouldBlockCharacterWriteDuringEncounter(write.data, lockSnap.data()?.activeEncounterKeys || [])) {
              throw new Error('Die Hausrüstung kann während eines aktiven Kampfes nicht geändert werden. Bitte den Kampf zuerst beenden.');
            }
            const companionWrites = await prepareInventoryCompanionWrites({ transaction, db, doc, characterId: id,
              before: existingSnap.data(), after: write.data });
            transaction.set(ref, write.data, { merge: write.merge });
            companionWrites.forEach(write => transaction.update(write.ref, write.data));
            return write;
          });
          return options.returnWriteResult === true
            ? { id, data: preparedWrite.data }
            : id;
        } else {
          const ref = doc(collection(db, 'characters'));
          const newCharacterData = prepareCharacterDocumentWrite(null, sanitizedData || {}, { userId: user.uid, characterId: ref.id }).data;
          const storedData = {
            ...newCharacterData,
            ownerUid: user.uid,
            createdBy: user.uid
          };
          await setDoc(ref, storedData);
          return options.returnWriteResult === true
            ? { id: ref.id, data: storedData }
            : ref.id;
        }
      },
      async deleteCharacter(id) {
        await requireFirebaseUser();
        const { deleteDoc, doc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
        return deleteDoc(doc(db, 'characters', id));
      },
      async loadCharTabs() {
        try {
          const snap = await getDocs(collection(db, 'char_tabs'));
          if (snap.empty) return null;
          // There's only one doc: 'config'
          const d = snap.docs.find(x => x.id === 'config');
          return d ? d.data() : null;
        } catch(e) {
          console.error('loadCharTabs:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Charakter-Reiter konnten nicht geladen werden.'));
          return null;
        }
      },
      async loadComment(docId) {
        const snap = await getDoc(doc(db, 'comments', docId));
        if (!snap.exists()) throw new Error('Nicht gefunden');
        return { id: snap.id, ...snap.data() };
      },
      async verifyCommentCode(docId, code) {
        const data = await this.loadComment(docId);
        if (!(await isMatchingDeleteCode(data, code))) throw new Error('Falscher Code');
        return data;
      },
      async updateComment(docId, updates) {
        await requireFirebaseUser();
        const nowClient = Date.now();
        const safeUpdates = normalizeCommentModuleInsertForFirestore(updates);
        const ref = doc(db, 'comments', docId);
        await runTransaction(db, async transaction => {
          const snapshot = await transaction.get(ref);
          if (!snapshot.exists()) throw new Error('Nicht gefunden');
          assertCommentMutable(snapshot.data(), 'bearbeitet');
          transaction.set(ref, {
            ...safeUpdates,
            updatedAtClient: nowClient,
            activityAtClient: nowClient,
            updatedAt: serverTimestamp(),
            activityAt: serverTimestamp()
          }, { merge: true });
        });
      },
      async editCommentProse(commentId, entryId, edits) {
        await requireFirebaseUser();
        return (await commitCommentProseEditCallable({ commentId, entryId, edits })).data;
      },
      async loadRecentComments(n, options = {}) {
        try {
          const { getDocs, collection } = await import(
            "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
          );
          const take = Math.max(0, Number(n) || 0);
          if (!take) return [];
          try {
            const recent = await commentActivity.recent(take);
            if (recent) return recent;
          } catch (error) { console.warn('Aktivitätsübersicht noch nicht verfügbar; vollständiger Leseweg bleibt verfügbar.', error); }
          // Legacy imports can store ts as Timestamp, plain object, or string.
          // Firestore ordering across mixed field types is not a reliable activity order.
          const snap = await getDocs(collection(db, 'comments'));
          return sortCommentsByRecentActivity(snap.docs.map(d => ({ id: d.id, ...d.data() }))).slice(0, take);
        } catch(e) {
          console.error('loadRecentComments:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Letzte Aktivitäten konnten nicht geladen werden.'));
          if (options.throwOnError) throw e;
          return [];
        }
      },
      async loadAllComments(options = {}) {
        try {
          const snap = await (options.serverOnly === true ? getDocsFromServer : getDocs)(collection(db, 'comments'));
          return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch(e) {
          console.error('loadAllComments:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Kommentare konnten nicht vollständig exportiert werden.'));
          throw e;
        }
      },
      async loadCommentActivity() {
        return commentActivity.overview();
      },
      async loadAllCommentTurns() {
        try {
          const snap = await getDocs(collection(db, 'comment_turns'));
          return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch(e) {
          console.error('loadAllCommentTurns:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Redestab-Daten konnten nicht vollständig exportiert werden.'));
          throw e;
        }
      },
      async saveBackupComment(id, data) {
        const safeId = String(id || '').trim();
        if (!safeId) throw new Error('Kommentar ohne ID kann nicht importiert werden.');
        await this.importBackupRecords('comments', [{ id: safeId, ...normalizeCommentModuleInsertForFirestore(data) }]);
      },
      async importBackupRecords(kind, records) {
        await requireModerator();
        const allowed = new Set(['characters', 'creatures', 'comments', 'commentTurns']);
        if (!allowed.has(String(kind || ''))) throw new Error('Unbekannte Backup-Importart.');
        const list = Array.isArray(records) ? records : [];
        let imported = 0;
        for (let index = 0; index < list.length; index += 200) {
          const chunk = list.slice(index, index + 200);
          if (!chunk.length) continue;
          const result = await importBackupRecordsCallable({ kind, records: cloneSerializableValue(chunk) });
          imported += Number(result.data?.imported || 0);
        }
        return { kind, imported };
      },
      async saveCreature(id, data, options = {}) {
        const user = await requireFirebaseUser();
        const known = id && globalThis.AleriaCreatures?.getAll?.().find(creature => creature.id === id);
        const imageFields = ['imageSetSchemaVersion', 'imageSets', 'activeImageSetId', 'portrait', 'portraitCaption', 'avatars', 'emotes', 'emotesOverride', 'imageSetsOverride', 'updatedAt'];
        if (id && Object.keys(data || {}).every(field => imageFields.includes(field))) {
          const persisted = await saveCharacterContent({ db, reference: doc(db, 'creatures', id), getDoc, setDoc, runTransaction,
            data: data || {}, source: known || {}, userId: user.uid });
          return options.returnRecord ? { ...known, ...persisted, id } : id;
        }
        if ((data?.inventory || data?.combatProfile || options.replaceExisting) &&
          (data?.inventory?.definitionSchemaVersion === 1 || data?.inventory?.items?.some(item => item.definitionRef) || known?.inventory?.definitionSchemaVersion === 1
          || known?.inventory?.items?.some(item => item.definitionRef))) {
          const recordId = id || doc(collection(db, 'creatures')).id;
          const result = (await commitItemRecordCallable({ kind: 'creatures', id: recordId, data: cloneSerializableValue(data),
            options: { forceOverwrite: options.forceOverwrite === true }, operationId: crypto.randomUUID() })).data;
          return options.returnRecord ? { ...result.data, id: recordId } : recordId;
        }
        if (id) {
          const ref = doc(db, 'creatures', id);
          const lockSnap = await getDoc(doc(db, 'combat_profile_locks', 'creatures', 'records', id));
          if ((lockSnap.data()?.activeEncounterKeys || []).length) {
            throw new Error('Diese Kreatur nimmt gerade an einem aktiven Kampf teil, deshalb ist das Kampfprofil gesperrt. Beende den Kampf zuerst über die Kampfliste ("Kampf beenden"), um den Bogen wieder speichern zu können.');
          }
          const { ownerUid: ignoredOwnerUid, createdBy: ignoredCreatedBy, ...safeData } = data || {};
          void ignoredOwnerUid;
          void ignoredCreatedBy;
          const existing = await getDoc(ref);
          if (existing.data()?.itemOrigin?.ownerCharacterId) {
            return saveLinkedCreature({ db, doc, runTransaction, id, data: safeData, forceOverwrite: options.forceOverwrite, returnRecord: options.returnRecord });
          }
          if (existing.data()?.itemOrigin) safeData.itemOrigin = existing.data().itemOrigin;
          // Derselbe Schutz gegen veraltete Browser-Tabs wie bei saveCharacter() - siehe dort für
          // die ausführliche Begründung. Kreaturen haben statt inventory ein loot-Feld. Ein
          // expliziter Import (forceOverwrite) setzt sich immer durch.
          if ((safeData.combatProfile || safeData.loot || safeData.biography) && !options.forceOverwrite && existing.exists()) {
            const staleFields = detectStaleCharacterFields(existing.data(), safeData, { combatProfile: 'Kampfprofil', loot: 'Beute', biography: 'Biographie' });
            if (staleFields.length) {
              throw new Error(`Diese Kreatur wurde zwischenzeitlich anderswo aktualisiert (${staleFields.join(' und ')}, z. B. durch einen Import) und dein geöffneter Bogen ist veraltet. Bitte die Seite neu laden und den Bogen erneut öffnen, bevor du speicherst - sonst würde die neuere Version überschrieben.`);
            }
          }
          const fields = ['combatProfile', 'loot', 'biography'];
          const revision = Math.max(Date.now(), ...fields.map(field => Number(existing.data()?.[field]?.revision || 0) + 1));
          const stamped = stampFreshRevisions(safeData, fields, revision);
          const payload = existing.exists() ? stamped : { ...stamped, ownerUid: user.uid, createdBy: user.uid };
          await setDoc(ref, payload, { merge: true });
          return options.returnRecord ? { ...existing.data(), ...payload, id } : id;
        }
        const payload = {
          ...stampFreshRevisions(data || {}, ['combatProfile', 'loot', 'biography']),
          ownerUid: user.uid,
          createdBy: user.uid
        };
        const ref = await addDoc(collection(db, 'creatures'), payload);
        return options.returnRecord ? { ...payload, id: ref.id } : ref.id;
      },
      async deleteCreature(id) {
        await requireFirebaseUser();
        return runTransaction(db, async transaction => {
          const ref = doc(db, 'creatures', id);
          const current = await transaction.get(ref);
          if (current.data()?.itemOrigin?.ownerCharacterId) throw new Error('Bitte den Begleiter zuerst aus dem Inventar seiner Besitzerfigur entfernen oder verkaufen.');
          const lock = await transaction.get(doc(db, 'combat_profile_locks', 'creatures', 'records', id));
          if (lock.data()?.activeEncounterKeys?.length) throw new Error('Diese Kreatur nimmt gerade an einem Kampf teil.');
          transaction.delete(ref);
        });
      },
      async transferCharacterInventories(giverId, giverInventory, receiverId, receiverInventory, threadId, sceneEvent, deleteCode) {
        await requireFirebaseUser();
        void giverInventory;
        void receiverInventory;
        const serverDeleteCodeHash = await hashDeleteCode(deleteCode);
        const committed = await commitInventoryTransferCallable({
          giverId,
          receiverId,
          entryId: threadId,
          sceneEvent: cloneSerializableValue(sceneEvent),
          deleteCodeHash: serverDeleteCodeHash
        });
        return committed.data;


      },
      async saveBackupCommentTurn(id, data) {
        const safeId = String(id || data?.threadId || '').trim();
        if (!safeId) throw new Error('Redestab-Datensatz ohne ID kann nicht importiert werden.');
        await this.importBackupRecords('commentTurns', [{ id: safeId, ...(data || {}) }]);
      },
      async saveCharTabs(data) {
        try {
          await requireFirebaseUser();
          // This document also owns the module manifest. Replace only the
          // character-tab fields, including removed map entries.
          const fields = ['tabs', 'map', 'subtabs', 'subtabMap', 'hiddenBuiltins'];
          const payload = Object.fromEntries(fields.map(key => [key, data?.[key] ?? (key === 'tabs' || key === 'hiddenBuiltins' ? [] : {})]));
          await setDoc(doc(db, 'char_tabs', 'config'), payload, { mergeFields: fields });
        } catch(e) {
          console.error('saveCharTabs:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Charakter-Reiter konnten nicht gespeichert werden.'));
          throw e;
        }
      },
      async setCommentAdminCode(code) {
        await requireModerator();
        void code;
        throw new Error('Der gemeinsame Moderationscode wurde abgeschaltet. Moderation erfolgt über Firebase-Benutzerrollen.');
      },
      async loadModuleStore() {
        try {
          const snap = assertServerModuleStoreSnapshot(await getDocFromServer(doc(db, MODULE_STORE_COLLECTION, MODULE_STORE_DOC)));
          return await loadServerModuleStore(snap);
        } catch(e) {
          if (e?.code === 'module-store-awaiting-server') throw e;
          console.error('loadModuleStore:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Almanach-Module konnten nicht synchronisiert werden.'));
          // An unreadable store is not an empty store: callers must never
          // republish their cache because an online read failed.
          throw e;
        }
      },
      async saveModuleStore(data) {
        try {
          await requireFirebaseUser();
          const normalized = normalizeFirebaseModuleStore(data);
          try {
            await saveSplitModuleStore(normalized);
            return;
          } catch(splitError) {
            console.warn('saveModuleStore split fallback:', splitError);
            notifyAppStatus('Split-Speicher nicht erreichbar. Modulstand wird im alten Format gespeichert.', 'error');
          }
          await setDoc(doc(db, MODULE_STORE_COLLECTION, MODULE_STORE_DOC), {
            moduleStoreData: JSON.stringify(normalized),
            moduleStore: null,
            moduleStoreManifest: null,
            moduleStoreType: 'almanach-module-store',
            moduleStoreMode: 'legacy',
            moduleStoreUpdatedAtClient: normalized.updatedAtClient,
            moduleStoreUpdatedAt: serverTimestamp()
          }, { merge: true });
        } catch(e) {
          console.error('saveModuleStore:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Almanach-Module konnten nicht online gespeichert werden.'));
          throw e;
        }
      },
      subscribeModuleStore(onNext, onError) {
        return subscribeServerModuleStore({
          onSnapshot, reference: doc(db, MODULE_STORE_COLLECTION, MODULE_STORE_DOC), onNext, onError,
          decode: loadServerModuleStore
        });
      },
      itemRegister: createItemRegisterFirebase({ db, collection, onSnapshot, httpsCallable, functions, requireUser: requireFirebaseUser }),
      itemDefinitions: createItemDefinitionsFirebase({ db, collection, doc, getDoc, getDocs, onSnapshot, httpsCallable, functions, requireUser: requireFirebaseUser }),
      quests: createQuestBackupClient({ httpsCallable, functions, requireUser: requireFirebaseUser }),
      async loadItemDatabase() {
        try {
          const snap = await getDoc(doc(db, ITEM_DATABASE_COLLECTION, ITEM_DATABASE_DOC));
          if (!snap.exists()) return null;
          const data = snap.data();
          try {
            const splitPayload = await loadSplitItemDatabase(data);
            if (splitPayload) return splitPayload;
          } catch(splitError) {
            console.warn('loadItemDatabase split fallback:', splitError);
          }
          return data?.payload && typeof data.payload === 'object' ? data.payload : null;
        } catch(e) {
          console.error('loadItemDatabase:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Item-Register konnte nicht geladen werden.'));
          return null;
        }
      },
      async saveItemDatabase(payload) {
        try {
          await requireFirebaseUser();
          const safePayload = payload && typeof payload === 'object' ? payload : {};
          try {
            await saveSplitItemDatabase(safePayload);
            return;
          } catch(splitError) {
            console.warn('saveItemDatabase split fallback:', splitError);
            notifyAppStatus('Geteilte Item-Speicherung nicht erreichbar. Der bisherige Speicher wird weiterverwendet.', 'error');
          }
          await setDoc(doc(db, ITEM_DATABASE_COLLECTION, ITEM_DATABASE_DOC), {
            itemDatabaseType: 'almanach-item-database',
            schema: safePayload.schema || 'aleria-item-db-export-v1',
            updatedAtClient: Number(safePayload.updatedAtClient) || Date.now(),
            payload: safePayload,
            updatedAt: serverTimestamp()
          }, { merge: false });
        } catch(e) {
          console.error('saveItemDatabase:', e);
          notifyAppStatus(getFirebaseErrorMessage(e, 'Item-Register konnte nicht online gespeichert werden.'));
          throw e;
        }
      },
      subscribeItemDatabase(onNext, onError) {
        return onSnapshot(doc(db, ITEM_DATABASE_COLLECTION, ITEM_DATABASE_DOC), snap => {
          const data = snap.exists() ? snap.data() : null;
          (async () => {
            try {
              const splitPayload = await loadSplitItemDatabase(data);
              onNext(splitPayload || (data?.payload && typeof data.payload === 'object' ? data.payload : null));
            } catch(error) {
              console.error('subscribeItemDatabase split load:', error);
              if (onError) onError(error);
            }
          })();
        }, error => {
          console.error('subscribeItemDatabase:', error);
          notifyAppStatus(getFirebaseErrorMessage(error, 'Live-Synchronisation des Item-Registers konnte nicht verbunden werden.'));
          if (onError) onError(error);
        });
      }
    };

    window._fbAuth = Object.freeze({
      ...createFirebaseAccountActions({ auth, session: authSession, EmailAuthProvider, linkWithCredential, signInWithEmailAndPassword, signOut, signInAnonymously, sendPasswordResetEmail, sendEmailVerification, updateProfile, setPersistence, browserLocalPersistence, reload }),
      ready: authReady,
      getAccess: getFirebaseAccess,
      getIdToken: forceRefresh => authSession.getIdToken(forceRefresh)
    });

    // Signal that Firebase is ready
    window._fbReady = true;
    window.dispatchEvent(new Event('fb-ready'));
