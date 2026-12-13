import { createLocalQuestJournal } from './quest-local-journal.js';
import { mountQuestForm } from './quest-forms.js';
import { questAvailabilityAt } from './quest-board-availability.js';

// A browser run never goes through the online repository, even when a session
// connects later. An online operation keeps its ID and destination on retry.
export function createGuestAdventures({ store, onChange, onSaved, report, journal = createLocalQuestJournal() }) {
  const localRuns = new Map();
  let destroyed = false;
  function remember(run) {
    if (run.revision >= (localRuns.get(run.id)?.revision ?? 0)) localRuns.set(run.id, run);
  }
  async function load() {
    try {
      const records = await journal.list();
      if (destroyed) return;
      records.forEach(remember);
      onChange();
    } catch (error) { if (!destroyed) report(error.message); }
  }
  async function read(id) {
    const record = await journal.read(id);
    if (!record) throw Error('Diese Reise ist nur im ursprünglichen Browser verfügbar.');
    remember(record.run);
    return record.events;
  }
  function edit({ form, mode, quest, local, repository, calendar, date, catalog, scene, isCurrent }) {
    const start = mode === 'start';
    const id = start ? crypto.randomUUID() : quest.id;
    let expectedUid = store.snapshot().access?.uid, pending;
    mountQuestForm(form, { mode, quest, catalog, calendar, date, guest: true, online: !!repository?.guestAccess,
      async onSubmit({ destination, ...value }) {
        const personal = start ? destination === 'local' : local;
        const state = store.snapshot();
        const active = start && state.quests.find(row => row.id === quest.id);
        if (start && (!active || questAvailabilityAt(active, state.worldDate) !== 'available')) {
          throw Error('Dieser Auftrag ist inzwischen nicht mehr verfügbar.');
        }
        const data = start ? { action: mode, id, questId: quest.id, quest: active, ...value, ...(scene ? { scenes: [scene] } : {}) }
          : { action: mode, id, expectedRevision: quest.revision, ...value };
        const key = JSON.stringify({ destination, ...value });
        if (!pending || pending.key !== key) pending = { key, input: { ...data, operationId: crypto.randomUUID() } };
        if (personal) {
          const record = await journal.commit(pending.input);
          remember(record.run);
        } else {
          if (!repository || state.access?.uid !== expectedUid) throw Error('Die Sitzung hat gewechselt. Bitte das Formular erneut öffnen.');
          const access = start ? await repository.guestAccess() : await repository.access();
          if (!isCurrent() || (expectedUid && expectedUid !== access.uid) || (!expectedUid && !access.anonymous)) {
            throw Error('Die Sitzung hat gewechselt. Bitte das Formular erneut öffnen.');
          }
          expectedUid = access.uid;
          await store.commit(pending.input, expectedUid);
        }
        if (destroyed) return;
        onChange();
        if (!isCurrent()) return;
        try {
          if (!personal && !start) await store.loadRun(id);
          if (isCurrent()) await onSaved(id, personal ? 'localRun' : 'run', mode);
        } catch {
          report('Reise gespeichert. Zum Aktualisieren das Journal erneut öffnen.');
        }
      }
    });
  }
  return {
    load, read, edit, list: () => [...localRuns.values()], get: id => localRuns.get(id),
    destroy() { destroyed = true; journal.close(); }
  };
}
