import { deriveSceneItems } from '../scene-items/scene-items-model.js';
import { fieldFromHistory, staleField } from './field-state.js';
import { tokenFor } from './field-geometry.js';
import { pendingFieldResponse } from './field-triggers.js';
import { openField } from './field-dialog.js';
import { getActiveCombatEncounter } from '../combat/combat-encounter-model.js?v=20260928-equipment-art-v4';
import { isScenePlan } from './field-scene-templates.js';
import { fieldDiscoveries } from './field-discoveries.js';
import { preparePartySight } from './field-fog.js';
import { refreshFieldScene } from './field-scene-refresh.js';

function explorationView(history, map, actor) {
  const items = deriveSceneItems(history);
  return { map, items,
    discoveries:fieldDiscoveries({history,map,actor,items}) };
}

function stopAtCombatStart(threadId, update) {
  const receive = event => {
    if (event.detail?.threadId !== threadId) return;
    const history = event.detail.comments ?? globalThis.getCachedCommentsForThread?.(threadId) ?? [];
    if (getActiveCombatEncounter(history)) update(null);
  };
  document.addEventListener('aleria:comments-updated', receive);
  return () => document.removeEventListener('aleria:comments-updated', receive);
}

export function exploreScene(context, history, map, actor, segment, profileFor) {
  const {threadId} = context, id = actor.characterId;
  const pending=pendingFieldResponse(history,id);
  if (pending) return globalThis.AleriaSceneElements?.openFromField?.(pending.id,id);
  const current = () => threadId === globalThis.getCurrentCommentThreadId?.();
  preparePartySight(map,profileFor);
  let last;
  return openField({ threadId, segmentId:segment?.id, onUpdate:()=>context.onFieldChange?.(),
    actor, exploration:true, fitPlan:isScenePlan(threadId,map), ...explorationView(history,map,actor),
    actors:[...(globalThis.getAvailableCommentCharacters?.() || []),...(context.sceneActors || [])],
    applyLabel:'Jetzt bewegen',
    watch:update => stopAtCombatStart(threadId,update),
    async onApply({order}) {
      if (!current()) throw Error('Die Szene hat gewechselt.');
      if (!order?.path.length) return;
      const backend=await globalThis.getCommentBackend?.({timeoutMs:1200});
      if (!backend?.sceneElements || backend._localFallback) throw Error('Die Szene ist zurzeit nicht erreichbar.');
      if (!current() || getActiveCombatEncounter(globalThis.getCachedCommentsForThread?.(threadId) || [])) throw Error(staleField);
      const key=JSON.stringify(order.path);
      if (key!==last?.key) last={key,operationId:crypto.randomUUID()};
      const result=await backend.sceneElements({entryId:threadId,action:'move',actorId:id,
        revision:order.revision,path:order.path,operationId:last.operationId});
      if (!current()) return {interrupted:true};
      const updated = await refreshFieldScene(threadId,result.elements?.at(-1)?.challengeId || result.id);
      if (!current()) return {interrupted:true};
      context.onFieldChange?.();
      const move=updated.find(c=>c.id===result.id)?.battlefieldMoves?.[0];
      const reveal=updated.find(c=>c.herausforderungTransaction?.triggerCommentId===result.id);
      if (reveal || move?.stopped) return {interrupted:true,reveal:reveal?.id};
      const next = fieldFromHistory(updated);
      preparePartySight(next,profileFor);
      if (getActiveCombatEncounter(updated)) return {interrupted:true};
      if (!move || !next?.enabled || !tokenFor(next,id)) throw Error(staleField);
      last = null;
      return {scene:explorationView(updated,next,actor)};
    }
  });
}
