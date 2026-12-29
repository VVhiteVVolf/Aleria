import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';
import { fieldFromHistory, staleField } from './field-state.js';
import { positionLabel } from './field-geometry.js';
import { interactionChoices } from './field-discoveries.js';
import { useObject } from './field-session-view.js';

const note = (target, map) => target.remembered ? 'Schon gesehen' :
  positionLabel(map,target.point) + (target.near ? ' · in Reichweite' : ' · weiter entfernt');

export function discoveryButtons(targets, map) {
  return targets.map((target, i) =>
    '<button type="button" class="bf-place" data-field-discovery="'+i+'">'+target.icon+
    '<span>'+esc(target.name)+'</span><small>'+esc(note(target,map))+'</small></button>').join('');
}

function choiceGroup(target,index,map,choices) {
  const actions = choices.map(({action,label,detail,kind},choice) => {
    const bubble = kind || (['speech','consume'].includes(action) ? action : 'interact');
    const icon = globalThis.getCommentKindButtonIconMarkup?.(bubble,'bf-choice-icon') || '';
    return '<button type="button" data-field-choice="'+action+'" data-choice="'+choice+'" data-target="'+index+'">'+icon+
      '<span><b>'+esc(label)+'</b><small>'+esc(detail)+'</small></span></button>';
  }).join('');
  return '<section><h3>'+target.icon+esc(target.name)+'</h3><p>'+esc(note(target,map))+'</p>'+actions+'</section>';
}

// This is a chooser only. A draft action never sends a comment, moves a token
// or executes an investigation. Fixture operations retain their explicit commit.
export function chooseFieldInteraction({targets, map, threadId, actorId, segmentId, leaveMap, onChange, planWalk}) {
  if (!targets.length) return;
  const choices = targets.map(target => {
    const actions = interactionChoices(target);
    if (planWalk && !target.near) actions.push({action:'walk', label:'Weg hierhin planen', detail:'Erst mit „Jetzt bewegen“ losgehen'});
    return actions;
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'bf-interaction';
  dialog.setAttribute('aria-label','Mit einem Gegenstand interagieren');
  dialog.innerHTML = '<header><strong>Was möchtest du tun?</strong><button type="button" aria-label="Schließen" data-dismiss>×</button></header>'+
    targets.map((t,i) => choiceGroup(t,i,map,choices[i])).join('')+'<div role="status"></div>';
  const status = dialog.querySelector('[role=status]');
  let busy = false;
  dialog.addEventListener('keydown', e => { if (['Tab','Escape'].includes(e.key)) e.stopPropagation(); });
  dialog.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  dialog.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button || busy) return;
    if (button.hasAttribute('data-dismiss')) return dialog.close();
    const action = button.dataset.fieldChoice;
    const target = targets[Number(button.dataset.target)];
    const choice = target && choices[Number(button.dataset.target)][Number(button.dataset.choice)];
    if (!choice || choice.action !== action) return;
    busy = true;
    try {
      if (threadId !== globalThis.getCurrentCommentThreadId?.()) throw Error('Die Szene hat gewechselt.');
      const history = globalThis.getCachedCommentsForThread?.(threadId) || [];
      if (action !== 'speech' && (getActiveCombatEncounter(history) || fieldFromHistory(history)?.revision !== map.revision)) throw Error(staleField);
      if (action === 'walk') {
        planWalk(target.point);
        return dialog.close();
      }
      if (action === 'fixture') {
        const result = await useObject(threadId,map.revision,target.id,actorId);
        dialog.close();
        leaveMap?.();
        if (threadId === globalThis.getCurrentCommentThreadId?.()) {
          onChange?.();
          globalThis.showAppStatus?.(result.text, 'success');
        }
        return;
      }
      dialog.close();
      leaveMap?.();
      if (action === 'inspect') return globalThis.AleriaSceneElements?.openFromField?.(target.id,actorId);
      const opened = await globalThis.openCommentFormForField?.({ threadId,actorId,segmentId,action,
        challenge:choice.challenge, skillId:choice.skillId, telekinesis:!!target.pull && !target.near,
        name:target.name,sceneItemId:target.kind === 'loot' ? target.id : undefined });
      if (!opened) globalThis.showAppStatus?.('Prüfe die gewählte Figur und deinen aktuellen Beitrag.','error');
    } catch (error) {
      if (dialog.open) status.textContent = error.message;
      else globalThis.showAppStatus?.(error.message,'error');
    } finally { busy = false; }
  });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

export function mountDiscoveryHint(card, segment, targets, options) {
  if (!card || !targets.length) return;
  const hint = document.createElement('details');
  hint.className = 'bf-discoveries';
  hint.open = segment.kind === 'interact' || segment.kind === 'consume';
  hint.innerHTML = '<summary>Im Raum entdeckt · '+targets.length+'</summary><div class="bf-nearby">'+discoveryButtons(targets,options.map)+'</div>';
  const area = card.querySelector('.comment-segment-textarea');
  const toolbar = area?.previousElementSibling;
  if (toolbar) toolbar.before(hint);
  else card.append(hint);
  hint.addEventListener('click', e => {
    const choice = e.target.closest('[data-field-discovery]');
    if (!choice) return;
    const target = targets[Number(choice.dataset.fieldDiscovery)];
    if (target) chooseFieldInteraction({...options,segmentId:segment.id,targets:[target]});
  });
}
