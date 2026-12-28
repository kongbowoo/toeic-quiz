<script setup>
import { ref, computed } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { getStore } from '../../common/store-factory.js';
import { buildPractice, getPassageById, getQuestionById } from '../../common/exam.js';
import { explainQuestion } from '../../common/explain.js';
import { getToken } from '../../common/cloud.js';
import { pullAndApply } from '../../common/sync.js';
import {
  normalizeAnswers, isAnswered, questionView, partStats,
  resumeIndex, putAnswer, clearAnswer,
} from '../../common/practice-state.js';

const store = getStore();
const SESSION = 'practice';
const part = ref(5);
const questions = ref([]);
const index = ref(0);
const chosen = ref(null);
const answered = ref(false);
const correctCount = ref(0);
const redoMode = ref(false);
const redoId = ref(null);
const answers = ref({});
let touched = false;

const LEVELS = ['A', 'B', 'C', 'D'];
const stats = computed(() => partStats(questions.value, answers.value));

// 把作答状态同步到地址栏：即使本地存储被清理，刷新后也能从 URL 恢复
function syncUrl() {
  if (typeof window === 'undefined' || !window.history) return;
  try {
    const params = new URLSearchParams();
    if (redoMode.value && questions.value[0]) params.set('id', questions.value[0].id);
    else params.set('part', String(part.value));
    params.set('i', String(index.value));
    params.set('c', chosen.value === null ? '' : String(chosen.value));
    params.set('a', answered.value ? '1' : '0');
    params.set('n', String(correctCount.value));
    const url = new URL(window.location.href);
    url.hash = `#/pages/practice/practice?${params.toString()}`;
    window.history.replaceState(null, '', url.toString());
  } catch { /* ignore */ }
}

// 会话记录当前位置与各 Part 停留点；逐题作答结果单独存 answers.value，切 Part 不覆盖
function saveSession() {
  const s = store.getSession(SESSION) || {};
  const parts = (s.parts && typeof s.parts === 'object' && !Array.isArray(s.parts)) ? { ...s.parts } : {};
  if (!redoMode.value) {
    parts[part.value] = {
      index: index.value,
      chosen: answered.value ? null : chosen.value,
    };
  }
  store.setSession(SESSION, {
    ...s,
    mode: redoMode.value ? 'redo' : 'part',
    part: part.value,
    questionIds: questions.value.map(q => q.id),
    index: index.value,
    chosen: chosen.value,
    answered: answered.value,
    correctCount: correctCount.value,
    parts,
    redoId: redoMode.value ? redoId.value : null,
  });
}

function saveProgress() {
  if (!questions.value.length) return;
  saveSession();
  syncUrl();
}

// 按逐题作答表刷新当前题视图与统计
function applyCurrent() {
  const q = questions.value[index.value];
  if (!q) { chosen.value = null; answered.value = false; return; }
  const v = questionView(q, answers.value);
  chosen.value = v.chosen;
  answered.value = v.answered;
  correctCount.value = partStats(questions.value, answers.value).correct;
}

function restorePartView(p, draftIndex = null, draftChosen = null) {
  answers.value = normalizeAnswers(store.getPracticeAnswers());
  part.value = p;
  redoMode.value = false;
  redoId.value = null;
  questions.value = buildPractice(p);
  const s = store.getSession(SESSION);
  const savedPart = s && s.parts ? s.parts[p] : null;
  const preferred = draftIndex !== null ? draftIndex : savedPart?.index;
  index.value = resumeIndex(questions.value, answers.value, preferred);
  applyCurrent();
  if (!answered.value && index.value === preferred) {
    if (Number.isInteger(draftChosen) && draftChosen >= 0 && draftChosen <= 3) chosen.value = draftChosen;
    else if (savedPart && Number.isInteger(savedPart.chosen) && savedPart.chosen >= 0 && savedPart.chosen <= 3) chosen.value = savedPart.chosen;
  }
}

