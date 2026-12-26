<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { buildPaper, buildRandomPaper } from '../../common/exam.js';
import { explainQuestion } from '../../common/explain.js';

const paperId = ref('');
const paperTitle = ref('');
const questions = ref([]);
const index = ref(0);
const seed = ref(null);
const showSheet = ref(false);
const loading = ref(true);

const current = computed(() => questions.value[index.value] || null);
const openPassageZh = ref(null);
function togglePassageZh() {
  const id = current.value?.id || null;
  openPassageZh.value = openPassageZh.value === id ? null : id;
}
const detail = computed(() => current.value ? explainQuestion(current.value, questions.value) : null);
const partRanges = computed(() => {
  const out = [];
  for (const p of [5, 6, 7]) {
    const start = questions.value.findIndex(q => q.part === p);
    if (start < 0) continue;
    const end = questions.value.length - 1 - [...questions.value].reverse().findIndex(q => q.part === p);
    out.push({ part: p, start, end, label: `Part ${p}` });
  }
  return out;
});

function syncUrl() {
  if (typeof window === 'undefined' || !window.history) return;
  try {
    const params = new URLSearchParams();
    if (paperId.value) params.set('paper', paperId.value);
    if (Number.isInteger(seed.value)) params.set('seed', String(seed.value));
    params.set('i', String(index.value));
    const url = new URL(window.location.href);
    url.hash = `#/pages/explain/explain?${params.toString()}`;
    window.history.replaceState(null, '', url.toString());
  } catch { /* ignore */ }
}

