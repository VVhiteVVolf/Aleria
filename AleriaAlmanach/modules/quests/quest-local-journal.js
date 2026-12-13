import { createGuestRun } from './quest-guest-model.js';
import { questStamp, questStampKey } from './quest-model.js';

// Each browser-only adventure and its timeline form one atomic record.
// No Firebase session, character record or shared account belongs to it.
export function updateLocalAdventure(previous, input, now = new Date().toISOString()) {
  if (input.action === 'start' && !previous) {
    const run = createGuestRun({ ...input, uid: 'browser', now });
    return { run, events: [] };
  }
  const run = previous?.run;
  if (!run?.guest || run.id !== input.id || run.status !== 'active'
      || input.expectedRevision !== run.revision) {
    throw Error('Diese Reise hat sich geändert. Bitte den aktuellen Stand neu öffnen.');
  }
  const finish = input.action === 'finish';
  if (!finish && (input.action !== 'log' || !['note', 'objective'].includes(input.kind))) {
    throw Error('Dieser Eintrag ist für eine Gastreise nicht vorgesehen.');
  }
  const stamp = questStamp(input.stamp);
  const key = run.partyKeys[0];
  if (questStampKey(stamp) < questStampKey(run.partyClocks[key])) throw Error('Die Zeit darf nicht zurücklaufen.');
  const text = String(input.text || '').trim();
  if (!text || text.length > 6000) throw Error('Bitte einen Eintrag mit bis zu 6.000 Zeichen schreiben.');
  const event = { id: input.operationId, runId: run.id, sequence: run.eventCount + 1,
    kind: finish ? 'completion' : input.kind, actors: [key], recordedAt: now, stamp, text };
  const next = { ...run, partyClocks: { [key]: stamp }, updatedAt: now, revision: run.revision + 1, eventCount: event.sequence };
  if (finish) {
    next.status = input.status === 'abandoned' ? 'abandoned' : 'completed';
    next.ended = stamp;
    next.endedKey = questStampKey(stamp);
  } else if (input.kind === 'objective') {
    if (!run.objectives.some(row => row.id === input.objectiveId)) throw Error('Dieses Ziel gehört nicht zum Auftrag.');
    event.objectiveId = input.objectiveId;
    next.completedObjectives = [...new Set([...run.completedObjectives, input.objectiveId])];
  }
  return { run: next, events: [...previous.events, event] };
}

export function createLocalQuestJournal() {
  let connection;
  function connect() {
    return connection ||= new Promise((resolve, reject) => {
      const request = indexedDB.open('aleria-quest-journal', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('adventures', { keyPath: 'run.id' });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); connection = null; };
        resolve(db);
      };
    }).catch(() => {
      connection = null;
      throw Error('Der lokale Journalspeicher ist in diesem Browser nicht verfügbar.');
    });
  }
  async function transact(mode, read, apply) {
    const db = await connect();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('adventures', mode);
      const table = transaction.objectStore('adventures');
      const request = read(table);
      let result, failure;
      request.onsuccess = () => {
        try { result = apply(request.result, table); }
        catch (error) { failure = error; transaction.abort(); }
      };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(failure || Error('Der Browser konnte die Reise nicht speichern. Bitte den Speicherplatz prüfen.'));
    });
  }
  return {
    list: () => transact('readonly', table => table.getAll(), rows => rows.map(row => row.run)),
    read: id => transact('readonly', table => table.get(id), row => row),
    commit: input => transact('readwrite', table => table.get(input.id), (previous, table) => {
      const next = updateLocalAdventure(previous, input);
      table.put(next);
      return next;
    }),
    close() { connection?.then(db => db.close(), () => {}); connection = null; }
  };
}
