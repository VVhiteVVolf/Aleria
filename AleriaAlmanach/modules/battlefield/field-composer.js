import {syncRiders} from './field-metric.js';
import {preparePartySight} from './field-fog.js';
import { moveTorchLight, placeSpellLight, spellLight } from './field-light-actions.js';
import { visibleToken } from './field-concealment.js';
import { shotPreview } from './field-shot.js';
import { exploreScene } from './field-exploration-view.js';
import { mayExploreWithId } from './field-explorer-access.js';
import { opportunityLabel } from './field-reaction-view.js';
import { areaPolicy } from './field-targets.js';
import { areaReceipt, selectionError } from './field-area-receipt.js';
import { describePosition } from './field-tactics.js';
import { nearbyInteractions } from './field-interactions.js';
import { fieldDiscoveries } from './field-discoveries.js';
import { mountDiscoveryHint } from './field-interaction-view.js';
import { mountActionReference } from './field-action-reference.js';
import { fieldPins } from './field-elements.js';
import { glyph } from './field-art.js';
import { showSceneField } from './field-encounter.js';
import { hasScenePlan } from './field-scene-templates.js';
import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { isCombatSegment } from '../combat/combat-segment-model.js';
import { deriveSceneItems } from '../scene-items/scene-items-model.js';
import { fieldFromHistory, fieldActor, readField, staleField } from './field-state.js';
import { describeRange, planSnapshot } from './field-planner.js';
import { checkDraftPickup } from './field-pickup.js';
import { actionGeometry, fieldRoll } from './field-actions.js';
import { movementBudget, beginFieldTurn } from './field-turn.js';
import { metres, tokenFor, distance } from './field-geometry.js';
import { openField } from './field-dialog.js';

// A remote spell can address someone known outside the scene. The direct
// picker otherwise follows the same visibility rules as the board.
export function fieldTargetChoices(map, actor, characters) {
  if (!map?.enabled || ((!map.fog||map.fog==='open')&&!map.tokens.some(t => t.concealed)) || actionGeometry(actor?.selectedAction).remote) return characters;
  const hidden = new Set(map.tokens.filter(t => !visibleToken(t,actor?.characterId,false,map,actor)).map(t => t.id));
  return characters.filter(person => !hidden.has(String(person.id)));
}

export function previewRoll(map, actor, target, segment, sources, states, approach) {
  if (!map || !actor || !target?.characterId) return null;
  try {
    const ids = segment.combatTargetIds?.includes(target.characterId) ? segment.combatTargetIds : [target.characterId];
    return fieldRoll(map, actor, target, segment, sources, ids, states, undefined, approach);
  } catch (error) { return { error: error.message }; }
}

function showMeasurements(card, map, actor, segment, ruleOptions) {
  const from = tokenFor(map, actor.characterId), to = tokenFor(map, segment.combatTargetId);
  for (const input of card.querySelectorAll('[data-combat-input="distanceMeters"], [data-combat-rule-distance]')) {
    const id = input.dataset.sourceActorId;
    const source = id ? tokenFor(map, id) : from;
    const option = id && ruleOptions.find(o => o.sourceActorId === id && o.ruleId === input.dataset.ruleId);
    const recipient = option?.recipient === 'actor' ? from : visibleToken(to,from?.id,false,map,actor) ? to : null;
    input.value = source && recipient ? Number(distance(source, recipient, map).toFixed(2)) : '';
    input.disabled = true;
    input.title = 'Auf der Kampfkarte gemessen';
  }
}

// A stale route cannot be replayed automatically. Give only facts the
// acting figure can still see on the current map, leaving the prose intact.
function changedPlan(frame, policy) {
  const { actor, map, segment } = frame;
  const from = tokenFor(map,actor?.characterId);
  const target = !policy && from && tokenFor(map,segment.combatTargetId);
  const facts = ['Die Kampfkarte hat sich geändert.'];
  if (target && target !== from && visibleToken(target,from.id,false,map,actor)) {
    const check = previewRoll(map,actor,{characterId:target.id,totalDefense:0},segment,[],undefined,frame.approach);
    facts.push(target.name + ' · jetzt ' + metres(distance(from,target,map)) + '.');
    if (check?.error) facts.push(check.error);
  }
  facts.push('Dein Text bleibt erhalten.');
  return facts.join(' ');
}