function goTo(i) {
  if (i < 0 || i >= questions.value.length) return;
  index.value = i;
  showSheet.value = false;
  syncUrl();
  if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function jumpPart(p) {
  const range = partRanges.value.find(r => r.part === p);
  if (range) goTo(range.start);
}

onLoad((options) => {
  const pid = options?.paper || '';
  const s = options?.seed !== undefined ? Number(options.seed) : null;
  let built = null;
  if (pid) built = buildPaper(pid);
  else if (Number.isInteger(s)) built = buildRandomPaper(s);
  if (!built) {
    paperTitle.value = '讲解模式';
    loading.value = false;
    return;
  }
  paperId.value = pid;
  seed.value = Number.isInteger(s) ? s : null;
  paperTitle.value = built.label;
  questions.value = built.questions;
  const i = Number(options?.i);
  index.value = Number.isInteger(i) ? Math.max(0, Math.min(i, questions.value.length - 1)) : 0;
  loading.value = false;
  syncUrl();
});
</script>

<template>
  <view class="page">
    <view class="nav-back" @tap="goPapers">← 返回</view>
    <view class="head">
      <view class="head-eyebrow">EXPLANATION · 逐题讲解</view>
      <view class="head-title">{{ paperTitle }}</view>
      <view class="head-sub">句子翻译 · 关键词 · 文章译文 · 选项辨析 · 考点拆解</view>
    </view>

    <view v-if="!loading && detail" class="content">
      <!-- 分段与答题卡入口 -->
      <view class="part-strip">
        <view
          v-for="r in partRanges"
          :key="r.part"
          class="part-pill"
          :class="{ active: current.part === r.part }"
          @tap="jumpPart(r.part)"
        >{{ r.label }}</view>
        <view class="sheet-toggle" @tap="showSheet = !showSheet">{{ showSheet ? '收起题号' : '题号跳转' }}</view>
      </view>

      <view v-if="showSheet" class="card sheet-card">
        <view class="card-title">选择题号</view>
        <view class="answer-sheet">
          <view
            v-for="(q, i) in questions"
            :key="q.id"
            class="sheet-item"
            :class="{ current: i === index, active: q.part === current.part }"
            @tap="goTo(i)"
          >{{ i + 1 }}</view>
        </view>
      </view>

      <!-- 文章分析（Part 6 / 7） -->
      <view v-if="detail.passage" class="card passage-card">
        <view class="sec-head">
          <text class="sec-label">文章分析</text>
          <text class="genre-tag">{{ detail.passage.genre }}</text>
        </view>
        <view class="passage-body">
          <text
            v-for="s in detail.passage.sentences"
            :key="s.index"
            class="passage-sent"
            :class="{ key: s.key }"
          >{{ s.text }} </text>
        </view>
        <view class="passage-tip">
          <text class="tip-k">阅读要点</text>
          <text class="tip-v">{{ detail.passage.genreTip }} 本篇共 {{ detail.passage.questionCount }} 题，高亮句为本题解析的原文依据。</text>
        </view>
        <view class="passage-zh-toggle" @tap="togglePassageZh">{{ openPassageZh === current.id ? '收起文章译文 ↑' : '展开文章译文 ↓' }}</view>
        <view class="passage-zh" v-if="openPassageZh === current.id && detail.passage.zh">{{ detail.passage.zh }}</view>
      </view>

      <!-- 句子翻译：填入答案的完整句 + 中文译文 + 关键词释义 -->
      <view class="card sentence-card">
        <view class="sec-head">
          <text class="sec-label">句子翻译</text>
          <text class="genre-tag">{{ detail.sentence.label }}</text>
        </view>
        <view class="sentence-box">
          <text v-if="detail.sentence.before" class="sent-ctx">{{ detail.sentence.before }} </text>
          <text class="sent-main"><text v-for="(seg, si) in detail.sentence.segments" :key="si" :class="{ 'ans-mark': seg.ans }">{{ seg.text }}</text></text>
          <text v-if="detail.sentence.after" class="sent-ctx"> {{ detail.sentence.after }}</text>
        </view>
        <view class="sentence-line" v-if="!detail.sentence.filled && detail.part === 5">
          <text class="z-k">答案</text><text class="z-v">原题题干未保留空格，正确答案为 <text class="ans-inline">{{ detail.sentence.answerText }}</text>。</text>
        </view>
        <view class="sentence-zh" v-if="detail.sentence.zh">
          <text class="zh-k">中文译文</text>
          <text class="zh-v">{{ detail.sentence.zh }}</text>
        </view>
        <view class="word-list" v-if="detail.sentence.keywords.length">
          <text class="word-title">关键词</text>
          <view class="word-row" v-for="kw in detail.sentence.keywords" :key="kw.word">
            <text class="word-en">{{ kw.word }}</text>
            <text class="word-mean">{{ kw.mean }}</text>
          </view>
        </view>
        <view class="sentence-line">
          <text class="z-k">解题思路</text><text class="z-v">{{ detail.sentence.tip }}</text>
        </view>
      </view>

      <!-- 题干与选项辨析 -->
      <view class="card question-card">
        <view class="meta">
          <text class="badge">Part {{ detail.part }} · {{ detail.point.name }}</text>
          <text class="counter">{{ index + 1 }} / {{ questions.length }}</text>
        </view>
        <view class="question" v-if="detail.part !== 6">{{ detail.question }}</view>
        <view class="question" v-else>{{ detail.question.replace('选择最合适的词', '结合短文选择最恰当的词') }}</view>

        <view class="sec-label opt-label">选项辨析</view>
        <view class="options">
          <view
            v-for="o in detail.options"
            :key="o.key"
            class="option"
            :class="{ correct: o.isCorrect }"
          >
            <view class="opt-top">
              <text class="opt-key">{{ o.key }}</text>
              <text class="opt-text">{{ o.text }}</text>
              <text v-if="o.isCorrect" class="correct-mark">✓</text>
            </view>
            <view class="opt-note">
              <text v-if="o.form" class="form-tag">{{ o.form }}</text>
              <text class="note-text">{{ o.note }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 考点拆解 -->
      <view class="card point-card">
        <view class="sec-head">
          <text class="sec-label">考点拆解</text>
          <text class="point-name">{{ detail.point.name }}</text>
        </view>
        <view class="point-tip">{{ detail.point.tip }}</view>
        <view class="explain-box">
          <text class="explain-k">本题讲解</text>
          <text class="explain-v">{{ detail.point.explanation }}</text>
        </view>
      </view>

      <view class="nav-btns">
        <button class="btn-ghost" :disabled="index === 0" @tap="goTo(index - 1)">← 上一题</button>
        <button class="btn-ghost" :disabled="index === questions.length - 1" @tap="goTo(index + 1)">下一题 →</button>
      </view>
    </view>

    <view v-else-if="!loading" class="card empty-card">
      <text class="empty-text">未找到该试卷，请从「试卷」页选择一套卷进入讲解模式。</text>
      <button class="btn-primary" @tap="goPapers">返回试卷列表</button>
    </view>
  </view>
</template>

<script>
export default {
  methods: {
    goPapers() {
      if (getCurrentPages().length > 1) uni.navigateBack();
      else uni.switchTab({ url: '/pages/papers/papers' });
    },
  },
};
</script>

<style scoped>
.page { min-height: 100vh; box-sizing: border-box; padding: 20rpx 24rpx 180rpx; background-color: var(--paper); background-image: radial-gradient(120% 50% at 100% 0%, rgba(29, 63, 143, 0.08), transparent 62%); }
.nav-back { display: inline-block; font-family: var(--font-mono); font-size: 24rpx; color: var(--ink-3); padding: 8rpx 4rpx 16rpx; }
.nav-back:hover { color: var(--accent-word); }
.head { padding: 12rpx 8rpx 24rpx; }
.head-eyebrow { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.16em; color: var(--ink-3); }
.head-title { font-family: var(--font-display); font-size: 48rpx; font-weight: 700; color: var(--ink); letter-spacing: -0.01em; line-height: 1.25; margin-top: 8rpx; }
.head-sub { font-size: 24rpx; color: var(--ink-3); margin-top: 8rpx; }

.part-strip { display: flex; align-items: center; gap: 12rpx; margin-bottom: 20rpx; }
.part-pill { font-family: var(--font-mono); font-size: 22rpx; padding: 10rpx 22rpx; border-radius: 999rpx; border: 2rpx solid var(--rule-strong); color: var(--ink-3); background: var(--paper-card); }
.part-pill.active { background: var(--accent-word); border-color: var(--accent-word); color: #fff; }
.sheet-toggle { margin-left: auto; font-size: 24rpx; color: var(--accent-word); padding: 10rpx 4rpx; }

.card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 14rpx; padding: 26rpx 28rpx; margin-bottom: 20rpx; }
.card-title { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--ink-3); margin-bottom: 18rpx; }
.sec-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16rpx; }
.sec-label { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.14em; color: var(--ink-3); }

