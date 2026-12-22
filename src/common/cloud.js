// H5 云端账号与进度接口（小程序端不走此文件）
// #ifdef H5
import { API_BASE, TOKEN_KEY, USER_KEY } from './cloud-config.js';

async function request(action, payload = {}) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...payload }),
  });
  let data;
  try { data = await res.json(); } catch { throw new Error('服务响应异常'); }
  if (!data.ok) throw new Error(data.error || '请求失败');
  return data;
}

export function getToken() {
  try { return uni.getStorageSync(TOKEN_KEY) || ''; } catch { return ''; }
}
export function currentUser() {
  try {
    const raw = uni.getStorageSync(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function saveSession(data) {
  uni.setStorageSync(TOKEN_KEY, data.token);
  uni.setStorageSync(USER_KEY, JSON.stringify({ username: data.username }));
}
export async function register(username, password) {
  const data = await request('register', { username, password });
  saveSession(data);
  return data;
}
export async function signIn(username, password) {
  const data = await request('login', { username, password });
  saveSession(data);
  return data;
}
export function signOut() {
  uni.removeStorageSync(TOKEN_KEY);
  uni.removeStorageSync(USER_KEY);
}
export async function pullProgress() {
  if (!getToken()) return null;
  const data = await request('getProgress', { token: getToken() });
  return data.data;
}
export async function pushProgress(progress) {
  if (!getToken()) return;
  await request('setProgress', { token: getToken(), data: progress });
}
// #endif
