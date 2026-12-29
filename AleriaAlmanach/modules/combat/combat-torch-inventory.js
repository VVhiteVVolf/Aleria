import { getInventoryItemQuantity } from '../inventory-use/inventory-use-model.js';

export const TORCH = Object.freeze({light:'torch:light', snuff:'torch:snuff', strike:'torch:strike',
  toss:'torch:throw', pass:'torch:pass'});
export const TORCH_RANGE = 9;

function isTorch(item) {
  return item?.id && getInventoryItemQuantity(item) > 0 &&
    ([item.name,item.title,item.definitionTitle].some(s => /^(?:pech|holz)?fackel$/i.test(String(s || '').trim())) ||
      [item.definitionRef?.id,item.catalogId,item.sourceItemId].some(id =>
        ['standard:gemischtwarenhandler:fackel','ysgellfor-kraemerladen-fackel'].includes(id)));
}

// A stack has at most one started torch. Reserves have never been lit.
export function torchItems(inventory, scene) {
  return (inventory?.items || []).filter(isTorch).map(item => {
    const state = item.itemState?.torch || {};
    const hand = ['left','right'].includes(state.hand) ? state.hand : '';
    // Older inventories marked a burning torch with litAt. Keep its explicit
    // scene binding, but do not drain fuel or consume another torch on relight.
    const active = state.lit ?? (Number.isFinite(state.litAt) && state.seconds !== 0);
    const lit = !!active && (scene == null || state.scene === scene);
    return {item, id:item.id, hand, lit, quantity:getInventoryItemQuantity(item)};
  });
}
export function heldTorch(inventory,scene) {
  return torchItems(inventory,scene).find(t => t.hand);
}

export function withTorchState(item, hand, litScene) {
  const torch = litScene == null ? {hand,lit:false} : {hand,lit:true,scene:litScene};
  return {...item,itemState:{...item.itemState,torch}};
}

export function prepareTorchHand(inventory, loadout, blocked, scene) {
  const before = heldTorch(inventory,scene);
  const id = loadout.torchId ?? before?.id ?? '';
  const hand = loadout.torchHand ?? before?.hand ?? '';
  if (id && (!['left','right'].includes(hand) || !torchItems(inventory,scene).some(t=>t.id===id)))
    return {error:'Die gewählte Fackel oder Hand ist nicht verfügbar.'};
  if (id && blocked) return {error:'Für die Fackel brauchst du eine freie Hand. Lege Schild, Zweitwaffe oder Zweihänder ab.'};
  if (id === (before?.id || '') && (!id || hand === before.hand)) return {};
  const items = inventory.items.map(item => {
    if (item.id === id) {
      if (id === before?.id) return {...item,itemState:{...item.itemState,torch:{...item.itemState.torch,hand}}};
      return withTorchState(item,hand);
    }
    if (item.id === before?.id) return withTorchState(item,'');
    return item;
  });
  return {inventory:{...inventory,items},before:before ? {torchId:before.id,torchHand:before.hand} : {torchId:'',torchHand:''}};
}

export function changeTorch(inventory, current, action, scene) {
  const items = inventory.items.flatMap(item => {
    if (item.id !== current.id) return [item];
    const {quantity,hand} = current;
    if (action === TORCH.light) return [withTorchState(item,hand,scene)];
    if (action === TORCH.snuff) return [withTorchState(item,hand)];
    if (quantity === 1) return [];
    return [withTorchState({...item,quantity:String(quantity - 1)},'')];
  });
  return {...inventory,items};
}
