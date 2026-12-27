import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PASSAGES, QUESTION_BANK, MOCK_PAPERS } from '../src/common/data.js';

const IDMAP = JSON.parse(fs.readFileSync(new URL('../tools/id_map.json', import.meta.url), 'utf8'));

const ALL_QUESTIONS = Object.values(QUESTION_BANK).flat();
const PAPER_IDS = ['GB-04', 'GB-05', 'GB-06', 'GB-07', 'GB-08'];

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

test('稳定 ID 锁定：题目与短文的 key→id 必须与 tools/id_map.json 一致', () => {
  const qmap = IDMAP.questions;
  const pmap = IDMAP.passages;

  const keys = new Set();
  for (const q of ALL_QUESTIONS) {
    assert.ok(q.key, `题缺稳定键 key: ${q.id}`);
    assert.ok(!keys.has(q.key), `题 key 重复: ${q.key}`);
    keys.add(q.key);
    assert.equal(qmap[q.key], q.id, `题 ${q.key} 的 ID 与映射表不一致（旧题 ID 被改动）`);
  }
  for (const p of PASSAGES) {
    assert.ok(p.key, `短文缺稳定键 key: ${p.id}`);
    assert.equal(pmap[p.key], p.id, `短文 ${p.key} 的 ID 与映射表不一致`);
  }

  // 映射表只增不减：允许保留已下架题目的旧条目，但 ID 必须一对一，且编号必须小于 next 水位
  assert.ok(Object.keys(qmap).length >= ALL_QUESTIONS.length, '映射表题目条目不得少于题库');
  assert.ok(Object.keys(pmap).length >= PASSAGES.length, '映射表短文条目不得少于短文数');
  assert.equal(new Set(Object.values(qmap)).size, Object.keys(qmap).length, '映射表题目 ID 必须唯一');
  assert.equal(new Set(Object.values(pmap)).size, Object.keys(pmap).length, '映射表短文 ID 必须唯一');

  const limit = { 5: IDMAP.next.q5, 6: IDMAP.next.q6, 7: IDMAP.next.q7 };
  for (const q of ALL_QUESTIONS) {
    const n = Number(q.id.split('-')[1]);
    assert.ok(n < limit[q.part], `题 ${q.key} 的编号 ${q.id} 不在水位内（next=${limit[q.part]}）`);
  }
  for (const p of PASSAGES) {
    const n = Number(p.id.split('-')[1]);
    const key = p.part === 6 ? 'p6' : 'p7';
    assert.ok(n < IDMAP.next[key], `短文 ${p.key} 的编号 ${p.id} 不在水位内（next=${IDMAP.next[key]}）`);
  }
});

test('题干与选项文本质量：空格齐全、无重复选项、无页面残留与全角标点', () => {
  const LEAK = /(?:#\s*)?PART\s*[567]\b|Directions\s*[:：]|新托业全真题库|全新全真题库|GO ON TO THE NEXT PAGE|目标分数|Questions?\s*\d+\s*[-–—]\s*\d+\s*refer/i;
  const FW = /[，；：！（）]/;

  for (const q of ALL_QUESTIONS) {
    // Part5 是单句填空，题干必须保留空位占位符，否则无法作答
    if (q.part === 5) {
      assert.match(q.question, /_{2,}/, `Part5 题干缺空格: ${q.id} ${q.key}`);
    }
    // 题干不应残留题号、LaTeX 转义、页面说明或全角标点
    assert.doesNotMatch(q.question, /^\s*\d{2,3}\.\s/, `题干残留题号: ${q.id}`);
    assert.doesNotMatch(q.question, /\\_|\$\\_/, `题干残留 LaTeX: ${q.id}`);
    assert.doesNotMatch(q.question, /[А-Яа-я〓]|\$\\[a-zA-Z]+/, `题干含 OCR 乱码: ${q.id}`);
    assert.doesNotMatch(q.question, LEAK, `题干混入页面说明: ${q.id}`);
    assert.doesNotMatch(q.question, FW, `题干含全角标点: ${q.id}`);
    assert.doesNotMatch(q.question, /\s{2,}/, `题干含多余空格: ${q.id}`);

    // 选项：四选一互不相同、无页面残留、无全角标点、无断词空格
    const opts = q.options.map(o => o.trim());
    assert.equal(new Set(opts.map(o => o.toLowerCase())).size, 4, `选项重复: ${q.id} ${JSON.stringify(opts)}`);
    for (const o of opts) {
      assert.doesNotMatch(o, LEAK, `选项混入页面说明: ${q.id} ${o}`);
      assert.doesNotMatch(o, FW, `选项含全角标点: ${q.id} ${o}`);
      assert.doesNotMatch(o, /[a-z]- [a-z]/, `选项含断词空格: ${q.id} ${o}`);
    }
    // 解析不应夹带页面页眉/页脚
    assert.doesNotMatch(q.explanation, /GO ON TO THE NEXT PAGE|新托业全真题库|目标分数/, `解析混入页面页眉: ${q.id}`);
  }

  for (const p of PASSAGES) {
    assert.doesNotMatch(p.text, LEAK, `短文混入页面说明: ${p.id}`);
    assert.doesNotMatch(p.text, FW, `短文含全角标点: ${p.id}`);
  }
});

test('短文文本质量：无 OCR 乱码、LaTeX 残留、断词与全角标点', () => {
  for (const p of PASSAGES) {
    assert.doesNotMatch(p.text, /[〓А-Яа-я]/, `短文含 OCR 乱码: ${p.id}`);
    assert.doesNotMatch(p.text, /\$\\[a-zA-Z]+|\\_/, `短文含 LaTeX 残留: ${p.id}`);
    assert.doesNotMatch(p.text, /[，；：！？（）]/, `短文含全角标点: ${p.id}`);
    assert.doesNotMatch(p.text, /\s{2,}/, `短文含多余空格: ${p.id}`);
    assert.doesNotMatch(p.text, /[a-z]- [a-z]/, `短文含断词空格: ${p.id}`);
    assert.doesNotMatch(p.text, /[ap]\.m\.(?=[A-Za-z])/i, `短文时间后缺空格: ${p.id}`);
  }
  // Part6 每篇短文的空格标记数应与对应题目数一致
  const p6ByPass = new Map();
  for (const q of QUESTION_BANK[6]) {
    p6ByPass.set(q.passageId, (p6ByPass.get(q.passageId) || 0) + 1);
  }
  for (const p of PASSAGES.filter(x => x.part === 6)) {
    const blanks = (p.text.match(/\(\d+\)\s*_{2,}/g) || []).length;
    assert.equal(blanks, p6ByPass.get(p.id) || 0, `Part6 短文空格数与题数不符: ${p.id}`);
  }
});
