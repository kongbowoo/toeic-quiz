// H5 本地进度 <-> 云端同步：本地变更防抖推送；登录后拉取覆盖本地。
// #ifdef H5
import { getToken, pullProgress, pushProgress } from './cloud.js';

const STORAGE_KEYS = {
  records: 'toeic.records',
  wrong: 'toeic.wrong',
  history: 'toeic.history',
  practice: 'toeic.progress.practice',
  exam: 'toeic.progress.exam',
  words: 'toeic.words',
  wordsQuiz: 'toeic.words.quiz',
};
const PUSH_DELAY = 1500;
let pushTimer = null;
let pushing = false;
let pending = false;

function readLocal() {
  const data = {};
  for (const [name, key] of Object.entries(STORAGE_KEYS)) {
    let raw;
    try { raw = uni.getStorageSync(key); } catch { continue; }
    if (raw === '' || raw === null || raw === undefined) continue;
    try { data[name] = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { /* ignore */ }
  }
  return data;
}

async function flush() {
  if (!getToken()) return;
  if (pushing) { pending = true; return; }
  pushing = true;
  try {
    await pushProgress(readLocal());
  } catch (e) {
    console.warn('[sync] 进度上传失败', e);
  } finally {
    pushing = false;
    if (pending) { pending = false; scheduleSync(); }
  }
}

export function scheduleSync() {
  if (!getToken()) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { pushTimer = null; flush(); }, PUSH_DELAY);
}

export async function pullAndApply() {
  if (!getToken()) return;
  const data = await pullProgress();
  if (!data || typeof data !== 'object') return;
  for (const [name, key] of Object.entries(STORAGE_KEYS)) {
    if (!Object.prototype.hasOwnProperty.call(data, name)) continue;
    try {
      if (data[name] === null) uni.removeStorageSync(key);
      else uni.setStorageSync(key, JSON.stringify(data[name]));
    } catch { /* ignore */ }
  }
}
// #endif
