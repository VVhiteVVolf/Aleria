const pendingScripts = new WeakMap();

/** Load an optional classic script once per page and allow retries on failure. */
export function loadWorkspaceScript(source, documentRef = globalThis.document) {
  if (!documentRef?.head) return Promise.reject(new Error('Das Werkzeug kann hier nicht geladen werden.'));
  let scripts = pendingScripts.get(documentRef);
  if (!scripts) {
    scripts = new Map();
    pendingScripts.set(documentRef, scripts);
  }
  const url = String(source);
  if (scripts.has(url)) return scripts.get(url);

  const script = documentRef.createElement('script');
  script.src = url;
  const loaded = new Promise((resolve, reject) => {
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', () => {
      script.remove();
      reject(new Error('Das Werkzeug konnte nicht geladen werden. Bitte erneut versuchen.'));
    }, { once: true });
  }).catch(error => {
    scripts.delete(url);
    throw error;
  });
  scripts.set(url, loaded);
  documentRef.head.appendChild(script);
  return loaded;
}
