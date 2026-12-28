import { getDefaultActivationCosts } from './combat-action-economy.js';
import { getHealthTaskError } from '../character-health/health-trait-policy.js';
import { getCombatWeaponLoadout, hasEquippedCombatShield } from './combat-weapon-loadout.js';
import { canCarryCombatShield } from './combat-support-equipment.js';
import { combatActionArt } from './combat-action-art.js';
import { TORCH, TORCH_RANGE, heldTorch, torchItems } from './combat-torch-inventory.js';

export const TORCH_WEAPON = Object.freeze({name:'Fackel', weaponType:'club', attackAttribute:'strength',
  range:'Berührung', damageType:'Wucht', damageFormula:'1d4', proficient:true});

export function torchHandError(profile) {
  const weapons = getCombatWeaponLoadout(profile);
  if (weapons.dualWield || hasEquippedCombatShield(profile) || !canCarryCombatShield(weapons.right || {}))
    return 'Für die Fackel muss eine Hand frei sein.';
  return getHealthTaskError(profile,{hands:weapons.right && weapons.right.weaponType !== 'unarmed' ? 2 : 1});
}

const hit = (id, damageType) => ({id,type:'damage',target:'target',on:'hit',formula:'1d4',damageType});
function torchAction(id,name,description,error,attackModifier = 0) {
  const strike = id === TORCH.strike;
  const range = strike ? TORCH_WEAPON.range : [TORCH.pass,TORCH.toss].includes(id) ? TORCH_RANGE + ' m' : 'Selbst';
  const activationType = id === TORCH.snuff ? 'bonus-action' : 'action';
  return {id, sourceId:id, kind:'torch',kindLabel:'Fackel',name,description,image:combatActionArt(id),range,
    ...(id===TORCH.pass ? {targetFact:'Die andere Figur nimmt die Fackel nach Absprache an.'} : {}),
    weapon:strike ? {...TORCH_WEAPON} : {name,range,damageFormula:''}, formula:strike ? '1d4' : '',
    attackModifier,damageModifier:0,activationType,costs:getDefaultActivationCosts(activationType),
    resolutionMode:strike ? 'weapon-attack' : 'automatic',nonDamaging:!strike,auraBypass:{allowed:false},
    segmentKinds:['combataction'], compatible:!error, disabledReason:error || '', default:false,
    effects:strike ? [hit('torch-impact','Wucht'),hit('torch-fire','Feuer'),
      {id:'torch-burn',type:'apply-condition',target:'target',on:'hit',condition:{
        id:'torch-burn',name:'Brennend',presetId:'burning',statusKind:'debuff',
        durationModel:{kind:'actor-comments',remainingActorComments:2}
      }}] : [{id,type:'narrative',target:id===TORCH.pass?'target':'self',on:'always',notes:description}]};
}

export function torchActions(inventory, profile, attackModifier, fieldActive) {
  const stock = torchItems(inventory,profile.torchClock);
  if (!stock.length) return [];
  const current = stock.find(t=>t.hand);
  const error = !current ? 'Nimm zuerst eine Fackel in die Hand.' : torchHandError(profile);
  const spent = current && !current.seconds && current.quantity === 1;
  const cold = error || (spent && 'Die Fackel ist abgebrannt.') || (!current.lit && 'Entzünde zuerst die Fackel.');
  return [
    current?.lit ? torchAction(TORCH.snuff,'Fackel löschen','Lösche die Flamme. Die restliche Brenndauer bleibt erhalten.',error)
      : torchAction(TORCH.light,'Fackel entzünden','3 m Licht und bis 6 m Halblicht. Eine frische Fackel brennt eine Stunde.',
          error || (spent && 'Die Fackel ist abgebrannt.')),
    torchAction(TORCH.strike,'Fackelschlag','1W4 Wucht + 1W4 Feuer. Bei einem Treffer besteht eine Chance von 10 %, dass das Ziel zwei Runden lang brennt.',cold,attackModifier),
    torchAction(TORCH.toss,'Fackel werfen','Wähle ein freies Feld in höchstens 9 m Entfernung. Dort brennt die Fackel weiter und kann aufgehoben werden.',
      cold || (fieldActive === false && 'Zum Werfen auf ein Feld braucht die Szene eine aktive Kampfkarte.')),
    torchAction(TORCH.pass,'Fackel zuwerfen','Nur nach Absprache und mit freier Hand bis 9 m. Andernfalls „Fackel werfen“ wählen.',cold)
  ];
}

export function checkTorchTarget(actor,target,options) {
  if (actor.selectedAction?.kind !== 'torch') return;
  const id = actor.profileActionId;
  const self = actor.characterId === target.characterId;
  if (self === [TORCH.pass,TORCH.strike].includes(id)) throw Error('Ungültiges Ziel für die Fackel.');
  if (id === TORCH.toss && !actor.fieldAim) throw Error('Wähle das Landefeld der Fackel auf der Kampfkarte.');
  if (id === TORCH.strike && !(actor.fieldContact ?? (options.distanceMeters == null || options.distanceMeters <= 1.5)))
    throw Error('Für einen Fackelschlag muss das Ziel im Nachbarfeld stehen.');
  if (id !== TORCH.pass) return;
  if (options.distanceMeters > TORCH_RANGE) throw Error('Die Figur ist zu weit entfernt, um die Fackel zu fangen.');
  if (target.currentHitPoints <= 0 || heldTorch(target.inventory) || torchHandError(target))
    throw Error('Die andere Figur braucht eine freie Hand und muss die Fackel fangen können.');
}