function parseUrl(options) {
  if (!options) return { i: null, c: null, a: false };
  const i = Number(options.i);
  const rawC = options.c;
  const c = rawC === '' || rawC === undefined || rawC === null ? null : Number(rawC);
  return {
    i: Number.isInteger(i) && i >= 0 ? i : null,
    c: Number.isInteger(c) && c >= 0 && c <= 3 ? c : null,
    a: options.a === '1' || options.a === 1 || options.a === true,
  };
}

// URL 兜底：仅在逐题作答表缺失该题结果时补写，已作答状态以本地/云端为准
function applyUrlAnswer(url, targetIndex) {
  if (targetIndex === null || targetIndex >= questions.value.length) return false;
  const q = questions.value[targetIndex];
  if (isAnswered(answers.value[q.id])) return false;
  if (!url.a || url.c === null) return false;
  answers.value = putAnswer(answers.value, q.id, url.c, url.c === q.answer);
  store.setPracticeAnswers(answers.value);
  return true;
}

// 错题重做：只清除该题旧作答，其余题目与各 Part 进度原样保留
function enterRedo(id) {
  const q = getQuestionById(id);
  if (!q) return false;
  const s = store.getSession(SESSION) || {};
  answers.value = normalizeAnswers(store.getPracticeAnswers());
  if (isAnswered(answers.value[id])) {
    answers.value = clearAnswer(answers.value, id);
    store.setPracticeAnswers(answers.value);
  }
  redoMode.value = true;
  redoId.value = id;
  part.value = q.part;
  questions.value = [q];
  index.value = 0;
  chosen.value = null;
  answered.value = false;
  correctCount.value = 0;
  if (s.mode !== 'redo' && [5, 6, 7].includes(s.part)) s.returnPart = s.part;
  saveSession();
  return true;
}

function sessionMatches(list) {
  const s = store.getSession(SESSION);
  return !!(s && Array.isArray(s.questionIds) && s.questionIds.length === list.length
    && s.questionIds.every((id, i) => id === list[i].id));
}

onLoad((options) => {
  const saved = store.getSession(SESSION);
  const urlPart = options && options.part ? Number(options.part) : null;
  const url = parseUrl(options);

  if (options && options.id && enterRedo(options.id)) {
    applyUrlAnswer(url, 0);
    applyCurrent();
    saveProgress();
    return;
  }
  if (saved && saved.mode === 'redo' && saved.redoId && enterRedo(saved.redoId)) {
    applyUrlAnswer(url, 0);
    applyCurrent();
    saveProgress();
    return;
  }

  // 首页入口不带 part：沿用上次练习的 Part，保证刷新后接着做
  const preferred = urlPart || (saved && saved.mode === 'part' ? saved.part : 5);
  const p = [5, 6, 7].includes(preferred) ? preferred : 5;
  restorePartView(p, sessionMatches(buildPractice(p)) ? null : url.i, url.c);
  if (applyUrlAnswer(url, index.value)) applyCurrent();
  saveProgress();

  if (getToken()) {
    // 本地无进度但已登录：拉取云端进度后再恢复（直接打开练习页也能接上）
    pullAndApply().then(() => {
      if (touched || redoMode.value) return;
      const s = store.getSession(SESSION);
      const cloudPart = s && s.mode === 'part' && !urlPart && [5, 6, 7].includes(s.part) ? s.part : p;
      restorePartView(cloudPart);
      saveProgress();
    }).catch(() => {});
  }
});

// 从错题本 switchTab 过来时触发 onShow（已加载过的 tab 页不会再次 onLoad）
onShow(() => {
  const pending = store.takePendingRedo();
  if (!pending || redoMode.value) return;
  enterRedo(pending);
  saveProgress();
});

