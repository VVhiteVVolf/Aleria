import { canPullLoot } from './field-pickup.js';
import { personalSight } from './field-fog.js';
import { canLoot, fixtureLabel, fixtureTypes, nearbyFixtures } from './field-fixtures.js';
import { fieldPins } from './field-elements.js';
import { objectAt, tokenFor } from './field-geometry.js';
import { rememberedTargets } from './field-sight-memory.js';
import { markerReach } from './field-triggers.js';
import { lootMotif, markerArt, objectIcon } from './field-marker-art.js';
import { inferInventoryUseMode } from '../inventory-use/inventory-use-model.js';
import { getChallengeAttemptChoices } from '../skill-checks/skill-challenge-attempt.js';
import { collectHerausforderungApproaches } from '../herausforderung/herausforderung-model.js';
import { getChallengeCombatBindingError } from '../herausforderung/herausforderung-combat-context.js';
import { getSceneElementCompletion } from '../scene-elements/scene-element-view.js';
import { collectHerausforderungProgress } from '../herausforderung/herausforderung-progress.js';

export function fieldDiscoveries({ history, map, actor, items, includeMemory = false }) {
  const id = actor?.characterId;
  if (!id || !map?.enabled || !tokenFor(map, id)) return [];
  const vision = personalSight(map, id, actor);
  const targets = [];
  for (const point of map.loot) {
    const entry = items.get(point.id);
    if (!entry?.available || !canLoot(map,point)) continue;
    targets.push({ kind:'loot', id:point.id, point, visible:vision.find(point),
      icon:markerArt(lootMotif(objectAt(map,point),entry)), name:entry.item?.name || 'Gegenstand',
      operation:entry.operation === 'drop' ? '' : inferInventoryUseMode(entry.item),
      near:!markerReach(map,id,point),pull:canPullLoot(map,actor,point,entry.item) });
  }
  const nearby = nearbyFixtures(map,id,vision);
  for (const point of map.fixtures || []) {
    if (point.trigger || point.on && ['event','trap'].includes(point.kind)) continue;
    const visible = nearby.includes(point);
    targets.push({ kind:'fixture', id:point.id, point, visible, near:visible, icon:objectIcon(point),
      name:['event','trap'].includes(point.kind) ? 'Auffälligkeit' : fixtureTypes[point.kind],
      actionLabel:fixtureLabel(point) });
  }
  let progress, approaches;
  for (const point of fieldPins(history,map)) {
    const since = history.findIndex(c => c.id === point.id);
    const event = history[since]?.herausforderung;
    if (event && getChallengeCombatBindingError(event,null,id)) continue;
    const checks = event?.approaches || [];
    const closed = checks.length && getSceneElementCompletion(event,point.id,progress ??= collectHerausforderungProgress(history)).closed;
    const available = !closed && checks.length ? (approaches ??= collectHerausforderungApproaches(history)).filter(a => {
      const state = progress.get(a.id);
      return a.commentId === point.id && !state?.solved && !(a.attemptLimit && state?.attempts >= a.attemptLimit);
    }) : [];
    targets.push({ kind:'inspect', id:point.id, point, since, visible:vision.find(point),
      near:!markerReach(map,id,point), icon:point.icon, name:point.title === 'Untersuchen' ? 'Auffälligkeit' : point.title,
      actionLabel:closed ? 'Ergebnis ansehen' : 'Untersuchen',
      checks:available, plainItem:event?.elementType === 'item' && !checks.length });
  }
  if (includeMemory) rememberedTargets(history,map,id,targets);
  return targets.filter(target => target.visible || target.remembered);
}

export function interactionChoices(target) {
  const choices = [{ action:'speech', label:'Reden', detail:'Darüber sprechen · ohne Probe' }];
  if (target.visible && !target.near && target.pull) {
    choices.push({action:'pickup',label:'Mit Telekinese aufheben',detail:'Bis 9 m und 400 kg · 1 Aktion'});
  }
  if (!target.visible || !target.near) return choices;
  if (target.kind !== 'inspect' || target.plainItem) {
    choices.push({ action:'interact', label:'Interagieren', detail:'Eine Handlung als Text beschreiben' });
  }
  if (target.kind === 'loot') {
    choices.push({ action:'pickup', label:'Aufheben', detail:'Interagieren · 1 Aktionspunkt' });
    if (target.operation) choices.push({ action:target.operation, label:target.operation === 'consume' ? 'Konsumieren' : 'Benutzen', detail:'Im Beitrag vorbereiten' });
  } else if (target.kind === 'inspect') {
    choices.push({ action:'inspect', label:target.actionLabel, detail:'Szenenelement ansehen' });
    for (const challenge of target.checks) {
      for (const skill of getChallengeAttemptChoices(challenge)) {
        choices.push({action:'challenge', challenge, skillId:skill.id, kind:skill.kind, label:skill.label,
          detail:challenge.approachLabel+' · Probe im Beitrag vorbereiten'});
      }
    }
  } else {
    const roll = target.point.kind === 'lock' && !target.point.on;
    choices.push({ action:'fixture', label:target.actionLabel, detail:roll ? 'Jetzt W20 würfeln' : 'Jetzt ausführen' });
  }
  return choices;
}
