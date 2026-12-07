import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradeAnswers, toeicScore } from '../src/common/scoring.js';

const qs = [
  { id: 'a', part: 5, answer: 0 },
  { id: 'b', part: 5, answer: 1 },
  { id: 'c', part: 6, answer: 2 },
  { id: 'd', part: 7, answer: 3 },
];

test('gradeAnswers 全对', () => {
  const r = gradeAnswers(qs, [0, 1, 2, 3]);
  assert.equal(r.correct, 4);
  assert.equal(r.total, 4);
  assert.equal(r.byPart[5].correct, 2);
  assert.equal(r.byPart[6].correct, 1);
  assert.equal(r.byPart[7].correct, 1);
  assert.ok(r.details.every(d => d.correct));
});

test('gradeAnswers 部分正确，details 记录每题选择', () => {
  const r = gradeAnswers(qs, [0, 0, 2, 0]); // b、d 错
  assert.equal(r.correct, 2);
  assert.equal(r.byPart[5].correct, 1);
  assert.equal(r.details.find(d => d.questionId === 'b').correct, false);
  assert.equal(r.details.find(d => d.questionId === 'b').chosen, 0);
});

test('gradeAnswers 未作答（null/undefined）算错', () => {
  const r = gradeAnswers(qs, [0, null, 2]);
  assert.equal(r.correct, 2);
  assert.equal(r.details.find(d => d.questionId === 'd').correct, false);
});

test('gradeAnswers 分数按正确率换算', () => {
  const r = gradeAnswers(qs, [0, 1, 2, 3]);
  assert.equal(r.score, toeicScore(4, 4));
});

test('toeicScore 换算边界：0→5，全对→990，单调', () => {
  assert.equal(toeicScore(0, 100), 5);
  assert.equal(toeicScore(100, 100), 990);
  assert.equal(toeicScore(50, 100), 495);
  assert.ok(toeicScore(60, 100) > toeicScore(50, 100));
});