const current = computed(() => questions.value[index.value]);
const passage = computed(() => current.value?.passageId ? getPassageById(current.value.passageId) : null);
const isCorrect = computed(() => chosen.value === current.value?.answer);
// 提交后生成完整解答：句子翻译 + 关键词释义 + 本题解析 + 文章解析
const detail = computed(() => (answered.value && current.value ? explainQuestion(current.value, questions.value) : null));
// 文章译文默认折叠，按题展开
const openPassageZh = ref(null);
function togglePassageZh() {
  const id = current.value?.id || null;
  openPassageZh.value = openPassageZh.value === id ? null : id;
}

function select(i) {
  if (answered.value) return;
  touched = true;
  chosen.value = i;
  saveProgress();
}
function submit() {
  if (answered.value || chosen.value === null) return;
  touched = true;
  const q = current.value;
  const correct = chosen.value === q.answer;
  answers.value = putAnswer(answers.value, q.id, chosen.value, correct);
  store.setPracticeAnswers(answers.value);
  if (!correct && !store.getWrongIds().includes(q.id)) store.toggleWrong(q.id);
  store.addRecords([{ questionId: q.id, correct, chosen: chosen.value, ts: Date.now() }]);
  answered.value = true;
  correctCount.value = partStats(questions.value, answers.value).correct;
  saveProgress();
}
function goTo(i) {
  if (i < 0 || i >= questions.value.length) return;
  touched = true;
  index.value = i;
  applyCurrent();
  saveProgress();
}
function next() {
  touched = true;
  if (index.value + 1 >= questions.value.length) {
    if (redoMode.value) {
      const s = store.getSession(SESSION);
      const backPart = s && [5, 6, 7].includes(s.returnPart) ? s.returnPart : (questions.value[0]?.part || 5);
      restorePartView(backPart);
      saveProgress();
      uni.showToast({ title: '重做完成', icon: 'success' });
      setTimeout(() => uni.switchTab({ url: '/pages/wrong/wrong' }), 800);
    } else {
      uni.showModal({
        title: '练习完成',
        content: `Part ${part.value} 共 ${stats.value.total} 题，已作答 ${stats.value.answered} 题，答对 ${stats.value.correct} 题。是否重做本 Part？`,
        confirmText: '重做本 Part',
        cancelText: '返回首页',
        success: (r) => {
          if (r.confirm) {
            const nextAnswers = { ...answers.value };
            for (const q of questions.value) nextAnswers[q.id] = { chosen: null, correct: null, ts: Date.now() };
            answers.value = nextAnswers;
            store.setPracticeAnswers(answers.value);
            index.value = 0; chosen.value = null; answered.value = false; correctCount.value = 0;
            saveProgress();
          } else {
            saveProgress();
            uni.switchTab({ url: '/pages/index/index' });
          }
        },
      });
    }
    return;
  }
  goTo(index.value + 1);
}
function switchPart(p) {
  if (p === part.value && !redoMode.value) return;
  touched = true;
  saveSession();
  restorePartView(p);
  saveProgress();
}
</script>

