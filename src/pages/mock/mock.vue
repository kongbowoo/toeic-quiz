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

onUnload(() => clearTimer());
</script>

<template>
  <view class="page">
    <!-- 入口 -->
    <view v-if="stage === 'setup'">
      <view class="head">
        <view class="head-title">{{ paperId ? paperTitle : '随机模考' }}</view>
        <view class="head-sub">{{ paperId ? '仿真卷 100 题，全真模拟考试节奏' : '系统随机抽取 100 题，全真模拟考试节奏' }}</view>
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
        <button class="btn-primary" @tap="restart">再来一次</button>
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
.page { padding: 24rpx; }
.head { padding: 12rpx 8rpx 24rpx; }
.head-title { font-size: 40rpx; font-weight: 800; color: #1e293b; }
.head-sub { font-size: 26rpx; color: #94a3b8; margin-top: 8rpx; }
.info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14rpx; margin-bottom: 24rpx; }
.info-card { background: #fff; border-radius: 18rpx; padding: 24rpx 16rpx; text-align: center; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.info-num { font-size: 48rpx; font-weight: 800; }
.info-card.blue .info-num { color: #2563eb; }
.info-card.amber .info-num { color: #f59e0b; }
.info-card.green .info-num { color: #16a34a; }
.info-label { font-size: 24rpx; color: #94a3b8; margin-top: 8rpx; }
.card { background: #fff; border-radius: 20rpx; padding: 28rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); margin-bottom: 24rpx; }
.setup-card { text-align: center; padding: 48rpx 28rpx; }
.setup-text { display: block; font-size: 28rpx; color: #475569; line-height: 2; }
.toolbar { display: flex; justify-content: space-between; align-items: center; background: #fff; border-radius: 18rpx; padding: 24rpx; margin-bottom: 20rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.toolbar-title { font-size: 30rpx; font-weight: 700; }
.toolbar-sub { font-size: 24rpx; color: #94a3b8; margin-top: 4rpx; }
.toolbar-right { display: flex; align-items: center; gap: 20rpx; }
.timer { font-size: 36rpx; font-weight: 800; font-variant-numeric: tabular-nums; color: #1d4ed8; }
.timer.danger { color: #dc2626; }
.submit-link { font-size: 28rpx; font-weight: 600; color: #fff; background: #2563eb; padding: 12rpx 24rpx; border-radius: 12rpx; }
.meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24rpx; }
.badge { background: #dbeafe; color: #1d4ed8; font-size: 24rpx; font-weight: 600; padding: 8rpx 20rpx; border-radius: 999rpx; }
.counter { font-size: 26rpx; color: #94a3b8; }
.passage { background: #f8fafc; border-left: 6rpx solid #2563eb; border-radius: 12rpx; padding: 24rpx; margin-bottom: 24rpx; }
.passage-tag { font-size: 22rpx; font-weight: 700; color: #2563eb; margin-bottom: 12rpx; letter-spacing: 2rpx; }
.passage-text { font-size: 27rpx; line-height: 1.9; color: #475569; }
.question { font-size: 32rpx; font-weight: 600; line-height: 1.7; margin-bottom: 28rpx; }
.options { display: flex; flex-direction: column; gap: 16rpx; }
.option { display: flex; align-items: center; gap: 20rpx; padding: 22rpx 24rpx; border: 3rpx solid #e2e8f0; border-radius: 14rpx; }
.opt-key { width: 48rpx; height: 48rpx; flex-shrink: 0; border-radius: 10rpx; display: grid; place-items: center; background: #f1f5f9; font-weight: 700; font-size: 26rpx; color: #475569; }
.opt-text { font-size: 28rpx; }
.option.selected { border-color: #2563eb; background: #dbeafe; }
.option.selected .opt-key { background: #2563eb; color: #fff; }
.nav-btns { display: flex; gap: 12rpx; margin-top: 32rpx; }
.btn-ghost { flex: 1; font-size: 26rpx; padding: 16rpx 0; border-radius: 12rpx; background: #f1f5f9; color: #475569; }
.btn-ghost[disabled] { opacity: .4; }
.card-title { font-size: 28rpx; font-weight: 700; color: #475569; margin-bottom: 20rpx; }
.answer-sheet { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10rpx; }
.sheet-item { aspect-ratio: 1; display: grid; place-items: center; font-size: 22rpx; font-weight: 600; border-radius: 8rpx; background: #f8fafc; border: 2rpx solid #e2e8f0; color: #475569; }
.sheet-item.answered { background: #2563eb; color: #fff; border-color: #2563eb; }
.sheet-item.flagged { background: #f59e0b; color: #fff; border-color: #f59e0b; }
.sheet-item.current { outline: 4rpx solid #f59e0b; outline-offset: 1rpx; }
.sheet-legend { display: flex; gap: 24rpx; font-size: 22rpx; color: #94a3b8; margin-top: 20rpx; }
.dot { display: inline-block; width: 18rpx; height: 18rpx; border-radius: 4rpx; margin-right: 6rpx; vertical-align: middle; }
.dot.blue { background: #2563eb; }
.dot.amber { background: #f59e0b; }
.dot.gray { background: #e2e8f0; }
.leave-link { display: block; text-align: center; font-size: 26rpx; color: #94a3b8; padding: 20rpx; }
.score-hero { text-align: center; padding: 56rpx 32rpx; border-radius: 20rpx; background: linear-gradient(135deg, #2563eb, #4f46e5); color: #fff; box-shadow: 0 12rpx 40rpx rgba(37,99,235,.3); margin-bottom: 24rpx; }
.score-num { font-size: 100rpx; font-weight: 850; line-height: 1; }
.score-label { font-size: 26rpx; opacity: .85; margin-top: 12rpx; }
.score-sub { font-size: 26rpx; opacity: .9; margin-top: 20rpx; }
.progress-row { display: flex; align-items: center; gap: 16rpx; margin: 16rpx 0; }
.progress-label { width: 110rpx; font-size: 26rpx; font-weight: 600; color: #475569; }
.progress-track { flex: 1; height: 16rpx; background: #f1f5f9; border-radius: 999rpx; overflow: hidden; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #2563eb, #60a5fa); border-radius: 999rpx; }
.progress-val { width: 90rpx; text-align: right; font-size: 26rpx; font-weight: 700; color: #1d4ed8; }
.btn-primary { background: #2563eb; color: #fff; font-size: 30rpx; font-weight: 600; border-radius: 14rpx; padding: 20rpx; margin-top: 24rpx; width: 100%; }
.result-btns { display: flex; flex-direction: column; gap: 16rpx; margin-top: 24rpx; }
</style>
