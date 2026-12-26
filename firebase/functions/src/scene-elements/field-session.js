import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {HttpsError} from 'firebase-functions/v2/https';
import {isDirector} from '../generated/battlefield/field-state.js';

const hash=value=>createHash('sha256').update(value).digest('hex');
const denied=()=>{throw new HttpsError('permission-denied','Für diese Sitzung ist ein gültiger Spielleitungscode erforderlich.')};
const keyFor=(db,entryId)=>db.collection('field_sessions').doc(hash(entryId));
const grants=(db,entryId,uid)=>db.collection('field_directors').doc(hash(entryId+'\0'+uid));
const lifetime=8*3600*1000;
const director=auth=>isDirector(auth?.token?.aleriaRole);

// A session code narrows existing moderator rights. Knowing the code never grants a player a role.
// Both collections are inaccessible to browser clients under the catch-all deny rule.
export async function hasSessionCode(db,tx,entryId){
  return (await tx.get(keyFor(db,entryId))).exists;
}
export async function sessionAccess(db,tx,entryId,auth,now=Date.now(),required=false){
  if(!entryId.includes('::session:'))return director(auth);
  const lock=await tx.get(keyFor(db,entryId));
  if(!lock.exists)return director(auth);
  const permission=director(auth)&&await tx.get(grants(db,entryId,auth.uid));
  const ok=!!permission?.exists&&permission.data().expires>now&&permission.data().generation===lock.data().generation;
  if(required&&!ok)denied();
  return ok;
}
export async function manageSession(db,entryId,auth,input,now){
  if(!director(auth)||!entryId.includes('::session:'))denied();
  const key=keyFor(db,entryId),grant=grants(db,entryId,auth.uid);
  return db.runTransaction(async tx=>{
    const ref=await tx.get(key),lock=ref.data();
    const owner=lock?.owner===auth.uid;
    if(input.mode==='status'){
      const allowed=await sessionAccess(db,tx,entryId,auth,now);
      return {locked:ref.exists,owner,allowed,...(allowed?{notes:lock?.notes||''}:{})};
    }
    if(input.mode==='create'||input.mode==='rotate'){
      if(input.mode==='create'?ref.exists:!owner)denied();
      const code=randomBytes(16).toString('hex').match(/.{4}/g).join('-');
      const generation=randomBytes(16).toString('hex');
      tx.set(key,{entryId,owner:auth.uid,digest:hash(code),generation,notes:lock?.notes||''});
      tx.set(grant,{expires:now+lifetime,generation});
      return {code};
    }
    if(!lock)denied();
    if(input.mode==='lock'){tx.set(grant,{expires:0,generation:''});return {locked:true}}
    if(input.mode==='unlock'){
      const given=hash(String(input.code||'').trim().toLowerCase());
      if(!timingSafeEqual(Buffer.from(given),Buffer.from(lock.digest)))denied();
      tx.set(grant,{expires:now+lifetime,generation:lock.generation});
      return {allowed:true};
    }
    if(input.mode==='notes'){
      await sessionAccess(db,tx,entryId,auth,now,true);
      if(typeof input.notes!=='string'||input.notes.length>32000)throw new HttpsError('invalid-argument','Notiz zu lang.');
      tx.set(key,{...lock,notes:input.notes});
      return {saved:true};
    }
    denied();
  });
}
