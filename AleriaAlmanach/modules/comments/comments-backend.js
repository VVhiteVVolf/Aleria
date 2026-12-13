// Own recovery here; reader views decide which current content to refresh.
const _commentBackendRecovery = (() => {
  const pending = new Map();
  const delays = [1000, 2000, 4000, 8000, 15000];
  let timer = null;
  let attempt = 0;
  let noticeShown = false;

  function schedule(delay) {
    if (timer !== null || !pending.size || navigator.onLine === false) return;
    if (![...pending.values()].some(Boolean)) return;
    if (delay == null && attempt >= delays.length) return;
    timer = window.setTimeout(reconnect, delay ?? delays[attempt++]);
  }

  function reconnect() {
    timer = null;
    if (!pending.size || navigator.onLine === false) return;
    if (![...pending.values()].some(Boolean)) return;
    if (window._fb) {
      const sources = [...pending].filter(([, retryable]) => retryable).map(([source]) => source);
      document.dispatchEvent(new CustomEvent('aleria:comment-backend-reconnect', { detail: { sources } }));
    }
    schedule();
  }

  function retryWhenAvailable() {
    if (!pending.size) return;
    attempt = 0;
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    // Multiple readiness/network events share one queued refresh.
    schedule(0);
  }

  function failed(error, source) {
    const code = String(error?.code || '').split('/').pop();
    const retryable = !['permission-denied', 'unauthenticated', 'failed-precondition', 'invalid-argument', 'not-found'].includes(code);
    pending.set(source, retryable);
    schedule();
    if (noticeShown) return;
    noticeShown = true;
    if (typeof updateFirebaseSyncStatus === 'function') {
      updateFirebaseSyncStatus('offline', 'Kommentarverbindung unterbrochen. Vorhandene Beiträge und lokale Entwürfe bleiben erhalten.');
    }
    if (typeof showAppStatus === 'function') {
      showAppStatus('Kommentare sind vorübergehend offline. Die Verbindung wird erneut versucht; lokale Beiträge bleiben in diesem Browser.', 'error', { timeout: 9000 });
    }
  }

  document.addEventListener('aleria:comment-backend-connected', event => {
    pending.delete(event.detail?.source || 'backend');
    pending.delete('backend');
    if ([...pending.values()].some(Boolean)) return;
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    attempt = 0;
    if (pending.size) return;
    if (noticeShown && navigator.onLine !== false && typeof updateFirebaseSyncStatus === 'function'
      && typeof _firebaseSyncState !== 'undefined' && _firebaseSyncState === 'offline') {
      updateFirebaseSyncStatus('idle', 'Kommentarverbindung wiederhergestellt. Lokale Beiträge bleiben in diesem Browser erhalten.');
    }
    noticeShown = false;
  });
  window.addEventListener('fb-ready', retryWhenAvailable);
  window.addEventListener('online', retryWhenAvailable);
  return { failed };
})();

const COMMENT_FIREBASE_READY_TIMEOUT_MS = 4500;
const COMMENT_LOCAL_STORE_KEY = 'aleria-local-comments-v1';
const COMMENT_LOCAL_TURN_STORE_KEY = 'aleria-local-comment-turns-v1';

