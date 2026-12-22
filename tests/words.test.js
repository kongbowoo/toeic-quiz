import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCategories, getCategory, getWords, getAllWords, buildQuiz, gradeQuiz } from '../src/common/words.js';

test('分类数据：四类各 12 词，无重复 ID', () => {
  const cats = getCategories();
  assert.equal(cats.length, 4);
  assert.ok(cats.every(c => c.count === 12));
  const all = getAllWords();
  assert.equal(all.length, 48);
  assert.equal(new Set(all.map(w => w.id)).size, 48);
  assert.ok(all.every(w => w.word && w.phonetic && w.meaning && w.example));
});

test('按分类取词与无效分类', () => {
  assert.equal(getCategory('business').name, '商务办公');
  assert.equal(getWords('daily').length, 12);
  assert.deepEqual(getWords('not-exist'), []);
  assert.equal(getCategory('not-exist'), null);
});

test('考核组卷：10 题、4 选项、答案唯一且中英各半', () => {
  const qs = buildQuiz('business', 42);
  assert.equal(qs.length, 10);
  assert.ok(qs.every(q => q.options.length === 4 && q.options.filter(x => x === q.options[q.answer]).length >= 1));
  assert.ok(qs.every(q => q.answer >= 0 && q.answer < 4));
  assert.ok(qs.every((q, i) => q.prompt === (i % 2 === 0 ? q.word.word : q.word.meaning)));
  assert.equal(new Set(qs.map(q => q.id)).size, 10);
});

test('同 seed 组卷可复现，不同 seed 不同', () => {
  const a = buildQuiz('verbs', 7);
  const b = buildQuiz('verbs', 7);
  const c = buildQuiz('verbs', 8);
  assert.deepEqual(a.map(q => q.id), b.map(q => q.id));
  assert.notDeepEqual(a.map(q => q.id), c.map(q => q.id));
});

test('评分：全对 100 分，部分正确与错题明细', () => {
  const qs = buildQuiz('academic', 3);
  const full = gradeQuiz(qs, qs.map(q => q.answer));
  assert.equal(full.score, 100);
  assert.equal(full.correct, 10);
  const half = gradeQuiz(qs, qs.map((q, i) => i < 5 ? q.answer : (q.answer + 1) % 4));
  assert.equal(half.score, 50);
  assert.equal(half.details.filter(d => !d.correct).length, 5);
  assert.equal(gradeQuiz([], []).score, 0);
});
