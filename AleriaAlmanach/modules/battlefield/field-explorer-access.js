import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';
import { fieldFromHistory, staleField } from './field-state.js';
import { tokenFor } from './field-geometry.js';
import { exploreScene } from './field-exploration-view.js';
import { hasScenePlan } from './field-scene-templates.js';
import { refreshFieldScene } from './field-scene-refresh.js';

const access = () => globalThis._fbAuth?.getAccess?.() || {};
const records = () => globalThis.getAvailableCommentCharacters?.({ includeCreatures: false }) || [];

export function canExploreAs(actor, map, user = access()) {
  if (!user.uid || user.anonymous || !actor?.id || !actor.name) return false;
  if (globalThis.isCommentCharacterAllowedForActivePlayer?.(actor) === false) return false;
  const placed = Boolean(tokenFor(map, actor.id));
  if (!placed && (actor.entityType === 'creature' || actor._builtin && !actor.ownerUid)) return false;
  // As in the movement service, an unassigned figure needs prior GM placement.
  return user.canModerate || actor.ownerUid === user.uid || (!actor.ownerUid && placed);
}

export function mayExploreWithId(actorId, map) {
  const actor = globalThis.getAvailableCommentCharacterById?.(actorId);
  return actor?.id === actorId && canExploreAs(actor, map);
}

function assertScene(threadId, history = globalThis.getCachedCommentsForThread?.(threadId) || []) {
  if (threadId !== globalThis.getCurrentCommentThreadId?.()) throw Error('Die Szene hat gewechselt.');
  if (getActiveCombatEncounter(history)) throw Error('Der Kampf läuft. Plane die Bewegung im Beitrag.');
  return { history, map: fieldFromHistory(history) };
}

// Viewing a template never saves it. The server chooses the terrain and placement
// independently of the browser and can reject a concurrent start or map edit.
export function explorerAccess(threadId, context = {}, segment) {
  let last;
  async function enter(actorId, revision) {
    const current = assertScene(threadId);
    if ((current.map?.revision || '') !== revision || (current.map ? !current.map.enabled : !hasScenePlan(threadId))) throw Error(staleField);
    const actor = records().find(a => a.id === actorId);
    if (!canExploreAs(actor, current.map)) throw Error('Wähle eine eigene Figur.');
    if (tokenFor(current.map, actorId)) return current;
    const backend = await globalThis.getCommentBackend?.({ timeoutMs: 1500 });
    if (!backend?.sceneElements || backend._localFallback) throw Error('Die gemeinsame Szene ist zurzeit nicht erreichbar.');
    assertScene(threadId);
    if (actorId !== last?.actorId || revision !== last?.revision) last = { actorId, revision, operationId: crypto.randomUUID() };
    const result = await backend.sceneElements({ entryId: threadId, action: 'enter-field', ...last });
    const updated = assertScene(threadId, await refreshFieldScene(threadId, result.id));
    if (!updated.map?.enabled || !tokenFor(updated.map, actorId)) throw Error(staleField);
    context.onFieldChange?.();
    return updated;
  }
  return {
    mount: mountExplorerEntry,
    selected: context.selectedCharacterId,
    candidates(map) {
      const user = access();
      const rank = actor => actor.ownerUid === user.uid ? 0 : tokenFor(map, actor.id) ? 1 : 2;
      return records().filter(actor => canExploreAs(actor, map, user)).sort((a,b) => rank(a) - rank(b));
    },
    async start(actorId, revision) {
      const { history, map } = await enter(actorId, revision);
      const profileFor=id=>globalThis.AleriaCombat?.getProfile?.(id, {threadId});
      const actor = profileFor(actorId);
      if (actor?.characterId !== actorId) throw Error('Das Profil der Figur konnte nicht geladen werden.');
      exploreScene({ ...context, threadId }, history, map, actor, segment,profileFor);
    }
  };
}

function mountExplorerEntry(slot, access, map) {
  const previous = slot.querySelector('[data-bf-explorer]')?.value ?? access?.selected;
  slot.replaceChildren();
  if (!access) return;
  const gate = map.entries.some(e => e.side === 'party');
  const actors = access.candidates(map).filter(a => gate || tokenFor(map, a.id));
  const title = document.createElement('h4');
  title.textContent = 'Freie Erkundung';
  slot.append(title);
  if (!actors.length) {
    const note = document.createElement('small');
    note.textContent = !gate ? 'Die Spielleitung kann einen Gruppeneingang festlegen oder deine Figur einsetzen.'
      : globalThis._fbAuth?.getAccess?.()?.uid ? 'Keine eigene Figur verfügbar. Prüfe deine Charakterakten und den Spielerfilter.'
        : 'Zum Betreten mit einer eigenen Figur anmelden.';
    slot.append(note);
    return;
  }
  const label = document.createElement('label');
  label.textContent = 'Deine Figur';
  const select = document.createElement('select');
  select.dataset.bfExplorer = '';
  select.add(new Option('Figur wählen …', ''));
  for (const actor of actors) select.add(new Option(actor.name, actor.id));
  select.value = actors.find(a => a.id === previous)?.id || (actors.length === 1 ? actors[0].id : '');
  const action = document.createElement('button');
  action.type = 'button';
  action.dataset.bfAction = 'enter';
  function refresh() {
    action.disabled = !select.value;
    action.textContent = tokenFor(map, select.value) ? 'Weiter erkunden' : 'Karte betreten';
  }
  select.addEventListener('change', refresh);
  refresh();
  label.append(select);
  slot.append(label, action);
}
