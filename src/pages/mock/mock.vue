<script setup>
import { ref, computed } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import { createExamEngine } from '../../common/exam-engine.js';
import { getStore } from '../../common/store-factory.js';
import { buildRandomPaper, buildPaper, getPassageById } from '../../common/exam.js';

const EXAM_SECONDS = 75 * 60;
const stage = ref('setup'); // setup | exam | result
const engine = ref(null);
const secondsLeft = ref(EXAM_SECONDS);
const result = ref(null);
const paperId = ref('');
const paperTitle = ref('随机模考');
const store = getStore();
let timer = null;
let deadline = 0;
let examSeed = null;

// #ifdef H5
// 作答状态同步到地址栏：本地存储被清理时刷新仍可恢复整场考试
function syncUrl() {
  if (typeof window === 'undefined' || !window.history || !engine.value) return;
  try {
    const st = engine.value.snapshot();
    const params = new URLSearchParams();
    if (paperId.value) params.set('paper', paperId.value);
    if (Number.isInteger(examSeed)) params.set('seed', String(examSeed));
    params.set('cur', String(st.current));
    params.set('ans', st.answers.map(a => (a === null ? '-' : String(a))).join(''));
    if (st.flags.size) params.set('fl', Array.from(st.flags).sort((a, b) => a - b).join(','));
    if (Number.isFinite(deadline)) params.set('dl', String(deadline));
    if (st.submitted) params.set('sub', '1');
    const url = new URL(window.location.href);
    url.hash = `#/pages/mock/mock?${params.toString()}`;
    window.history.replaceState(null, '', url.toString());
  } catch { /* ignore */ }
}
function clearUrlState() {
  if (typeof window === 'undefined' || !window.history) return;
  try {
    const url = new URL(window.location.href);
    url.hash = paperId.value ? `#/pages/mock/mock?paper=${paperId.value}` : '#/pages/mock/mock';
    window.history.replaceState(null, '', url.toString());
  } catch { /* ignore */ }
}
// #endif

// state 用 ref 持有引擎快照；每次操作后整体替换引用，确保 Vue 响应式更新
const state = ref(null);
function refreshState() {
  if (engine.value) state.value = engine.value.snapshot();
}
const currentQ = computed(() => state.value?.questions?.[state.value.current]);
const passage = computed(() => currentQ.value?.passageId ? getPassageById(currentQ.value.passageId) : null);
const LEVELS = ['A', 'B', 'C', 'D'];

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function clearTimer() {
  if (timer) { clearInterval(timer); timer = null; }
}

function idsMatch(questions, ids) {
  return Array.isArray(ids) && ids.length === questions.length && ids.every((id, i) => id === questions[i].id);
}

// 刷新/重进页面后恢复同一份试卷的作答状态
function restore() {
  const saved = store.getSession('exam');
  if (!saved || !Array.isArray(saved.questionIds) || saved.questionIds.length === 0) return false;
  let built;
  let seed = null;
  let pid = '';
  if (paperId.value) {
    built = buildPaper(paperId.value);
    if (!built) return false;
    pid = paperId.value;
  } else if (saved.paperId && saved.paperId !== 'RANDOM') {
    built = buildPaper(saved.paperId);
    if (!built) return false;
    pid = saved.paperId;
    paperId.value = pid;
  } else {
    // 随机卷依赖 seed 复现同一批题目
    if (!Number.isInteger(saved.seed)) return false;
    seed = saved.seed;
    built = buildRandomPaper(seed);
    pid = 'RANDOM';
  }
  if (!idsMatch(built.questions, saved.questionIds)) return false;
  examSeed = seed;
  engine.value = createExamEngine(built.questions, {
    store,
    paperId: pid,
    title: saved.title || built.label,
    seed,
    restored: saved,
  });
  paperTitle.value = saved.title || built.label;
  deadline = Number.isFinite(saved.deadline) ? saved.deadline : Date.now() + EXAM_SECONDS * 1000;
  enterExam();
  return true;
}

