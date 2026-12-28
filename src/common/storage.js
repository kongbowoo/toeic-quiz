// 网页学习记录存储适配层。
// 关键：H5 端必须保留 uni.xxx 字面调用，uni-app 编译器才能注入对应 API 实现。
// 因此默认路径直接调用 uni.setStorageSync；注入 api 仅用于 Node 测试。

const KEYS = {
  records: 'toeic.records',
  wrong: 'toeic.wrong',
  history: 'toeic.history',
  // 专项练习逐题作答状态：按题目 ID 保留，切换 Part / 刷新 / 错题重做都不丢
  practiceAnswers: 'toeic.progress.answers',
  // 单词功能独立存储，不影响原有答题记录与学习进度
  words: 'toeic.words',
  wordsQuiz: 'toeic.words.quiz',
  pendingRedo: 'toeic.pending.redo',
};

// 进行中的答题状态：刷新/重进页面后恢复
const SESSION_KEYS = {
  practice: 'toeic.progress.practice',
  exam: 'toeic.progress.exam',
  wordsSession: 'toeic.progress.words',
};

function parse(raw, fallback) {
  if (raw === '' || raw === null || raw === undefined) return fallback;
  try {
    const val = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

export function createStore(injected = null, onChange = null) {
  // 有注入 api 时走注入路径（Node 测试）；否则走 uni 字面调用（运行时）
  const useInjected = injected !== null;

  function read(key, fallback) {
    if (useInjected) return parse(injected.getStorageSync(key), fallback);
    return parse(uni.getStorageSync(key), fallback);
  }
  function write(key, value) {
    const json = JSON.stringify(value);
    if (useInjected) injected.setStorageSync(key, json);
    else uni.setStorageSync(key, json);
    if (onChange) onChange(key);
  }
  function remove(key) {
    if (useInjected) injected.removeStorageSync(key);
    else uni.removeStorageSync(key);
  }

  return {
    getRecords() { return read(KEYS.records, []); },
    addRecords(records) {
      const all = this.getRecords().concat(records);
      write(KEYS.records, all);
      return all.length;
    },
    getWrongIds() { return read(KEYS.wrong, []); },
    toggleWrong(id) {
      const ids = this.getWrongIds();
      const idx = ids.indexOf(id);
      if (idx >= 0) ids.splice(idx, 1);
      else ids.push(id);
      write(KEYS.wrong, ids);
      return ids.includes(id);
    },
    getExamHistory(paperId) {
      const all = read(KEYS.history, []);
      const sorted = all.slice().sort((a, b) => a.ts - b.ts);
      return paperId ? sorted.filter(h => h.paperId === paperId) : sorted;
    },
    addExamResult(result) {
      const all = read(KEYS.history, []);
      all.push(result);
      write(KEYS.history, all);
      return all.length;
    },
    getPracticeAnswers() { return read(KEYS.practiceAnswers, {}); },
    setPracticeAnswers(answers) { write(KEYS.practiceAnswers, answers); },
    getWordProgress() { return read(KEYS.words, {}); },
    setWordStatus(id, status) {
      const all = this.getWordProgress();
      all[id] = { status, ts: Date.now() };
      write(KEYS.words, all);
      return all;
    },
    getWordQuizHistory() { return read(KEYS.wordsQuiz, []); },
    addWordQuizResult(result) {
      const all = read(KEYS.wordsQuiz, []);
      all.push(result);
      write(KEYS.wordsQuiz, all);
      return all.length;
    },
    getSession(name) {
      if (!Object.prototype.hasOwnProperty.call(SESSION_KEYS, name)) return null;
      return read(SESSION_KEYS[name], null);
    },
    setSession(name, data) {
      if (!Object.prototype.hasOwnProperty.call(SESSION_KEYS, name)) return;
      write(SESSION_KEYS[name], data);
    },
    clearSession(name) {
      if (!Object.prototype.hasOwnProperty.call(SESSION_KEYS, name)) return;
      try { remove(SESSION_KEYS[name]); } catch { /* ignore */ }
      if (onChange) onChange(SESSION_KEYS[name]);
    },
    // tabBar 页之间 switchTab 不能带 query，用一次性键传递待重做的错题 ID
    setPendingRedo(id) { write(KEYS.pendingRedo, id); },
    takePendingRedo() {
      const id = read(KEYS.pendingRedo, null);
      try { remove(KEYS.pendingRedo); } catch { /* ignore */ }
      return id;
    },
    clearAll() {
      Object.values(KEYS).concat(Object.values(SESSION_KEYS)).forEach(k => {
        try { remove(k); if (onChange) onChange(k); } catch { /* ignore */ }
      });
    },
  };
}