function movementBar(context, frame, history, encounter) {
  const { segment, card, actor, start, spent, movement, error, map } = frame;
  const id = actor?.characterId;
  const enabled = id && encounter?.participants.get(id)?.status === 'active' && tokenFor(start, id);
  if (!card || !enabled && !segment.battlefieldOrder) return;
  const combat = isCombatSegment(segment);
  const policy = combat && enabled && areaPolicy(actor.selectedAction);
  const targetIds = combat ? segment.combatTargetIds || [] : [];
  const checks = enabled ? targetIds.map(t => previewRoll(map, actor, { characterId: t, totalDefense: 0 }, segment, [], undefined, frame.approach)) : [];
  const order = segment.battlefieldOrder;
  const mistake = error || (policy && order?.aim && selectionError(map, actor, order, targetIds)) || checks.find(check => check?.error)?.error;
  const summary = mistake || [actor.selectedAction?.fieldRule, movement?.disengage && 'Sicher lösen · 1 Aktion', frame.safe && 'Sicher gelöst', frame.dashes && 'Spurten · ' + metres(movementBudget(actor,frame.dashes)) + ' gesamt', order?.opportunity && 'Reaktion · ' + opportunityLabel(start,order.opportunity,actor), movement?.cost && 'Weg ' + metres(movement.cost), ...(movement?.hazards || []),
    describePosition(frame.measured?.actor?.fieldPosition || []), ...checks.map(c => c?.info && c.info.from !== c.info.target && describeRange(c.info,map,actor))].filter(Boolean).join(' · ') || (enabled ? 'Bewegung ' +
      metres(Math.max(0, movementBudget(actor,frame.dashes) - spent)) : 'Die Karte oder Figur ist nicht mehr aktiv.');
  const bar = document.createElement('div');
  bar.className = 'bf-controls bf-segment';
  const changed = enabled && error === staleField;
  const prompt = changed ? 'Position prüfen' : policy ? policy.label + (order?.aim ? ' ändern' : policy.centered ? ' prüfen' : ' wählen') : 'Schlachtfeld';
  const ready = !policy || frame.paymentConfirmed;
  const description = changed ? '<span class="bf-warn">' + esc(changedPlan(frame,policy)) + '</span>' :
    !ready ? 'Nach der Kostenwahl öffnet sich die Karte.' :
    policy && !mistake ? areaReceipt(map, actor, policy, order, targetIds) :
    '<span class="' + (mistake || !enabled ? 'bf-warn' : '') + '">' + esc(summary) + '</span>';
  bar.setAttribute('role','status');
  bar.innerHTML = description + (enabled && ready ?
    '<button type="button" data-bf-open>' + glyph('map') + esc(prompt) + '</button>' : '') +
    (changed && combat ? '<button type="button" data-bf-revise>Handlung anpassen</button>' : '') +
    (order ? '<button type="button" data-bf-discard>Plan löschen</button>' : '');
  bar.addEventListener('click', e => {
    if (e.target.closest('[data-bf-discard]')) {
      delete segment.battlefieldOrder;
      if (policy) { segment.combatTargetIds = []; segment.combatTargetId = ''; delete segment.combatSpellFactFor; }
      context.onFieldChange();
    } else if (e.target.closest('[data-bf-open]')) {
      openField({onUpdate:()=>context.onFieldChange(), map: start, pins:fieldPins(history,start), participants: encounter.participants.values(), actors: [...globalThis.getAvailableCommentCharacters?.() || [], ...context.sceneActors],
        actor, combat, targetIds, order, spent, priorTrail:frame.priorTrail, priorDashes:frame.priorDashes, alreadySafe:frame.alreadySafe, profileFor:frame.profileFor, applyLabel: policy ? 'Auswahl übernehmen' : undefined, items: deriveSceneItems(history),
        onPickup: context.onFieldPickup && ((item, name, pull) => context.onFieldPickup(segment, id, item, name, pull)),
        onApply({ order, targetIds: ids }) {
          if (order) segment.battlefieldOrder = order;
          else delete segment.battlefieldOrder;
          if (combat && (policy || ids.length !== targetIds.length || ids.some(id => !targetIds.includes(id)))) delete segment.combatSpellFactFor;
          if (combat) { segment.combatTargetIds = ids; segment.combatTargetId = ids[0] || ''; }
          context.onFieldChange();
          if (policy) context.list.querySelector('[data-segment-id="' + CSS.escape(segment.id) + '"] [data-bf-open]')?.focus();
        }
      });
    }
  });
  const host = card.querySelector('[data-segment-mechanics-host]');
  const slot = card.querySelector('[data-bf-plan-slot]');
  if (slot) slot.append(bar);
  else if (host) host.before(bar);
  else card.prepend(bar);
  if (policy && frame.startSelection && !order?.aim) {
    const button = bar.querySelector('[data-bf-open]');
    const editor = card.querySelector('.comment-segment-textarea');
    if (!editor || editor.value.trim()) button?.click();
    else editor.focus();
  }
}

