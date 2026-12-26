import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPaper } from '../src/common/exam.js';
import { analyzePassage, analyzeOptions, analyzePoint, analyzeSentence, extractZhTranslation, explainQuestion, wordForm } from '../src/common/explain.js';
import { SENTENCE_ZH, KEYWORD_ZH, PASSAGE_ZH } from '../src/common/translations.js';
import { QUESTION_BANK, PASSAGES } from '../src/common/data.js';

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
  for (const pid of ['GB-04', 'GB-05', 'GB-06', 'GB-07', 'GB-08']) {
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
  const paper = buildPaper('GB-04');
  const p6 = paper.questions.find(q => q.part === 6);
  const p7 = paper.questions.find(q => q.part === 7);
  for (const q of [p6, p7]) {
    const a = analyzePassage(q, paper.questions);
    assert.ok(a, `${q.id} 应有文章分析`);
    assert.ok(a.genre && a.genreTip);
    assert.ok(a.sentences.length > 0);
    assert.ok(a.keyCount > 0, `${q.id} 应有高亮关键句`);
    assert.ok(a.questionCount >= 2);
  }
  assert.equal(analyzePassage(paper.questions[0], paper.questions), null, 'Part5 无短文');
});

test('analyzePoint 返回考点分类、方法与本题解析', () => {
  const q = buildPaper('GB-04').questions[0];
  const p = analyzePoint(q);
  assert.equal(p.topic, q.topic);
  assert.ok(p.name && p.name.length > 0);
  assert.ok(p.tip && p.explanation === q.explanation);
});

test('explainQuestion 覆盖 5 套卷全部 500 题', () => {
  let count = 0;
  for (const pid of ['GB-04', 'GB-05', 'GB-06', 'GB-07', 'GB-08']) {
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

test('analyzeSentence 还原三类题型的完整句并填入答案', () => {
  const paper = buildPaper('GB-04');
  const q5 = paper.questions.find(q => q.part === 5 && /_{2,}/.test(q.question));
  const s5 = analyzeSentence(q5, null);
  assert.equal(s5.filled, true);
  assert.ok(s5.segments.some(x => x.ans && x.text === q5.options[q5.answer]));
  assert.equal(s5.segments.map(x => x.text).join('').includes('_'), false, '题干空格应被答案替换');

  const q6 = paper.questions.find(q => q.part === 6);
  const s6 = analyzeSentence(q6, analyzePassage(q6, paper.questions));
  assert.equal(s6.filled, true);
  assert.ok(s6.segments.some(x => x.ans && x.text === q6.options[q6.answer]));
  assert.ok(s6.before || s6.after, 'Part6 应带前后句语境');

  const q7 = paper.questions.find(q => q.part === 7);
  const s7 = analyzeSentence(q7, analyzePassage(q7, paper.questions));
  assert.equal(s7.filled, true);
  assert.ok(s7.segments.map(x => x.text).join('').length > 10);
  assert.ok(s7.segments.every(x => !x.ans), 'Part7 定位句不插入答案标记');
});

test('extractZhTranslation 只取完整中文译文，不误取单词释义', () => {
  assert.ok(extractZhTranslation('根据最后一段：“洽谈长期广告合同，请联系《山脊路先驱报》的亨利·信，地址是山脊路金街 87 号。”可知，该信息针对广告商。').includes('洽谈长期'));
  assert.equal(extractZhTranslation('“拜访某人” 答案为 A。'), '');
  assert.equal(extractZhTranslation('“consult” 是动词'), '');
});

test('explainQuestion 为每题提供句子解析，Part6/7 带文章概览', () => {
  const paper = buildPaper('GB-05');
  for (const q of paper.questions) {
    const e = explainQuestion(q, paper.questions);
    assert.ok(e.sentence && e.sentence.segments.length > 0, `${q.id} 缺句子解析`);
    assert.ok(e.sentence.tip, `${q.id} 缺解题思路`);
    if (q.part !== 5) {
      assert.ok(e.passage.sentenceCount > 0 && e.passage.wordCount > 0, `${q.id} 缺文章概览`);
    }
  }
});

test('每道题都有中文译文与关键词释义，每篇短文都有全文中文译文', () => {
  const zhRe = /[\u4e00-\u9fff]/;
  const allQ = [5, 6, 7].flatMap(p => QUESTION_BANK[p]);
  for (const q of allQ) {
    const zh = SENTENCE_ZH[q.key];
    assert.ok(zh && zhRe.test(zh) && zh.length >= 4, `题 ${q.key} 缺中文译文`);
    const kws = KEYWORD_ZH[q.key];
    assert.ok(Array.isArray(kws) && kws.length >= 1, `题 ${q.key} 没有关键词`);
    for (const [w, m] of kws) {
      assert.ok(w && w.length >= 2, `题 ${q.key} 关键词为空`);
      assert.ok(m && zhRe.test(m), `题 ${q.key} 关键词 ${w} 缺中文释义`);
    }
  }
  assert.equal(Object.keys(SENTENCE_ZH).length, 1000);
  assert.equal(Object.keys(KEYWORD_ZH).length, 1000);
  for (const p of PASSAGES) {
    const zh = PASSAGE_ZH[p.key];
    assert.ok(zh && zhRe.test(zh) && zh.length > 30, `短文 ${p.key} 缺文章译文`);
  }
  assert.equal(Object.keys(PASSAGE_ZH).length, 190);
});