// 从地址栏参数恢复进行中的考试（本地会话丢失时的兜底）
function restoreFromUrl(options) {
  if (!options || options.ans === undefined || options.cur === undefined) return false;
  if (options.sub === '1') return false; // 成绩报告依赖本地会话，无法仅凭 URL 重建
  const ansStr = String(options.ans);
  const cur = Number(options.cur);
  if (!Number.isInteger(cur)) return false;
  let built;
  let seed = null;
  let pid = '';
  if (paperId.value) {
    built = buildPaper(paperId.value);
    if (!built) return false;
    pid = paperId.value;
  } else {
    const s = Number(options.seed);
    if (!options.seed || !Number.isInteger(s)) return false;
    seed = s;
    built = buildRandomPaper(seed);
    pid = 'RANDOM';
  }
  if (ansStr.length !== built.questions.length) return false;
  const answers = ansStr.split('').map(ch => (ch >= '0' && ch <= '3' ? Number(ch) : null));
  const flags = String(options.fl || '').split(',').map(Number).filter(i => Number.isInteger(i) && i >= 0 && i < built.questions.length);
  const restored = {
    current: Math.max(0, Math.min(cur, built.questions.length - 1)),
    answers,
    flags,
    submitted: false,
  };
  examSeed = seed;
  engine.value = createExamEngine(built.questions, {
    store,
    paperId: pid,
    title: paperId.value ? (paperTitle.value || built.label) : built.label,
    seed,
    restored,
  });
  paperTitle.value = paperId.value ? (paperTitle.value || built.label) : built.label;
  const dl = Number(options.dl);
  deadline = Number.isFinite(dl) && dl > 0 ? dl : Date.now() + EXAM_SECONDS * 1000;
  enterExam();
  return true;
}

function enterExam() {
  refreshState();
  secondsLeft.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  clearTimer();
  if (state.value.submitted) {
    result.value = state.value.result;
    stage.value = 'result';
    return;
  }
  stage.value = 'exam';
  engine.value.persist({ deadline });
  // #ifdef H5
  syncUrl();
  // #endif
  timer = setInterval(tick, 1000);
  tick(); // 已超时则立即交卷
}

function start() {
  let built;
  let seed = null;
  if (paperId.value) {
    built = buildPaper(paperId.value);
    if (!built) { uni.showToast({ title: '试卷不存在', icon: 'none' }); return; }
  } else {
    seed = Date.now() % 100000;
    built = buildRandomPaper(seed);
  }
  examSeed = seed;
  engine.value = createExamEngine(built.questions, {
    store,
    paperId: paperId.value || 'RANDOM',
    title: paperId.value ? paperTitle.value : built.label,
    seed,
  });
  deadline = Date.now() + EXAM_SECONDS * 1000;
  enterExam();
}

onLoad((options) => {
  if (options && options.paper) {
    const built = buildPaper(options.paper);
    if (built) {
      paperId.value = options.paper;
      paperTitle.value = built.label;
    } else {
      // 试卷无效：清空标记，退回随机模考入口，避免点开始卡死
      paperId.value = '';
      uni.showToast({ title: '试卷不存在', icon: 'none' });
    }
  }
  if (restore()) return;
  if (restoreFromUrl(options)) return;
  if (paperId.value) start(); // 往年卷直接进入考试
});

function tick() {
  if (!engine.value || engine.value.state.submitted) return;
  secondsLeft.value = Math.max(0, Math.round((deadline - Date.now()) / 1000));
  if (secondsLeft.value === 0) submitExam();
}

function select(i) {
  if (!engine.value) return;
  engine.value.answer(state.value.current, i);
  refreshState();
  // #ifdef H5
  syncUrl();
  // #endif
}
function goTo(i) {
  engine.value?.goTo(i); refreshState();
  // #ifdef H5
  syncUrl();
  // #endif
}
function prev() {
  if (engine.value) {
    engine.value.goTo(state.value.current - 1); refreshState();
    // #ifdef H5
    syncUrl();
    // #endif
  }
}
function next() {
  if (engine.value) {
    engine.value.goTo(state.value.current + 1); refreshState();
    // #ifdef H5
    syncUrl();
    // #endif
  }
}
function toggleFlag() {
  if (engine.value) {
    engine.value.toggleFlag(state.value.current); refreshState();
    // #ifdef H5
    syncUrl();
    // #endif
  }
}

