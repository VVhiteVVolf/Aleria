import {sightFor} from './field-fog.js';
import {canLoot,nearbyFixtures} from './field-fixtures.js';
import {sameCell,tokenFor} from './field-geometry.js';
import {distance,isFree} from './field-hex.js';

// Only a confirmed observation on this level can identify a particular find.
// Older snapshots lacking the observer's senses still retain explored terrain.
export function rememberedTargets(history,map,id,targets){
  const unknown=new Set(targets.filter(target=>!target.visible));
  for(let i=history.length-1;i>=0&&unknown.size;i--){
    const comment=history[i];
    if(!comment.serverValidatedMechanics||comment.importedHistoricalMechanics)continue;
    const past=comment.battlefield;
    if(!past)continue;
    if(!past.enabled||past.background!==map.background||past.levelId!==map.levelId||
        past.cols!==map.cols||past.rows!==map.rows||!tokenFor(past,id))break;
    const sense=comment.fieldExploration?.participant?.actorId===id ? comment.fieldExploration.perception :
      comment.fieldFixture?.actorId===id ? comment.fieldFixture.perception : null;
    if(!['normal','night'].includes(sense))continue;
    const vision=sightFor({...past,fog:'personal'},id,sense);
    let nearby;
    for(const target of unknown){
      const match=p=>p.id===target.id&&sameCell(p,target.point)&&(!isFree(map)||distance(p,target.point,map)<1e-7);
      const seen=target.kind==='fixture' ? (nearby??=nearbyFixtures(past,id,vision)).some(p=>match(p)&&p.kind===target.point.kind)
        : target.kind==='loot' ? past.loot.some(p=>match(p)&&canLoot(past,p)&&vision.find(p))
          : i>=target.since&&vision.find(target.point);
      if(seen){
        target.remembered=true;
        unknown.delete(target);
      }
    }
  }
}

export function rememberedFinds(history,map,id){
  const targets=map.loot.map(point=>({kind:'loot',id:point.id,point}));
  rememberedTargets(history,map,id,targets);
  return new Set(targets.filter(t=>t.remembered).map(t=>t.id));
}
