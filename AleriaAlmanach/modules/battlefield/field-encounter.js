import {mayOpenDirectorView,sessionDialog} from './field-session-view.js';
import { fieldPins } from './field-elements.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';
import { deriveSceneItems } from '../scene-items/scene-items-model.js';
import { createSceneField, hasScenePlan, isScenePlan, preparedField } from './field-scene-templates.js';
import { fieldFromHistory, assignRoster, readField } from './field-state.js';
import { trainingYard } from './field-editor.js';
import { openField } from './field-dialog.js';
import { canExploreAs, explorerAccess } from './field-explorer-access.js';
import { personalSight } from './field-fog.js';

const mayEdit = () => globalThis._fbAuth?.getAccess?.()?.canModerate === true;
const actors = () => [...globalThis.getAvailableCommentCharacters?.() || [], ...globalThis.AleriaCommentSceneCast?.getActors?.() || []];
const historyFor = id => globalThis.getCachedCommentsForThread?.(id) || [];
function button(op, text, id = '') {
  const label = esc(text);
  const map = op === 'view-field';
  const title = map ? ` title="${label}"` : '';
  const content = map ? `<span>${label}</span>` : label;
  return `<button type="button" data-combat-encounter-action="${op}" data-thread-id="${esc(id)}"${title}>${content}</button>`;
}

export function fieldControls(history, encounter, threadId) {
  if (!String(threadId).includes('::session:')) return { view: '', panel: '' };
  const map = fieldFromHistory(history, encounter);
  const preview = !encounter && !map && hasScenePlan(threadId);
  const hasLootContext = map || encounter || history.some(comment => comment.combatEncounter || comment.sceneItemEvent);
  const view = preview || map?.enabled ? button('view-field', preview ? 'Kampfkarte ansehen' : 'Schlachtfeld', threadId) : '';
  const loot = hasLootContext ? `<button type="button" data-distribute-loot="${esc(threadId)}">Beute verteilen</button>` : '';
  const tools = mayEdit() ? button('session-access', 'Spielleitung', threadId)
    + button('edit-field', map ? 'Karte bearbeiten' : 'Karte einrichten', threadId) : '';
  return { view, panel: loot + tools };
}

export function fieldButtons(history, encounter, threadId) {
  const { view, panel } = fieldControls(history, encounter, threadId);
  return view || panel ? `<div class="bf-controls">${view}${panel}</div>` : '';
}

// Without a chosen figure the scene only announces public markers. In battle,
// an inspection signal also needs a line of sight from a controlled participant.
function spectatorPins(history, encounter, map, roster) {
  const eyes = new Map();
  return fieldPins(history, map).filter(pin => {
    if (pin.revealed || pin.mode === 'either') return true;
    if (!encounter) return false;
    return roster.some(actor => {
      if (encounter.participants.get(actor.id)?.status !== 'active') return false;
      if (!eyes.has(actor.id)) eyes.set(actor.id, canExploreAs(actor, map)
        ? personalSight(map, actor.id, globalThis.AleriaCombat?.getProfile?.(actor.id, { threadId:globalThis.getCurrentCommentThreadId?.() })) : null);
      return eyes.get(actor.id)?.find(pin);
    });
  });
}

function sceneView(history, encounter, map, edit = false) {
  const roster = actors();
  return { map, pins: edit ? fieldPins(history,map) : spectatorPins(history,encounter,map,roster), actors: roster,
    participants: encounter?.participants.values(), items: deriveSceneItems(history) };
}

// Subscribe only in the spectator view. Player and GM drafts retain the revision they started from.
function watchScene(threadId, update) {
  const receive = event => {
    if (event.detail?.threadId !== threadId) return;
    const history = event.detail.comments || historyFor(threadId);
    const encounter = getActiveCombatEncounter(history);
    const map = preparedField(threadId, history, encounter);
    update(map?.enabled ? { ...sceneView(history, encounter, map), inCombat: !!encounter } : null);
  };
  document.addEventListener('aleria:comments-updated', receive);
  return () => document.removeEventListener('aleria:comments-updated', receive);
}

