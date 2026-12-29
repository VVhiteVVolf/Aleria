import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { fieldPins } from './field-elements.js';
import {canLoot,fixtureLabel,nearbyFixtures} from './field-fixtures.js';
import {canPullLoot} from './field-pickup.js';
import {personalSight} from './field-fog.js';
import { objectAt, positionLabel } from './field-geometry.js';
import { itemName } from './field-board.js';
import { markerReach } from './field-triggers.js';
import { lootMotif, markerArt, objectIcon } from './field-marker-art.js';

// Loot is resolved inside the contribution, while investigations open immediately
// against the last committed position. Keep the two checks deliberately separate.
export function nearbyInteractions({ history, actorId, items, encounter, current, map,profile }) {
  if (!map?.enabled) return '';
  const row=(p,action,art,title,id,pull=false)=>{
    const immediate = action === 'inspect';
    const error=!pull && markerReach(immediate ? current : map,actorId,p,encounter);
    const pending = immediate && error && !markerReach(map,actorId,p,encounter);
    return `<button type="button" class="bf-place" data-nearby-${action}="${esc(id)}"${pull?' data-telekinesis':''}
      ${error?'disabled title="'+esc(error)+'"':''}>${art}<span>${esc(title)}</span>
      <small>${positionLabel(map,p)}${pending?' · Bewegung zuerst eintragen':error?' · Außer Reichweite':''}</small></button>`;
  };
  const view=personalSight(current||map,actorId,profile);
  const finds=map.loot.filter(p=>canLoot(map,p)&&view.find(p)).flatMap(p=>{
    const item=items.get(p.id);
    if (!item?.available) return [];
    const pull=markerReach(map,actorId,p,encounter) && canPullLoot(map,profile,p,item.item);
    return row(p,'loot',markerArt(lootMotif(objectAt(map,p),item)),
      itemName(item)+(pull?' · Telekinese · 1 Aktion':' aufheben'),p.id,pull);
  });
  const places=fieldPins(history,current).filter(p=>view.find(p)).map(p=>row(p,'inspect',p.icon,p.title,p.id));
  const actions=nearbyFixtures(current||map,actorId,view).map(o=>
    '<button type="button" class="bf-place" data-nearby-fixture="'+esc(o.id)+'" data-revision="'+esc((current||map).revision)+'">'+
    objectIcon(o)+'<span>'+esc(fixtureLabel(o))+'</span><small>'+positionLabel(map,o)+' · Sofort ausführen</small></button>');
  if (!finds.length && !places.length&&!actions.length) return '';
  return '<div class="bf-nearby"><strong>Auf der Karte</strong>'+actions.join('')+finds.join('')+places.join('')+'</div>';
}