/* 文章分析 */
.genre-tag { font-family: var(--font-mono); font-size: 20rpx; color: var(--accent-word); border: 2rpx solid rgba(29, 63, 143, 0.3); background: rgba(29, 63, 143, 0.07); padding: 4rpx 14rpx; border-radius: 6rpx; }
.passage-body { background: #faf7f0; border-left: 4rpx solid var(--accent-word); border-radius: 0 10rpx 10rpx 0; padding: 20rpx 22rpx; font-family: var(--font-display); font-size: 27rpx; line-height: 1.9; color: var(--ink-2); }
.passage-sent.key { background: rgba(146, 64, 14, 0.12); color: var(--ink); border-bottom: 2rpx solid var(--amber); }
.passage-tip { margin-top: 18rpx; padding-top: 16rpx; border-top: 2rpx dashed var(--rule); font-size: 24rpx; line-height: 1.7; }
.tip-k { font-family: var(--font-mono); font-size: 20rpx; color: var(--amber); margin-right: 12rpx; }
.tip-v { color: var(--ink-2); }

/* 句子解析 */
.sentence-box { background: #faf7f0; border-left: 4rpx solid var(--accent-word); border-radius: 0 10rpx 10rpx 0; padding: 20rpx 22rpx; font-family: var(--font-display); font-size: 28rpx; line-height: 1.9; color: var(--ink-2); }
.sent-main { color: var(--ink); }
.sent-ctx { color: var(--ink-3); }
.ans-mark { color: var(--ok-green); font-weight: 700; background: rgba(31, 138, 91, 0.1); border-bottom: 2rpx solid var(--ok-green); padding: 0 4rpx; border-radius: 4rpx; }
.ans-inline { color: var(--ok-green); font-weight: 700; }
.sentence-line { margin-top: 16rpx; font-size: 25rpx; line-height: 1.75; }
.sentence-line .z-k { font-family: var(--font-mono); font-size: 20rpx; color: var(--amber); margin-right: 12rpx; }
.sentence-line .z-v { color: var(--ink-2); }
.sentence-zh { margin-top: 16rpx; padding: 16rpx 20rpx; border-radius: 8rpx; background: #fffefb; border: 2rpx solid var(--rule); border-left: 4rpx solid var(--accent-word); }
.zh-k { display: block; font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.1em; color: var(--accent-word); margin-bottom: 6rpx; }
.zh-v { display: block; font-size: 28rpx; line-height: 1.85; color: var(--ink); }
.word-list { margin-top: 16rpx; }
.word-title { display: block; font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.1em; color: var(--ink-3); margin-bottom: 6rpx; }
.word-row { display: flex; align-items: baseline; gap: 16rpx; padding: 8rpx 0; border-bottom: 2rpx dotted var(--rule); }
.word-row:last-child { border-bottom: none; }
.word-en { flex-shrink: 0; font-family: var(--font-mono); font-size: 24rpx; font-weight: 700; color: var(--accent-word); }
.word-mean { font-size: 24rpx; color: var(--ink-2); line-height: 1.55; }
.passage-zh-toggle { margin-top: 14rpx; font-family: var(--font-mono); font-size: 22rpx; color: var(--accent-word); padding: 8rpx 2rpx; }
.passage-zh { margin-top: 10rpx; padding: 18rpx 20rpx; border-radius: 8rpx; background: #fffefb; border: 2rpx solid var(--rule); font-size: 26rpx; line-height: 1.85; color: var(--ink-2); }

/* 题目与选项 */
.meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20rpx; }
.badge { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.04em; color: var(--accent-word); background: rgba(29, 63, 143, 0.07); border: 2rpx solid rgba(29, 63, 143, 0.3); padding: 4rpx 14rpx; border-radius: 6rpx; }
.counter { font-family: var(--font-mono); font-size: 22rpx; color: var(--ink-3); font-variant-numeric: tabular-nums; }
.question { font-family: var(--font-display); font-size: 32rpx; font-weight: 700; line-height: 1.6; color: var(--ink); margin-bottom: 24rpx; }
.opt-label { display: block; margin-bottom: 14rpx; }
.options { display: flex; flex-direction: column; gap: 12rpx; }
.option { border: 2rpx solid var(--rule); border-radius: 10rpx; padding: 16rpx 20rpx; background: #fffefb; }
.option.correct { border-color: var(--ok-green); background: rgba(21, 128, 61, 0.06); }
.opt-top { display: flex; align-items: center; gap: 16rpx; }
.opt-key { width: 42rpx; height: 42rpx; flex-shrink: 0; border-radius: 6rpx; display: grid; place-items: center; border: 2rpx solid var(--rule-strong); font-family: var(--font-mono); font-weight: 700; font-size: 22rpx; color: var(--ink-2); }
.option.correct .opt-key { background: var(--ok-green); border-color: var(--ok-green); color: #fff; }
.opt-text { flex: 1; font-size: 28rpx; color: var(--ink); line-height: 1.5; }
.correct-mark { font-size: 30rpx; font-weight: 700; color: var(--ok-green); }
.opt-note { display: flex; align-items: center; flex-wrap: wrap; gap: 10rpx; margin: 10rpx 0 0 58rpx; }
.form-tag { font-family: var(--font-mono); font-size: 19rpx; color: var(--ink-3); border: 2rpx solid var(--rule-strong); border-radius: 4rpx; padding: 2rpx 10rpx; }
.note-text { font-size: 22rpx; color: var(--ink-3); }
.option.correct .note-text { color: var(--ok-green); font-weight: 600; }

/* 考点拆解 */
.point-name { font-family: var(--font-mono); font-size: 22rpx; color: var(--amber); }
.point-tip { font-size: 26rpx; color: var(--ink-2); line-height: 1.75; margin-bottom: 18rpx; }
.explain-box { background: #faf7f0; border-radius: 10rpx; padding: 18rpx 20rpx; }
.explain-k { display: block; font-family: var(--font-mono); font-size: 19rpx; letter-spacing: 0.1em; color: var(--accent-wrong); margin-bottom: 8rpx; }
.explain-v { font-size: 26rpx; color: var(--ink); line-height: 1.8; }

/* 答题卡 */
.sheet-card { padding: 22rpx 26rpx; }
.answer-sheet { display: grid; grid-template-columns: repeat(10, 1fr); gap: 8rpx; }
.sheet-item { aspect-ratio: 1; display: grid; place-items: center; font-family: var(--font-mono); font-size: 20rpx; border-radius: 6rpx; background: #faf7f0; border: 2rpx solid var(--rule); color: var(--ink-3); font-variant-numeric: tabular-nums; }
.sheet-item.active { color: var(--ink); }
.sheet-item.current { background: var(--accent-word); color: #fff; border-color: var(--accent-word); }

.nav-btns { display: flex; gap: 14rpx; margin-top: 8rpx; }
.btn-ghost { flex: 1; margin: 0; height: 80rpx; line-height: 80rpx; padding: 0; font-size: 26rpx; border-radius: 12rpx; background: transparent; border: 2rpx solid var(--rule-strong); color: var(--ink-2); }
.btn-ghost[disabled] { opacity: .4; }
.btn-primary { margin: 24rpx 0 0; width: 100%; height: 84rpx; line-height: 84rpx; padding: 0; background: var(--accent-word); color: #fff; font-size: 28rpx; font-weight: 700; border-radius: 12rpx; }
.btn-primary::after, .btn-ghost::after { border: none; }
.empty-card { text-align: center; }
.empty-text { display: block; font-size: 26rpx; color: var(--ink-2); line-height: 1.8; }

@media (prefers-reduced-motion: no-preference) {
  .card, .part-strip { animation: rise 0.3s var(--ease-out) both; }
  @keyframes rise { from { opacity: 0; transform: translateY(12rpx); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  .card, .part-strip { animation: none; }
}

@media (hover: hover) {
  .part-pill:hover, .sheet-item:hover { border-color: var(--ink-3); }
  .sheet-toggle:hover { color: var(--ink); }
  .btn-ghost:hover:not([disabled]) { color: var(--ink); border-color: var(--ink-3); }
}
.part-pill:focus-visible, .sheet-toggle:focus-visible, .sheet-item:focus-visible, .btn-ghost:focus-visible, .btn-primary:focus-visible { outline: 2px solid var(--accent-word); outline-offset: 2px; }

@media (min-width: 768px) {
  .card, .part-strip { max-width: 760px; margin-left: auto; margin-right: auto; }
  .answer-sheet { grid-template-columns: repeat(20, 1fr); }
}
</style>
