import { renderMiniCombatProfile } from './comments-combat-mini-profile-view.js?v=20261229-szenenreiter';
import { openCombatStatusDialog } from '../combat-status/combat-status-controller.js?v=20260928-equipment-art-v4';
import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';

const operations = new Map([
  ['add-comment-combat-condition', 'add'],
  ['remove-comment-combat-condition', 'remove'],
  ['reset-comment-combat-profile', 'reset']
]);

function canManage(threadId) {
  const thread = globalThis.getCurrentCommentThread?.();
  return !!threadId && thread?.kind === 'session' && (!thread.threadId || thread.threadId === threadId);
}

// The inline combat panel and the speaker dialog always show the current actor
// in the current scene. Timeline IDs belong to the separate historical preview.
export function currentSceneSheet(context, name, options) {
  const profile = globalThis.AleriaCombat?.getProfile?.(context.characterId, context);
  if (!profile) return '';
  const history = globalThis.getCachedCommentsForThread?.(context.threadId) || [];
  return renderMiniCombatProfile(profile, name, {
    ...options, encounter: getActiveCombatEncounter(history), canManage: canManage(context.threadId)
  });
}

// Remember even sections temporarily absent from the compact view.
export function rememberSheetDetails(panel, saved = new Map()) {
  for (const section of panel?.querySelectorAll('details[data-profile-details-key]') || []) {
    saved.set(section.dataset.profileDetailsKey, section.open);
  }
  return saved;
}

export function replaceSceneSheet(body, markup, details) {
  const focused = body.contains(document.activeElement) ? document.activeElement : null;
  const key = focused?.closest('details')?.dataset.profileDetailsKey;
  body.innerHTML = markup;
  for (const section of body.querySelectorAll('details[data-profile-details-key]')) {
    section.open = details.get(section.dataset.profileDetailsKey) || false;
    if (key === section.dataset.profileDetailsKey) section.querySelector('summary')?.focus({ preventScroll: true });
  }
  if (focused?.dataset.action) {
    const target = [...body.querySelectorAll('button[data-action]')].find(button =>
      button.dataset.action === focused.dataset.action && button.dataset.conditionId === focused.dataset.conditionId);
    target?.focus({ preventScroll: true });
  }
}

export function handleSceneSheetAction(context, trigger) {
  const operation = operations.get(trigger?.dataset.action);
  if (!operation) return false;
  if (canManage(context.threadId)) {
    openCombatStatusDialog(context, { operation, conditionId: trigger.dataset.conditionId, trigger });
  }
  return true;
}

export function watchSceneSheet(threadId, refresh, signal) {
  document.addEventListener('aleria:comments-updated', event => {
    if (event.detail?.threadId === threadId()) refresh();
  }, { signal });
  for (const change of ['combat-profile-committed', 'characters-changed', 'creatures-changed', 'item-definitions-changed']) {
    document.addEventListener('aleria:' + change, refresh, { signal });
  }
}
