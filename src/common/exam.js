// 组卷：专项练习、仿真卷、随机卷。从题库数据组装题目与短文。
import { PASSAGES, QUESTION_BANK, MOCK_PAPERS } from './data.js';

const ALL_QUESTIONS = [5, 6, 7].flatMap(p => QUESTION_BANK[p]);
const byId = new Map(ALL_QUESTIONS.map(q => [q.id, q]));
const passageById = new Map(PASSAGES.map(p => [p.id, p]));

export function getQuestionById(id) {
  return byId.get(id) ?? null;
}

export function getPassageById(id) {
  return passageById.get(id) ?? null;
}

export function buildPractice(part) {
  return (QUESTION_BANK[part] || []).slice().sort((a, b) => a.id.localeCompare(b.id));
}

// 可复现的伪随机数（mulberry32），保证同 seed 抽题一致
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

// 收集题目引用的短文
function collectPassages(questions) {
  const ids = new Set(questions.map(q => q.passageId).filter(Boolean));
  return PASSAGES.filter(p => ids.has(p.id));
}

function assemble(label, sections) {
  const questions = [5, 6, 7].flatMap(part => sections[part].map(id => byId.get(id)));
  return { label, questions, passages: collectPassages(questions) };
}

export function buildPaper(paperId) {
  const paper = MOCK_PAPERS.find(p => p.id === paperId);
  if (!paper) return null;
  return assemble(paper.label, paper.sections);
}

export function buildRandomPaper(seed = 1) {
  const rand = seededRandom(seed);
  const sections = {
    5: shuffle(QUESTION_BANK[5], rand).slice(0, 30).map(q => q.id),
    6: shuffle(QUESTION_BANK[6], rand).slice(0, 16).map(q => q.id),
    7: shuffle(QUESTION_BANK[7], rand).slice(0, 54).map(q => q.id),
  };
  return assemble('随机模考卷', sections);
}
