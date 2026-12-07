// 存储适配层：用 uni.setStorageSync 持久化（小程序 + H5 双端通用）。
// 注入式 store 便于 Node 测试；运行时默认使用全局 uni 对象。
const KEYS = {
  records: 'toeic.records',
  wrong: 'toeic.wrong',
  history: 'toeic.history',
};

function readJSON(api, key, fallback) {
  try {
    const raw = api.getStorageSync(key);
    if (raw === '' || raw === null || raw === undefined) return fallback;
    const val = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(api, key, value) {
  try {
    api.setStorageSync(key, JSON.stringify(value));
  } catch {
    // 存储不可用时静默降级，不影响主流程
  }
}

export function createStore(api = globalThis.uni) {
  return {
    _api: api,

    getRecords() {
      return readJSON(api, KEYS.records, []);
    },
    addRecords(records) {
      const all = this.getRecords().concat(records);
      writeJSON(api, KEYS.records, all);
      return all.length;
    },

    getWrongIds() {
      return readJSON(api, KEYS.wrong, []);
    },
    toggleWrong(id) {
      const ids = this.getWrongIds();
      const idx = ids.indexOf(id);
      if (idx >= 0) ids.splice(idx, 1);
      else ids.push(id);
      writeJSON(api, KEYS.wrong, ids);
      return ids.includes(id);
    },

    getExamHistory(paperId) {
      const all = readJSON(api, KEYS.history, []);
      const sorted = all.slice().sort((a, b) => a.ts - b.ts);
      return paperId ? sorted.filter(h => h.paperId === paperId) : sorted;
    },
    addExamResult(result) {
      const all = readJSON(api, KEYS.history, []);
      all.push(result);
      writeJSON(api, KEYS.history, all);
      return all.length;
    },

    clearAll() {
      Object.values(KEYS).forEach(k => {
        try { api.removeStorageSync(k); } catch { /* ignore */ }
      });
    },
  };
}
