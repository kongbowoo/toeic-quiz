// 考试引擎：封装考试会话、评分、持久化，供随机模考与往年卷共用（DRY）。
import { createExamSession } from './exam-state.js';
import { gradeAnswers } from './scoring.js';
import { createStore } from './storage.js';

export function createExamEngine(questions, { store: injectedStore = null, paperId = 'RANDOM', title = '限时模考', seed = null, restored = null } = {}) {
  const session = createExamSession(questions, restored);
  const store = injectedStore || createStore();
  const state = {
    questions,
    paperId,
    title,
    current: 0,
    answers: session.answers.slice(),
    flags: new Set(),
    submitted: false,
    result: restored && restored.result ? restored.result : null,
  };

  function sync() {
    state.current = session.current;
    state.answers = session.answers.slice();
    state.flags = new Set(session.flags);
    state.submitted = session.submitted;
  }

  function writeSession(extra = null) {
    // 保留调用方写入的额外字段（如 deadline），避免每次作答覆盖丢失
    const prev = store.getSession('exam') || {};
    store.setSession('exam', {
      ...prev,
      paperId,
      title,
      seed,
      questionIds: questions.map(q => q.id),
      ...session.serialize(),
      result: state.result,
      ...(extra || {}),
    });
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

    goTo(i) { session.goTo(i); sync(); writeSession(); },
    answer(i, choice) { session.answer(i, choice); sync(); writeSession(); },
    toggleFlag(i) { session.toggleFlag(i); sync(); writeSession(); },
    answeredCount() { return session.answeredCount(); },
    currentQuestion() { return questions[session.current]; },
    persist(extra = null) { writeSession(extra); },
    clearSession() { store.clearSession('exam'); },

    submit(durationSec = 0, extra = null) {
      if (session.submitted) return state.result;
      session.submit();
      sync();
      const result = gradeAnswers(questions, session.answers);
      store.addExamResult({
        paperId,
        paperLabel: title,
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
      writeSession(extra);
      return result;
    },
  };
}
