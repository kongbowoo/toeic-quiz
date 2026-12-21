// 考试会话状态机：管理作答、切题、标记、交卷。纯逻辑，可 Node 测试。
export function createExamSession(questions, initial = null) {
  const snap = initial && typeof initial === 'object' ? initial : {};
  const validChoice = v => Number.isInteger(v) && v >= 0 && v <= 3;
  const state = {
    questions,
    current: Number.isInteger(snap.current) && snap.current >= 0 && snap.current < questions.length ? snap.current : 0,
    answers: questions.map((_, i) => {
      const v = Array.isArray(snap.answers) ? snap.answers[i] : null;
      return validChoice(v) ? v : null;
    }),
    flags: new Set(Array.isArray(snap.flags)
      ? snap.flags.filter(i => Number.isInteger(i) && i >= 0 && i < questions.length)
      : []),
    submitted: snap.submitted === true,
  };

  return {
    get current() { return state.current; },
    get answers() { return state.answers.slice(); },
    get flags() { return state.flags; },
    get submitted() { return state.submitted; },

    goTo(i) {
      if (state.submitted) return;
      if (!Number.isInteger(i) || i < 0 || i >= state.questions.length) return;
      state.current = i;
    },

    answer(i, choice) {
      if (state.submitted) return;
      if (i < 0 || i >= state.answers.length) return;
      if (choice < 0 || choice > 3) return;
      state.answers[i] = choice;
    },

    toggleFlag(i) {
      if (i < 0 || i >= state.questions.length) return;
      if (state.flags.has(i)) state.flags.delete(i);
      else state.flags.add(i);
    },

    answeredCount() {
      return state.answers.filter(a => a !== null).length;
    },

    submit() {
      state.submitted = true;
    },

    serialize() {
      return {
        current: state.current,
        answers: state.answers.slice(),
        flags: Array.from(state.flags),
        submitted: state.submitted,
      };
    },
  };
}