function submitExam() {
  if (!engine.value || engine.value.state.submitted) return;
  clearTimer();
  const duration = EXAM_SECONDS - secondsLeft.value;
  result.value = engine.value.submit(duration, { deadline });
  stage.value = 'result';
  // #ifdef H5
  syncUrl();
  // #endif
}
function confirmSubmit() {
  uni.showModal({
    title: '交卷确认',
    content: `已作答 ${engine.value.answeredCount()} / ${engine.value.state.questions.length} 题，确定交卷吗？`,
    success: (r) => { if (r.confirm) submitExam(); },
  });
}
function resetExam() {
  clearTimer();
  engine.value?.clearSession();
  engine.value = null;
  state.value = null;
  result.value = null;
  examSeed = null;
  stage.value = 'setup';
  // #ifdef H5
  clearUrlState();
  // #endif
}
function leaveExam() {
  if (engine.value && !engine.value.state.submitted) {
    uni.showModal({
      title: '离开考试',
      content: '考试尚未交卷，离开将作废本次作答。确定离开吗？',
      success: (r) => { if (r.confirm) resetExam(); },
    });
  } else {
    resetExam();
  }
}
function restart() {
  if (paperId.value) {
    engine.value?.clearSession();
    uni.navigateBack();
    return;
  }
  resetExam();
}
function goExplain() {
  const q = paperId.value ? `paper=${paperId.value}` : (Number.isInteger(examSeed) ? `seed=${examSeed}` : '');
  uni.navigateTo({ url: `/pages/explain/explain${q ? '?' + q : ''}` });
}
function goBack() {
  if (getCurrentPages().length > 1) uni.navigateBack();
  else uni.switchTab({ url: '/pages/index/index' });
}

onUnload(() => clearTimer());
</script>

