import { deriveSceneItems } from '../scene-items/scene-items-model.js';
import { fieldPins } from './field-elements.js';
import { fieldFromHistory, staleField } from './field-state.js';
import { tokenFor } from './field-geometry.js';
import { pendingFieldResponse } from './field-triggers.js';
import { openField } from './field-dialog.js';

export function exploreScene(context, history, map, actor, segment) {
  const {threadId} = context, id = actor.characterId;
  const pending=pendingFieldResponse(history,id);
  if (pending) return globalThis.AleriaSceneElements?.openFromField?.(pending.id,id);
  const current = () => threadId === globalThis.getCurrentCommentThreadId?.();
  let last;
  return openField({onUpdate:()=>context.onFieldChange(),map,actor,exploration:true,pins:fieldPins(history,map),items:deriveSceneItems(history),
    actors:[...(globalThis.getAvailableCommentCharacters?.() || []),...(context.sceneActors || [])],
    applyLabel:'Jetzt bewegen',
    onPickup:context.onFieldPickup && ((item,name) => context.onFieldPickup(segment,id,item,name)),
    async onApply({order}) {
      if (!current()) throw Error('Die Szene hat gewechselt.');
      if (!order?.path.length) return;
      const backend=await globalThis.getCommentBackend?.({timeoutMs:1200});
      if (!backend?.sceneElements || backend._localFallback) throw Error('Die Szene ist zurzeit nicht erreichbar.');
      const key=JSON.stringify(order.path);
      if (key!==last?.key) last={key,operationId:crypto.randomUUID()};
      const result=await backend.sceneElements({entryId:threadId,action:'move',actorId:id,
        revision:map.revision,path:order.path,operationId:last.operationId});
      if (!current()) return {interrupted:true};
      await globalThis.loadCommentsIntoPage?.(threadId,true,{page:'last'});
      if (!current()) return {interrupted:true};
      context.onFieldChange();
      const updated=globalThis.getCachedCommentsForThread?.(threadId) || [];
      const move=updated.find(c=>c.id===result.id)?.battlefieldMoves?.[0];
      const reveal=updated.find(c=>c.herausforderungTransaction?.triggerCommentId===result.id);
      if (reveal || move?.stopped) return {interrupted:true,reveal:reveal?.id};
      if (!move || !tokenFor(fieldFromHistory(updated),id)) throw Error(staleField);
    }
  });
}