<template>
  <view class="page">
    <view class="head">
      <view class="head-eyebrow">{{ redoMode ? 'REDO · 错题重做' : 'PRACTICE · 专项练习' }}</view>
      <view class="head-title">{{ redoMode ? '错题重做' : '专项练习 · Part ' + part }}</view>
      <view class="head-sub">{{ redoMode ? '重新作答这道错题' : '逐题作答，提交后查看中文译文与关键词释义' }}</view>
    </view>

    <view class="card" v-if="current">
      <view class="meta">
        <text class="badge">Part {{ current.part }} · {{ current.topic }}</text>
        <text class="counter">{{ index + 1 }} / {{ questions.length }}</text>
      </view>

      <view class="passage" v-if="passage">
        <view class="passage-tag">{{ passage.part === 6 ? '段落' : '阅读短文' }}</view>
        <template v-if="detail && detail.passage">
          <text
            v-for="s in detail.passage.sentences"
            :key="s.index"
            class="passage-text"
            :class="{ 'key-sent': s.key }"
          >{{ s.text }} </text>
        </template>
        <text v-else class="passage-text">{{ passage.text }}</text>
      </view>

      <view class="question">{{ current.question }}</view>

      <view class="options">
        <view
          v-for="(opt, i) in current.options"
          :key="i"
          class="option"
          :class="{ selected: !answered && chosen === i, correct: answered && i === current.answer, wrong: answered && i === chosen && i !== current.answer }"
          @tap="select(i)"
        >
          <text class="opt-key">{{ LEVELS[i] }}</text>
          <text class="opt-text">{{ opt }}</text>
        </view>
      </view>

      <view class="explain" v-if="answered && detail">
        <view class="explain-head" :class="isCorrect ? 'right' : 'incorrect'">{{ isCorrect ? '回答正确' : '回答错误' }} · 正确答案 {{ LEVELS[current.answer] }}</view>

        <!-- 句子翻译：填入答案的完整句 + 中文译文 + 关键词释义 -->
        <view class="ex-block">
          <view class="ex-label"><text>句子翻译</text><text class="ex-pill">{{ detail.sentence.label }}</text></view>
          <view class="sent-box">
            <text v-if="detail.sentence.before" class="sent-ctx">{{ detail.sentence.before }} </text>
            <text class="sent-main"><text v-for="(seg, si) in detail.sentence.segments" :key="si" :class="{ 'ans-mark': seg.ans }">{{ seg.text }}</text></text>
            <text v-if="detail.sentence.after" class="sent-ctx"> {{ detail.sentence.after }}</text>
          </view>
          <view class="sent-line" v-if="!detail.sentence.filled && detail.part === 5">
            <text class="k">答案</text><text class="v">原题题干未保留空格，正确答案为 <text class="ans-inline">{{ detail.sentence.answerText }}</text>。</text>
          </view>
          <view class="trans-box" v-if="detail.sentence.zh">
            <text class="trans-k">中文译文</text>
            <text class="trans-v">{{ detail.sentence.zh }}</text>
          </view>
          <view class="kw-block" v-if="detail.sentence.keywords.length">
            <text class="kw-title">关键词</text>
            <view class="kw-row" v-for="kw in detail.sentence.keywords" :key="kw.word">
              <text class="kw-word">{{ kw.word }}</text>
              <text class="kw-mean">{{ kw.mean }}</text>
            </view>
          </view>
          <view class="sent-line">
            <text class="k">解题思路</text><text class="v">{{ detail.sentence.tip }}</text>
          </view>
        </view>

        <!-- 本题解析 -->
        <view class="ex-block">
          <view class="ex-label"><text>本题解析</text><text class="ex-pill">{{ detail.point.name }}</text></view>
          <text class="explain-text">{{ detail.point.explanation }}</text>
        </view>

        <!-- 文章解析（Part 6 / 7） -->
        <view class="ex-block" v-if="detail.passage">
          <view class="ex-label"><text>文章解析</text><text class="ex-pill">{{ detail.passage.genre }}</text></view>
          <view class="art-meta">共 {{ detail.passage.sentenceCount }} 句 · 约 {{ detail.passage.wordCount }} 词 · 本篇 {{ detail.passage.questionCount }} 题</view>
          <view class="sent-line">
            <text class="k">阅读要点</text><text class="v">{{ detail.passage.genreTip }}</text>
          </view>
          <view class="sent-line">
            <text class="k">定位说明</text><text class="v">上方短文中高亮句为本题解析的原文依据，并附前后句语境。</text>
          </view>
          <view class="art-zh-toggle" @tap="togglePassageZh">{{ openPassageZh === current.id ? '收起文章译文 ↑' : '展开文章译文 ↓' }}</view>
          <view class="art-zh" v-if="openPassageZh === current.id && detail.passage.zh">{{ detail.passage.zh }}</view>
        </view>
      </view>

      <view class="action-row">
        <button class="btn-ghost" v-if="index > 0" @tap="goTo(index - 1)">← 上一题</button>
        <button class="btn-primary" v-if="!answered" :disabled="chosen === null" @tap="submit">提交答案</button>
        <button class="btn-primary" v-else @tap="next">{{ index + 1 === questions.length ? '完成练习' : '下一题 →' }}</button>
      </view>
    </view>

    <view class="side-card" v-if="!redoMode">
      <view class="card-title">SWITCH · 切换 Part</view>
      <view class="part-tabs">
        <button
          v-for="p in [5, 6, 7]"
          :key="p"
          class="part-tab"
          :class="{ active: part === p }"
          @tap="switchPart(p)"
        >Part {{ p }}</button>
      </view>
      <view class="mini-stat"><text>已作答</text><text class="v">{{ stats.answered }} / {{ stats.total }}</text></view>
      <view class="mini-stat"><text>答对</text><text class="v green">{{ stats.correct }}</text></view>
      <view class="sheet-title">题号 · 点选回看</view>
      <view class="sheet-grid">
        <view
          v-for="(q, qi) in questions"
          :key="q.id"
          class="sheet-item"
          :class="{ done: isAnswered(answers[q.id]), current: qi === index }"
          @tap="goTo(qi)"
        >{{ qi + 1 }}</view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 20rpx 24rpx 180rpx;
  background-color: var(--paper);
  background-image: radial-gradient(120% 50% at 100% 0%, rgba(29, 63, 143, 0.08), transparent 62%);
}

