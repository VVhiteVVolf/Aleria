import { createBarbasHelpAudio } from './barbas-help-audio.js';
import { barbasAnchorSelector, barbasDismissal, barbasWelcome, getBarbasHint } from './barbas-help-content.js';
import { createBarbasHelpView } from './barbas-help-view.js';

const helpTriggerSelector = '[data-action="open-barbas-help"]';
const dismissalsKey = 'aleria.stammbaum.barbasDismissals';
const hoverDelay = 260;
const leaveDelay = 320;
const retreatDelay = 440;
const confettiDelay = 540;
const complaintDelay = 2900;

function readDismissals(runtime) {
  try {
    const count = runtime.sessionStorage?.getItem(dismissalsKey);
    return count === '2' ? 2 : count === '1' ? 1 : 0;
  } catch {
    return 0;
  }
}

export function createBarbasHelpController({ documentRef, runtime }) {
  const trigger = documentRef.querySelector(helpTriggerSelector);
  const view = createBarbasHelpView(documentRef);
  const { panel } = view;
  const audio = createBarbasHelpAudio({ documentRef, runtime });
  let dismissals = readDismissals(runtime);
  let voiceEnabled = false;
  let initialized = false;
  let timer;
  let focusedAnchor = null;
  let hoveredAnchor = null;
  let ignoredAnchor = null;
  let shown = null;
  let lastHint = null;
  let departing = false;

  function rememberDismissals(count) {
    dismissals = count;
    try { runtime.sessionStorage?.setItem(dismissalsKey, String(count)); } catch {}
  }

  function clearTimer() {
    runtime.clearTimeout(timer);
    timer = undefined;
  }

  function schedule(callback, delay) {
    clearTimer();
    timer = runtime.setTimeout(callback, delay);
  }

  function clearActiveHelp() {
    clearTimer();
    departing = false;
    shown = null;
    audio.stop();
    trigger?.setAttribute('aria-expanded', 'false');
  }

  function close() {
    clearActiveHelp();
    view.hide();
  }

  function settle() {
    if (dismissals !== 1) {
      close();
      return;
    }
    clearActiveHelp();
    view.park();
  }

  function setLine(line) {
    view.setLine(line, { canSpeak: audio.canSpeak(line), voiceEnabled });
    if (voiceEnabled) audio.speak(line);
  }

  function show(anchor, line, explicit = false) {
    if (!anchor.getClientRects().length) return;
    if (shown?.anchor === anchor && shown.explicit === explicit && panel.dataset.phase === 'help') return;
    clearTimer();
    departing = false;
    shown = { anchor, line, explicit };
    if (!explicit) lastHint = line;
    trigger?.setAttribute('aria-expanded', 'true');
    view.setPhase('help');
    setLine(line);
    view.show(anchor);
  }

  function openHelp() {
    if (dismissals === 2) rememberDismissals(1);
    ignoredAnchor = null;
    show(trigger, lastHint || barbasWelcome, true);
    panel.focus({ preventScroll: true });
  }

  function returnPanelFocus() {
    if (panel.contains(documentRef.activeElement)) {
      const dialog = panel.closest('dialog[open]');
      const anchor = shown?.anchor;
      const returnTo = anchor?.getClientRects().length
        ? anchor : dialog?.querySelector('button:not([data-barbas-action])') || trigger;
      returnTo?.focus({ preventScroll: true });
    }
  }

  function dismiss() {
    if (panel.hidden || departing) return;
    departing = true;
    ignoredAnchor = shown?.anchor || null;
    returnPanelFocus();
    rememberDismissals(Math.min(2, dismissals + 1));
    if (dismissals === 2) {
      audio.stop();
      view.setPhase('poof');
      schedule(close, confettiDelay);
      return;
    }
    view.setPhase('complaint');
    setLine(barbasDismissal);
    view.position(shown.anchor);
    schedule(() => {
      view.retreat();
      schedule(settle, retreatDelay);
    }, complaintDelay);
  }

  function updateHint() {
    if (departing || dismissals === 2) return;
    const anchor = hoveredAnchor || focusedAnchor;
    if (anchor && anchor !== ignoredAnchor) {
      const line = getBarbasHint(anchor);
      if (line) {
        schedule(() => show(anchor, line), anchor === focusedAnchor ? 0 : hoverDelay);
        return;
      }
    }
    if (shown?.explicit || panel.matches(':hover') || panel.contains(documentRef.activeElement)) {
      clearTimer();
      return;
    }
    if (shown) schedule(settle, leaveDelay);
    else if (dismissals === 1) settle();
  }

  function findAnchor(target) {
    const anchor = target?.closest?.(barbasAnchorSelector);
    return getBarbasHint(anchor) ? anchor : null;
  }

  function clearIgnored(anchor) {
    if (anchor === ignoredAnchor && hoveredAnchor !== anchor && focusedAnchor !== anchor) ignoredAnchor = null;
  }

  function onPointerOver(event) {
    if (event.pointerType === 'touch') return;
    if (panel.contains(event.target)) {
      if (!departing) clearTimer();
      return;
    }
    const anchor = findAnchor(event.target);
    if (anchor === hoveredAnchor) return;
    hoveredAnchor = anchor;
    updateHint();
  }

  function onPointerOut(event) {
    if (event.pointerType === 'touch') return;
    const next = event.relatedTarget;
    if (panel.contains(event.target)) {
      if (!panel.contains(next)) updateHint();
      return;
    }
    const anchor = hoveredAnchor;
    if (!anchor?.contains(event.target) || anchor.contains(next)) return;
    hoveredAnchor = null;
    if (!panel.contains(next)) clearIgnored(anchor);
    updateHint();
  }

  function onFocusIn(event) {
    if (panel.contains(event.target)) {
      if (!departing) clearTimer();
      return;
    }
    focusedAnchor = event.target.matches?.(':focus-visible') ? findAnchor(event.target) : null;
    updateHint();
  }

  function onFocusOut(event) {
    const next = event.relatedTarget;
    if (panel.contains(event.target)) {
      if (!panel.contains(next)) updateHint();
      return;
    }
    const anchor = focusedAnchor;
    if (!anchor?.contains(event.target) || anchor.contains(next)) return;
    focusedAnchor = null;
    if (!panel.contains(next)) clearIgnored(anchor);
    updateHint();
  }

  function onClick(event) {
    const target = event.target;
    if (target.closest?.(helpTriggerSelector) === trigger) {
      openHelp();
    } else if (target.closest?.('[data-barbas-action="dismiss"]') && panel.contains(target)) {
      dismiss();
    } else if (target.closest?.('[data-barbas-action="voice"]') && shown && panel.contains(target)) {
      voiceEnabled = !voiceEnabled;
      if (voiceEnabled) setLine(shown.line);
      else {
        audio.stop();
        view.setLine(shown.line, { canSpeak: audio.canSpeak(shown.line), voiceEnabled });
      }
    } else if (shown && !departing && !panel.contains(target) && (!shown.explicit || target.closest?.('[data-action]'))) {
      settle();
    }
  }

  function onKeydown(event) {
    if (event.key !== 'Escape' || event.defaultPrevented || !shown || departing) return;
    event.preventDefault();
    ignoredAnchor = shown.anchor;
    returnPanelFocus();
    settle();
  }

  function onViewportMove() {
    if (departing) return;
    if (shown?.anchor.getClientRects().length) view.position(shown.anchor);
    else if (shown || dismissals === 1) settle();
  }

  function onDialogClose(event) {
    if (panel.parentElement === event.target && event.target.matches('dialog')) onViewportMove();
  }

  function onAnimationEnd(event) {
    if (event.animationName === 'barbas-sprite-cycle' && panel.dataset.pose === 'wave') {
      panel.dataset.pose = 'idle';
    }
  }

  const listeners = {
    pointerover: onPointerOver,
    pointerout: onPointerOut,
    focusin: onFocusIn,
    focusout: onFocusOut,
    click: onClick,
    keydown: onKeydown,
    scroll: onViewportMove,
    close: onDialogClose
  };

  function capture(type) {
    return type === 'scroll' || type === 'close';
  }

  function init() {
    if (initialized || !trigger) return;
    initialized = true;
    panel.addEventListener('animationend', onAnimationEnd);
    Object.entries(listeners).forEach(([type, listener]) => documentRef.addEventListener(type, listener, capture(type)));
    runtime.addEventListener('resize', onViewportMove);
    if (dismissals === 1) settle();
  }

  function destroy() {
    if (!initialized) return;
    initialized = false;
    panel.removeEventListener('animationend', onAnimationEnd);
    Object.entries(listeners).forEach(([type, listener]) => documentRef.removeEventListener(type, listener, capture(type)));
    runtime.removeEventListener('resize', onViewportMove);
    close();
    panel.remove();
  }

  return { init, destroy };
}
