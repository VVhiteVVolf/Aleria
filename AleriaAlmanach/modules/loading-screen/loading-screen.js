(function () {
  'use strict';

  // Runs before the deferred application scripts. No Firebase access or app state.
  const html = document.documentElement;
  const returningToArchive = !!window.history?.state?.aleriaArchive
    && window.performance?.getEntriesByType?.('navigation')[0]?.type === 'back_forward';
  const lifetime = new AbortController();
  const milestones = new Map([
    ['shell', { label: 'Archiv', done: false }],
    ['modules', { label: 'Weltwissen', done: false }]
  ]);
  let view = null;
  let slow = false;
  let failed = false;
  let offline = false;
  let leaving = false;
  let animationPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let contentWasInert = false;
  let contentAriaHidden = null;
  let previousFocus = null;
  let sound = null;
  let scene = null;

  html.dataset.almanachLoading = '';
  const slowTimer = window.setTimeout(() => { slow = true; render(); }, 15000);
  const listen = (target, name, handler, options = {}) => {
    target.addEventListener(name, handler, { ...options, signal: lifetime.signal });
  };

  function complete(name) {
    if (leaving || !milestones.has(name)) return;
    milestones.get(name).done = true;
    render();
  }

  function isReady() {
    return !failed && [...milestones.values()].every(item => item.done);
  }

  function render() {
    if (!view || leaving) return;
    const ready = isReady();
    const items = [...milestones.values()];
    const finished = items.filter(item => item.done).length;
    view.root.dataset.state = failed ? 'error' : ready ? 'ready' : slow ? 'slow' : 'loading';
    view.root.dataset.motion = animationPaused ? 'paused' : 'playing';
    view.root.dataset.visibility = document.hidden ? 'hidden' : 'visible';
    view.root.setAttribute('aria-busy', String(!ready && !failed));
    view.progress.value = finished;
    view.progress.max = milestones.size;
    view.progress.setAttribute('aria-valuetext', `${finished} von ${items.length} Startschritten abgeschlossen`);
    view.status.textContent = failed ? 'Der Almanach konnte nicht vollständig starten.'
      : ready ? 'Der Almanach ist bereit.'
      : slow ? 'Der Abgleich dauert etwas länger …' : 'Das Archiv wird geöffnet …';
    view.detail.textContent = failed ? 'Bitte lade die Seite noch einmal.'
      : ready ? offline ? 'Der verfügbare Stand ist bereit. Online-Daten laden bei Verbindung nach.' : 'Das Archiv ist bereit. Weitere Inhalte können im Hintergrund nachladen.'
      : `Wird geladen: ${items.filter(item => !item.done).map(item => item.label).join(' · ')}`;
    view.enter.disabled = !ready;
    view.enter.textContent = ready ? 'Aleria betreten' : 'Die Welt wird geladen …';
    view.hint.textContent = !ready ? '' : view.root.dataset.playingMinigame !== undefined
      ? '„Aleria betreten“ beendet das Minispiel.' : 'Klicke in die Szene oder drücke Enter.';
    view.recovery.hidden = !(slow || failed) || ready;
    view.continue.hidden = failed || !milestones.get('shell').done;
    view.pause.textContent = animationPaused ? 'Animation abspielen' : 'Animation pausieren';
    view.pause.setAttribute('aria-pressed', String(animationPaused));
    for (const step of view.steps) {
      step.dataset.complete = String(milestones.get(step.dataset.loadingStep)?.done === true);
    }
    updateSceneMotion();
    if (ready) window.clearTimeout(slowTimer);
    if (ready && returningToArchive) dismiss();
  }

  function restoreContent() {
    if (!view) return;
    view.content.inert = contentWasInert;
    if (contentAriaHidden === null) view.content.removeAttribute('aria-hidden');
    else view.content.setAttribute('aria-hidden', contentAriaHidden);
    delete html.dataset.almanachLoading;
  }

  function dismiss(allowPartial = false) {
    if (!view || leaving || (!isReady() && !(allowPartial && slow && !failed && milestones.get('shell').done))) return;
    leaving = true;
    view.root.dataset.state = 'leaving';
    window.clearTimeout(slowTimer);
    lifetime.abort();
    if (returningToArchive) sound?.destroy();
    else void sound?.enterAlmanach();
    window.setTimeout(() => {
      restoreContent();
      view.root.remove();
      const target = previousFocus && view.content.contains(previousFocus)
        ? previousFocus : view.content.querySelector('#archive-search-input, .gallery-tabs button, h1');
      if (!window.restoreTopDialogFocus?.() && target) {
        if (!target.matches('button, input, a, [tabindex]')) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      view = null;
    }, animationPaused ? 0 : 220);
  }

  function handleClick(event) {
    if (event.target.closest('[data-loading-interactive]')) return;
    const action = event.target.closest('[data-loading-action]')?.dataset.loadingAction;
    if (action === 'pause') { void sound?.tryAutoplay(); animationPaused = !animationPaused; render(); return; }
    if (action === 'sound') { sound?.toggle(); return; }
    if (action === 'reload') { window.location.reload(); return; }
    if (!isReady() && action !== 'continue') void sound?.tryAutoplay();
    dismiss(action === 'continue');
  }

  function handleKeydown(event) {
    if (!event.target.closest('button') && !['Enter', ' '].includes(event.key)) void sound?.tryAutoplay();
    if (event.key === 'Tab') {
      const buttons = [...view.root.querySelectorAll('button')].filter(button => !button.disabled && !button.hidden && !button.closest('[hidden]'));
      const first = buttons[0];
      const last = buttons.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === view.root)) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === view.root)) {
        event.preventDefault(); first?.focus();
      }
    } else if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('button')
      && !event.target.closest('[data-loading-interactive]')) {
      event.preventDefault(); dismiss();
    }
  }

  function loadSound() {
    const button = view.root.querySelector('[data-loading-action="sound"]');
    const control = view.root.querySelector('[data-loading-sound-control]');
    const src = view.root.dataset.loadingSound;
    const pendingLoad = new AbortController();
    window.addEventListener('pagehide', () => pendingLoad.abort(), { once: true, signal: pendingLoad.signal });
    import('./loading-screen-sound.js?v=20261120-rosenflucht-v11').then(({ createLoadingScreenSound }) => {
      const cancelled = pendingLoad.signal.aborted || (!leaving && (!view || view.root.hidden));
      pendingLoad.abort();
      if (cancelled) return;
      sound = createLoadingScreenSound({ button, control, src });
      if (leaving) void sound.enterAlmanach();
      else if (view.root.dataset.playingMinigame !== undefined) sound.setSuspended(true);
      else void sound.tryAutoplay();
    }).catch(error => {
      pendingLoad.abort();
      button.setAttribute('data-sound-state', 'unavailable');
      button.setAttribute('aria-label', 'Musik nicht verfügbar');
      button.setAttribute('title', 'Musik nicht verfügbar');
      button.disabled = true;
      console.warn('Die Ladebildmusik konnte nicht vorbereitet werden:', error);
    });
  }

  function updateSceneMotion() {
    scene?.setActive(!animationPaused && !document.hidden && !lifetime.signal.aborted);
  }

  function loadScene(root) {
    const target = root.querySelector('[data-loading-scene]');
    if (!target) return;
    import('./loading-screen-scenes.js?v=20261122-carys-archery-v1').then(({ mountLoadingScreenScene }) => {
      if (lifetime.signal.aborted) return;
      scene = mountLoadingScreenScene(target, {
        signal: lifetime.signal,
        isMusicMuted: () => sound?.isMuted() ?? false,
        onGameActivity(active) {
          root.toggleAttribute('data-playing-minigame', active);
          root.querySelector('.almanach-loading__controls').hidden = active;
          sound?.setSuspended(active);
          render();
        }
      });
      updateSceneMotion();
    }).catch(error => console.warn('Die Szene des Ladebildschirms konnte nicht geladen werden:', error));
  }

  function mount() {
    if (view || leaving || document.readyState === 'loading') return;
    const root = document.querySelector('[data-loading-screen]');
    const content = document.querySelector('[data-almanach-content]');
    if (!root || !content) {
      delete html.dataset.almanachLoading;
      lifetime.abort();
      window.clearTimeout(slowTimer);
      return;
    }
    try {
      view = {
        root, content,
        status: root.querySelector('[data-loading-status]'),
        detail: root.querySelector('[data-loading-detail]'),
        progress: root.querySelector('progress'),
        enter: root.querySelector('[data-loading-action="enter"]'),
        pause: root.querySelector('[data-loading-action="pause"]'),
        continue: root.querySelector('[data-loading-action="continue"]'),
        recovery: root.querySelector('[data-loading-recovery]'),
        hint: root.querySelector('[data-loading-hint]'),
        steps: root.querySelectorAll('[data-loading-step]')
      };
      previousFocus = document.activeElement;
      contentWasInert = content.inert;
      contentAriaHidden = content.getAttribute('aria-hidden');
      content.inert = true;
      content.setAttribute('aria-hidden', 'true');
      root.hidden = false;
      listen(root, 'click', handleClick);
      listen(root, 'keydown', handleKeydown);
      listen(document, 'focusin', event => {
        if (view && !leaving && !root.contains(event.target)) root.focus({ preventScroll: true });
      });
      render();
      root.focus({ preventScroll: true });
      if (root.dataset.loadingSound) loadSound();
      loadScene(root);
    } catch (error) {
      sound?.destroy();
      restoreContent();
      root.hidden = true;
      lifetime.abort();
      window.clearTimeout(slowTimer);
      console.warn('Der Reisebildschirm konnte nicht gestartet werden:', error);
    }
  }

  listen(window, 'almanach:app-ready', () => complete('shell'), { once: true });
  listen(window, 'almanach:initial-modules-settled', event => {
    offline = event.detail?.offline === true;
    complete('modules');
  }, { once: true });
  listen(document, 'visibilitychange', render);
  listen(window, 'pagehide', () => { window.clearTimeout(slowTimer); lifetime.abort(); }, { once: true });
  listen(window, 'almanach:startup-error', () => { failed = true; render(); }, { once: true });
  listen(document, 'readystatechange', mount);
  listen(document, 'DOMContentLoaded', mount, { once: true });
  mount();
}());
