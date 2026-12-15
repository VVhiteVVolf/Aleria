import { decodeEntries, encodeEntries, format, version } from './draft-file.mjs';

export const storeKey = format+'.v'+version;

// Keep an unreadable or concurrently edited folder intact. Work remains exportable in memory.
export function openStore(getStorage = () => localStorage) {
  let persisted;
  let error='';
  let entries=[];
  try {
    persisted=getStorage().getItem(storeKey);
    if (persisted!==null) entries=decodeEntries(persisted);
  } catch {
    persisted=undefined;
    error='Die lokale Mappe ist nicht lesbar. Änderungen bitte als JSON sichern.';
  }
  function save(drafts) {
    entries=drafts;
    if (persisted===undefined) return;
    try {
      const storage=getStorage();
      if (storage.getItem(storeKey)!==persisted) {
        error='Eine andere Registerkarte hat die Mappe geändert. Bitte exportieren und nach dem Neuladen importieren.';
        return;
      }
      const next=encodeEntries(entries);
      storage.setItem(storeKey,next);
      persisted=next;
      error='';
    } catch { error='Speichern im Browser fehlgeschlagen. Bitte jetzt als JSON exportieren.'; }
  }
  return {save, get entries(){return entries;}, get error(){return error;}};
}
