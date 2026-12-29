import {grantNightVision} from './field-vision.js';
import { groundAt, point, tokenAt, tokenFor } from './field-geometry.js';
import { LIGHT_SOURCES, setSource } from './field-light.js';
import { isHideAction, hideInShadow, revealInLight } from './field-concealment.js';

const spellLights = new Map([
  ['verzauberung-licht','light'], ['verzauberung-dauerhafte-flamme','flame'],
  ['celestial-tageslicht','daylight'], ['illusion-dunkelheit','darkness']
]);
export const spellLight = id=>LIGHT_SOURCES[spellLights.get(id)];

// Concentration snapshots are supplied by the combat resolver, never by the movement order.
export function updateSustainedLight(map,resolution) {
  if (!map.lights?.some(s=>s.owner && s.kind==='darkness')) return;
  for (const [id,snapshot] of [[resolution.actorId,resolution.actorConcentrationSnapshot],
    [resolution.targetId,resolution.targetConcentrationSnapshot]]) {
    if (id && snapshot && snapshot.after?.actionId!=='spell:illusion-dunkelheit')
      map.lights=map.lights.filter(s=>s.owner!==id || s.kind!=='darkness');
  }
  revealInLight(map);
}

export function placeSpellLight(map,info) {
  const kind=spellLights.get(info.spec.id);
  if (!kind || !info.aim) return null;
  const holder = ['light','flame'].includes(kind) && tokenAt(map,info.aim);
  setSource(map,kind,holder ? {carrier:holder.id} : point(info.aim),info.from.id);
  return LIGHT_SOURCES[kind];
}

// Item-backed lights move between carriers and hexes. Authored scenery stays independent.
export function moveTorchLight(map,actorId,{owner,...position}) {
  map.lights = map.lights.filter(s => s.kind !== 'torch' || s.carrier !== actorId || s.owner !== 'held-torch');
  if (!position.carrier && (position.x == null || groundAt(map,position)==='wet')) return null;
  setSource(map,'torch',position,owner || 'held-torch');
  return LIGHT_SOURCES.torch;
}

// Saving throws protect a creature. They cannot stop a spell reaching its chosen point.
export function reachedField(resolution) {
  const attack = resolution.attack;
  return resolution.actionType!=='channeling' && (attack?.hit!==false || attack.saveSucceeded===true);
}

// Resolve once per cast after the rolls, not once per affected creature.
export function resolveFieldLight(map,{ info, action, resolution }) {
  const from = tokenFor(map,info.from.id);
  if (resolution.torchLight) {
    moveTorchLight(map,info.from.id,resolution.torchLight);
    revealInLight(map);
  }
  if (isHideAction(action)) return hideInShadow(map,from);
  if (from && (info.spec.magic || ['weapon','technique'].includes(action.kind) ||
      action.effects?.some(e=>e.type==='damage'))) delete from.concealed;
  if(info.spec.id==='erkenntnis-nachtsicht'&&from&&!action.imitation&&resolution.attack?.hit!==false)
    grantNightVision(map,from.id);
  if (action.imitation || !info.aim) return;
  if (placeSpellLight(map,info)) return;
  // An instantaneous attack leaves a short glow, never a burning tile by itself.
  const type=action.effects?.find(e=>e.type==='damage' && ['Feuer','Blitz'].includes(e.damageType))?.damageType || action.weapon?.damageType;
  if (type!=='Feuer' && type!=='Blitz' || !reachedField(resolution)) return;
  const p = ['line','cone'].includes(info.spec.shape) ? info.target : info.aim;
  if (!p) return;
  setSource(map,type==='Feuer'?'fire':'lightning',{...point(p),seconds:6});
  revealInLight(map);
}
