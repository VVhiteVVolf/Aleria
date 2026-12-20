const STORAGE_KEY = 'aleria_bestiarium_horse_breeding_v1';
const MAX_RECORDS = 120;

const cleanText = (value, maximum = 80) => String(value || '').trim().slice(0, maximum);
const emptyState = () => ({ records: [], customCrossNames: {} });

function normalizeState(value) {
  const state = value && typeof value === 'object' ? value : emptyState();
  const records = Array.isArray(state.records) ? state.records.slice(0, MAX_RECORDS) : [];
  const customCrossNames = state.customCrossNames && typeof state.customCrossNames === 'object'
    ? Object.fromEntries(Object.entries(state.customCrossNames).map(([key, name]) => [key, cleanText(name)]).filter(([, name]) => name))
    : {};
  return { records, customCrossNames };
}

function updateName(state, pairKey, name) {
  const cleaned = cleanText(name);
  if (cleaned) state.customCrossNames[pairKey] = cleaned;
  else delete state.customCrossNames[pairKey];
}

export function createHorseBreedingStore(storage) {
  // Access to localStorage itself can be denied. Read fresh for each transaction.
  const target = () => storage ?? window.localStorage;
  const read = () => {
    const persisted = target().getItem(STORAGE_KEY);
    return persisted == null ? emptyState() : normalizeState(JSON.parse(persisted));
  };
  const write = state => {
    const normalized = normalizeState(state);
    target().setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  };

  return {
    read,
    addRecord(record, { crossNameOverride } = {}) {
      const state = read();
      const saved = {
        ...record,
        id: cleanText(record.id, 120),
        foalName: cleanText(record.foalName),
        crossName: cleanText(record.crossName),
        notes: cleanText(record.notes, 500)
      };
      state.records = [saved, ...state.records.filter(entry => entry.id !== saved.id)].slice(0, MAX_RECORDS);
      if (saved.pairKey && crossNameOverride !== undefined) updateName(state, saved.pairKey, crossNameOverride);
      return write(state);
    },
    removeRecord(recordId) {
      const state = read();
      state.records = state.records.filter(record => record.id !== recordId);
      return write(state);
    },
    setCustomCrossName(pairKey, name) {
      const state = read();
      updateName(state, pairKey, name);
      return write(state);
    },
    mergeCustomCrossNames(crossNames) {
      const state = read();
      let changed = false;
      for (const [pairKey, name] of Object.entries(crossNames || {})) {
        const cleaned = cleanText(name);
        if (pairKey && cleaned && !state.customCrossNames[pairKey]) {
          state.customCrossNames[pairKey] = cleaned;
          changed = true;
        }
      }
      return changed ? write(state) : state;
    }
  };
}
