import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPaper } from '../src/common/exam.js';
import { analyzePassage, analyzeOptions, analyzePoint, explainQuestion, wordForm } from '../src/common/explain.js';

test('wordForm 对典型词形给出准确标签，对歧义 returning 空', () => {
  assert.equal(wordForm('practical'), '形容词');
  assert.equal(wordForm('practically'), '副词');
  assert.equal(wordForm("practice's"), '名词所有格');
  assert.equal(wordForm('approved'), '过去分词 / 过去式');
  assert.equal(wordForm('hearing'), '动名词 / 现在分词');
  assert.equal(wordForm('smaller', 'was ___ than'), '比较级');
  assert.equal(wordForm('by email'), '介词短语');
  assert.equal(wordForm('take place'), '短语搭配');
  assert.equal(wordForm('practice'), '');
});

test('analyzeOptions 每题恰 4 项且恰 1 个正确答案', () => {
  for (const pid of ['EX-2022', 'EX-2023', 'EX-2024', 'RE-2025A', 'RE-2025B']) {
    const paper = buildPaper(pid);
    for (const q of paper.questions) {
      const opts = analyzeOptions(q);
      assert.equal(opts.length, 4);
      assert.deepEqual(opts.map(o => o.key), ['A', 'B', 'C', 'D']);
      assert.equal(opts.filter(o => o.isCorrect).length, 1);
      assert.equal(opts[q.answer].isCorrect, true);
      assert.ok(opts.every(o => o.note && o.note.length > 0));
    }
  }
});

test('analyzePassage 对 Part6/7 返回体裁、要点与高亮关键句', () => {
  const paper = buildPaper('EX-2022');
  const p6 = paper.questions.find(q => q.part === 6);
  const p7 = paper.questions.find(q => q.part === 7);
  for (const q of [p6, p7]) {
    const a = analyzePassage(q, paper.questions);
    assert.ok(a, `${q.id} 应有文章分析`);
    assert.ok(a.genre && a.genreTip);
    assert.ok(a.sentences.length > 0);
    assert.ok(a.keyCount > 0, `${q.id} 应有高亮关键句`);
    assert.ok(a.questionCount >= 3);
  }
  assert.equal(analyzePassage(paper.questions[0], paper.questions), null, 'Part5 无短文');
});

test('analyzePoint 返回考点分类、方法与本题解析', () => {
  const q = buildPaper('EX-2022').questions[0];
  const p = analyzePoint(q);
  assert.equal(p.topic, q.topic);
  assert.equal(p.name, '词性辨析');
  assert.ok(p.tip && p.explanation === q.explanation);
});

test('explainQuestion 覆盖 5 套卷全部 500 题', () => {
  let count = 0;
  for (const pid of ['EX-2022', 'EX-2023', 'EX-2024', 'RE-2025A', 'RE-2025B']) {
    const paper = buildPaper(pid);
    for (const q of paper.questions) {
      const e = explainQuestion(q, paper.questions);
      assert.equal(e.id, q.id);
      assert.ok(e.options.length === 4);
      assert.ok(e.point.explanation);
      if (q.part !== 5) assert.ok(e.passage && e.passage.keyCount > 0, `${q.id} 缺文章关键句`);
      count++;
    }
  }
  assert.equal(count, 500);
});
