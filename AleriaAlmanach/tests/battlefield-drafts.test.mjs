import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source=file=>readFile(new URL('../modules/comments/comments-'+file+'.js', import.meta.url),'utf8');
const draft=()=>({text:'',name:'',title:'',segments:[{kind:'speech',text:''}]});
const order={revision:'scene-1',actorId:'a',path:[{x:2,y:3}]};

test('a stopped route saves only deferred prose under a fresh draft ID, even with empty bubbles or a full store', async()=>{
  for (const full of [false,true]) {
    let click, loaded;
    const stored = new Map(), statuses = [];
    const context = vm.createContext({
      window:{addEventListener(){}}, crypto,
      document:{getElementById:id=>id==='cf-draft-library'?{addEventListener:(name,fn)=>{click=fn}}:null},
      localStorage:{getItem:key=>stored.get(key),setItem(key,value){if(full) throw Error('full');stored.set(key,value);}},
      _commentSubmitInFlight:false,_commentInsertAfterId:null,isCommentFormActorsReady:()=>true,
      _commentSegments:[{id:'move'},{id:'empty'},{id:'hit'}],getCurrentCommentThread:()=>null,
      getCurrentCommentThreadId:()=>'scene',getAvailableCommentCharacterById:()=>({name:'Anna'}),
      syncCommentSegmentsToLegacyText(){},openCommentForm:options=>{loaded=options.draft;return true},
      showAppStatus:s=>statuses.push(s)
    });
    vm.runInContext(await source('draft'),context);
    context.getCommentDraftPayload=()=>({...draft(),draftId:'old',selectedCharId:'a',segments:[
      {text:'Bereits veröffentlicht.'},{text:''},{text:'Schwertstoß',kind:'combataction',actorId:'a',mechanicMode:'combat',
        combatTargetId:'b',combatPaymentConfirmed:true,battlefieldOrder:order}]});
    vm.runInContext(await source('draft-library'),context);
    vm.runInContext("commentDraftLibrary.captureContinuation([{clientSegmentId:'move'},{clientSegmentId:'hit'}],'scene')([1,2])",context);
    assert.equal(stored.size,full?0:1);
    assert.match(statuses[0], full ? /nur in diesem Tab/ : /Gespeicherte Entwürfe/);
    if (full) continue;
    const entry=JSON.parse([...stored.values()][0]);
    context.getCommentDraftPayload=()=>draft();
    await click({target:{closest:()=>({dataset:{action:'load-saved-comment-draft',draftId:entry.id}})}});
    assert.notEqual(loaded.draftId,'old');
    assert.equal(loaded.selectedCharId,'a');
    assert.equal(loaded.text,'Schwertstoß');
    assert.deepEqual(structuredClone(loaded.segments),[{kind:'combataction',text:'Schwertstoß',actorId:'a',mechanicMode:'normal'}]);
  }
});

test('a map-only plan is draft content and survives loading only in the same scene', async()=>{
  const entry={id:'one',threadId:'here',savedAt:1,draft:draft()};
  const empty=draft();
  entry.draft.segments[0].battlefieldOrder=order;
  let thread='here',loaded,click;
  const context=vm.createContext({
    window:{addEventListener(){}},
    document:{getElementById:id=>id==='cf-draft-library'?{addEventListener:(name,fn)=>{click=fn}}:null},
    localStorage:{getItem:()=>JSON.stringify(entry)},
    _commentSubmitInFlight:false,_commentInsertAfterId:null,isCommentFormActorsReady:()=>true,
    getCurrentCommentThreadId:()=>thread,syncCommentSegmentsToLegacyText(){},
    openCommentForm:options=>{loaded=options.draft;return true}
  });
  vm.runInContext(await source('draft'),context);
  context.getCommentDraftPayload=()=>empty;
  vm.runInContext(await source('draft-library'),context);
  assert.equal(context.commentDraftHasContent(empty),false);
  assert.equal(context.commentDraftHasContent(entry.draft),true);
  const event={target:{closest:()=>({dataset:{action:'load-saved-comment-draft',draftId:'one'}})}};
  await click(event);
  assert.deepEqual(structuredClone(loaded.segments[0].battlefieldOrder),order);
  thread='other';
  await click(event);
  assert.ok(!loaded.segments[0].battlefieldOrder);
});

test('a second empty bubble cannot silently discard the route while posting the first', async()=>{
  const error={style:{}};
  let focused=false;
  const context=vm.createContext({
    document:{getElementById:id=>id==='cf-error'?error:{focus(){focused=true}}},
    _commentMode:'character',_commentInsertAfterId:null,
    _commentSegments:[{text:'Los!'},{text:'',battlefieldOrder:order}],
    syncCommentSegmentsToLegacyText(){},buildCommentSegmentsForSave:()=>[{text:'Los!'}],
    getCurrentCommentThreadId:()=>'here',commentSegmentHasContent:s=>!!s.text,getCommentSegmentTextareaId:()=>'second'
  });
  vm.runInContext(await source('submit'),context);
  await context.submitComment();
  assert.match(error.textContent,/Blase 2.*Kartenplan/);
  assert.ok(focused);
});

test('a plan belongs to one actor and cannot become a narrator action', async()=>{
  const segment={id:'one',actorId:'a',kind:'speech',battlefieldOrder:order};
  const context=vm.createContext({
    _commentSegments:[segment],_commentMode:'character',
    window:{AleriaCommentSceneCast:{getActor:id=>({id})}},
    updateCommentFormPreview(){},persistCommentDraft(){},
    getAllowedCommentSegmentKinds:()=>['action','speech'],
    isCommentSegmentKindAllowedForMechanicMode:()=>true,normalizeCommentKind:kind=>kind
  });
  vm.runInContext(await source('segments'),context);
  context.renderCommentSegmentList=()=>{};
  context.setCommentSegmentActor('one','b');
  assert.equal(segment.battlefieldOrder,undefined);
  Object.assign(segment,{battlefieldOrder:{...order,actorId:'b'},sceneItemId:'ring',inventorySource:'scene'});
  context.setCommentSegmentKind('one','action');
  assert.equal(segment.battlefieldOrder,undefined);
  assert.equal(segment.sceneItemId,'');
});
