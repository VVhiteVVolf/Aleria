import { mergeQuestSources, questsFromBoard, questsFromModules } from './quest-sources.js';
import { questAvailabilityAt, questWorldDate } from './quest-board-availability.js';

// The two live windows can overlap while a run moves to the archive.
// Window membership and request arrival order don't determine the revision.
function createRunIndex() {
  const records = new Map(), extras = new Set();
  const archived = run => run?.status === 'completed' || run?.status === 'abandoned';
  let active = [], archive = [];
  function remember(run) {
    const previous = records.get(run.id);
    const revision = Number(run.revision) || 0, prior = Number(previous?.revision) || 0;
    if (!previous || revision > prior || (revision === prior && (!archived(previous) || archived(run)))) {
      records.set(run.id, run);
    }
    return run.id;
  }
  function replace({ runs, activeRuns, archivedRuns }) {
    if (!runs && !activeRuns && !archivedRuns) return;
    if (runs) {
      active = []; archive = [];
      for (const run of runs) (archived(run) ? archive : active).push(remember(run));
    }
    if (activeRuns) active = activeRuns.map(remember);
    if (archivedRuns) archive = archivedRuns.map(remember);
    const visible = new Set([...active, ...archive, ...extras]);
    for (const id of records.keys()) if (!visible.has(id)) records.delete(id);
  }
  function include(run) {
    extras.add(remember(run));
    return records.get(run.id);
  }
  return { replace, include, values: () => [...records.values()] };
}