function mountQuickAccess(context, map, encounter, history, profileFor) {
  const { list, selectedCharacterId, threadId } = context;
  if (list.id !== 'cf-segment-list') return;
  const host = document.querySelector('#cf-actor-heading')?.parentElement;
  if (!host) return;
  host.querySelector('.bf-quick')?.remove();
  const id = selectedCharacterId || context.segments.find(s => s.actorId)?.actorId;
  if (map ? !map.enabled : !hasScenePlan(threadId)) return;
  const quick = document.createElement('span');
  quick.className = 'bf-controls bf-quick';
  const placed = !encounter && tokenFor(map,id) && mayExploreWithId(id,map);
  const label = encounter ? 'Schlachtfeld' : placed ? 'Karte erkunden' : 'Karte ansehen';
  quick.innerHTML = '<button type="button">' + glyph('map') + label + '</button>';
  quick.addEventListener('click', () => {
    const current = context.segments.find(s => fieldActor(s,id) === id && isCombatSegment(s))
      || context.segments.find(s => fieldActor(s,id) === id && !['sceneitem','action','foreignvoice'].includes(s.kind));
    const trigger = current && encounter && list.querySelector('.comment-segment-card[data-segment-id="' + CSS.escape(current.id) + '"] [data-bf-open]');
    const actor = placed && mayExploreWithId(id,map) && profileFor(id);
    if (actor) exploreScene(context, history, map, actor, current,profileFor);
    else if (trigger) trigger.click();
    else showSceneField(threadId, false, { ...context, selectedCharacterId: id }, current);
  });
  host.append(quick);
}

// Only deterministic, reserved light changes feed subsequent bubbles.
// Roll outcomes, reactions and interrupted movements belong to the transaction.
function previewLighting(map, frame, { actor, measured, reserved, torchLight }) {
  const info = measured?.info;
  const action = actor?.selectedAction;
  if (!map || !reserved || frame.error || !info || !action || action.imitation || action.channelComments) return;
  if (!torchLight && !spellLight(info.spec.id)) return;
  const next = { ...map, lights:map.lights.slice() };
  try {
    if (torchLight) moveTorchLight(next, actor.characterId, torchLight);
    else placeSpellLight(next, info);
    map.lights = next.lights;
  } catch (error) { frame.error = error.message; }
}

function mountRoomHints(context, history, map, profileFor) {
  const { list, segments, selectedCharacterId, threadId } = context;
  if (list.id !== 'cf-segment-list') return;
  const byActor = new Map();
  let items;
  for (const segment of segments) {
    if (!['speech','interact','thought','consume','whisper','shout'].includes(segment.kind) || segment.storedInventoryUse) continue;
    const actorId = fieldActor(segment, selectedCharacterId);
    if (!tokenFor(map,actorId)) continue;
    if (!byActor.has(actorId)) byActor.set(actorId, !mayExploreWithId(actorId,map) ? [] : fieldDiscoveries({
      history,map,items:items ??= deriveSceneItems(history),actor:profileFor(actorId),includeMemory:true
    }));
    const targets = byActor.get(actorId).filter(t => segment.kind !== 'consume' || t.operation === 'consume');
    const card = list.querySelector('.comment-segment-card[data-segment-id="' + CSS.escape(segment.id) + '"]');
    mountDiscoveryHint(card,segment,targets,{threadId,actorId,map,onChange:context.onFieldChange});
  }
}

