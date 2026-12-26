import { API_BASE, PUBLISHABLE_KEY, SESSION_KEY, TABLE, USERNAME_DOMAIN } from './cloud-config.js';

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
    const code = data?.error_code || data?.code || data?.error;
    const e = new Error(authErrorMessage(code, data?.msg || data?.message || data?.error_description, response.status));
    e.status = response.status; e.code = code; throw e;
  }
  return data;
}
export function currentUser() {
  const s=loadSession(); return s ? {id:s.user.id, username:displayUsername(s.user.email)} : null;
}
export function getToken() { return loadSession()?.access_token || ''; }
// Supabase Auth uses an internal email-shaped ID. The reserved domain cannot receive mail.
export function normalizeUsername(value) {
  const name=String(value ?? '').trim().toLowerCase();
  if (!/^[a-z0-9_]{3,32}$/.test(name)) throw new Error('用户名需为 3–32 位字母、数字或下划线');
  return name;
}
export function usernameIdentifier(value) {
  return normalizeUsername(value)+'@'+USERNAME_DOMAIN;
}
export function displayUsername(email) {
  const value=String(email || '');
  return value.endsWith('@'+USERNAME_DOMAIN) ? value.slice(0,-USERNAME_DOMAIN.length-1) : (value || '用户');
}
export async function register(username,password) {
  if (typeof password!=='string' || password.length<8) throw new Error('注册密码至少需要 8 位');
  const data=await request('/auth/v1/signup',{method:'POST',body:{email:usernameIdentifier(username),password}});
  if (!data?.access_token) throw new Error('注册未返回登录会话，请联系管理员检查免邮箱确认配置');
  saveSession(data); return data;
}
export async function signIn(username,password) {
  const data=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:usernameIdentifier(username),password}});
  saveSession(data); return data;
}
async function accessToken(uid) {
  const s=loadSession();
  if (!s || s.user.id!==uid) throw new Error('请重新登录');
  if (s.expires_at > Date.now()/1000+60) return s.access_token;
  if (!refreshing) refreshing=(async()=>{
    const data=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.refresh_token}});
    if (loadSession()?.refresh_token!==s.refresh_token || currentUser()?.id!==uid || data?.user?.id!==uid) throw new Error('登录状态已变化');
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

export function authErrorMessage(code, fallback, status) {
  const messages = {
    email_address_invalid: '账号标识被认证服务拒绝，请联系管理员。',
    email_address_not_authorized: '账号注册配置异常，请联系管理员。',
    email_not_confirmed: '账号尚未激活，请联系管理员。',
    signup_disabled: '注册暂未开放，请联系管理员。',
    email_provider_disabled: '账号注册暂未开放，请联系管理员。',
    invalid_credentials: '用户名或密码错误，请检查后重试。',
    weak_password: '密码强度不足，请使用至少 8 位且较复杂的密码。',
    user_already_exists: '该用户名已注册，请登录或更换用户名。',
    over_email_send_rate_limit: '请求过于频繁，请稍后再试。',
    over_request_rate_limit: '请求过于频繁，请稍后再试。',
    unexpected_failure: '服务暂时无法处理请求，请稍后重试或联系管理员。'
  };
  if (code && Object.hasOwn(messages, code)) return messages[code];
  if (status === 429) return '请求过于频繁，请稍后再试。';
  return fallback || '请求失败 ('+status+')';
}
