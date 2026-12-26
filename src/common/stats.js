// 学习统计：仪表盘、进步曲线、错题题目。基于 store 数据计算。
import { getQuestionById } from './exam.js';

export function getDashboard(store) {
  const records = store.getRecords();
  const totalAnswered = records.length;
  const correctCount = records.filter(r => r.correct).length;
  const accuracy = totalAnswered ? Math.round((correctCount / totalAnswered) * 100) : 0;

  const mastery = { 5: 0, 6: 0, 7: 0 };
  for (const part of [5, 6, 7]) {
    const inPart = records.filter(r => getQuestionById(r.questionId)?.part === part);
    mastery[part] = inPart.length
      ? Math.round((inPart.filter(r => r.correct).length / inPart.length) * 100)
      : 0;
  }

  const history = store.getExamHistory();
  const paperDone = history.length;
  const bestScores = {};
  for (const h of history) {
    if (bestScores[h.paperId] === undefined || h.score > bestScores[h.paperId]) {
      bestScores[h.paperId] = h.score;
    }
  }

  return {
    totalAnswered,
    accuracy,
    mastery,
    paperDone,
    wrongCount: getWrongQuestions(store).length,
    bestScores,
  };
}

export function getProgressCurve(store, paperId) {
  return store.getExamHistory(paperId);
}

export function getWrongQuestions(store) {
  return store.getWrongIds().map(id => getQuestionById(id)).filter(Boolean);
}
