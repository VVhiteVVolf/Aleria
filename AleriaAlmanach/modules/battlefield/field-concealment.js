import {observerView} from './field-fog.js';
import {seesInDark} from './field-vision.js';
import { lightField, LIGHT_LEVELS } from './field-light.js';
import { tokenFor } from './field-geometry.js';
import { BASE_ACTION } from '../combat/combat-base-actions.js';

// The action is granted by a resolved profile. A movement order alone never grants it.
export const hideAction = 'ability:shadow-hide';
export const isHideAction = action => action?.id === BASE_ACTION.hide || action?.id === hideAction;
export function hideError(map,token) {
  if (!map?.enabled || !token || token.extra || token.active===false) return 'Verstecken braucht eine aktive Figur auf der Kampfkarte.';
  const level = lightField(map).at(token);
  if (level!=='dark') return 'Verstecken erfordert ein dunkles Feld. Hier herrscht ' + LIGHT_LEVELS[level] + '.';
  if (token.concealed) return 'Die Figur ist bereits verborgen.';
  return '';
}
export function hideInShadow(map,token) {
  const error = hideError(map,token);
  if (error) throw Error(error);
  token.concealed = true;
}

export function revealInLight(map) {
  const hidden = map.tokens.filter(t=>t.concealed);
  if (!hidden.length) return;
  const field = lightField(map);
  for (const token of hidden) {
    if (!map.enabled || token.extra || token.active===false || field.at(token)!=='dark') delete token.concealed;
  }
}

// Re-evaluate each step, including the passage of a torch past a stationary opponent.
export function revealAlongPath(map,id,path) {
  if (!path.length || !map.tokens.some(t=>t.concealed)) return;
  const mover=tokenFor(map,id);
  if (!mover || !mover.concealed && !map.lights?.some(s=>s.carrier===id)) return;
  const replay = {...map, tokens:map.tokens.map(t=>t===mover ? {...t} : t)};
  const moving = tokenFor(replay,id);
  for (const p of path) {
    moving.x=p.x; moving.y=p.y;
    revealInLight(replay);
  }
  if (!moving.concealed) delete mover.concealed;
}

export function isAmbush(map,from,spec) {
  return from.concealed && spec.melee && !spec.magic && lightField(map).at(from)==='dark';
}

export function visibleToken(token,viewerId,edit,map,actor) {
  if(!token || edit || token.id===viewerId)return true;
  if(map?.fog && map.fog!=='open'&&!observerView(map,viewerId,actor).sees(token))return false;
  return !token.concealed ||
    !!map&&actor?.characterId===viewerId&&seesInDark(map,actor,token);
}
