import {buildWorld} from './world.mjs';
import {courseFor,freeStart,charge} from './course.mjs';
import {defaults,models,weapons} from './options.mjs';
import {enemyRadius} from './range.mjs';
import {navigatorFor} from './navigation.mjs';
import {epsilon,length} from './clearance.mjs';

export function createTrial(map){
  const world=buildWorld(map),config={...defaults,...map.walkPreview};
  const guard=navigatorFor(world,enemyRadius);
  const state={world,config,tool:'path',light:true,skills:{},spent:0,pins:[],start:world.entry,
    history:[],showWalls:false,disengage:false,explore:false};
  let course;
  function refresh(hover){
    const pins=hover&&state.tool==='path'?[...state.pins,hover]:state.pins;
    state.plan=course.plan(state.start,pins);
    state.payment=charge(state.plan.cost,state.spent,config.speed,state.explore);
    const target=state.tool==='aim'?(hover||state.target):null;
    const {cone,radius}=weapons[config.weapon];
    const precise=config.mode!=='hex'&&!cone&&!radius&&state.enemy&&target&&length(target,state.enemy)<=enemyRadius?state.enemy:target;
    state.aim=target?course.aim(state.plan.points.at(-1),precise):null;
  }
  function update(origin=false){
    course=courseFor(map,world,config,state.enemy,state.skills);
    state.sentry=state.enemy&&course.snap(state.enemy);
    if(origin)state.start=freeStart(course,world.entry,world);
    refresh();
  }
  function reset(){
    Object.assign(state,{tool:'path',spent:0,pins:[],target:null,enemy:null,history:[],disengage:false});
    update(true);
  }
  function set(key,value){
    const hexChange=key==='mode'&&(value==='hex'||config.mode==='hex')&&value!==config.mode;
    if(key==='model'){
      config.model=value;
      config.diameter=models[value].diameter;
      config.speed=models[value].speed;
    }else if(key==='swimming'||key==='flying')state.skills[key]=value;
    else if(Object.hasOwn(defaults,key))config[key]=value;
    else state[key]=value;
    if(hexChange||['model','speed','diameter','explore','swimming','flying'].includes(key)){
      state.spent=0;state.history=[];
    }
    if(key==='weapon')state.target=null;
    if(key==='tool'||['light','showWalls','portrait','disengage','threat'].includes(key)){refresh();return}
    update();
  }
  function place(p){
    if(state.tool==='start'){
      if(!course.canStand(p))return 'Hier ist nicht genug Platz für die Figur.';
      Object.assign(state,{start:course.snap(p),pins:[],spent:0,history:[],target:null,tool:'path'});
    }else if(state.tool==='enemy'){
      const at=course.snap(p);
      const clear=course.canGuard?course.canGuard(at,state.start):
        guard.canStand(at)&&length(at,state.start)>=config.diameter/2+enemyRadius-epsilon;
      if(!clear)
        return 'Wähle für Gildas eine freie Stelle.';
      Object.assign(state,{enemy:at,tool:'path',target:null,history:[]});update();
    }else if(state.tool==='aim')state.target=p;
    else if(state.tool==='path'){
      refresh();
      const count=state.plan.pins.length;
      refresh(p);
      if(state.plan.error)return;
      if(state.plan.pins.length>count)state.pins.push(p);
    }
    refresh();
  }
  function step(){
    if(state.plan.error)return false;
    // Always recalculate the committed waypoints. A cursor preview is not a move.
    refresh();
    if(state.plan.error||!state.payment.ok||!state.plan.pins.length)return false;
    state.history.push({start:state.start,spent:state.spent});
    state.start=state.plan.points.at(-1);
    state.spent+=state.plan.cost;state.pins=[];state.target=null;state.tool='path';
    refresh();return true;
  }
  function action(key){
    if(key==='step')return step();
    if(key==='reset')return reset();
    if(key==='undo'){
      if(state.target)state.target=null;
      else if(state.pins.length)state.pins.pop();
      else if(state.history.length)Object.assign(state,state.history.pop());
    }
    if(key==='clear'){state.pins=[];state.target=null}
    if(key==='round'){state.history=[];state.spent=0;state.disengage=false}
    if(key==='remove'){state.enemy=null;state.target=null;state.history=[]}
    state.tool='path';update();
  }
  reset();
  return {state,refresh,place,set,action};
}
