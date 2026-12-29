import { point } from '../battlefield/field-geometry.js';
import { TORCH, heldTorch, withTorchState, changeTorch } from './combat-torch-inventory.js';

export function previewTorchInventory(actor,target,segment,states) {
  if (actor.profileActionId === TORCH.toss && !segment.battlefieldOrder?.aim || actor.profileActionId === TORCH.pass && !target) return;
  const result = resolveTorch({resolutionId:'draft-' + segment.id},{...actor,fieldAim:segment.battlefieldOrder?.aim},target);
  for (const [id,snapshot] of [[actor.characterId,result.actorInventorySnapshot],[target?.characterId,result.targetInventorySnapshot]]) {
    if (id && snapshot) states.set(id,{...states.get(id),inventory:snapshot.after});
  }
  return result.torchLight;
}

export async function rollTorchIgnition(dice, actor, target, container) {
  const roll = await dice.rollDamage({damageFormula:'1d10',actorName:actor.name,targetName:target.name,container});
  return {effect:{id:'torch-ignition',type:'narrative',on:'hit',target:'target',notes:'Brennend bei 1 auf 1W10'},
    roll,amount:0,recipient:'target',applied:Number(roll.total)===1};
}

// Browser preview and transaction both move exactly one instance. Never copy a stack or its old owner.
export function resolveTorch(resolution,actor,target) {
  const scene = actor.torchScene ?? '';
  const action = actor.profileActionId;
  const current = heldTorch(actor.inventory,scene);
  const before = actor.equipmentPreparation?.torchBefore;
  if (actor.selectedAction?.kind !== 'torch' && !before) return resolution;
  let after = resolution.actorInventorySnapshot?.after || actor.inventory;
  if ([TORCH.light,TORCH.snuff,TORCH.toss,TORCH.pass].includes(action)) {
    if (!current || (action === TORCH.light ? current.lit : !current.lit))
      throw Error('Prüfe, welche Fackel du in der Hand hast und ob sie brennt.');
    after = changeTorch(after,current,action,scene);
  }
  const changes = {};
  if (before || after !== actor.inventory && after !== resolution.actorInventorySnapshot?.after)
    changes.actorInventorySnapshot = {...resolution.actorInventorySnapshot,before:before || actor.inventory,after};
  const torch = heldTorch(after,scene);
  changes.torchLight = torch?.lit ? {carrier:actor.characterId} : {};
  if (action === TORCH.pass || action === TORCH.toss) {
    const id = 'torch:' + resolution.resolutionId;
    const pass = action === TORCH.pass;
    const item = withTorchState({...current.item, id, instanceId:id, quantity:'1', equipped:false,
      ownerCharacterId:pass?target.characterId:'',ownerCharacterName:pass?target.name:''},pass?'left':'',pass || !actor.torchDoused ? scene : undefined);
    if (pass) {
      const inventory = target.inventory || {items:[]};
      changes.targetInventorySnapshot = {before:inventory,after:{...inventory,items:[...(inventory.items || []),item]}};
      changes.torchLight = {carrier:target.characterId};
    } else {
      const torchPoint = point(actor.fieldAim);
      changes.sceneItemEvents = [...(resolution.sceneItemEvents || []),{operation:'place',sceneItemId:id,item,torchPoint,
        text:actor.name + (actor.torchDoused ? ' wirft die Fackel ins Wasser. Sie erlischt.' : ' wirft die brennende Fackel.')}];
      changes.torchLight = actor.torchDoused ? {} : {...torchPoint,owner:id};
    }
  }
  return {...resolution,...changes};
}
