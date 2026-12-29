import {escapeCombatHtml as esc} from '../combat/ui/combat-presentation-markup.js';
import {nearbyFixtures,fixtureLabel,canLoot} from './field-fixtures.js';
import {positionLabel} from './field-geometry.js';
import {fogModes} from './field-fog.js';
import {refreshFieldScene} from './field-scene-refresh.js';

async function send(entryId,action,data){
  if(entryId!==globalThis.getCurrentCommentThreadId?.())throw Error('Die Szene hat gewechselt.');
  const backend=await globalThis.getCommentBackend?.({timeoutMs:1500});
  if(!backend?.sceneElements||backend._localFallback)throw Error('Keine Verbindung zur Sitzung.');
  return backend.sceneElements({entryId,action,...data});
}
export async function mayOpenDirectorView(threadId,map){
  if(!globalThis._fbAuth?.getAccess?.()?.canModerate)return false;
  try{
    const state=await send(threadId,'fieldSession',{mode:'status'});
    if(threadId!==globalThis.getCurrentCommentThreadId?.())return false;
    if(state.allowed)return true;
    sessionDialog(threadId,map);
  }catch(error){globalThis.showAppStatus?.(error.message,'error')}
  return false;
}
export async function useObject(threadId,revision,id,actorId='',from='',carrier=''){
  const result=await send(threadId,'fixture',{revision,id,actorId,from,carrier,operationId:crypto.randomUUID()});
  if(actorId && result.id) await refreshFieldScene(threadId,result.id);
  else if(threadId===globalThis.getCurrentCommentThreadId?.())await globalThis.loadCommentsIntoPage?.(threadId,true,{page:'last'});
  return result;
}
const command=(op,label)=>'<button type="button" data-session-op="'+op+'">'+label+'</button>';
export function sessionDialog(threadId,map){
  const root=document.createElement('dialog');
  root.className='bf-director';root.setAttribute('aria-label','Spielleitung');
  root.innerHTML='<header><h2>Spielleitung</h2>'+command('exit','Schließen')+'</header><div data-panel></div><p role="status"></p>';
  const content=root.querySelector('[data-panel]'),notice=root.querySelector('[role=status]');
  document.body.append(root);root.addEventListener('close',()=>root.remove(),{once:true});root.showModal();
  const api=(mode,values={})=>send(threadId,'fieldSession',{mode,...values});
  async function render(){
    const state=await api('status');
    const events=state.allowed?(await send(threadId,'list',{})).elements.filter(e=>e.state==='armed'||e.state==='disabled'):[];
    const eventButtons=events.map(e=>{
      const op=(key,label)=>'<button type="button" data-session-op="'+key+'" data-event="'+esc(e.id)+'" data-rev="'+e.revision+'">'+label+'</button>';
      return '<div><b>'+esc(e.title)+'</b> '+(e.pending?' · Wartet auf Freigabe':'')+
        (e.state==='disabled'?op('arm','Aktivieren'):op('disable','Deaktivieren'))+
        (e.approval?op('release',e.pending?'Jetzt freigeben':'Automatisch'):op('hold','Freigabe verlangen'))+'</div>';
    }).join('');
    content.innerHTML='<p>Sitzung · '+esc(threadId)+'</p>'+
      (!state.locked?'<p>Aktuell gelten die normalen Rollen. Mit Code können nur freigeschaltete Moderatoren die Kampfliste, Karte und vorbereitete Ereignisse verwalten.</p>'+command('create','Sitzung mit Code schützen'):
        state.allowed?'<p>Spielleitung freigegeben · bis zu 8 Stunden</p><label>Private Notizen<textarea rows="5" maxlength="32000">'+esc(state.notes)+'</textarea></label>'+command('notes','Notizen sichern')+command('lock','Zugang sperren'):
        '<label>Sitzungscode<input type="password" autocomplete="off"></label>'+command('unlock','Freischalten'))+
      (state.owner?command('rotate','Neuen Code erzeugen'):'')+
      (eventButtons?'<h3>Ereignisse und Herausforderungen</h3><div class="bf-object-list">'+eventButtons+'</div>':'')+
      (state.allowed&&map?.enabled?'<h3>Objekte steuern</h3><div class="bf-object-list">'+(map.fixtures||[]).map(o=>command('fixture-'+o.id,positionLabel(map,o)+' · '+esc(fixtureLabel(o)))).join('')+'</div>'+
        '<label>Quellsitzung einer verbundenen Ebene<input type="text" data-from placeholder="Sitzungskennung"></label>'+command('receive','Offene Schaltungen übernehmen')+
        (map.tokens.length?'<label>Nach dem Kartenwechsel im Modul<select data-carrier>'+map.tokens.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('')+'</select></label>'+command('torch','Handfackel mit Restzeit übernehmen'):''):'');
  }
  let busy=false;
  root.addEventListener('click',async e=>{
    const op=e.target.closest('button')?.dataset.sessionOp;
    if(op==='exit')return root.close();
    if(!op||busy)return;
    busy=true;notice.textContent='';
    try{
      const button=e.target.closest('button');
      if(button.dataset.event){
        await send(threadId,op,{id:button.dataset.event,expectedRevision:Number(button.dataset.rev)});
        await globalThis.loadCommentsIntoPage?.(threadId,true,{page:'last'});await render();return;
      }
      const linked=op==='receive'||op==='torch';
      if(linked||op.startsWith('fixture-')){
        const from=linked?content.querySelector('[data-from]').value.trim():'';
        if(linked&&!from)throw Error('Gib die Kennung der Quellsitzung an.');
        const result=await useObject(threadId,map.revision,linked?'':op.slice(8),'',from,op==='torch'?content.querySelector('[data-carrier]').value:'');
        content.textContent=result.text;return;
      }
      const result=await api(op,{notes:content.querySelector('textarea')?.value||'',code:content.querySelector('input[type=password]')?.value||''});
      await render();
      notice.textContent=result.code?'Jetzt sicher aufbewahren. Der Code wird nur einmal angezeigt. '+result.code:result.saved?'Privat gespeichert.':'';
    }catch(error){notice.textContent=error.message}finally{busy=false}
  });
  render().catch(error=>notice.textContent=error.message);
}
export function fixturePanel(map,ctx){
  if(ctx.edit)return '<label>Sichtmodus<select data-fog>'+Object.entries(fogModes).map(([v,label])=>'<option value="'+v+'" '+((map.fog||'open')===v?'selected':'')+'>'+label+'</option>').join('')+'</select></label>';
  if(!ctx.viewer)return '';
  const objects=nearbyFixtures(map,ctx.viewer,ctx.vision);
  if(!objects?.length)return '';
  return '<h4>Interagieren</h4>'+objects.map(o=>'<button type="button" data-fixture="'+o.id+'" '+(o.on&&['event','trap'].includes(o.kind)?'disabled':'')+'>'+positionLabel(map,o)+' · '+esc(fixtureLabel(o))+'</button>').join('');
}
export const discoveredLoot=(map,vision)=>map.loot.filter(p=>canLoot(map,p)&&vision.find(p));
