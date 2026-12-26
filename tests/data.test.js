import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PASSAGES, QUESTION_BANK, MOCK_PAPERS } from '../src/common/data.js';

const ALL_QUESTIONS = Object.values(QUESTION_BANK).flat();
const PAPER_IDS = ['GB-02', 'GB-03', 'GB-04', 'GB-05', 'GB-06'];

test('题库共 1000 道真题，Part5/6/7 配额正确', () => {
  assert.equal(ALL_QUESTIONS.length, 1000, '题库应为 1000 道');
  assert.equal(QUESTION_BANK[5].length, 300, 'Part5 应 300 题');
  assert.equal(QUESTION_BANK[6].length, 160, 'Part6 应 160 题');
  assert.equal(QUESTION_BANK[7].length, 540, 'Part7 应 540 题');
});

test('每道题字段齐全、答案合法、选项恰 4 个', () => {
  const ids = new Set();
  for (const q of ALL_QUESTIONS) {
    assert.ok(q.id, '题必须有 id');
    assert.ok(!ids.has(q.id), `题 id 不能重复: ${q.id}`);
    ids.add(q.id);
    assert.ok([5, 6, 7].includes(q.part), `题 part 非法: ${q.id}`);
    assert.ok(q.question && q.question.length > 0, `题缺 question: ${q.id}`);
    assert.equal(q.options.length, 4, `题 options 必须 4 个: ${q.id}`);
    assert.ok(q.options.every(o => o && o.length > 0), `题含空选项: ${q.id}`);
    assert.ok(q.answer >= 0 && q.answer <= 3, `题 answer 非法: ${q.id}`);
    assert.ok(q.explanation && q.explanation.length > 0, `题缺解析: ${q.id}`);
    assert.ok(q.topic, `题缺知识点: ${q.id}`);
  }
});

test('按题干与选项指纹去重，全库 1000 题零重复', () => {
  const fp = q => (q.question + '|' + q.options.join('|')).toLowerCase().replace(/[^a-z0-9]+/g, '');
  const seen = new Set();
  for (const q of ALL_QUESTIONS) {
    const key = fp(q);
    assert.ok(!seen.has(key), `存在重复题: ${q.id}`);
    seen.add(key);
  }
  assert.equal(seen.size, 1000);
});

test('每张真题卷各 Part 配额正确且题 id 都存在', () => {
  const ids = new Set(ALL_QUESTIONS.map(q => q.id));
  assert.equal(MOCK_PAPERS.length, 5, '应有 5 套真题卷');
  assert.deepEqual(MOCK_PAPERS.map(p => p.id), PAPER_IDS);
  for (const paper of MOCK_PAPERS) {
    assert.ok(paper.id && paper.label && paper.year && paper.source, '卷元数据齐全');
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
  assert.equal(PASSAGES.length, 190, '应有 190 篇短文');
  for (const p of PASSAGES) {
    assert.ok(p.id && p.text && p.text.length > 0, '短文需有 id 和 text');
  }
  for (const q of [...QUESTION_BANK[6], ...QUESTION_BANK[7]]) {
    assert.ok(q.passageId, `题 ${q.id} 缺少短文`);
    assert.ok(pids.has(q.passageId), `题 ${q.id} 引用了不存在的短文 ${q.passageId}`);
  }
});

test('5 套试卷题目互不重复，且均来自 1000 题题库', () => {
  const owner = new Map();
  for (const paper of MOCK_PAPERS) {
    const ids = [5, 6, 7].flatMap(part => paper.sections[part]);
    assert.equal(new Set(ids).size, 100, `${paper.label} 卷内不能有重复题`);
    for (const qid of ids) {
      assert.ok(!owner.has(qid), `${qid} 同时出现在 ${owner.get(qid)} 与 ${paper.label}`);
      owner.set(qid, paper.label);
    }
  }
  assert.equal(owner.size, 500, '5 套试卷合计 500 题，互不重复');
});

test('每套试卷的 Part6/Part7 短文均完整成组', () => {
  const byId = new Map(ALL_QUESTIONS.map(q => [q.id, q]));
  for (const paper of MOCK_PAPERS) {
    for (const part of [6, 7]) {
      const counts = {};
      const nums = {};
      for (const qid of paper.sections[part]) {
        const q = byId.get(qid);
        counts[q.passageId] = (counts[q.passageId] || 0) + 1;
        (nums[q.passageId] ||= []).push(Number(qid.split('-')[1]));
      }
      const keys = Object.keys(counts);
      assert.ok(keys.length > 0, `${paper.label} Part${part} 缺短文`);
      for (const pid of keys) {
        assert.ok(counts[pid] >= 2, `${paper.label} ${pid} 题数过少`);
        if (part === 6) assert.equal(counts[pid], 4, `${paper.label} ${pid} 应为 4 题`);
        const sorted = nums[pid].slice().sort((a, b) => a - b);
        assert.equal(sorted[sorted.length - 1] - sorted[0], sorted.length - 1, `${paper.label} ${pid} 题号不连续`);
      }
      assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), part === 6 ? 16 : 54);
    }
  }
});
