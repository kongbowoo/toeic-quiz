// 考试引擎：封装考试会话、评分、持久化，供随机模考与往年卷共用（DRY）。
import { createExamSession } from './exam-state.js';
import { gradeAnswers } from './scoring.js';
import { createStore } from './storage.js';

export function createExamEngine(questions, { store: injectedStore = null, paperId = 'RANDOM', title = '限时模考' } = {}) {
  const session = createExamSession(questions);
  const store = injectedStore || createStore();
  const state = {
    questions,
    paperId,
    title,
    current: 0,
    answers: session.answers.slice(),
    flags: new Set(),
    submitted: false,
    result: null,
  };

  function sync() {
    state.current = session.current;
    state.answers = session.answers.slice();
    state.flags = new Set(session.flags);
    state.submitted = session.submitted;
  }

  return {
    state,

    // 返回全新快照对象，供 Vue ref 整体替换以触发响应式更新
    snapshot() {
      return {
        questions,
        paperId,
        title,
        current: session.current,
        answers: session.answers.slice(),
        flags: new Set(session.flags),
        submitted: session.submitted,
        result: state.result,
      };
    },

    goTo(i) { session.goTo(i); sync(); },
    answer(i, choice) { session.answer(i, choice); sync(); },
    toggleFlag(i) { session.toggleFlag(i); sync(); },
    answeredCount() { return session.answeredCount(); },
    currentQuestion() { return questions[session.current]; },

    submit(durationSec = 0) {
      if (session.submitted) return state.result;
      session.submit();
      sync();
      const result = gradeAnswers(questions, session.answers);
      store.addExamResult({
        paperId,
        score: result.score,
        correct: result.correct,
        total: result.total,
        durationSec,
        ts: Date.now(),
        details: result.details,
      });
      store.addRecords(result.details.map(d => ({
        questionId: d.questionId, correct: d.correct, chosen: d.chosen, ts: Date.now(),
      })));
      const wrongIds = new Set(store.getWrongIds());
      for (const d of result.details) {
        if (!d.correct && !wrongIds.has(d.questionId)) {
          store.toggleWrong(d.questionId);
          wrongIds.add(d.questionId);
        }
      }
      state.result = result;
      return result;
    },
  };
}
