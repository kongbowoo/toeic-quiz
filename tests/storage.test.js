import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/common/storage.js';

// 模拟 uni 存储 API（注入式，便于 Node 测试）
function mockUni() {
  const m = new Map();
  return {
    getStorageSync: k => (m.has(k) ? m.get(k) : ''),
    setStorageSync: (k, v) => m.set(k, v),
    removeStorageSync: k => m.delete(k),
  };
}

test('答题记录：增删与持久化往返', () => {
  const uni = mockUni();
  const s = createStore(uni);
  assert.deepEqual(s.getRecords(), []);
  s.addRecords([{ questionId: 'P5-001', correct: true, chosen: 0, ts: 1 }]);
  assert.equal(s.getRecords().length, 1);
  assert.equal(createStore(uni).getRecords().length, 1);
});

test('错题本：登记/移除/查询', () => {
  const s = createStore(mockUni());
  assert.deepEqual(s.getWrongIds(), []);
  s.toggleWrong('P5-002');
  assert.ok(s.getWrongIds().includes('P5-002'));
  s.toggleWrong('P5-002');
  assert.ok(!s.getWrongIds().includes('P5-002'));
});

test('模考历史：写入、按试卷取回、按时间排序', () => {
  const s = createStore(mockUni());
  s.addExamResult({ paperId: 'EX-2022', score: 700, ts: 100 });
  s.addExamResult({ paperId: 'EX-2023', score: 650, ts: 200 });
  s.addExamResult({ paperId: 'EX-2022', score: 780, ts: 300 });
  const hist = s.getExamHistory('EX-2022');
  assert.deepEqual(hist.map(h => h.score), [700, 780]);
  assert.equal(s.getExamHistory().length, 3);
});

test('损坏数据回退为空，不抛异常', () => {
  const uni = mockUni();
  uni.setStorageSync('toeic.records', '{bad json');
  const s = createStore(uni);
  assert.deepEqual(s.getRecords(), []);
});

test('clearAll 清空全部数据', () => {
  const s = createStore(mockUni());
  s.addRecords([{ questionId: 'X', correct: true, chosen: 0, ts: 1 }]);
  s.toggleWrong('X');
  s.addExamResult({ paperId: 'P', score: 500, ts: 1 });
  s.clearAll();
  assert.deepEqual(s.getRecords(), []);
  assert.deepEqual(s.getWrongIds(), []);
  assert.deepEqual(s.getExamHistory(), []);
});

test('答题会话：写入后可跨实例读回，清除与 clearAll 生效', () => {
  const uni = mockUni();
  const s = createStore(uni);
  s.setSession('practice', { index: 2, chosen: 1 });
  s.setSession('exam', { current: 7 });
  assert.deepEqual(createStore(uni).getSession('practice'), { index: 2, chosen: 1 });
  assert.equal(createStore(uni).getSession('exam').current, 7);
  s.clearSession('practice');
  assert.equal(s.getSession('practice'), null);
  s.clearAll();
  assert.equal(s.getSession('exam'), null);
});

test('单词进度与考核记录独立存储，不影响原有数据', () => {
  const uni = mockUni();
  const s = createStore(uni);
  s.addRecords([{ questionId: 'P5-001', correct: true, chosen: 0, ts: 1 }]);
  s.setWordStatus('b01', 3);
  s.setWordStatus('b01', 2);
  assert.equal(s.getWordProgress()['b01'].status, 2);
  assert.equal(s.getRecords().length, 1, '原有答题记录不受影响');
  s.addWordQuizResult({ categoryId: 'business', score: 80 });
  assert.equal(s.getWordQuizHistory().length, 1);
  assert.equal(new createStore(uni).getWordQuizHistory()[0].score, 80);
  s.clearAll();
  assert.deepEqual(s.getWordProgress(), {});
  assert.deepEqual(s.getWordQuizHistory(), []);
});

test('未登记的会话名不读写', () => {
  const uni = mockUni();
  const s = createStore(uni);
  s.setSession('hack', { x: 1 });
  assert.equal(s.getSession('hack'), null);
  assert.equal(uni.getStorageSync('toeic.progress.hack'), '');
});
