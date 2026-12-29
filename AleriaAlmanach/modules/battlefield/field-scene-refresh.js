const updateEvent = 'aleria:comments-updated';
const refreshTimeout = 8000;

// A live thread reuses its subscription. The page reload can finish before
// the acknowledged write reaches that subscription, or after it already did.
export async function refreshFieldScene(threadId, resultId) {
  const current = () => threadId === globalThis.getCurrentCommentThreadId?.();
  const changed = () => new Error('Die Szene hat gewechselt.');
  const reload = () => new Error('Gespeichert. Die Karte ist noch nicht aktuell. Bitte die Szene neu laden.');
  const cached = () => globalThis.getCachedCommentsForThread?.(threadId) || [];
  const confirmed = rows => rows.some(c => c.id === resultId && !c.localOnly && !c.importedHistoricalMechanics);
  if (!current()) throw changed();
  if (!resultId) throw reload();

  let timer, receive;
  try {
    const history = await new Promise((resolve, reject) => {
      receive = event => {
        if (!current()) return reject(changed());
        if (event && event.detail?.threadId !== threadId) return;
        const rows = event?.detail?.comments ?? cached();
        if (confirmed(rows)) resolve(rows);
      };
      document.addEventListener(updateEvent, receive);
      timer = setTimeout(() => reject(current() ? reload() : changed()), refreshTimeout);
      const load = async () => {
        await globalThis.loadCommentsIntoPage?.(threadId, true, { page:'last' });
        receive();
      };
      load().catch(() => reject(current() ? reload() : changed()));
    });
    if (!current()) throw changed();
    const latest = cached();
    return confirmed(latest) ? latest : history;
  } finally {
    clearTimeout(timer);
    document.removeEventListener(updateEvent, receive);
  }
}
