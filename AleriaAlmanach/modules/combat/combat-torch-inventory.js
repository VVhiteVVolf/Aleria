import { getInventoryItemQuantity } from '../inventory-use/inventory-use-model.js';
import { LIGHT_SOURCES } from '../battlefield/field-light.js';
import { advanceSceneConditionClock, sceneClockBeforeSegment } from '../scene-time/scene-condition-clock.js';

export const TORCH = Object.freeze({light:'torch:light', snuff:'torch:snuff', strike:'torch:strike',
  toss:'torch:throw', pass:'torch:pass'});
export const TORCH_RANGE = 9;

// Legacy scenes without a calendar anchor still accrue the durations of contributions.
export function torchClock(history, scene, segments) {
  const clock = history.reduce((prior, c) => advanceSceneConditionClock(prior, c), {cursor:0,seconds:0});
  return index => ({scene, seconds:sceneClockBeforeSegment(clock,segments,index)});
}

function isTorch(item) {
  return item?.id && getInventoryItemQuantity(item) > 0 &&
    ([item.name,item.title,item.definitionTitle].some(s => /^(?:pech|holz)?fackel$/i.test(String(s || '').trim())) ||
      [item.definitionRef?.id,item.catalogId,item.sourceItemId].some(id =>
        ['standard:gemischtwarenhandler:fackel','ysgellfor-kraemerladen-fackel'].includes(id)));
}

// A stack has at most one started torch. Reserves have never been lit.
export function torchItems(inventory, clock) {
  return (inventory?.items || []).filter(isTorch).map(item => {
    const state = item.itemState?.torch || {};
    const hand = ['left','right'].includes(state.hand) ? state.hand : '';
    const burning = Number.isFinite(state.litAt) && (!clock || clock.scene === state.scene);
    const elapsed = burning && clock ? Math.max(0,clock.seconds - state.litAt) : 0;
    const seconds = Math.max(0,Math.min(LIGHT_SOURCES.torch.seconds, state.seconds ?? LIGHT_SOURCES.torch.seconds) - elapsed);
    return {item, id:item.id, hand, seconds, lit:burning && seconds > 0, quantity:getInventoryItemQuantity(item)};
  });
}
export function heldTorch(inventory,clock) {
  return torchItems(inventory,clock).find(t => t.hand);
}

export function withTorchState(item, hand, seconds, clock) {
  return {...item, itemState:{...item.itemState,torch:{hand,seconds,
    ...(clock && seconds > 0 ? {litAt:clock.seconds,scene:clock.scene} : {})}}};
}

export function prepareTorchHand(inventory, loadout, blocked, clock) {
  const before = heldTorch(inventory,clock);
  const id = loadout.torchId ?? before?.id ?? '';
  const hand = loadout.torchHand ?? before?.hand ?? '';
  if (id && (!['left','right'].includes(hand) || !torchItems(inventory,clock).some(t=>t.id===id)))
    return {error:'Die gewählte Fackel oder Hand ist nicht verfügbar.'};
  if (id && blocked) return {error:'Für die Fackel brauchst du eine freie Hand. Lege Schild, Zweitwaffe oder Zweihänder ab.'};
  if (id === (before?.id || '') && (!id || hand === before.hand)) return {};
  const items = inventory.items.map(item => {
    if (item.id === id) {
      if (id === before?.id) return {...item,itemState:{...item.itemState,torch:{...item.itemState.torch,hand}}};
      return withTorchState(item,hand,item.itemState?.torch?.seconds ?? LIGHT_SOURCES.torch.seconds);
    }
    if (item.id === before?.id) return withTorchState(item,'',before.seconds);
    return item;
  });
  return {inventory:{...inventory,items},before:before ? {torchId:before.id,torchHand:before.hand} : {torchId:'',torchHand:''}};
}

export function changeTorch(inventory, current, action, clock) {
  const items = inventory.items.flatMap(item => {
    if (item.id !== current.id) return [item];
    const {quantity,seconds,hand} = current;
    if (action === TORCH.light) {
      const fresh = seconds ? item : {...item,quantity:String(quantity - 1)};
      return [withTorchState(fresh,hand,seconds || LIGHT_SOURCES.torch.seconds,clock)];
    }
    if (action === TORCH.snuff) return [withTorchState(item,hand,seconds)];
    if (quantity === 1) return [];
    return [withTorchState({...item,quantity:String(quantity - 1)},'',LIGHT_SOURCES.torch.seconds)];
  });
  return {...inventory,items};
}