function readLocalCommentStore(strict = false) {
  try {
    const raw = localStorage.getItem(COMMENT_LOCAL_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    throw new Error('Lokale Kommentardaten sind ungültig.');
  } catch (error) {
    if (strict) throw error;
    console.warn('local comment store read failed:', error);
    return {};
  }
}

function writeLocalCommentStore(store) {
  localStorage.setItem(COMMENT_LOCAL_STORE_KEY, JSON.stringify(store || {}));
}

function readLocalCommentTurnStore(strict = false) {
  try {
    const raw = localStorage.getItem(COMMENT_LOCAL_TURN_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    throw new Error('Lokale Redestab-Daten sind ungültig.');
  } catch (error) {
    if (strict) throw error;
    console.warn('local comment turn store read failed:', error);
    return {};
  }
}

function writeLocalCommentTurnStore(store) {
  localStorage.setItem(COMMENT_LOCAL_TURN_STORE_KEY, JSON.stringify(store || {}));
}

function makeLocalCommentId() {
  const random = Math.random().toString(36).slice(2, 8);
  return `local-${Date.now().toString(36)}-${random}`;
}

function makeLocalTimestamp() {
  return { seconds: Math.floor(Date.now() / 1000), local: true };
}

function assertLocalCommentMutable(comment, operation) {
  const policy = window.AleriaCommentTransactions;
  if (!policy?.assertMutable) throw new Error('Der Schutz mechanischer Beiträge ist nicht geladen.');
  return policy.assertMutable(comment, operation);
}

function updateLocalCommentRecord(docId, getUpdates) {
  const store = readLocalCommentStore();
  for (const comments of Object.values(store)) {
    const index = (comments || []).findIndex(comment => comment.id === docId);
    if (index < 0) continue;
    const updates = getUpdates(comments[index]);
    if (!updates) return;
    const nowClient = Date.now();
    comments[index] = {
      ...comments[index],
      ...updates,
      editedAt: makeLocalTimestamp(),
      updatedAtClient: nowClient,
      activityAtClient: nowClient,
      localOnly: true
    };
    writeLocalCommentStore(store);
    return;
  }
  throw new Error('Nicht gefunden');
}

function normalizeCommentModuleInsertForStorage(source = {}) {
  if (!Object.hasOwn(source || {}, 'moduleInsert') && !Object.hasOwn(source || {}, 'moduleInsertJson')) return { ...(source || {}) };
  const next = { ...(source || {}) };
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

function makeLocalSceneTransitionComment(entryId, text, deleteCode, metadata, nowClient) {
  return {
    id: makeLocalCommentId(),
    entryId,
    charName: 'Erzähler',
    charTitle: '',
    portrait: null,
    text,
    deleteCode: String(deleteCode || '').trim().toUpperCase(),
    narrator: true,
    commentMode: 'scene-transition',
    commentKind: 'scene-transition-event',
    sceneTransition: metadata.sceneTransition,
    orderKey: nowClient,
    createdAtClient: nowClient,
    activityAtClient: nowClient,
    ts: makeLocalTimestamp(),
    schemaVersion: 2,
    localOnly: true
  };
}

function getLocalCommentBackend() {
  return {
    _localFallback: true,
    async importMissingCommentRecords(kind, records) {
      if (!['comments', 'commentTurns'].includes(kind)) throw new Error('Unbekannte Kommentarart.');
      const turns = kind === 'commentTurns';
      const store = turns ? readLocalCommentTurnStore(true) : readLocalCommentStore(true);
      // Firestore document IDs are unique across threads. Preserve the same
      // invariant when importing a package offline.
      const ids = new Set(turns ? Object.keys(store) : Object.values(store).flat().map(item => item.id));
      let imported = 0;
      for (const record of records) {
        if (ids.has(record.id)) continue;
        if (turns) {
          store[record.id] = { ...record, localOnly: true };
        } else {
          const list = store[record.entryId] ||= [];
          list.push({ ...normalizeCommentModuleInsertForStorage(record), localOnly: true });
        }
        ids.add(record.id);
        imported++;
      }
      if (imported) {
        if (turns) writeLocalCommentTurnStore(store);
        else writeLocalCommentStore(store);
      }
      return { imported, skipped: records.length - imported };
    },
    async loadComments(entryId) {
      const store = readLocalCommentStore();
      return sortCommentsByTimeline(store[String(entryId || '')] || []);
    },
    async addComment(entryId, charName, charTitle, portrait, text, deleteCode, narrator, metadata = {}) {
      const key = String(entryId || '');
      const store = readLocalCommentStore();
      const comments = Array.isArray(store[key]) ? store[key] : [];
      const nowClient = Date.now();
      const commentMetadata = normalizeCommentModuleInsertForStorage(metadata);
      comments.push({
        id: makeLocalCommentId(),
        entryId: key,
        charName,
        charTitle,
        portrait,
        text,
        deleteCode: String(deleteCode || '').trim().toUpperCase(),
        narrator: !!narrator,
        characterId: commentMetadata.characterId || '',
        actorType: commentMetadata.actorType || '',
        creatureId: commentMetadata.creatureId || '',
        emoteIndex: Number.isInteger(commentMetadata.emoteIndex) ? commentMetadata.emoteIndex : null,
        imageSetId: String(commentMetadata.imageSetId || '').slice(0, 48),
        avatarKind: commentMetadata.avatarKind || '',
        commentMode: commentMetadata.commentMode || (narrator ? 'narrator' : 'character'),
        commentKind: ['scene-time-event', 'scene-rest-event'].includes(commentMetadata.commentKind)
          ? commentMetadata.commentKind
          : normalizeCommentKind(commentMetadata.commentKind, narrator),
        commentSegments: Array.isArray(commentMetadata.commentSegments) ? commentMetadata.commentSegments : null,
        itemShowcase: commentMetadata.itemShowcase && typeof commentMetadata.itemShowcase === 'object' ? commentMetadata.itemShowcase : null,
        fazit: commentMetadata.fazit && typeof commentMetadata.fazit === 'object' ? commentMetadata.fazit : null,
        moduleInsert: null,
        moduleInsertJson: commentMetadata.moduleInsertJson || '',
        documentAttachment: commentMetadata.documentAttachment && typeof commentMetadata.documentAttachment === 'object' ? commentMetadata.documentAttachment : null,
        sceneTimeEvent: commentMetadata.sceneTimeEvent && typeof commentMetadata.sceneTimeEvent === 'object' ? commentMetadata.sceneTimeEvent : null,
        sceneStartDateAleria: commentMetadata.sceneStartDateAleria || null,
        sceneTransition: commentMetadata.sceneTransition && typeof commentMetadata.sceneTransition === 'object' ? commentMetadata.sceneTransition : null,
        scenePoll: commentMetadata.scenePoll && typeof commentMetadata.scenePoll === 'object' ? commentMetadata.scenePoll : null,
        sceneDiceRoll: commentMetadata.sceneDiceRoll && typeof commentMetadata.sceneDiceRoll === 'object' ? commentMetadata.sceneDiceRoll : null,
        sceneRest: commentMetadata.sceneRest && typeof commentMetadata.sceneRest === 'object' ? commentMetadata.sceneRest : null,
        combatEncounter: commentMetadata.combatEncounter && typeof commentMetadata.combatEncounter === 'object' ? commentMetadata.combatEncounter : null,
        encounterTransaction: commentMetadata.encounterTransaction && typeof commentMetadata.encounterTransaction === 'object' ? commentMetadata.encounterTransaction : null,
        restTransaction: commentMetadata.restTransaction && typeof commentMetadata.restTransaction === 'object' ? commentMetadata.restTransaction : null,
        combatAction: commentMetadata.combatAction && typeof commentMetadata.combatAction === 'object' ? commentMetadata.combatAction : null,
        combatResolution: commentMetadata.combatResolution && typeof commentMetadata.combatResolution === 'object' ? commentMetadata.combatResolution : null,
        combatTransaction: commentMetadata.combatTransaction && typeof commentMetadata.combatTransaction === 'object' ? commentMetadata.combatTransaction : null,
        combatRecoveryDayKey: String(commentMetadata.combatRecoveryDayKey || ''),
        inventoryTransaction: commentMetadata.inventoryTransaction && typeof commentMetadata.inventoryTransaction === 'object' ? commentMetadata.inventoryTransaction : null,
        orderKey: Number.isFinite(Number(commentMetadata.orderKey)) ? Number(commentMetadata.orderKey) : Date.now(),
        createdAtClient: nowClient,
        activityAtClient: nowClient,
        ts: makeLocalTimestamp(),
        schemaVersion: 2,
        localOnly: true
      });
      store[key] = comments;
      writeLocalCommentStore(store);
      return { id: comments[comments.length - 1].id };
    },
    async addSceneRest(entryId, text, deleteCode, metadata = {}) {
      throw new Error('Rasten verändern verbindlichen Szenenzustand und benötigen eine Online-Verbindung.');
    },
    async addCombatEncounter() {
      throw new Error('Kampfankündigungen verändern verbindlichen Szenenzustand und benötigen eine Online-Verbindung.');
    },
    async sceneElements() {
      throw new Error('Szenenelemente benötigen den Online-Speicher. Bitte die Verbindung wiederherstellen.');
    },
    async addHerausforderung() {
      throw new Error('Herausforderungen benötigen eine serverseitige Prüfung und eine Online-Verbindung.');
    },
    async addCombatComment(entryId, charName, charTitle, portrait, text, deleteCode, narrator, metadata = {}) {
      throw new Error('Kampfhandlungen verändern verbindlichen Zustand und benötigen eine Online-Verbindung. Der Entwurf bleibt lokal erhalten.');
    },
    async addSkillComment(entryId, charName, charTitle, portrait, text, deleteCode, narrator, metadata = {}) {
      throw new Error('Fertigkeitsauswertungen müssen serverseitig geprüft werden und benötigen eine Online-Verbindung. Der Entwurf bleibt lokal erhalten.');
    },
    async addSceneTransition(sourceThreadId, targetThreadId, text, deleteCode, metadata = {}) {
      const { deriveSceneTransitionArrival, nextSceneTransitionOrderKey } =
        await import('../scene-transition/scene-transition-time.mjs?v=20261203-arrival-clock-v1');
      const store = readLocalCommentStore();
      const timelineFor = threadId => sortCommentsByTimeline([...new Map([
        ...(globalThis.getCachedCommentsForThread?.(threadId) || []), ...(store[threadId] || [])
      ].map(comment => [comment.id, comment])).values()]);
      const sourceHistory = timelineFor(sourceThreadId);
      const targetHistory = timelineFor(targetThreadId);
      const pageBundles = globalThis.AleriaCommentPageBundles;
      const arrival = deriveSceneTransitionArrival({
        sourceHistory,
        targetHistory,
        sourcePageTime: pageBundles ? {
          anchors: pageBundles.timeAnchors(sourceHistory),
          trailing: pageBundles.trailingTime(sourceHistory)
        } : null,
        sourceStartDate: metadata.sceneTransitionDateDefaults?.source,
        targetStartDate: metadata.sceneTransitionDateDefaults?.target
      });
      const sceneTransition = { ...metadata.sceneTransition };
      delete sceneTransition.arrivalTime;
      const nowClient = Date.now();
      new Set([sourceThreadId, targetThreadId].map(threadId => String(threadId || '').trim()).filter(Boolean)).forEach(threadId => {
        const history = threadId === targetThreadId ? targetHistory : sourceHistory;
        const document = makeLocalSceneTransitionComment(threadId, text, deleteCode, { sceneTransition }, nowClient);
        document.orderKey = nextSceneTransitionOrderKey(history, nowClient);
        if (threadId === targetThreadId && arrival) {
          document.sceneTransition = { ...sceneTransition, arrivalTime: arrival.arrivalTime };
          document.sceneStartDateAleria = arrival.sceneStartDateAleria;
        }
        store[threadId] = [...(store[threadId] || []), document];
      });
      writeLocalCommentStore(store);
    },
    async deleteSceneTransition(docId, transitionId, deleteCode) {
      await this.verifyCommentCode(docId, deleteCode);
      const store = readLocalCommentStore();
      Object.keys(store).forEach(key => {
        store[key] = (store[key] || []).filter(comment => (
          String(comment?.sceneTransition?.transitionId || '') !== String(transitionId || '')
        ));
      });
      writeLocalCommentStore(store);
    },
    async loadCommentTurn(threadId) {
      const turns = readLocalCommentTurnStore();
      return turns[String(threadId || '')] || null;
    },
    async saveCommentTurn(threadId, current) {
      const key = String(threadId || '');
      const value = ['erdi', 'patrick', 'ended'].includes(String(current || '')) ? String(current) : '';
      const turns = readLocalCommentTurnStore();
      turns[key] = { ...(turns[key] || {}), threadId: key, current: value, updatedAt: makeLocalTimestamp(), localOnly: true };
      writeLocalCommentTurnStore(turns);
    },
    async loadComment(docId) {
      const store = readLocalCommentStore();
      for (const comments of Object.values(store)) {
        const found = (comments || []).find(comment => comment.id === docId);
        if (found) return { ...found };
      }
      throw new Error('Nicht gefunden');
    },
    async verifyCommentCode(docId, code) {
      const normalized = String(code || '').trim().toUpperCase();
      const found = await this.loadComment(docId);
      if (normalized !== COMMENT_DELETE_CODE && String(found.deleteCode || '').toUpperCase() !== normalized) throw new Error('Falscher Code');
      return found;
    },
    async updateComment(docId, updates) {
      updateLocalCommentRecord(docId, comment => {
        assertLocalCommentMutable(comment, 'bearbeitet');
        return normalizeCommentModuleInsertForStorage(updates);
      });
    },
    async editCommentProse(docId, entryId, edits) {
      const { buildCommentProsePatch } = await import('./comment-prose-edit-model.mjs');
      updateLocalCommentRecord(docId, comment => {
        if (comment.entryId !== entryId) throw new Error('Der Beitrag gehört zu einer anderen Szene.');
        return buildCommentProsePatch(comment, edits);
      });
    },
    async deleteComment(docId, deleteCode) {
      const comment = await this.verifyCommentCode(docId, deleteCode);
      assertLocalCommentMutable(comment, 'gelöscht');
      const store = readLocalCommentStore();
      Object.keys(store).forEach(key => {
        store[key] = (store[key] || []).filter(comment => comment.id !== docId);
      });
      writeLocalCommentStore(store);
    },
    async loadRecentComments(n) {
      const store = readLocalCommentStore();
      const comments = Object.values(store).flat();
      const sorted = typeof sortCommentsByRecentActivity === 'function'
        ? sortCommentsByRecentActivity(comments)
        : comments.sort((a, b) => (b.ts?.seconds || 0) - (a.ts?.seconds || 0));
      return sorted.slice(0, Math.max(0, Number(n) || 0));
    },
    async loadAllComments() {
      return Object.values(readLocalCommentStore()).flat();
    },
    async loadAllCommentTurns() {
      return Object.entries(readLocalCommentTurnStore()).map(([id, data]) => ({ id, ...(data || {}) }));
    },
    async saveBackupComment(id, data) {
      const key = String(data?.entryId || '');
      if (!key) throw new Error('Kommentar ohne Eintrag kann nicht lokal importiert werden.');
      const store = readLocalCommentStore();
      const comments = (store[key] || []).filter(comment => comment.id !== id);
      comments.push({ ...normalizeCommentModuleInsertForStorage(data), id, localOnly: true });
      store[key] = comments;
      writeLocalCommentStore(store);
    },
    async saveBackupCommentTurn(id, data) {
      const key = String(id || data?.threadId || '');
      if (!key) throw new Error('Redestab-Datensatz ohne ID kann nicht lokal importiert werden.');
      const turns = readLocalCommentTurnStore();
      turns[key] = { ...(data || {}), id: key, threadId: String(data?.threadId || key), localOnly: true };
      writeLocalCommentTurnStore(turns);
    }
  };
}

function showCommentFallbackNotice(error, source = 'backend') {
  _commentBackendRecovery.failed(error, source);
}

async function getCommentBackend(options = {}) {
  if (window._fb) return window._fb;
  if (navigator.onLine === false) {
    showCommentFallbackNotice(undefined, options.source || 'backend');
    return getLocalCommentBackend();
  }
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : COMMENT_FIREBASE_READY_TIMEOUT_MS;
  await new Promise(resolve => {
    const finish = () => {
      window.removeEventListener('fb-ready', finish);
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    window.addEventListener('fb-ready', finish, { once: true });
  });
  if (window._fb) return window._fb;
  showCommentFallbackNotice(undefined, options.source || 'backend');
  return getLocalCommentBackend();
}
