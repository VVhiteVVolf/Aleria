import { currentSceneSheet, handleSceneSheetAction, watchSceneSheet } from '../comments/comments-combat-scene-sheet.js?v=20261229-szenenreiter';
import { speakerRequest } from './speaker-profile-actor.js';
import { createSpeakerPages } from './speaker-profile-pages.js';

function createSheet(name) {
  const dialog = document.createElement('dialog');
  dialog.className = 'speaker-profile-sheet comment-combat-profile-sheet';
  dialog.setAttribute('aria-label', 'Charakterbogen von ' + name);
  dialog.innerHTML = `<section class="comment-combat-profile-panel">
    <div class="comment-combat-profile-tools">
      <button type="button" class="comment-combat-profile-close" data-action="close-speaker-sheet" aria-label="Charakterbogen schließen" autofocus></button>
    </div>
    <div data-speaker-content></div>
  </section>`;
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') event.stopPropagation();
  });
  return dialog;
}

function showSpeakerSheet(trigger) {
  const request = speakerRequest(trigger);
  const dialog = createSheet(request.name);
  const body = dialog.querySelector('[data-speaker-content]');
  const pages = createSpeakerPages(body);
  const lifetime = new AbortController();
  let speaker;
  let frame;

  function active() {
    if (!dialog.open) return false;
    if (request.current()) return true;
    dialog.close();
    return false;
  }

  function message(text, retry = false) {
    body.innerHTML = '<p class="comment-combat-profile-empty" role="status"></p>';
    body.firstElementChild.textContent = text;
    if (retry) body.insertAdjacentHTML('beforeend', '<button type="button" data-action="reload-speaker-sheet">Erneut versuchen</button>');
  }

  function render() {
    if (!active()) return;
    const markup = speaker && currentSceneSheet(speaker.context, speaker.name, {
      wide: true, portrait: speaker.portrait, speaker, renderPages: pages.markup,
      contextLabel: speaker.context.threadId ? 'Aktueller Szenenstand' : 'Charakterbogen'
    });
    if (!markup) return message('Für ' + request.name + ' ist kein Charakterbogen verfügbar.', true);
    pages.show(markup);
  }

  async function load() {
    speaker = null;
    message('Charakterbogen von ' + request.name + ' wird geladen …');
    try {
      const result = await request.resolve(lifetime.signal);
      if (!active()) return;
      speaker = result;
      render();
    } catch (error) {
      if (!active()) return;
      console.warn('Szenenfigur konnte nicht geladen werden', error);
      message('Der Charakterbogen konnte nicht geladen werden.', true);
    }
  }

  dialog.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (event.target === dialog || button?.dataset.action === 'close-speaker-sheet') return dialog.close();
    if (!button || !active()) return;
    if (button.dataset.action === 'reload-speaker-sheet') return load();
    if (!speaker) return;
    if (button.dataset.action === 'open-speaker-character' && speaker.profileKind) {
      dialog.close();
      if (speaker.profileKind === 'creature') globalThis.AleriaCreatures.open(speaker.context.characterId);
      else globalThis.openCharProfile(speaker.context.characterId);
      return;
    }
    handleSceneSheetAction(speaker.context, button);
  });
  dialog.addEventListener('close', () => {
    lifetime.abort();
    cancelAnimationFrame(frame);
    dialog.remove();
  }, { once: true });
  window.addEventListener('popstate', () => dialog.close(), { signal: lifetime.signal });
  watchSceneSheet(() => speaker?.context.threadId, () => {
    if (!speaker || frame) return;
    frame = requestAnimationFrame(() => { frame = null; render(); });
  }, lifetime.signal);
  document.body.append(dialog);
  dialog.showModal();
  load();
}

document.addEventListener('click', event => {
  const trigger = event.target.closest?.('[data-action="open-speaker-profile"]');
  if (!trigger) return;
  event.preventDefault();
  showSpeakerSheet(trigger);
});
