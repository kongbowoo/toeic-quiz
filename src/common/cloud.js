// #ifdef H5
import { API_BASE, PUBLISHABLE_KEY, SESSION_KEY, TABLE } from './cloud-config.js';

function loadSession() {
  try { const s = JSON.parse(sessionStorage.getItem(SESSION_KEY)); return s?.user?.id && s.access_token ? s : null; } catch { return null; }
}
function saveSession(s) {
  if (!s?.access_token || !s.user?.id || !s.refresh_token) throw new Error('登录响应不完整');
  const expiry = s.expires_at || Math.floor(Date.now()/1000) + Number(s.expires_in || 3600);
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({...s, expires_at: expiry}));
}
let refreshing;
async function request(path, {method='GET', body, token, headers={}} = {}) {
  const response = await fetch(API_BASE + path, {
    method, headers: {apikey:PUBLISHABLE_KEY, 'Content-Type':'application/json', ...(token ? {Authorization:'Bearer '+token}:{}), ...headers},
    ...(body !== undefined ? {body:JSON.stringify(body)} : {}),
    cache:'no-store'
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const e = new Error(data?.msg || data?.message || data?.error_description || '请求失败 ('+response.status+')');
    e.status = response.status; throw e;
  }
  return data;
}
export function currentUser() {
  const s=loadSession(); return s ? {id:s.user.id, username:s.user.email || '用户'} : null;
}
export function getToken() { return loadSession()?.access_token || ''; }
export async function register(email,password) {
  const data=await request('/auth/v1/signup',{method:'POST',body:{email,password}});
  if (!data?.access_token) return {needsConfirmation:true};
  saveSession(data); return data;
}
export async function signIn(email,password) {
  const data=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});
  saveSession(data); return data;
}
async function accessToken(uid) {
  const s=loadSession();
  if (!s || s.user.id!==uid) throw new Error('请重新登录');
  if (s.expires_at > Date.now()/1000+60) return s.access_token;
  if (!refreshing) refreshing=(async()=>{
    const data=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.refresh_token}});
    if (currentUser()?.id!==uid || data?.user?.id!==uid) throw new Error('登录状态已变化');
    saveSession(data); return data.access_token;
  })().finally(()=>{refreshing=null;});
  return refreshing;
}
export async function signOut() {
  const token=getToken();
  try { if(token) await request('/auth/v1/logout?scope=local',{method:'POST',token}); }
  finally {sessionStorage.removeItem(SESSION_KEY);}
}
export async function pullProgress(uid) {
  const token=await accessToken(uid);
  return request('/rest/v1/'+TABLE+'?select=state_key,payload,revision&user_id=eq.'+encodeURIComponent(uid),{token});
}
export async function pushProgress(uid,key,payload,revision) {
  const token=await accessToken(uid);
  const path='/rest/v1/'+TABLE;
  const headers={Prefer:'return=representation'};
  try {
    const rows=revision===0
      ? await request(path,{method:'POST',token,headers,body:{user_id:uid,state_key:key,payload:{value:payload},revision:1}})
      : await request(path+'?user_id=eq.'+encodeURIComponent(uid)+'&state_key=eq.'+encodeURIComponent(key)+'&revision=eq.'+revision,
          {method:'PATCH',token,headers,body:{payload:{value:payload},revision:revision+1}});
    return Array.isArray(rows) && rows.length===1;
  } catch(e) {if(e.status===409) return false; throw e;}
}
// #endif
