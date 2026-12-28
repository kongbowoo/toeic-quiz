// Pure deterministic three-way merge; null is a tombstone.
export const STATE_KEYS = ['toeic.records','toeic.wrong','toeic.history','toeic.progress.answers','toeic.words','toeic.words.quiz','toeic.progress.practice','toeic.progress.exam','toeic.progress.words'];
const array = v => Array.isArray(v) ? v : [];
const object = v => v && typeof v==='object' && !Array.isArray(v) ? v : {};
// Stable key ordering makes retries idempotent even after JSONB reorders keys.
export function stable(v) {
  if (Array.isArray(v)) return '['+v.map(stable).join(',')+']';
  if (v && typeof v==='object') return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
  return JSON.stringify(v);
}
export const equal = (a,b) => stable(a)===stable(b);
export function mergeState(key,base,local,remote) {
  if (equal(local,base)) return remote;
  if (equal(remote,base) || equal(local,remote)) return local;
  if (['toeic.records','toeic.history','toeic.words.quiz'].includes(key)) {
    return Array.from(new Map([...array(remote),...array(local)].map(v=>[stable(v),v])).values()).sort((a,b)=>(a.ts||0)-(b.ts||0));
  }
  if(key==='toeic.wrong') {
    const b=new Set(array(base)), l=new Set(array(local)), r=new Set(array(remote));
    for(const id of b) if(!l.has(id)) r.delete(id);
    for(const id of l) if(!b.has(id)) r.add(id);
    return [...r].sort();
  }
  if(key==='toeic.progress.answers') {
    const b=object(base), out={...object(remote)};
    for(const [id,value] of Object.entries(object(local))) {
      if(equal(value,b[id])) continue;
      if(!out[id] || Number(value?.ts||0)>=Number(out[id]?.ts||0)) out[id]=value;
    }
    return out;
  }
  if(key==='toeic.words') {
    const out={...object(remote)};
    for(const [id,value] of Object.entries(object(local))) {
      if(equal(value,object(base)[id])) continue;
      if(!out[id] || Number(value?.ts||0)>=Number(out[id]?.ts||0)) out[id]=value;
    }
    return out;
  }
  // In-progress sessions: the active local edit wins over the last shared snapshot.
  return local;
}
