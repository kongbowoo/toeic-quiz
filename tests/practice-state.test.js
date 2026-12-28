import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeAnswers, isAnswered, questionView, partStats,
  resumeIndex, putAnswer, clearAnswer,
} from '../src/common/practice-state.js';
import { createStore } from '../src/common/storage.js';
import { mergeState, STATE_KEYS } from '../src/common/sync-merge.js';
import { buildPractice } from '../src/common/exam.js';

function mockUni() {
  const m = new Map();
  return {
    getStorageSync: k => (m.has(k) ? m.get(k) : ''),
    setStorageSync: (k, v) => m.set(k, v),
    removeStorageSync: k => m.delete(k),
  };
}

test('逐题作答视图与统计', () => {
  const q = { id: 'P5-001', answer: 2 };
  let answers = {};
  assert.deepEqual(questionView(q, answers), { chosen: null, answered: false, correct: null });
  answers = putAnswer(answers, q.id, 2, true, 100);
  assert.deepEqual(questionView(q, answers), { chosen: 2, answered: true, correct: true });
  assert.equal(isAnswered(answers[q.id]), true);
  assert.deepEqual(partStats([q], answers), { answered: 1, correct: 1, total: 1 });
  answers = clearAnswer(answers, q.id, 200);
  assert.equal(isAnswered(answers[q.id]), false);
  assert.deepEqual(partStats([q], answers), { answered: 0, correct: 0, total: 1 });
});

test('恢复位置优先上次停留点，否则定位第一道未作答题', () => {
  const qs = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const answers = putAnswer({}, 'a', 1, true, 1);
  assert.equal(resumeIndex(qs, answers, null), 1);
  assert.equal(resumeIndex(qs, answers, 2), 2);
  assert.equal(resumeIndex(qs, answers, 99), 1);
  const all = putAnswer(putAnswer(putAnswer({}, 'a', 1, true, 1), 'b', 0, false, 2), 'c', 3, true, 3);
  assert.equal(resumeIndex(qs, all, null), 0);
  assert.equal(resumeIndex(qs, all, 1), 1);
});

test('损坏的逐题作答条目安全回退', () => {
  assert.deepEqual(normalizeAnswers({ a: null, b: { chosen: 9, correct: true, ts: 1 }, c: { chosen: 1, correct: 'yes', ts: 1 } }), {
    b: { chosen: null, correct: true, ts: 1 },
    c: { chosen: 1, correct: null, ts: 1 },
  });
});

test('切换 Part 后已作答题状态不丢失，切回不需重做', () => {
  const uni = mockUni();
  const store = createStore(uni);
  const parts = { 5: buildPractice(5), 6: buildPractice(6), 7: buildPractice(7) };
  const sessions = {};
  let answers = normalizeAnswers(store.getPracticeAnswers());

  // 会话恢复辅助：与 practice.vue 的 restorePartView 一致
  function restorePart(p) {
    answers = normalizeAnswers(store.getPracticeAnswers());
    const saved = sessions[p];
    const idx = resumeIndex(parts[p], answers, saved?.index);
    const q = parts[p][idx];
    const view = questionView(q, answers);
    return { p, idx, q, view, stats: partStats(parts[p], answers) };
  }
  function submit(p, idx, chosen) {
    const q = parts[p][idx];
    answers = putAnswer(answers, q.id, chosen, chosen === q.answer);
    store.setPracticeAnswers(answers);
    sessions[p] = { index: idx + 1 };
    store.addRecords([{ questionId: q.id, correct: chosen === q.answer, chosen, ts: Date.now() }]);
  }

  submit(5, 0, parts[5][0].answer);
  submit(5, 1, (parts[5][1].answer + 1) % 4);
  submit(5, 2, parts[5][2].answer);
  sessions[5] = { index: 3 };
  submit(6, 0, parts[6][0].answer);
  sessions[6] = { index: 1 };

  const back5 = restorePart(5);
  assert.equal(back5.p, 5);
  assert.equal(back5.idx, 3, '回到 Part 5 上次停留位置');
  assert.equal(back5.stats.answered, 3, '已作答 3 题');
  assert.equal(back5.stats.correct, 2, '答对 2 题');
  assert.equal(questionView(parts[5][0], answers).answered, true, '第 1 题不必重做');
  assert.equal(questionView(parts[5][1], answers).correct, false, '错题记录保留');

  const back6 = restorePart(6);
  assert.equal(back6.idx, 1);
  assert.equal(back6.stats.answered, 1, 'Part 6 的已作答状态也保留');
  assert.equal(createStore(uni).getPracticeAnswers()[parts[5][0].id].chosen, parts[5][0].answer);
});

test('逐题作答跨实例持久化，clearAll 一并清空', () => {
  const uni = mockUni();
  const store = createStore(uni);
  store.setPracticeAnswers(putAnswer({}, 'P5-001', 1, true, 10));
  assert.equal(createStore(uni).getPracticeAnswers()['P5-001'].chosen, 1);
  store.clearAll();
  assert.deepEqual(createStore(uni).getPracticeAnswers(), {});
});

test('云同步按题合并作答状态，同题取较新时间戳', () => {
  assert.ok(STATE_KEYS.includes('toeic.progress.answers'));
  const a = { chosen: 1, correct: true, ts: 10 };
  const b = { chosen: 2, correct: false, ts: 20 };
  const local = { 'P5-001': a, 'P5-002': b };
  const remote = { 'P5-001': { chosen: 0, correct: false, ts: 5 }, 'P5-003': { chosen: 3, correct: true, ts: 8 } };
  assert.deepEqual(mergeState('toeic.progress.answers', null, local, remote), {
    'P5-001': a, 'P5-002': b, 'P5-003': { chosen: 3, correct: true, ts: 8 },
  });
  // 本地未改、远端更新时保留远端
  assert.deepEqual(mergeState('toeic.progress.answers', { 'P5-001': a }, { 'P5-001': a }, { 'P5-001': b }), { 'P5-001': b });
});
