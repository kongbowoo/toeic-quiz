import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDashboard, getProgressCurve, getWrongQuestions } from '../src/common/stats.js';
import { createStore } from '../src/common/storage.js';
import { getQuestionById } from '../src/common/exam.js';

function memStore() {
  const m = new Map();
  return {
    getStorageSync: k => (m.has(k) ? m.get(k) : ''),
    setStorageSync: (k, v) => m.set(k, v),
    removeStorageSync: k => m.delete(k),
  };
}

test('getDashboard 空数据返回合理默认', () => {
  const s = createStore(memStore());
  const d = getDashboard(s);
  assert.equal(d.totalAnswered, 0);
  assert.equal(d.accuracy, 0);
  assert.equal(d.wrongCount, 0);
  assert.equal(d.paperDone, 0);
  assert.deepEqual(d.mastery, { 5: 0, 6: 0, 7: 0 });
});

test('getDashboard 统计正确率与掌握度', () => {
  const s = createStore(memStore());
  s.addRecords([
    { questionId: 'P5-001', correct: true, chosen: 0, ts: 1 },
    { questionId: 'P5-002', correct: false, chosen: 1, ts: 2 },
    { questionId: 'P6-001', correct: true, chosen: 0, ts: 3 },
    { questionId: 'P7-001', correct: true, chosen: 0, ts: 4 },
  ]);
  const d = getDashboard(s);
  assert.equal(d.totalAnswered, 4);
  assert.equal(d.accuracy, 75);
  assert.equal(d.mastery[5], 50);
  assert.equal(d.mastery[6], 100);
  assert.equal(d.mastery[7], 100);
});

test('getDashboard 汇总模考次数与最佳成绩', () => {
  const s = createStore(memStore());
  s.addExamResult({ paperId: 'EX-2022', score: 700, ts: 1, total: 100, correct: 70 });
  s.addExamResult({ paperId: 'EX-2022', score: 780, ts: 2, total: 100, correct: 78 });
  s.addExamResult({ paperId: 'EX-2023', score: 650, ts: 3, total: 100, correct: 65 });
  const d = getDashboard(s);
  assert.equal(d.paperDone, 3);
  assert.equal(d.bestScores['EX-2022'], 780);
  assert.equal(d.bestScores['EX-2023'], 650);
});

test('getProgressCurve 按时间返回该卷成绩序列', () => {
  const s = createStore(memStore());
  s.addExamResult({ paperId: 'EX-2022', score: 700, ts: 100, total: 100, correct: 70 });
  s.addExamResult({ paperId: 'EX-2022', score: 780, ts: 300, total: 100, correct: 78 });
  s.addExamResult({ paperId: 'EX-2023', score: 650, ts: 200, total: 100, correct: 65 });
  const curve = getProgressCurve(s, 'EX-2022');
  assert.deepEqual(curve.map(h => h.score), [700, 780]);
  assert.equal(curve.length, 2);
});

test('getWrongQuestions 返回可查到的错题题目对象', () => {
  const s = createStore(memStore());
  s.toggleWrong('P5-001');
  s.toggleWrong('不存在的题');
  const wrong = getWrongQuestions(s);
  assert.equal(wrong.length, 1);
  assert.equal(wrong[0].id, 'P5-001');
  assert.equal(wrong[0].part, 5);
  assert.equal(getQuestionById('P5-001').id, 'P5-001');
});
