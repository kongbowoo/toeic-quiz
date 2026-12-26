// 统一 store 入口：H5 登录后自动同步云端，小程序保持本地存储。
// #ifdef H5
import { createStore } from './storage.js';
import { scheduleSync, markLocalChange, accountStorage } from './sync.js';
let _h5Store = null;
export function getStore() {
  if (!_h5Store) _h5Store = createStore(accountStorage, (key) => { if (markLocalChange(key)) scheduleSync(); });
  return _h5Store;
}
// #endif

// #ifndef H5
import { createStore } from './storage.js';
export function getStore() {
  return createStore();
}
// #endif
