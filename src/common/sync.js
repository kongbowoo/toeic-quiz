// H5 本地进度 <-> 云端同步：本地变更防抖推送；拉取时先推本地再按时间戳合并。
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
const KEY_TO_NAME = Object.fromEntries(Object.entries(STORAGE_KEYS).map(([name, key]) => [key, name]));
const META_KEY = 'toeic.sync.meta';
const PENDING_KEY = 'toeic.sync.pending';
const META_FIELD = '__meta';
const PUSH_DELAY = 1500;

let dirty = false;      // 有未成功上传的本地变更
let version = 0;        // 本地变更版本号，用于判断推送/拉取期间是否又有新写入
let pushTimer = null;
let flushing = null;

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function readMeta() {
  try {
    const raw = uni.getStorageSync(META_KEY);
    if (!raw) return {};
    const val = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
  } catch { return {}; }
}

function writeMeta(meta) {
  try { uni.setStorageSync(META_KEY, JSON.stringify(meta)); } catch { /* ignore */ }
}

// 记录某个键的本地修改时间，供拉取时判断新旧；返回是否属于需要同步的键
export function markLocalChange(storageKey) {
  const name = KEY_TO_NAME[storageKey];
  if (!name) return false;
  const meta = readMeta();
  meta[name] = Date.now();
  writeMeta(meta);
  return true;
}

function readLocal() {
  const data = {};
  const meta = readMeta();
  const outMeta = {};
  for (const [name, key] of Object.entries(STORAGE_KEYS)) {
    let raw;
    try { raw = uni.getStorageSync(key); } catch { continue; }
    if (raw === '' || raw === null || raw === undefined) continue;
    try {
      data[name] = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Number(meta[name]) > 0) outMeta[name] = Number(meta[name]);
    } catch { /* ignore */ }
  }
  data[META_FIELD] = outMeta;
  return data;
}

function flush() {
  if (!getToken()) { dirty = false; return Promise.resolve(true); }
  if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
  if (flushing) return flushing;

  const run = (async () => {
    let ok = true;
    // 推送期间若又有本地写入，继续补推，直到版本稳定
    while (true) {
      const v = version;
      try {
        await pushProgress(readLocal());
      } catch (e) {
        console.warn('[sync] 进度上传失败', e);
        ok = false;
        break;
      }
      if (version === v) {
        dirty = false;
        try { uni.removeStorageSync(PENDING_KEY); } catch { /* ignore */ }
        break;
      }
    }
    return ok;
  })();

  let tracked;
  tracked = run.finally(() => { if (flushing === tracked) flushing = null; });
  flushing = tracked;
  return tracked;
}

export function scheduleSync() {
  if (!getToken()) return;
  dirty = true;
  version++;
  // 持久化待推送标记：页面在防抖窗口内被刷新/关闭时，下次启动可补推
  try { uni.setStorageSync(PENDING_KEY, '1'); } catch { /* ignore */ }
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { pushTimer = null; flush(); }, PUSH_DELAY);
}

// 应用启动时调用：上次未完成的推送立即补发
export function resumePendingSync() {
  if (!getToken()) return;
  try {
    if (!uni.getStorageSync(PENDING_KEY)) return;
  } catch { return; }
  scheduleSync();
}

export async function pullAndApply() {
  if (!getToken()) return;
  // 先把未上传的本地变更推上去，避免云端旧数据覆盖本地新进度
  if (dirty || pushTimer) {
    const ok = await flush();
    if (!ok) return; // 上传失败时保留本地，等待下次重试
  }

  const startVersion = version;
  const remote = await pullProgress();
  if (!remote || typeof remote !== 'object') return;
  if (version !== startVersion) {
    // 拉取期间本地又有新变更：先推送，不用本次旧结果覆盖
    flush();
    return;
  }

  const remoteMeta = remote[META_FIELD] && typeof remote[META_FIELD] === 'object' ? remote[META_FIELD] : {};
  const localMeta = readMeta();
  let localNewer = false;
  for (const [name, key] of Object.entries(STORAGE_KEYS)) {
    let localExists = false;
    try {
      const raw = uni.getStorageSync(key);
      localExists = !(raw === '' || raw === null || raw === undefined);
    } catch { /* ignore */ }
    const hasRemote = hasOwn(remote, name) && remote[name] !== null;

    if (!hasRemote) {
      if (localExists) {
        if (!(Number(localMeta[name]) > 0)) localMeta[name] = Date.now();
        localNewer = true;
      } else delete localMeta[name];
      continue;
    }
    if (!localExists) {
      // 本地无数据：直接采用云端
      try { uni.setStorageSync(key, JSON.stringify(remote[name])); } catch { /* ignore */ }
      if (Number(remoteMeta[name]) > 0) localMeta[name] = Number(remoteMeta[name]);
      else delete localMeta[name];
      continue;
    }
    const rTs = Number(remoteMeta[name]) || 0;
    const lTs = Number(localMeta[name]) || 0;
    // 本地修改更晚，或双方都无时间戳（旧数据）时保留本地，避免误覆盖
    if (rTs === 0 || rTs < lTs) {
      if (!(lTs > 0)) localMeta[name] = Date.now();
      localNewer = true;
      continue;
    }
    try { uni.setStorageSync(key, JSON.stringify(remote[name])); } catch { /* ignore */ }
    localMeta[name] = rTs;
  }
  writeMeta(localMeta);
  // 本地有比云端更新的数据（例如刷新时防抖推送未发出），补一次上传
  if (localNewer) scheduleSync();
}
// #endif
