import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createExamEngine } from '../src/common/exam-engine.js';
import { createStore } from '../src/common/storage.js';

const qs = [
  { id: 'q0', part: 5, answer: 0, question: 'Q0', options: ['a','b','c','d'], explanation: 'e0' },
  { id: 'q1', part: 5, answer: 1, question: 'Q1', options: ['a','b','c','d'], explanation: 'e1' },
  { id: 'q2', part: 6, answer: 2, question: 'Q2', options: ['a','b','c','d'], explanation: 'e2' },
];
function makeUni() {
  const m = new Map();
  return {
    getStorageSync: k => (m.has(k) ? m.get(k) : ''),
    setStorageSync: (k, v) => m.set(k, v),
    removeStorageSync: k => m.delete(k),
  };
}

test('引擎初始状态', () => {
  const e = createExamEngine(qs, { store: createStore(makeUni()), paperId: 'EX-2022', title: '2022 仿真卷' });
  assert.equal(e.state.current, 0);
  assert.equal(e.state.answers.length, 3);
  assert.equal(e.state.submitted, false);
});

test('作答、切题、标记、answeredCount', () => {
  const e = createExamEngine(qs, { store: createStore(makeUni()) });
  e.answer(0, 1);
  e.goTo(2);
  e.toggleFlag(1);
  assert.equal(e.state.answers[0], 1);
  assert.equal(e.state.current, 2);
  assert.ok(e.state.flags.has(1));
  assert.equal(e.answeredCount(), 1);
});

test('交卷评分并写入历史与错题', () => {
  const history = [];
  const wrong = [];
  const spyUni = {
    getStorageSync: k => (k === 'toeic.history' ? JSON.stringify(history) : k === 'toeic.wrong' ? JSON.stringify(wrong) : ''),
    setStorageSync: (k, v) => {
      if (k === 'toeic.history') history.push(...JSON.parse(v).filter(x => !history.includes(x)));
      if (k === 'toeic.wrong') wrong.splice(0, wrong.length, ...JSON.parse(v));
    },
    removeStorageSync: () => {},
  };
  const e = createExamEngine(qs, { store: createStore(spyUni), paperId: 'RANDOM' });
  e.answer(0, 0); // 对
  e.answer(1, 0); // 错
  e.answer(2, 2); // 对
  const result = e.submit(4500);
  assert.equal(result.correct, 2);
  assert.equal(result.total, 3);
  assert.ok(result.score > 5);
  assert.equal(history.length, 1);
  assert.ok(wrong.includes('q1'), '错题已登记');
  assert.equal(e.state.submitted, true);
});

test('submitted 后不能作答或切题', () => {
  const e = createExamEngine(qs, { store: createStore(makeUni()) });
  e.submit(100);
  e.answer(0, 2);
  e.goTo(1);
  assert.equal(e.state.answers[0], null);
  assert.equal(e.state.current, 0);
});

test('作答自动持久化，刷新后可恢复答案、题号与标记', () => {
  const uni = makeUni();
  const store = createStore(uni);
  const e = createExamEngine(qs, { store, paperId: 'EX', title: '测试卷', seed: 42 });
  e.answer(0, 1);
  e.goTo(2);
  e.toggleFlag(1);
  const saved = createStore(uni).getSession('exam');
  assert.equal(saved.paperId, 'EX');
  assert.equal(saved.seed, 42);
  assert.deepEqual(saved.questionIds, qs.map(q => q.id));
  const restored = createExamEngine(qs, { store: createStore(uni), restored: saved });
  const snap = restored.snapshot();
  assert.equal(snap.current, 2);
  assert.equal(snap.answers[0], 1);
  assert.ok(snap.flags.has(1));
  assert.equal(snap.submitted, false);
});

test('后续作答不会覆盖会话额外字段（deadline）', () => {
  const uni = makeUni();
  const store = createStore(uni);
  const e = createExamEngine(qs, { store });
  e.persist({ deadline: 123456 });
  e.answer(0, 1);
  e.goTo(1);
  e.toggleFlag(2);
  assert.equal(store.getSession('exam').deadline, 123456);
});

test('交卷结果随会话保存，恢复后成绩报告不丢失', () => {
  const uni = makeUni();
  const store = createStore(uni);
  const e = createExamEngine(qs, { store, paperId: 'RANDOM' });
  e.answer(0, 0);
  e.answer(1, 0);
  const result = e.submit(120, { deadline: 123456 });
  const saved = createStore(uni).getSession('exam');
  assert.equal(saved.deadline, 123456);
  assert.ok(saved.result);
  const restored = createExamEngine(qs, { store: createStore(uni), restored: saved });
  assert.equal(restored.snapshot().submitted, true);
  assert.equal(restored.snapshot().result.correct, result.correct);
  restored.clearSession();
  assert.equal(createStore(uni).getSession('exam'), null);
});
