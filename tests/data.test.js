import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PASSAGES, QUESTION_BANK, MOCK_PAPERS } from '../src/common/data.js';

const ALL_QUESTIONS = Object.values(QUESTION_BANK).flat();

test('每道题字段齐全、答案合法、选项恰 4 个', () => {
  assert.ok(ALL_QUESTIONS.length > 0, '题库不能为空');
  const ids = new Set();
  for (const q of ALL_QUESTIONS) {
    assert.ok(q.id, '题必须有 id');
    assert.ok(!ids.has(q.id), `题 id 不能重复: ${q.id}`);
    ids.add(q.id);
    assert.ok([5, 6, 7].includes(q.part), `题 part 非法: ${q.id}`);
    assert.ok(q.question && q.question.length > 0, `题缺 question: ${q.id}`);
    assert.equal(q.options.length, 4, `题 options 必须 4 个: ${q.id}`);
    assert.ok(q.answer >= 0 && q.answer <= 3, `题 answer 非法: ${q.id}`);
    assert.ok(q.explanation && q.explanation.length > 0, `题缺解析: ${q.id}`);
    assert.ok(q.topic, `题缺知识点: ${q.id}`);
  }
});

test('Part5/6/7 都有足量题目', () => {
  assert.ok(QUESTION_BANK[5].length >= 30, 'Part5 至少 30 题');
  assert.ok(QUESTION_BANK[6].length >= 16, 'Part6 至少 16 题');
  assert.ok(QUESTION_BANK[7].length >= 54, 'Part7 至少 54 题');
});

test('每张仿真卷各 Part 配额正确且题 id 都存在', () => {
  const ids = new Set(ALL_QUESTIONS.map(q => q.id));
  assert.equal(MOCK_PAPERS.length, 5, '应有 3 套仿真卷 + 2 套真题卷');
  for (const paper of MOCK_PAPERS) {
    assert.ok(paper.id && paper.label && paper.year, '卷元数据齐全');
    assert.equal(paper.sections[5].length, 30, `${paper.label} Part5 应 30 题`);
    assert.equal(paper.sections[6].length, 16, `${paper.label} Part6 应 16 题`);
    assert.equal(paper.sections[7].length, 54, `${paper.label} Part7 应 54 题`);
    for (const part of [5, 6, 7]) {
      for (const qid of paper.sections[part]) {
        assert.ok(ids.has(qid), `${paper.label} 引用了不存在的题: ${qid}`);
      }
    }
  }
});

test('短文 passage 结构正确，Part6/7 题引用的 passage 存在', () => {
  const pids = new Set(PASSAGES.map(p => p.id));
  for (const p of PASSAGES) {
    assert.ok(p.id && p.text && p.text.length > 0, '短文需有 id 和 text');
  }
  for (const q of [...QUESTION_BANK[6], ...QUESTION_BANK[7]]) {
    if (q.passageId) assert.ok(pids.has(q.passageId), `题 ${q.id} 引用了不存在的短文 ${q.passageId}`);
  }
});

test('5 套试卷题目互不重复，题库恰被完整覆盖', () => {
  const owner = new Map();
  for (const paper of MOCK_PAPERS) {
    const ids = [5, 6, 7].flatMap(part => paper.sections[part]);
    assert.equal(new Set(ids).size, 100, `${paper.label} 卷内不能有重复题`);
    for (const qid of ids) {
      assert.ok(!owner.has(qid), `${qid} 同时出现在 ${owner.get(qid)} 与 ${paper.label}`);
      owner.set(qid, paper.label);
    }
  }
  assert.equal(owner.size, ALL_QUESTIONS.length, '题库所有题目都应被某套试卷使用');
});

test('每套试卷的 Part6/Part7 短文均完整成组', () => {
  for (const paper of MOCK_PAPERS) {
    for (const part of [6, 7]) {
      const need = part === 6 ? 4 : 3;
      const counts = {};
      for (const q of QUESTION_BANK[part]) {
        if (paper.sections[part].includes(q.id)) counts[q.passageId] = (counts[q.passageId] || 0) + 1;
      }
      const vals = Object.values(counts);
      assert.ok(vals.length > 0, `${paper.label} Part${part} 缺短文`);
      assert.ok(vals.every(c => c === need), `${paper.label} Part${part} 存在不完整短文`);
    }
  }
});
