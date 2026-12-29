import { getActiveCombatEncounter } from '../generated/combat/combat-encounter-model.js';
import { fieldFromHistory } from '../generated/battlefield/field-state.js';
import { canLoot } from '../generated/battlefield/field-fixtures.js';
import { observers, personalSight } from '../generated/battlefield/field-fog.js';
import { rememberedFinds } from '../generated/battlefield/field-sight-memory.js';
import { markerReach } from '../generated/battlefield/field-triggers.js';
import { collectSceneElementParticipants } from '../generated/scene-elements/scene-element-conditions.js';
import { canManageCharacter } from '../generated/item-register/item-register-model.js';
import { readParticipantProfiles } from '../scene-elements/scene-element-evaluation.js';

// Only confirmed placements count. Roster assignment creates temporary starts
// for missing tokens, which cannot serve as evidence of proximity to a find.
export async function lootMapAccess(db,tx,history,auth,heroes,enemies,canReveal) {
  const map = fieldFromHistory(history);
  const encounter = getActiveCombatEncounter(history);
  const inactive = { points:[], combat:false, creature:()=>({seen:true}) };
  if (!map?.enabled) return inactive;
  const roster = new Map(collectSceneElementParticipants(history).map(p=>[p.actorId,p]));
  const descriptors = map.tokens.filter(t=>!t.id.includes('/') && !enemies.has(t.id)
    && (heroes.has(t.id) || t.extra && !t.concealed))
    .map(t=>roster.get(t.id) || {actorId:t.id,kind:'character',recordId:t.id})
    .filter(p=>p.kind==='character' && p.recordId===p.actorId);
  const profiles = await readParticipantProfiles(db,tx,history,descriptors);
  const access = {authenticated:true,uid:auth.uid,canModerate:['admin','moderator'].includes(auth.token?.aleriaRole)};
  const owners = profiles.filter(p=>canManageCharacter(p.record,access));
  const eyes = new Set(owners.flatMap(p=>observers(map,p.actorId).map(t=>t.id)));
  const views = profiles.filter(p=>eyes.has(p.actorId)).map(({actorId,profile})=>({
    vision:personalSight(map,actorId,profile), memory:!encounter && rememberedFinds(history,map,actorId)
  }));
  function receivers(point) {
    return owners.filter(p=>p.profile.currentHitPoints>0 && !markerReach(map,p.actorId,point,encounter))
      .map(p=>p.actorId);
  }
  function creature(id) {
    const token = map.tokens.find(t=>t.id===id);
    if (!token) {
      // An enemy never placed on a map belongs to the ordinary scene loot.
      const removed = history.some(c=>c.battlefield?.tokens?.some(t=>t.id===id));
      return removed ? {seen:false,receivers:[]} : {seen:true};
    }
    const seen = !token.concealed && (map.fog!=='party' && map.fog!=='personal' || views.some(v=>v.vision.find(token)));
    return {seen,receivers:seen || canReveal ? receivers(token) : []};
  }
  const points = [];
  if (!encounter) for (const point of map.loot) {
    const open = canLoot(map,point);
    const seen = open && views.some(v=>v.vision.find(point) || v.memory.has(point.id));
    if (canReveal || seen) points.push({point,source:map.name || 'Karte',seen,receivers:open ? receivers(point) : []});
  }
  return {points,creature,combat:!!encounter};
}
