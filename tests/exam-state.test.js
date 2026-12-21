import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createExamSession } from '../src/common/exam-state.js';

const qs = Array.from({ length: 5 }, (_, i) => ({ id: `q${i}`, part: 5, answer: i % 4 }));

test('初始状态：索引 0、无作答、未标记、未交卷', () => {
  const s = createExamSession(qs);
  assert.equal(s.current, 0);
  assert.equal(s.answers.length, 5);
  assert.ok(s.answers.every(a => a === null));
  assert.equal(s.submitted, false);
});

test('answer 写入答案，goTo 切题，当前题可作答', () => {
  const s = createExamSession(qs);
  s.answer(0, 2);
  assert.equal(s.answers[0], 2);
  s.goTo(3);
  assert.equal(s.current, 3);
  s.answer(3, 1);
  assert.equal(s.answers[3], 1);
});

test('goTo 越界被忽略', () => {
  const s = createExamSession(qs);
  s.goTo(-1);
  assert.equal(s.current, 0);
  s.goTo(99);
  assert.equal(s.current, 0);
});

test('toggleFlag 标记/取消标记', () => {
  const s = createExamSession(qs);
  s.toggleFlag(2);
  assert.ok(s.flags.has(2));
  s.toggleFlag(2);
  assert.ok(!s.flags.has(2));
});

test('answeredCount 统计已作答题数', () => {
  const s = createExamSession(qs);
  s.answer(0, 0);
  s.answer(1, 1);
  assert.equal(s.answeredCount(), 2);
});

test('交卷后锁定作答与切题（submitted 后 answer/goTo 无效）', () => {
  const s = createExamSession(qs);
  s.submit();
  assert.equal(s.submitted, true);
  s.answer(0, 3);
  assert.equal(s.answers[0], null);
  s.goTo(4);
  assert.equal(s.current, 0);
});

test('serialize 输出可持久化的快照', () => {
  const s = createExamSession(qs);
  s.answer(0, 1);
  s.toggleFlag(1);
  s.submit();
  const snap = s.serialize();
  assert.equal(snap.submitted, true);
  assert.equal(snap.answers[0], 1);
  assert.ok(snap.flags.includes(1));
});

test('从快照恢复题号、答案、标记与交卷状态', () => {
  const s = createExamSession(qs, {
    current: 3,
    answers: [1, null, 3, 0, null],
    flags: [1, 99, -1],
    submitted: true,
  });
  assert.equal(s.current, 3);
  assert.deepEqual(s.answers, [1, null, 3, 0, null]);
  assert.deepEqual([...s.flags], [1]);
  assert.equal(s.submitted, true);
  s.answer(0, 2);
  assert.equal(s.answers[0], 1, '恢复后仍处于交卷锁定状态');
});

test('损坏快照按初始值处理', () => {
  const s = createExamSession(qs, { current: 99, answers: ['x'], flags: 'bad', submitted: 'yes' });
  assert.equal(s.current, 0);
  assert.deepEqual(s.answers, [null, null, null, null, null]);
  assert.deepEqual([...s.flags], []);
  assert.equal(s.submitted, false);
});
