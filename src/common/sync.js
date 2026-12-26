// #ifdef H5
import { currentUser, pullProgress, pushProgress } from './cloud.js';
import { STATE_KEYS, equal, mergeState } from './sync-merge.js';
const namespace = (uid,key) => uid ? 'toeic.account.'+uid+'.'+key : key;
const uidNow = () => currentUser()?.id || '';
const metaKey = uid => namespace(uid,'sync.meta.v2');
const read = key => {
  const v=uni.getStorageSync(key);
  if(v==='' || v===null || v===undefined) return null;
  try {return typeof v==='string'?JSON.parse(v):v;} catch {return null;}
};
const write = (key,value) => value===null ? uni.removeStorageSync(key) : uni.setStorageSync(key,JSON.stringify(value));
export const accountStorage = {
  getStorageSync(key) {return uni.getStorageSync(namespace(uidNow(),key));},
  setStorageSync(key,value) {uni.setStorageSync(namespace(uidNow(),key),value);},
  removeStorageSync(key) {uni.removeStorageSync(namespace(uidNow(),key));}
};
const getMeta = uid => read(metaKey(uid)) || {};
function mark(uid,key,entry) {
  const meta=getMeta(uid);
  meta[key]=entry;
  write(metaKey(uid),meta);
}
export function markLocalChange(key) {
  const uid=uidNow();
  if(!uid || !STATE_KEYS.includes(key)) return false;
  const old=getMeta(uid)[key] || {};
  mark(uid,key,{...old,dirty:true});
  return true;
}
let timer, active;
export function scheduleSync() {
  if(!uidNow()) return;
  clearTimeout(timer);
  timer=setTimeout(()=>pullAndApply().catch(()=>{}),1500);
}
export function resumePendingSync() {if(uidNow()) scheduleSync();}
function guard(uid) {if(uidNow()!==uid) throw new Error('登录状态已经变化');}

async function sync(uid) {
  for(let attempt=0;attempt<5;attempt++){
    guard(uid);
    const rows=await pullProgress(uid);
    guard(uid);
    const remote=new Map((rows||[]).map(row=>[row.state_key,row]));
    let retry=false;
    for(const key of STATE_KEYS){
      guard(uid);
      const storageKey=namespace(uid,key);
      const meta=getMeta(uid)[key] || {};
      const local=read(storageKey), row=remote.get(key);
      const cloud=row?.payload?.value ?? null;
      if(!meta.dirty){
        if(row) write(storageKey,cloud);
        mark(uid,key,{base:cloud,dirty:false});
        continue;
      }
      const merged=mergeState(key,meta.base??null,local,cloud);
      if(!equal(merged,cloud)){
        const ok=await pushProgress(uid,key,merged,row?.revision||0);
        guard(uid);
        if(!ok){retry=true;continue;}
      }
      const latest=read(storageKey);
      if(!equal(latest,local)){
        const newer=mergeState(key,local,latest,merged);
        write(storageKey,newer);
        mark(uid,key,{base:merged,dirty:true});
        retry=true;
      } else {
        write(storageKey,merged);
        mark(uid,key,{base:merged,dirty:false});
      }
    }
    if(!retry && !Object.values(getMeta(uid)).some(v=>v.dirty)) return true;
  }
  throw new Error('同步冲突尚未解决，稍后重试');
}
export async function pullAndApply(){
  const uid=uidNow();
  if(!uid) return false;
  if(active){
    if(active.uid===uid) return active.promise;
    try {await active.promise;}catch{}
    guard(uid);
  }
  const task={uid,promise:null};
  task.promise=sync(uid).finally(()=>{if(active===task)active=null;});
  active=task;
  return task.promise;
}
export function hasGuestProgress(){return STATE_KEYS.some(key=>read(key)!==null);}
export function importGuestProgress(){
  const uid=uidNow();
  if(!uid) return;
  for(const key of STATE_KEYS){
    const guest=read(key);
    if(guest===null)continue;
    const dest=namespace(uid,key),local=read(dest);
    const combined=mergeState(key,null,guest,local);
    write(dest,combined);
    markLocalChange(key);
  }
}
// #endif
