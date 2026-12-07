// 评分与托业分数换算（纯函数，无 DOM 依赖）

export function toeicScore(correct, total) {
  if (total <= 0 || correct <= 0) return 5;
  const ratio = Math.min(1, Math.max(0, correct / total));
  // 分段线性：0→5，50%→495，100%→990
  const score = ratio <= 0.5
    ? 5 + 980 * ratio
    : 495 + 990 * (ratio - 0.5);
  return Math.max(5, Math.min(990, Math.round(score)));
}

export function gradeAnswers(questions, answers) {
  const byPart = {};
  const details = [];
  let correct = 0;

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const chosen = answers[i] ?? null;
    const isCorrect = chosen !== null && chosen === q.answer;
    if (isCorrect) correct++;

    if (!byPart[q.part]) byPart[q.part] = { correct: 0, total: 0 };
    byPart[q.part].total++;
    if (isCorrect) byPart[q.part].correct++;

    details.push({ questionId: q.id, correct: isCorrect, chosen });
  }

  const total = questions.length;
  return {
    correct,
    total,
    score: toeicScore(correct, total),
    byPart,
    details,
  };
}