/* 页眉 */
.head { padding: 16rpx 8rpx 24rpx; }
.head-eyebrow { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.18em; color: var(--ink-3); }
.head-title { font-family: var(--font-display); font-size: 48rpx; font-weight: 700; color: var(--ink); letter-spacing: -0.01em; line-height: 1.25; margin-top: 8rpx; }
.head-sub { font-size: 24rpx; color: var(--ink-3); margin-top: 8rpx; }

/* 题卡：纸卡 + 发丝边 */
.card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 14rpx; padding: 28rpx 26rpx; }
.meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22rpx; }
.badge { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.04em; color: var(--accent-word); background: rgba(29, 63, 143, 0.07); border: 2rpx solid rgba(29, 63, 143, 0.3); padding: 4rpx 14rpx; border-radius: 6rpx; }
.counter { font-family: var(--font-mono); font-size: 22rpx; color: var(--ink-3); font-variant-numeric: tabular-nums; }

/* 阅读材料：衬线正文，像印刷读物 */
.passage { background: #faf7f0; border-left: 4rpx solid var(--accent-word); border-radius: 0 10rpx 10rpx 0; padding: 22rpx 24rpx; margin-bottom: 24rpx; }
.passage-tag { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--accent-word); margin-bottom: 10rpx; }
.passage-text { font-family: var(--font-display); font-size: 28rpx; line-height: 1.85; color: var(--ink-2); }
.question { font-family: var(--font-display); font-size: 34rpx; font-weight: 700; line-height: 1.6; color: var(--ink); margin-bottom: 26rpx; }

