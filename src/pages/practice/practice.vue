<script setup>
import { ref, computed } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { getStore } from '../../common/store-factory.js';
import { buildPractice, getPassageById, getQuestionById } from '../../common/exam.js';
import { explainQuestion } from '../../common/explain.js';
import { getToken } from '../../common/cloud.js';
import { pullAndApply } from '../../common/sync.js';

const store = getStore();
const SESSION = 'practice';
const part = ref(5);
const questions = ref([]);
const index = ref(0);
const chosen = ref(null);
const answered = ref(false);
const correctCount = ref(0);
const redoMode = ref(false);
let touched = false;

const LEVELS = ['A', 'B', 'C', 'D'];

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

function saveProgress() {
  if (!questions.value.length) return;
  store.setSession(SESSION, {
    mode: redoMode.value ? 'redo' : 'part',
    part: part.value,
    questionIds: questions.value.map(q => q.id),
    index: index.value,
    chosen: chosen.value,
    answered: answered.value,
    correctCount: correctCount.value,
  });
  syncUrl();
}

function restoreProgress() {
  const s = store.getSession(SESSION);
  if (!s || !Array.isArray(s.questionIds)) return false;
  if (s.questionIds.length !== questions.value.length || s.questionIds.some((id, i) => id !== questions.value[i].id)) return false;
  if ((s.mode === 'redo') !== redoMode.value) return false;
  index.value = Number.isInteger(s.index) ? Math.max(0, Math.min(s.index, questions.value.length - 1)) : 0;
  chosen.value = Number.isInteger(s.chosen) ? s.chosen : null;
  answered.value = s.answered === true;
  correctCount.value = Number.isInteger(s.correctCount) ? s.correctCount : 0;
  return true;
}

function restoreFromUrl(options) {
  if (!options || options.i === undefined) return false;
  const i = Number(options.i);
  if (!Number.isInteger(i) || i < 0 || i >= questions.value.length) return false;
  const rawC = options.c;
  const c = rawC === '' || rawC === undefined || rawC === null ? null : Number(rawC);
  if (c !== null && (!Number.isInteger(c) || c < 0 || c > 3)) return false;
  const a = options.a === '1' || options.a === 1 || options.a === true;
  const n = Number(options.n);
  index.value = i;
  chosen.value = c;
  answered.value = a && c !== null;
  correctCount.value = Number.isInteger(n) && n >= 0 ? n : 0;
  return true;
}

function restore(options) {
  if (restoreProgress()) {
    syncUrl();
    return true;
  }
  if (restoreFromUrl(options)) {
    saveProgress();
    return true;
  }
  return false;
}

function enterRedo(id, fresh) {
  const q = getQuestionById(id);
  if (!q) return false;
  redoMode.value = true;
  part.value = q.part;
  questions.value = [q];
  index.value = 0;
  chosen.value = null;
  answered.value = false;
  correctCount.value = 0;
  if (fresh) store.clearSession(SESSION);
  return true;
}

onLoad((options) => {
  if (options && options.id) {
    // 错题重做：单题模式（H5 刷新时从 URL 恢复进度）
    if (enterRedo(options.id, false)) {
      restore(options);
      return;
    }
  }
  const saved = store.getSession(SESSION);
  const urlPart = options && options.part ? Number(options.part) : null;
  // 首页入口不带 part：沿用上次练习的 Part，保证刷新后接着做
  const preferred = urlPart || (saved && saved.mode === 'part' ? saved.part : 5);
  part.value = [5, 6, 7].includes(preferred) ? preferred : 5;
  questions.value = buildPractice(part.value);
  if (restore(options)) return;
  if (getToken()) {
    // 本地无进度但已登录：拉取云端进度后再恢复（直接打开练习页也能接上）
    pullAndApply().then(() => {
      if (touched || redoMode.value) return;
      const s = store.getSession(SESSION);
      if (s && s.mode === 'part' && !urlPart && [5, 6, 7].includes(s.part) && s.part !== part.value) {
        part.value = s.part;
        questions.value = buildPractice(part.value);
      }
      if (restoreProgress()) {
        syncUrl();
      }
    }).catch(() => {});
  }
});

// 从错题本 switchTab 过来时触发 onShow（已加载过的 tab 页不会再次 onLoad）
onShow(() => {
  const pending = store.takePendingRedo();
  if (!pending || redoMode.value) return;
  if (enterRedo(pending, true)) {
    saveProgress();
  }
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
  if (correct) correctCount.value++;
  else if (!store.getWrongIds().includes(q.id)) store.toggleWrong(q.id);
  store.addRecords([{ questionId: q.id, correct, chosen: chosen.value, ts: Date.now() }]);
  answered.value = true;
  saveProgress();
}
function next() {
  touched = true;
  if (index.value + 1 >= questions.value.length) {
    if (redoMode.value) {
      store.clearSession(SESSION);
      uni.showToast({ title: '重做完成', icon: 'success' });
      setTimeout(() => uni.switchTab({ url: '/pages/wrong/wrong' }), 800);
    } else {
      uni.showModal({
        title: '练习完成',
        content: `本组共 ${questions.value.length} 题，答对 ${correctCount.value} 题。是否再来一组？`,
        confirmText: '继续练习',
        cancelText: '返回首页',
        success: (r) => {
          if (r.confirm) {
            index.value = 0; chosen.value = null; answered.value = false; correctCount.value = 0;
            saveProgress();
          } else {
            store.clearSession(SESSION);
            uni.switchTab({ url: '/pages/index/index' });
          }
        },
      });
    }
    return;
  }
  index.value++;
  chosen.value = null;
  answered.value = false;
  saveProgress();
}
function switchPart(p) {
  touched = true;
  part.value = p;
  questions.value = buildPractice(p);
  index.value = 0; chosen.value = null; answered.value = false; correctCount.value = 0;
  redoMode.value = false;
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

      <button class="btn-primary" v-if="!answered" :disabled="chosen === null" @tap="submit">提交答案</button>
      <button class="btn-primary" v-else @tap="next">{{ index + 1 === questions.length ? '完成练习' : '下一题 →' }}</button>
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
      <view class="mini-stat"><text>已作答</text><text class="v">{{ index + 1 }} / {{ questions.length }}</text></view>
      <view class="mini-stat"><text>答对</text><text class="v green">{{ correctCount }}</text></view>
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
.btn-primary { margin: 28rpx 0 0; width: 100%; height: 88rpx; line-height: 88rpx; background: var(--accent-word); color: #fff; font-size: 28rpx; font-weight: 700; border-radius: 12rpx; }
.btn-primary::after { border: none; }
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
