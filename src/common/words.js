// 单词学习与考核的纯逻辑层，可 Node 测试。
import { WORD_CATEGORIES } from './words-data.js';

export function getCategories() {
  return WORD_CATEGORIES.map(c => ({
    id: c.id, name: c.name, desc: c.desc, color: c.color, count: c.words.length,
  }));
}

export function getCategory(id) {
  return WORD_CATEGORIES.find(c => c.id === id) || null;
}

export function getWords(categoryId) {
  const c = getCategory(categoryId);
  return c ? c.words : [];
}

export function getAllWords() {
  return WORD_CATEGORIES.flatMap(c => c.words);
}

function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rand) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 从分类中抽 10 题：英译中 / 中译英各半，选项为同分类其他词的释义或单词
export function buildQuiz(categoryId, seed = 1, limit = 10) {
  const words = getWords(categoryId);
  if (words.length < 4) return [];
  const rand = seededRandom(seed);
  const picked = shuffle(words, rand).slice(0, Math.min(limit, words.length));
  return picked.map((w, i) => {
    const toChinese = i % 2 === 0;
    const distractors = shuffle(words.filter(x => x.id !== w.id), rand).slice(0, 3);
    const options = shuffle([
      toChinese ? w.meaning : w.word,
      ...distractors.map(x => toChinese ? x.meaning : x.word),
    ], rand);
    return {
      id: w.id,
      prompt: toChinese ? w.word : w.meaning,
      hint: toChinese ? '选择正确释义' : '选择对应单词',
      options,
      answer: options.indexOf(toChinese ? w.meaning : w.word),
      word: w,
    };
  });
}

export function gradeQuiz(questions, answers) {
  const total = questions.length;
  let correct = 0;
  const details = questions.map((q, i) => {
    const chosen = answers[i] ?? null;
    const ok = chosen === q.answer;
    if (ok) correct++;
    return { wordId: q.id, word: q.word.word, chosen, answer: q.answer, correct: ok };
  });
  return { total, correct, score: total ? Math.round(correct / total * 100) : 0, details };
}
