import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPractice, buildPaper, buildRandomPaper, getQuestionById, getPassageById } from '../src/common/exam.js';
import { MOCK_PAPERS } from '../src/common/data.js';

test('buildPractice 返回该 Part 全部题且按题号排序', () => {
  const p5 = buildPractice(5);
  assert.equal(p5.length, 150);
  assert.equal(p5[0].id, 'P5-001');
  assert.ok(p5.every(q => q.part === 5));
});

test('buildPaper 真题卷结构完整', () => {
  for (const id of ['RE-2025A', 'RE-2025B']) {
    const paper = buildPaper(id);
    assert.ok(paper, `${id} 应可组卷`);
    assert.equal(paper.questions.length, 100);
    assert.equal(paper.questions.filter(q => q.part === 5).length, 30);
    assert.equal(paper.questions.filter(q => q.part === 6).length, 16);
    assert.equal(paper.questions.filter(q => q.part === 7).length, 54);
    assert.ok(paper.passages.length > 0);
    assert.ok(paper.questions.every(q => q.question && q.options.length === 4));
  }
  const a = buildPaper('RE-2025A').questions.map(q => q.id);
  const b = buildPaper('RE-2025B').questions.map(q => q.id);
  assert.equal(a.filter(x => b.includes(x)).length, 0, 'A/B 两卷题目互不重复');
});

test('buildPaper 按仿真卷结构返回 100 题与短文', () => {
  const paper = buildPaper('EX-2022');
  assert.equal(paper.label, '2022 仿真卷');
  assert.equal(paper.questions.length, 100);
  assert.equal(paper.questions.filter(q => q.part === 5).length, 30);
  assert.equal(paper.questions.filter(q => q.part === 6).length, 16);
  assert.equal(paper.questions.filter(q => q.part === 7).length, 54);
  assert.ok(paper.passages.length > 0, '含阅读短文');
  assert.ok(paper.questions.every(q => q.question && q.options.length === 4));
});

test('buildPaper 对不存在的卷返回 null', () => {
  assert.equal(buildPaper('NOPE'), null);
});

test('buildRandomPaper 按 30/16/54 配额，seed 固定可复现', () => {
  const a = buildRandomPaper(42);
  const b = buildRandomPaper(42);
  const c = buildRandomPaper(99);
  assert.equal(a.questions.length, 100);
  assert.equal(a.questions.filter(q => q.part === 5).length, 30);
  assert.deepEqual(a.questions.map(q => q.id), b.questions.map(q => q.id), '同 seed 结果一致');
  assert.notDeepEqual(a.questions.map(q => q.id), c.questions.map(q => q.id), '不同 seed 结果不同');
});

test('getQuestionById / getPassageById 可查到实体', () => {
  assert.equal(getQuestionById('P5-001').id, 'P5-001');
  assert.equal(getQuestionById('X'), null);
  assert.equal(getPassageById('PS7-01').id, 'PS7-01');
});

test('buildPaper 5 套试卷两两不重复', () => {
  const all = MOCK_PAPERS.map(p => ({ label: p.label, ids: buildPaper(p.id).questions.map(q => q.id) }));
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const shared = all[i].ids.filter(id => all[j].ids.includes(id));
      assert.equal(shared.length, 0, `${all[i].label} 与 ${all[j].label} 存在重复题: ${shared.slice(0, 3).join(',')}`);
    }
  }
});
