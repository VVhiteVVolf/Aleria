// Save flow for creating Fazit comments.
async function submitFazitItem() {
  const errEl = document.getElementById('fz-error');
  const btn = document.getElementById('fz-submit');
  const threadId = getCurrentCommentThreadId();
  const item = collectFazitFormPayload();
  if (!item) {
    errEl.textContent = 'Bitte mindestens eine Zeile mit einem Baustein anlegen.';
    errEl.style.display = 'block';
    return;
  }
  if (!threadId) {
    errEl.textContent = 'Das Fazit konnte keiner Szene zugeordnet werden.';
    errEl.style.display = 'block';
    return;
  }
  const text = buildFazitPlainText(item) || item.title;

  const metadata = {
    commentMode: 'fazit',
    commentKind: 'narrator',
    avatarKind: 'narrator',
    characterId: '',
    emoteIndex: null,
    commentSegments: null,
    fazit: item,
    orderKey: getNextCommentOrderKey(threadId, null),
    schemaVersion: 3
  };

  return submitNarratorContribution({
    threadId, text, metadata, btn, errEl,
    onSaved() { clearCurrentFazitDraft(); closeFazitForm(); },
    failureMessage: 'Fazit konnte nicht gespeichert werden.', retryLabel: 'Eintragen'
  });
}