/* 选项：发丝描边，选中靛蓝 / 正确绿 / 错误红 */
.options { display: flex; flex-direction: column; gap: 14rpx; }
.option { display: flex; align-items: center; gap: 18rpx; padding: 20rpx 22rpx; border: 2rpx solid var(--rule); border-radius: 10rpx; background: #fffefb; transition: border-color 0.15s ease, background-color 0.15s ease; }
.opt-key { width: 46rpx; height: 46rpx; flex-shrink: 0; border-radius: 6rpx; display: grid; place-items: center; border: 2rpx solid var(--rule-strong); font-family: var(--font-mono); font-weight: 700; font-size: 22rpx; color: var(--ink-2); }
.opt-text { font-size: 28rpx; color: var(--ink); line-height: 1.5; }
.option.selected { border-color: var(--accent-word); background: #eef2fb; }
.option.selected .opt-key { background: var(--accent-word); border-color: var(--accent-word); color: #fff; }
.option.correct { border-color: var(--ok-green); background: #eef7ef; }
.option.correct .opt-key { background: var(--ok-green); border-color: var(--ok-green); color: #fff; }
.option.wrong { border-color: var(--accent-wrong); background: rgba(184, 69, 42, 0.07); }
.option.wrong .opt-key { background: var(--accent-wrong); border-color: var(--accent-wrong); color: #fff; }

/* 解析 */
.explain { margin-top: 26rpx; padding: 22rpx 24rpx; border-radius: 10rpx; background: #faf7f0; border: 2rpx solid var(--rule); }
.explain-head { font-size: 26rpx; font-weight: 700; margin-bottom: 10rpx; }
.explain-head.right { color: var(--ok-green); }
.explain-head.incorrect { color: var(--accent-wrong); }
.explain-text { font-size: 26rpx; line-height: 1.8; color: var(--ink-2); }

/* 解答分段：句子 / 本题 / 选项 / 文章 */
.ex-block { margin-top: 20rpx; padding-top: 18rpx; border-top: 2rpx dashed var(--rule); }
.ex-label { display: flex; justify-content: space-between; align-items: center; font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--ink-3); margin-bottom: 12rpx; }
.ex-pill { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0; color: var(--accent-word); border: 2rpx solid rgba(29, 63, 143, 0.3); background: rgba(29, 63, 143, 0.07); padding: 2rpx 12rpx; border-radius: 6rpx; }
.sent-box { background: #fffefb; border: 2rpx solid var(--rule); border-radius: 8rpx; padding: 16rpx 18rpx; font-family: var(--font-display); font-size: 27rpx; line-height: 1.8; color: var(--ink-2); }
.sent-main { color: var(--ink); }
.sent-ctx { color: var(--ink-3); }
.ans-mark { color: var(--ok-green); font-weight: 700; background: rgba(31, 138, 91, 0.1); border-bottom: 2rpx solid var(--ok-green); padding: 0 4rpx; border-radius: 4rpx; }
.ans-inline { color: var(--ok-green); font-weight: 700; }
.sent-line { margin-top: 12rpx; font-size: 24rpx; line-height: 1.75; }
.sent-line .k { font-family: var(--font-mono); font-size: 20rpx; color: var(--amber); margin-right: 10rpx; }
.sent-line .v { color: var(--ink-2); }
.passage-text.key-sent { background: rgba(146, 64, 14, 0.12); color: var(--ink); border-bottom: 2rpx solid var(--amber); }

/* 译文与关键词 */
.trans-box { margin-top: 14rpx; padding: 16rpx 18rpx; border-radius: 8rpx; background: #fffefb; border: 2rpx solid var(--rule); border-left: 4rpx solid var(--accent-word); }
.trans-k { display: block; font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.1em; color: var(--accent-word); margin-bottom: 6rpx; }
.trans-v { display: block; font-size: 28rpx; line-height: 1.8; color: var(--ink); }
.kw-block { margin-top: 16rpx; }
.kw-title { display: block; font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.1em; color: var(--ink-3); margin-bottom: 6rpx; }
.kw-row { display: flex; align-items: baseline; gap: 14rpx; padding: 8rpx 0; border-bottom: 2rpx dotted var(--rule); }
.kw-row:last-child { border-bottom: none; }
.kw-word { flex-shrink: 0; font-family: var(--font-mono); font-size: 24rpx; font-weight: 700; color: var(--accent-word); }
.kw-mean { font-size: 24rpx; color: var(--ink-2); line-height: 1.55; }

/* 文章解析 */
.art-meta { font-family: var(--font-mono); font-size: 21rpx; color: var(--ink-3); margin-bottom: 6rpx; }
.art-zh-toggle { margin-top: 14rpx; font-family: var(--font-mono); font-size: 22rpx; color: var(--accent-word); padding: 8rpx 2rpx; }
.art-zh { margin-top: 10rpx; padding: 16rpx 18rpx; border-radius: 8rpx; background: #fffefb; border: 2rpx solid var(--rule); font-size: 26rpx; line-height: 1.85; color: var(--ink-2); }

/* 主操作 */
.action-row { display: flex; gap: 14rpx; margin-top: 28rpx; }
.btn-primary { flex: 1; margin: 0; width: 100%; height: 88rpx; line-height: 88rpx; background: var(--accent-word); color: #fff; font-size: 28rpx; font-weight: 700; border-radius: 12rpx; }
.btn-ghost { flex: 0 0 auto; margin: 0; padding: 0 24rpx; height: 88rpx; line-height: 88rpx; background: transparent; border: 2rpx solid var(--rule-strong); color: var(--ink-2); font-size: 26rpx; border-radius: 12rpx; }
.btn-primary::after, .btn-ghost::after { border: none; }
.btn-primary[disabled] { opacity: 0.45; }

/* 侧栏：纸卡 + 索引下划线标签 */
.side-card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 14rpx; padding: 24rpx; margin-top: 20rpx; }
.card-title { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--ink-3); margin-bottom: 8rpx; }
.part-tabs { display: flex; border-bottom: 2rpx solid var(--rule); margin-bottom: 12rpx; }
.part-tab { flex: 1; margin: 0; height: 72rpx; line-height: 72rpx; padding: 0; font-size: 26rpx; border-radius: 0; background: transparent; color: var(--ink-3); border-bottom: 4rpx solid transparent; }
.part-tab::after { border: none; }
.part-tab.active { color: var(--ink); font-weight: 700; border-bottom-color: var(--accent-word); }
.mini-stat { display: flex; justify-content: space-between; align-items: baseline; font-size: 24rpx; padding: 14rpx 0; color: var(--ink-2); border-bottom: 2rpx solid var(--rule); }
.mini-stat:last-child { border-bottom: none; padding-bottom: 0; }
.mini-stat .v { font-family: var(--font-mono); font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }
.mini-stat .v.green { color: var(--ok-green); }
.sheet-title { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.1em; color: var(--ink-3); margin-top: 18rpx; }
.sheet-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8rpx; margin-top: 10rpx; }
.sheet-item { aspect-ratio: 1; display: grid; place-items: center; font-family: var(--font-mono); font-size: 20rpx; border-radius: 6rpx; background: #faf7f0; border: 2rpx solid var(--rule); color: var(--ink-3); font-variant-numeric: tabular-nums; }
.sheet-item.done { background: rgba(31, 138, 91, 0.12); border-color: var(--ok-green); color: var(--ok-green); font-weight: 700; }
.sheet-item.current { outline: 3rpx solid var(--accent-word); outline-offset: 1rpx; }

/* 入场 */
@media (prefers-reduced-motion: no-preference) {
  .card, .side-card { animation: rise 0.34s var(--ease-out) both; }
  .side-card { animation-delay: 60ms; }
  @keyframes rise { from { opacity: 0; transform: translateY(14rpx); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  .card, .side-card { animation: none; }
}

/* H5 交互态 */
@media (hover: hover) {
  .option:not(.selected):not(.correct):not(.wrong):hover { border-color: var(--rule-strong); }
  .option.selected:hover { background: #eef2fb; }
  .btn-primary:hover { background: #17357a; }
  .part-tab:hover { color: var(--ink); }
}
.option:focus-visible, .btn-primary:focus-visible, .part-tab:focus-visible { outline: 2px solid var(--accent-word); outline-offset: 2px; }

/* PC 宽屏：题卡 + 侧栏两栏，避免单列被拉长 */
@media (min-width: 768px) {
  .page { display: grid; grid-template-columns: minmax(0, 1fr) 250px; column-gap: 20px; align-items: start; align-content: start; }
  .head { grid-column: 1 / -1; }
  .card { grid-column: 1; }
  .side-card { grid-column: 2; margin-top: 0; }
}
</style>