<template>
  <view class="page">
    <!-- 入口 -->
    <view v-if="stage === 'setup'">
      <!-- #ifdef H5 -->
      <view class="nav-back" @tap="goBack">← 返回</view>
      <!-- #endif -->
      <view class="head">
        <view class="head-title">{{ paperId ? paperTitle : '随机模考' }}</view>
        <view class="head-sub">{{ paperId ? '本卷 100 题，全真模拟考试节奏' : '系统随机抽取 100 题，全真模拟考试节奏' }}</view>
      </view>
      <view class="info-grid">
        <view class="info-card blue"><view class="info-num">100</view><view class="info-label">题目数量</view></view>
        <view class="info-card amber"><view class="info-num">75</view><view class="info-label">考试分钟</view></view>
        <view class="info-card green"><view class="info-num">990</view><view class="info-label">满分换算</view></view>
      </view>
      <view class="card setup-card">
        <text class="setup-text">Part 5 句子填空 30 题 · Part 6 段落填空 16 题 · Part 7 阅读理解 54 题</text>
        <text class="setup-text">开始后计时，交卷后自动评分并生成错题回顾</text>
        <button class="btn-primary" @tap="start">开始随机模考 →</button>
      </view>
    </view>

    <!-- 考试 -->
    <view v-else-if="stage === 'exam' && state">
      <view class="toolbar">
        <view>
          <view class="toolbar-title">{{ paperTitle }}</view>
          <view class="toolbar-sub">共 {{ state.questions.length }} 题 · 已答 {{ engine.answeredCount() }} 题</view>
        </view>
        <view class="toolbar-right">
          <text class="timer" :class="{ danger: secondsLeft <= 300 }">{{ fmt(secondsLeft) }}</text>
          <text class="submit-link" @tap="confirmSubmit">交卷</text>
        </view>
      </view>

      <view class="card">
        <view class="meta">
          <text class="badge">Part {{ currentQ.part }}</text>
          <text class="counter">{{ state.current + 1 }} / {{ state.questions.length }}</text>
        </view>
        <view class="passage" v-if="passage">
          <view class="passage-tag">阅读短文</view>
          <text class="passage-text">{{ passage.text }}</text>
        </view>
        <view class="question">{{ currentQ.question }}</view>
        <view class="options">
          <view
            v-for="(opt, i) in currentQ.options"
            :key="i"
            class="option"
            :class="{ selected: state.answers[state.current] === i }"
            @tap="select(i)"
          >
            <text class="opt-key">{{ LEVELS[i] }}</text>
            <text class="opt-text">{{ opt }}</text>
          </view>
        </view>
        <view class="nav-btns">
          <button class="btn-ghost" :disabled="state.current === 0" @tap="prev">← 上一题</button>
          <button class="btn-ghost" @tap="toggleFlag">{{ state.flags.has(state.current) ? '取消标记' : '标记' }}</button>
          <button class="btn-ghost" :disabled="state.current === state.questions.length - 1" @tap="next">下一题 →</button>
        </view>
      </view>

      <view class="card sheet-card">
        <view class="card-title">答题卡</view>
        <view class="answer-sheet">
          <view
            v-for="(_, i) in state.questions"
            :key="i"
            class="sheet-item"
            :class="{ answered: state.answers[i] !== null, flagged: state.flags.has(i), current: state.current === i }"
            @tap="goTo(i)"
          >{{ i + 1 }}</view>
        </view>
        <view class="sheet-legend">
          <text><text class="dot blue"></text>已答</text>
          <text><text class="dot amber"></text>标记</text>
          <text><text class="dot gray"></text>未答</text>
        </view>
      </view>
      <text class="leave-link" @tap="leaveExam">离开考试</text>
    </view>

    <!-- 结果 -->
    <view v-else-if="stage === 'result' && result">
      <view class="head"><view class="head-title">模考成绩报告</view></view>
      <view class="score-hero">
        <view class="score-num">{{ result.score }}</view>
        <view class="score-label">托业换算分（满分 990）</view>
        <view class="score-sub">答对 {{ result.correct }} / {{ result.total }} 题 · 正确率 {{ Math.round(result.correct / result.total * 100) }}%</view>
      </view>
      <view class="card">
        <view class="card-title">各 Part 表现</view>
        <view class="progress-row" v-for="p in [5, 6, 7]" :key="p" v-if="result.byPart[p]">
          <text class="progress-label">Part {{ p }}</text>
          <view class="progress-track">
            <view class="progress-fill" :style="{ width: Math.round(result.byPart[p].correct / result.byPart[p].total * 100) + '%' }"></view>
          </view>
          <text class="progress-val">{{ result.byPart[p].correct }} / {{ result.byPart[p].total }}</text>
        </view>
      </view>
      <view class="result-btns">
        <button class="btn-primary" @tap="goExplain">查看逐题讲解</button>
        <button class="btn-ghost" @tap="restart">再来一次</button>
        <button class="btn-ghost" v-if="paperId" @tap="goPapers">返回试卷列表（看进步曲线）</button>
        <button class="btn-ghost" @tap="uniSwitchTab">回到首页</button>
        <button class="btn-ghost" @tap="goWrong">查看错题本</button>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  methods: {
    uniSwitchTab() { uni.switchTab({ url: '/pages/index/index' }); },
    goWrong() { uni.switchTab({ url: '/pages/wrong/wrong' }); },
    goPapers() { uni.navigateBack(); },
  },
};
</script>