export function mountFieldComposer(context, history, encounter, profileFor) {
  const { list, segments, selectedCharacterId } = context;
  if (!list?.querySelectorAll || !context.onFieldChange) return null;
  list.querySelectorAll('.bf-segment, .bf-nearby, .bf-discoveries').forEach(bar => bar.remove());
  const current = fieldFromHistory(history, encounter);
  const profiles = new Map();
  function previewProfile(id) {
    if (!profiles.has(id)) profiles.set(id,profileFor(id));
    return profiles.get(id);
  }
  syncRiders(current, previewProfile);
  preparePartySight(current,previewProfile);
  mountQuickAccess(context, current, encounter, history, profileFor);
  if (!encounter && current?.enabled) mountRoomHints(context,history,current,profileFor);
  const interactive = current?.enabled && segments.some(s => s.kind === 'interact' && !s.storedInventoryUse);
  if (!interactive && (!current?.enabled || !encounter) && !segments.some(s => s.battlefieldOrder)) return null;
  const items = interactive && deriveSceneItems(history);
  const map = current?.enabled && encounter ? readField(current) : null;
  const turn = beginFieldTurn(map, segments, selectedCharacterId, previewProfile);
  // Advance in the order the combat composer reserves each action. Each dialog
  // keeps its own snapshots even after the next bubble has advanced the map.
  function advance(segment, i) {
    if ((!map || ['sceneitem', 'action', 'foreignvoice', 'twins'].includes(segment.kind)) &&
        !segment.battlefieldOrder && segment.kind !== 'interact') return;
    const id = fieldActor(segment, selectedCharacterId);
    const card = list.querySelector('.comment-segment-card[data-segment-id="' + CSS.escape(segment.id) + '"]');
    const frame = { segment, card, profileFor:previewProfile };
    try {
      turn.advance(i, undefined, () => {
        frame.start = map?.enabled ? planSnapshot(map, id, current) : null;
        frame.alreadySafe = turn.safe.has(id);
        frame.spent = turn.spent.get(id) || 0;
        frame.priorTrail = turn.approach(id);
        frame.priorDashes = turn.dashes.get(id) || 0;
      });
      if (map?.enabled && segment.sceneItemId) checkDraftPickup(map,id,segment,previewProfile(id),items,history,encounter);
    } catch (error) { frame.error = error.message; }
    frame.map = map?.enabled ? planSnapshot(map, id, current) : null;
    if (items && card && segment.kind === 'interact' && !segment.storedInventoryUse) {
      mountActionReference({ card, segment, map: frame.map || current, actor: id && previewProfile(id), context, encounter });
      if (encounter) card.insertAdjacentHTML('beforeend', nearbyInteractions({
        history, actorId:id, items, encounter, current, map:frame.map || current,profile:id?previewProfile(id):undefined
      }));
    }
    frame.approach = turn.approach(id);
    frame.movement = turn.movements.find(m => m.index === i);
    frame.dashes = turn.dashes.get(id) || 0;
    frame.safe = turn.safe.has(id) && !frame.movement?.disengage;
    if (!isCombatSegment(segment)) {
      frame.actor = tokenFor(frame.start, id) ? previewProfile(id) : null;
      movementBar(context, frame, history, encounter);
      return;
    }
    return {
      map:frame.map, approach:frame.approach,
      shotsFor:actor => shotPreview(frame.map,actor),
      decorate(options) {
        const { actor, ruleOptions } = options;
        previewLighting(map, frame, options);
        if (frame.map && actor && card) showMeasurements(card, frame.map, actor, segment, ruleOptions);
        movementBar(context, { ...frame, ...options }, history, encounter);
      }
    };
  }
  return { advance };
}
