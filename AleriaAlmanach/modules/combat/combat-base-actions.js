import { getDefaultActivationCosts } from './combat-action-economy.js';
import { createConditionUsage } from './combat-condition-usage.js';
import { combatActionArt } from './combat-action-art.js';
import { COMBAT_WAIT_ACTION } from './combat-wait-action.js';
import { availableMovement, DODGE_CONDITION } from './combat-movement.js';

// Derived at profile resolution. No training, inventory item or saved ability is required.
export const BASE_ACTION = Object.freeze({
  dash:'combat:dash', disengage:'combat:disengage', dodge:'combat:dodge',
  help:'combat:help', stabilize:'combat:stabilize', hide:'combat:hide'
});

function action(id, name, description, condition = null) {
  const image = combatActionArt(id);
  const help = [BASE_ACTION.help,BASE_ACTION.stabilize].includes(id);
  const range = help ? 'Berührung' : 'Selbst';
  const target = help ? 'target' : 'self';
  const effect = condition ? {
    type:'apply-condition', condition:{ name, description, statusKind:'buff', image,
      durationModel:{kind:'actor-comments',remainingActorComments:1}, ...condition }
  } : { type:'narrative', notes:description };
  return {
    id, sourceId:id, kind:'base', kindLabel:'Basis', name, image, range, description,
    weapon:{name,range,damageFormula:''}, formula:'', nonDamaging:true,
    activationType:'action', costs:getDefaultActivationCosts('action'), auraBypass:{allowed:false},
    effects:[{id, target, on:'always', ...effect}], attackModifier:0, damageModifier:0,
    resolutionMode:'automatic', segmentKinds:['combataction'], compatible:true, default:false
  };
}

export function combatBaseActions(profile) {
  const speed = availableMovement(profile);
  const mobile = entry => speed ? entry : {...entry, compatible:false, disabledReason:'Keine eigene Bewegung möglich.'};
  return [
    mobile(action(BASE_ACTION.dash,'Spurten',
      'Für diesen Beitrag erhältst du deine aktuelle Bewegungsweite einmal zusätzlich. Bei ' + speed + ' m sind das insgesamt ' + (2*speed) + ' m. Gelegenheitsangriffe bleiben möglich.')),
    mobile(action(BASE_ACTION.disengage,'Sicher lösen',
      'Deine Bewegung löst ab diesem Abschnitt bis zum Ende deines Beitrags keine Gelegenheitsangriffe aus. Fallen und Bodenwirkungen bleiben aktiv.')),
    mobile(action(BASE_ACTION.dodge,'Ausweichen',
      'Bis zum Ende deines nächsten Beitrags haben sichtbare Angreifer Nachteil gegen dich. Du hast Vorteil auf GES-Rettungen. Beides setzt Bewegungsfreiheit voraus.',
      {id:DODGE_CONDITION})),
    action(BASE_ACTION.help,'Helfen',
      'Unterstütze eine andere Figur deiner Seite auf einem Nachbarfeld. Ihr nächster Angriff hat Vorteil. Die Hilfe endet spätestens mit ihrem nächsten Beitrag.',
      {id:'base-help',name:'Unterstützt',...createConditionUsage({scope:'attack'},{attackRollMode:'advantage'})}),
    action(BASE_ACTION.stabilize,'Stabilisieren',
      'Verbinde eine benachbarte, bewusstlose Figur bei 0 TP. Stoppt Blutungen. Sie bleibt bis zur Heilung kampfunfähig.',
      {id:'base-stable',name:'Stabilisiert',endsOnHealing:true,durationModel:{kind:'combat'}}),
    action(BASE_ACTION.hide,'Verstecken',
      'Auf einem dunklen Feld verbirgst du dich. Licht, Halblicht, ein Angriff oder ein Zauber decken dich auf. Ohne Karte entscheidet die Spielleitung über Deckung und Entdeckung.'),
    COMBAT_WAIT_ACTION
  ];
}

// Runtime overlays can add a slow, grant steps, revive or immobilise an actor.
// The action chooser and the selected bubble must show the same current speed.
export function refreshMovementActions(before, current) {
  if (!before.actions?.some(a => a.kind === 'base') || availableMovement(before) === availableMovement(current)) return current;
  const mobile = new Map(combatBaseActions(current)
    .filter(a => [BASE_ACTION.dash, BASE_ACTION.disengage, BASE_ACTION.dodge].includes(a.id))
    .map(a => [a.id,a]));
  return { ...current, actions: current.actions.map(a => mobile.get(a.id) || a),
    selectedAction: mobile.get(current.selectedAction?.id) || current.selectedAction };
}

export function checkBaseTarget(actor, target, encounter, distance) {
  if (actor.selectedAction?.kind !== 'base') return;
  const id = actor.profileActionId;
  if ([BASE_ACTION.dash,BASE_ACTION.disengage,BASE_ACTION.dodge].includes(id) && !availableMovement(actor))
    throw Error('Keine eigene Bewegung möglich.');
  const self = actor.characterId === target.characterId;
  if (actor.selectedAction.id === BASE_ACTION.stabilize) {
    if (self || target.currentHitPoints !== 0 || target.combat?.canActAtZeroHitPoints ||
        (target.temporaryConditions || []).some(c=>c.sourceConditionId==='base-stable' && c.active!==false))
      throw Error('Wähle eine noch nicht stabilisierte, kampfunfähige Figur bei 0 TP.');
    if (!(actor.fieldContact ?? (distance == null || distance <= 1.5)))
      throw Error('Zum Stabilisieren muss die Figur auf einem Nachbarfeld liegen.');
    return;
  }
  if (actor.selectedAction.id !== BASE_ACTION.help) {
    if (!self) throw Error('Diese Handlung gilt für die eigene Figur.');
    return;
  }
  if (!(actor.fieldContact ?? (distance == null || distance <= 1.5)))
    throw Error('Zum Helfen muss die andere Figur auf einem Nachbarfeld stehen.');
  const side = id => encounter?.participants?.get(id)?.partyId;
  if (self || (side(actor.characterId) && side(target.characterId) && side(actor.characterId) !== side(target.characterId)))
    throw Error('Wähle für Helfen eine andere Figur deiner Seite.');
}