<style scoped>
.page { min-height: 100vh; box-sizing: border-box; padding: 20rpx 24rpx 180rpx; background-color: var(--paper); background-image: radial-gradient(120% 50% at 100% 0%, rgba(29, 63, 143, 0.08), transparent 62%); }
.nav-back { display: inline-block; font-family: var(--font-mono); font-size: 24rpx; color: var(--ink-3); padding: 8rpx 4rpx 16rpx; }
.nav-back:hover { color: var(--accent-word); }
.head { padding: 12rpx 8rpx 24rpx; }
.head-title { font-family: var(--font-display); font-size: 48rpx; font-weight: 700; color: var(--ink); letter-spacing: -0.01em; line-height: 1.25; }
.head-sub { font-size: 24rpx; color: var(--ink-3); margin-top: 8rpx; }
.info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14rpx; margin-bottom: 24rpx; }
.info-card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 24rpx 16rpx; text-align: center; }
.info-num { font-family: var(--font-display); font-size: 48rpx; font-weight: 700; line-height: 1.1; letter-spacing: -0.02em; font-variant-numeric: lining-nums tabular-nums; }
.info-card.blue .info-num { color: var(--accent-word); }
.info-card.amber .info-num { color: var(--amber); }
.info-card.green .info-num { color: var(--ok-green); }
.info-label { font-size: 22rpx; color: var(--ink-3); margin-top: 8rpx; }
.card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 14rpx; padding: 28rpx; margin-bottom: 24rpx; }
.setup-card { text-align: center; padding: 48rpx 28rpx; }
.setup-text { display: block; font-size: 26rpx; color: var(--ink-2); line-height: 2; }
.toolbar { display: flex; justify-content: space-between; align-items: center; background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 14rpx; padding: 24rpx; margin-bottom: 20rpx; }
.toolbar-title { font-family: var(--font-display); font-size: 30rpx; font-weight: 700; color: var(--ink); }
.toolbar-sub { font-size: 22rpx; color: var(--ink-3); margin-top: 4rpx; font-variant-numeric: tabular-nums; }
.toolbar-right { display: flex; align-items: center; gap: 20rpx; }
.timer { font-family: var(--font-display); font-size: 36rpx; font-weight: 700; font-variant-numeric: lining-nums tabular-nums; color: var(--accent-word); letter-spacing: -0.01em; }
.timer.danger { color: var(--accent-wrong); }
.submit-link { font-size: 26rpx; font-weight: 700; color: #fff; background: var(--accent-word); padding: 14rpx 28rpx; border-radius: 999rpx; transition: background-color 0.15s ease; }
.meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24rpx; }
.badge { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.04em; color: var(--accent-word); background: rgba(29, 63, 143, 0.07); border: 2rpx solid rgba(29, 63, 143, 0.3); padding: 4rpx 14rpx; border-radius: 6rpx; }
.counter { font-family: var(--font-mono); font-size: 22rpx; color: var(--ink-3); font-variant-numeric: tabular-nums; }
.passage { background: #faf7f0; border-left: 4rpx solid var(--accent-word); border-radius: 0 10rpx 10rpx 0; padding: 22rpx 24rpx; margin-bottom: 24rpx; }
.passage-tag { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--accent-word); margin-bottom: 10rpx; }
.passage-text { font-family: var(--font-display); font-size: 28rpx; line-height: 1.85; color: var(--ink-2); }
.question { font-family: var(--font-display); font-size: 32rpx; font-weight: 700; line-height: 1.6; color: var(--ink); margin-bottom: 28rpx; }
.options { display: flex; flex-direction: column; gap: 14rpx; }
.option { display: flex; align-items: center; gap: 18rpx; padding: 20rpx 22rpx; border: 2rpx solid var(--rule); border-radius: 10rpx; background: #fffefb; transition: border-color 0.15s ease, background-color 0.15s ease; }
.opt-key { width: 46rpx; height: 46rpx; flex-shrink: 0; border-radius: 6rpx; display: grid; place-items: center; border: 2rpx solid var(--rule-strong); font-family: var(--font-mono); font-weight: 700; font-size: 22rpx; color: var(--ink-2); }
.opt-text { font-size: 28rpx; color: var(--ink); line-height: 1.5; }
.option.selected { border-color: var(--accent-word); background: #eef2fb; }
.option.selected .opt-key { background: var(--accent-word); border-color: var(--accent-word); color: #fff; }
.nav-btns { display: flex; gap: 14rpx; margin-top: 32rpx; }
.btn-ghost { flex: 1; margin: 0; height: 76rpx; line-height: 76rpx; padding: 0; font-size: 26rpx; border-radius: 12rpx; background: transparent; border: 2rpx solid var(--rule-strong); color: var(--ink-2); transition: border-color 0.15s ease, color 0.15s ease; }
.btn-ghost[disabled] { opacity: .4; }
.btn-primary { margin: 24rpx 0 0; width: 100%; height: 88rpx; line-height: 88rpx; padding: 0; background: var(--accent-word); color: #fff; font-size: 28rpx; font-weight: 700; border-radius: 12rpx; transition: background-color 0.15s ease; }
.btn-primary::after, .btn-ghost::after { border: none; }
.btn-primary[disabled] { opacity: .45; }
.card-title { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--ink-3); margin-bottom: 20rpx; }
.answer-sheet { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10rpx; }
.sheet-item { aspect-ratio: 1; display: grid; place-items: center; font-family: var(--font-mono); font-size: 22rpx; border-radius: 8rpx; background: #faf7f0; border: 2rpx solid var(--rule); color: var(--ink-3); font-variant-numeric: tabular-nums; transition: border-color 0.15s ease; }
.sheet-item.answered { background: var(--accent-word); color: #fff; border-color: var(--accent-word); }
.sheet-item.flagged { background: var(--amber); color: #fff; border-color: var(--amber); }
.sheet-item.current { outline: 4rpx solid var(--amber); outline-offset: 1rpx; }
.sheet-legend { display: flex; gap: 24rpx; font-size: 22rpx; color: var(--ink-3); margin-top: 20rpx; }
.dot { display: inline-block; width: 18rpx; height: 18rpx; border-radius: 4rpx; margin-right: 6rpx; vertical-align: middle; }
.dot.blue { background: var(--accent-word); }
.dot.amber { background: var(--amber); }
.dot.gray { background: var(--rule-strong); }
.leave-link { display: block; text-align: center; font-size: 26rpx; color: var(--ink-3); padding: 20rpx; transition: color 0.15s ease; }
.score-hero { position: relative; background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 16rpx; padding: 44rpx 32rpx 36rpx; text-align: center; margin-bottom: 24rpx; overflow: hidden; }
.score-hero::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 8rpx; background: var(--accent-word); }
.score-num { font-family: var(--font-display); font-size: 100rpx; font-weight: 700; line-height: 1; color: var(--accent-word); letter-spacing: -0.03em; font-variant-numeric: lining-nums tabular-nums; }
.score-label { font-size: 26rpx; color: var(--ink-2); margin-top: 12rpx; }
.score-sub { font-size: 24rpx; color: var(--ink-3); margin-top: 16rpx; padding-top: 16rpx; border-top: 2rpx solid var(--rule); font-variant-numeric: tabular-nums; }
.progress-row { display: flex; align-items: center; gap: 16rpx; margin: 16rpx 0; }
.progress-label { width: 110rpx; font-family: var(--font-mono); font-size: 22rpx; color: var(--ink-2); }
.progress-track { flex: 1; height: 8rpx; background: rgba(29, 63, 143, 0.12); border-radius: 999rpx; overflow: hidden; }
.progress-fill { height: 100%; background: var(--accent-word); border-radius: 999rpx; transition: width 0.4s var(--ease-out); }
.progress-val { width: 90rpx; text-align: right; font-family: var(--font-mono); font-size: 22rpx; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }
.result-btns { display: flex; flex-direction: column; gap: 16rpx; margin-top: 24rpx; }
.result-btns .btn-primary, .result-btns .btn-ghost { margin: 0; width: 100%; height: 84rpx; line-height: 84rpx; font-size: 28rpx; }

/* 入场与降级 */
@media (prefers-reduced-motion: no-preference) {
  .info-card, .card, .toolbar { animation: rise 0.34s var(--ease-out) both; }
  .info-card:nth-child(2) { animation-delay: 40ms; }
  .info-card:nth-child(3) { animation-delay: 80ms; }
  @keyframes rise { from { opacity: 0; transform: translateY(14rpx); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  .info-card, .card, .toolbar { animation: none; }
  .progress-fill { transition: none; }
}

/* H5 交互态 */
/* #ifdef H5 */
@media (hover: hover) {
  .option:hover { border-color: var(--rule-strong); }
  .option.selected:hover { background: #eef2fb; }
  .sheet-item:hover { border-color: var(--rule-strong); }
  .submit-link:hover { background: #17357a; }
  .btn-primary:hover:not([disabled]) { background: #17357a; }
  .btn-ghost:hover:not([disabled]) { color: var(--ink); border-color: var(--ink-3); }
  .leave-link:hover { color: var(--ink); }
}
.option:focus-visible, .sheet-item:focus-visible, .submit-link:focus-visible, .btn-primary:focus-visible, .btn-ghost:focus-visible, .leave-link:focus-visible { outline: 2px solid var(--accent-word); outline-offset: 2px; }
/* #endif */

/* PC 宽屏：保持舒适阅读宽度 */
@media (min-width: 768px) {
  .card, .toolbar, .score-hero { max-width: 680px; margin-left: auto; margin-right: auto; }
  .answer-sheet { grid-template-columns: repeat(12, 1fr); }
}
</style>