export function createQuestStore(catalog, { mergeBoard = (board, state) => questsFromBoard(board, state, catalog.maps), worldDate } = {}) {
  const listeners = new Set(), failures = new Map(), ready = new Set(), pagedViews = new Set();
  const initialState = () => ({ catalog, worldDate: questWorldDate(worldDate), access: null,
    online: false, readyQuests: false, error: '', cursor: null, activeCursor: null, archiveCursor: null });
  let repository, stop, state = initialState(), destroyed = false, runs = createRunIndex();
  let sourceQuests = catalog.quests, saved = [], boardQuests = new Map(), moduleQuests = [], generation = 0;
  let liveModuleIds = new Set(), boardUpdate = 0;
  const snapshot = () => {
    const quests = mergeQuestSources(sourceQuests, saved.filter(quest => {
      // Editing a published notice must not revive it after removal from its board.
      for (const [id, offers] of boardQuests) {
        if (quest.id.startsWith(`notice:${id}:`)) return offers.some(row => row.id === quest.id);
      }
      return true;
    }));
    return { ...state, runs: runs.values(), quests,
      availableQuests: quests.filter(quest => questAvailabilityAt(quest, state.worldDate) === 'available') };
  };
  const publish = () => {
    if (destroyed) return;
    state.error = [...new Set(failures.values())].join(' · ');
    state.online = !failures.size && (ready.has('legacy') || ['quests','active','archive'].every(source => ready.has(source)));
    listeners.forEach(listener => listener(snapshot()));
  };
  function disconnect() {
    generation++;
    stop?.();
    stop = null;
    repository = null;
    runs = createRunIndex();
    failures.clear();
    ready.clear();
    pagedViews.clear();
    boardQuests.clear();
    liveModuleIds.clear();
    saved = []; moduleQuests = [];
    sourceQuests = catalog.quests;
    state = initialState();
  }
  return {
    snapshot,
    setWorldDate(value) { state.worldDate = questWorldDate(value, state.worldDate); publish(); },
    subscribe(listener) { listeners.add(listener); listener(snapshot()); return () => listeners.delete(listener); },
    connect(adapter) {
      if (destroyed) return;
      if (repository) disconnect();
      failures.delete('connection');
      repository = adapter;
      const current = ++generation;
      const fail = (source, error) => {
        if (current !== generation) return;
        failures.set(source, error.message);
        publish();
      };
      publish();
      const stopRecords = repository.subscribe(async update => {
        let sequence;
        try {
          if (current !== generation) return;
          if (update.quests) { saved = update.quests; state.readyQuests = true; }
          runs.replace(update);
          if ('cursor' in update) state.cursor = update.cursor;
          if ('activeCursor' in update && !pagedViews.has('active')) state.activeCursor = update.activeCursor;
          if ('archiveCursor' in update && !pagedViews.has('archive')) state.archiveCursor = update.archiveCursor;
          if (update.boards) {
            sequence = ++boardUpdate;
            const values = [];
            for (const board of catalog.boards) {
              const online = update.boards.find(row => row.id === board.id)
                || update.boards.find(row => row.id === board.firebase?.docId);
              if (online && online.state !== null) values.push([board.id, await mergeBoard(board, online.state || online)]);
              else if (online || boardQuests.has(board.id)) values.push([board.id, []]);
            }
            if (current !== generation || sequence !== boardUpdate) return;
            for (const [id, quests] of values) boardQuests.set(id, quests);
          }
          if (update.modules) {
            const publicModules = update.modules.filter(row => !row.hidden && !row.isTemplate && !row.archived && row.title !== '[PLATZHALTER]');
            moduleQuests = questsFromModules(publicModules);
            const liveIds = new Set(update.modules.map(row => row.id));
            liveModuleIds = liveIds;
            const modules = [...catalog.modules.filter(row => !liveIds.has(row.id)), ...publicModules.map(row => ({ id: row.id, title: row.title }))];
            state.catalog = { ...catalog, modules, groups: publicModules.filter(row => row.pages?.some(page => page.landing?.group)).map(row => ({ id: row.id, title: row.title })), scenes: [...new Map([...(catalog.scenes || []), ...publicModules.map(row => ({ id: row.id, title: row.title, moduleId: row.id }))].map(row => [row.id, row])).values()] };
          }
          if (current !== generation) return;
          sourceQuests = [...catalog.quests.filter(quest => !quest.links.boards.some(id => boardQuests.has(id)) && !(quest.id.startsWith('module:') && quest.links.modules.some(id => liveModuleIds.has(id)))), ...[...boardQuests.values()].flat(), ...moduleQuests];
          failures.delete(update.source || 'legacy'); ready.add(update.source || 'legacy'); publish();
        } catch (error) {
          if (sequence === undefined || sequence === boardUpdate) fail(update.source || 'legacy', error);
        }
      }, error => fail(error.source || 'legacy', error), catalog.boards);
      const stopAuth = repository.watchAccess(access => {
        if (current !== generation) return;
        failures.delete('access');
        state.access = access;
        publish();
      }, error => fail('access', error));
      stop = () => { stopRecords(); stopAuth(); };
    },
    async more(view = 'active') {
      const key = view === 'archive' ? 'archiveCursor' : 'activeCursor', cursor = state[key] || state.cursor;
      if (!cursor) return;
      const current = generation;
      const page = await repository.more(cursor, view);
      if (current !== generation || (state[key] || state.cursor) !== cursor) return;
      for (const run of page.records) runs.include(run);
      state[key] = page.cursor; state.cursor = null; pagedViews.add(view); publish();
    },
    async loadRun(id) {
      const current = generation;
      const run = await repository.run(id);
      if (current !== generation) return null;
      if (!run) return null;
      const latest = runs.include(run);
      publish();
      return latest;
    },
    async commit(input, expectedUid = state.access?.uid) {
      const current = generation, initialUid = state.access?.uid;
      if (state.access && expectedUid !== state.access.uid) throw Error('Der Browserzugang hat sich geändert. Bitte öffne den Vorgang erneut.');
      const result = await repository.commit(input, expectedUid);
      // The write may have succeeded. Keep the receipt, but don't project it
      // into a different adapter or session while the response is in flight.
      if (current !== generation || (initialUid !== state.access?.uid && expectedUid !== state.access?.uid)) return result;
      if (result.quest) saved = mergeQuestSources(saved, [result.quest]);
      if (result.run) runs.include(result.run);
      publish(); return result;
    },
    fail(error) { failures.set('connection', error.message); publish(); },
    destroy() { destroyed = true; disconnect(); listeners.clear(); }
  };
}
