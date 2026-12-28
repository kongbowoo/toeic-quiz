// 专项练习逐题状态：按题目 ID 记录作答结果，切换 Part / 刷新 / 错题重做均不丢失。
// 纯逻辑，可 Node 测试。条目格式：{ chosen: 0..3 | null, correct: boolean | null, ts: number }

const object = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
const validChoice = v => Number.isInteger(v) && v >= 0 && v <= 3;

export function normalizeAnswers(raw) {
  const src = object(raw);
  const out = {};
  for (const [id, entry] of Object.entries(src)) {
    if (!id || typeof id !== 'string' || !entry || typeof entry !== 'object') continue;
    const chosen = validChoice(entry.chosen) ? entry.chosen : null;
    const correct = typeof entry.correct === 'boolean' ? entry.correct : null;
    const ts = Number.isFinite(entry.ts) ? entry.ts : 0;
    if (chosen === null && correct === null && !ts) continue;
    out[id] = { chosen, correct, ts };
  }
  return out;
}

export function isAnswered(entry) {
  return !!entry && validChoice(entry.chosen) && typeof entry.correct === 'boolean';
}

export function questionView(question, answers) {
  const entry = object(answers)[question?.id];
  return isAnswered(entry)
    ? { chosen: entry.chosen, answered: true, correct: entry.correct }
    : { chosen: null, answered: false, correct: null };
}

export function partStats(questions, answers) {
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    const entry = object(answers)[q.id];
    if (isAnswered(entry)) {
      answered++;
      if (entry.correct) correct++;
    }
  }
  return { answered, correct, total: questions.length };
}

// 恢复位置：优先上次停留位置，否则定位到第一道未作答题
export function resumeIndex(questions, answers, preferred = null) {
  if (!questions.length) return 0;
  if (Number.isInteger(preferred) && preferred >= 0 && preferred < questions.length) return preferred;
  const first = questions.findIndex(q => !isAnswered(object(answers)[q.id]));
  return first === -1 ? 0 : first;
}

export function putAnswer(answers, id, chosen, correct, ts = Date.now()) {
  return { ...object(answers), [id]: { chosen, correct, ts } };
}

// 重做单题时清除该题旧作答（保留墓碑以便云同步按时间戳收敛）
export function clearAnswer(answers, id, ts = Date.now()) {
  return { ...object(answers), [id]: { chosen: null, correct: null, ts } };
}
