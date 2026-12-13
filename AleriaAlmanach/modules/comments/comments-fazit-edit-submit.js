// Save flow for editing Fazit comments.
async function submitEditFazit() {
  if (!_editingFazitCommentId) return submitFazitItem();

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

  const commentId = _editingFazitCommentId;
  const metadata = {
    commentMode: 'fazit',
    commentKind: 'narrator',
    avatarKind: 'narrator',
    characterId: '',
    emoteIndex: null,
    commentSegments: null,
    fazit: item,
    schemaVersion: 3
  };

  return submitNarratorContribution({
    threadId, text, metadata, commentId, btn, errEl,
    onSaved() { clearCurrentFazitDraft(); closeFazitForm(); }
  });
}