export function manageFieldSession(threadId){
  if(mayEdit()&&threadId===globalThis.getCurrentCommentThreadId?.())sessionDialog(threadId,fieldFromHistory(historyFor(threadId)));
}
export async function showSceneField(threadId, edit, context, segment) {
  if (threadId !== globalThis.getCurrentCommentThreadId?.() || edit && !mayEdit()) return;
  if (!edit && globalThis._fbAuth?.getAccess?.()?.uid && !getActiveCombatEncounter(historyFor(threadId))) {
    try { await globalThis.loadSceneActorData?.(); }
    catch (error) { globalThis.showAppStatus?.(error.message, 'error'); }
    if (threadId !== globalThis.getCurrentCommentThreadId?.()) return;
  }
  const history = historyFor(threadId), encounter = getActiveCombatEncounter(history);
  const entry = edit || encounter ? null : explorerAccess(threadId, context, segment);
  const map = preparedField(threadId, history, encounter) || (edit ? createSceneField(threadId) : null);
  if (!edit && !map?.enabled) return;
  if(edit&&!await mayOpenDirectorView(threadId,map))return;
  openField({ ...sceneView(history, encounter, map, edit), edit, entry, threadId, fitPlan: isScenePlan(threadId, map),
    watch: edit ? null : update => watchScene(threadId, update),
    applyLabel: 'Karte speichern',
    async onApply(battlefield) {
      if (threadId !== globalThis.getCurrentCommentThreadId?.()) throw new Error('Die Szene hat gewechselt.');
      const backend = await globalThis.getCommentBackend?.({ timeoutMs: 1200 });
      if (!backend?.addCombatEncounter || backend._localFallback) throw new Error('Die gemeinsame Szene ist zurzeit nicht erreichbar.');
      await backend.addCombatEncounter(threadId, 'Kampfkarte angepasst.', '7777', {
        commentMode: 'battlefield', battlefield, encounterId: encounter?.encounterId || ''
      });
      await globalThis.loadCommentsIntoPage?.(threadId, true, { page: 'last' });
    }
  });
}

export function fieldSetupChanged(draft, history) {
  if (!draft.battlefield || !['start','add'].includes(draft.operation)) return false;
  return draft.battlefield.revision !== (fieldFromHistory(history)?.revision || '');
}

export function renderFieldSetup(host, draft) {
  host.hidden = !['start','add'].includes(draft.operation) || !mayEdit();
  if (host.hidden) return;
  const map = draft.battlefield || fieldFromHistory(historyFor(draft.threadId));
  host.innerHTML = `<span>${map?.enabled ? esc(map.name) : 'Ohne Kampfkarte'}</span>
    ${button('setup-field', map ? 'Karte bearbeiten' : 'Karte hinzufügen')}
    ${draft.operation==='start'?button('draig-field','Übungsplatz · Draig'):''}
    <small>Erkundete Positionen bleiben. Neue Kämpfer kommen erst beim Bestätigen hinzu.</small>`;
}

const trainingNames = ['Gawain Draig', 'Gildas Gafyr'];
function draigRoster(root, candidates) {
  const pair = candidates.filter(p => trainingNames.includes(p.name));
  const field = (el, name) => el.querySelector('[data-combat-encounter-field="' + name + '"]');
  for (const row of root.querySelectorAll('[data-combat-encounter-candidate]')) {
    const p = pair.find(a => a.actorId === row.dataset.actorId);
    if (!p) continue;
    field(row, 'participant').checked = true;
    field(row, 'party').value = p.name.split(' ')[0];
  }
  field(root, 'combat-type').value = 'training';
  field(root, 'title').value = 'Übungskampf im Innenhof von Castell Draig';
  field(root, 'search').value = '';
  field(root, 'scope').value = 'all';
}

export function setupField(root, draft, participants, draig, refresh) {
  if (!mayEdit() || !['start','add'].includes(draft.operation) || draig&&draft.operation!=='start') return;
  const history = historyFor(draft.threadId);
  const saved=fieldFromHistory(history,draft.encounter);
  const current = draft.battlefield || saved;
  const map = draig ? {...trainingYard(current?.revision),movement:'free'} : readField(current || createSceneField(draft.threadId));
  const selected = participants();
  if(draft.operation==='add')selected.unshift(...draft.encounter.participants.values());
  if (draig) {
    for (const name of [...trainingNames].reverse()) {
      const candidate = draft.candidates.find(c => c.name === name);
      if (!candidate) throw new Error('Für die Übung fehlt ' + name + ' in der Figurenauswahl.');
      const p = { ...candidate, partyId: name, partyName: name.split(' ')[0] };
      const index = selected.findIndex(s => s.actorId === candidate.actorId);
      if (index >= 0) selected.splice(index, 1);
      selected.unshift(p);
    }
  }
  assignRoster(map, selected);
  const newIds=new Set(selected.map(p=>p.actorId).filter(id=>!saved?.tokens.some(t=>t.id===id)));
  openField({ map, edit: true, fitPlan: isScenePlan(draft.threadId, map), newIds, participants: selected, actors: actors(), items: deriveSceneItems(history), applyLabel: 'Zur Ankündigung',
    onApply(battlefield) {
      draft.battlefield = battlefield;
      if (draig) draigRoster(root, draft.candidates);
      renderFieldSetup(root.querySelector('[data-field-setup]'), draft);
      refresh();
    }
  });
}
