import {mayOpenDirectorView,sessionDialog} from './field-session-view.js';
import { fieldPins } from './field-elements.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';
import { deriveSceneItems } from '../scene-items/scene-items-model.js';
import { createSceneField, hasScenePlan, isScenePlan } from './field-scene-templates.js';
import { fieldFromHistory, assignRoster, readField } from './field-state.js';
import { trainingYard } from './field-editor.js';
import { openField } from './field-dialog.js';

const mayEdit = () => globalThis._fbAuth?.getAccess?.()?.canModerate === true;
const actors = () => [...globalThis.getAvailableCommentCharacters?.() || [], ...globalThis.AleriaCommentSceneCast?.getActors?.() || []];
const historyFor = id => globalThis.getCachedCommentsForThread?.(id) || [];
const button = (op, text, id = '') => `<button type="button" data-combat-encounter-action="${op}" data-thread-id="${esc(id)}">${text}</button>`;

export function fieldButtons(history, encounter, threadId) {
  if (!String(threadId).includes('::session:')) return '';
  const map = fieldFromHistory(history, encounter);
  const preview = !map && hasScenePlan(threadId);
  if (!preview && !map?.enabled && !mayEdit()) return '';
  return `<div class="bf-controls">
    ${preview || map?.enabled ? button('view-field', preview ? 'Kampfkarte ansehen' : 'Schlachtfeld', threadId) : ''}
    ${mayEdit()?button('session-access','Spielleitung',threadId):''}
    ${mayEdit() ? button('edit-field', map ? 'Karte bearbeiten' : 'Karte einrichten', threadId) : ''}</div>`;
}

function sceneView(history, encounter, map) {
  return { map, pins: fieldPins(history, map), actors: actors(),
    participants: encounter?.participants.values(), items: deriveSceneItems(history) };
}

// Subscribe only in the spectator view. Player and GM drafts retain the revision they started from.
function watchScene(threadId, update) {
  const receive = event => {
    if (event.detail?.threadId !== threadId) return;
    const history = event.detail.comments || historyFor(threadId);
    const encounter = getActiveCombatEncounter(history);
    const map = fieldFromHistory(history, encounter);
    update(map?.enabled ? sceneView(history, encounter, map) : null);
  };
  document.addEventListener('aleria:comments-updated', receive);
  return () => document.removeEventListener('aleria:comments-updated', receive);
}

export function manageFieldSession(threadId){
  if(mayEdit()&&threadId===globalThis.getCurrentCommentThreadId?.())sessionDialog(threadId,fieldFromHistory(historyFor(threadId)));
}
export async function showSceneField(threadId, edit) {
  if (threadId !== globalThis.getCurrentCommentThreadId?.() || edit && !mayEdit()) return;
  const history = historyFor(threadId), encounter = getActiveCombatEncounter(history);
  const map = fieldFromHistory(history, encounter) || (edit ? createSceneField(threadId) : null);
  if (!edit && !map && hasScenePlan(threadId)) {
    // A standalone preview has no session, inventory, subscription or save callback.
    openField({ map: createSceneField(threadId), fitPlan: true });
    return;
  }
  if (!edit && !map?.enabled) return;
  if(edit&&!await mayOpenDirectorView(threadId,map))return;
  openField({ ...sceneView(history, encounter, map), edit, fitPlan: isScenePlan(threadId, map),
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
