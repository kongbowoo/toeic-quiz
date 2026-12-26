// 网页 store 入口：登录后自动同步云端。
import { createStore } from './storage.js';
import { scheduleSync, markLocalChange, accountStorage } from './sync.js';
let _webStore = null;
export function getStore() {
  if (!_webStore) _webStore = createStore(accountStorage, (key) => { if (markLocalChange(key)) scheduleSync(); });
  return _webStore;
}

