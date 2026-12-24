<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getStore } from '../../common/store-factory.js';
import { MOCK_PAPERS } from '../../common/data.js';
import { buildPaper } from '../../common/exam.js';

const store = getStore();
const list = ref([]);
const curveVisible = ref({});
const curvePoints = ref({});

function refresh() {
  const history = store.getExamHistory();
  const best = {};
  const attempts = {};
  for (const h of history) {
    best[h.paperId] = best[h.paperId] === undefined ? h.score : Math.max(best[h.paperId], h.score);
    attempts[h.paperId] = (attempts[h.paperId] || 0) + 1;
  }
  list.value = MOCK_PAPERS.map(p => ({
    ...p,
    best: best[p.id] || null,
    attempts: attempts[p.id] || 0,
  }));
  // 同步已展开的曲线数据
  for (const id of Object.keys(curveVisible.value)) {
    if (curveVisible.value[id]) curvePoints.value[id] = store.getExamHistory(id);
  }
}
onShow(refresh);

function startPaper(id) {
  const built = buildPaper(id);
  if (!built) return;
  uni.navigateTo({
    url: `/pages/mock/mock?paper=${id}`,
  });
}

function explainPaper(id) {
  uni.navigateTo({
    url: `/pages/explain/explain?paper=${id}`,
  });
}

function toggleCurve(id) {
  curveVisible.value[id] = !curveVisible.value[id];
  if (curveVisible.value[id]) {
    curvePoints.value[id] = store.getExamHistory(id);
  }
}
</script>

<template>
  <view class="page">
    <view class="head">
      <view class="head-eyebrow">PAPERS · TOEIC READING</view>
      <view class="head-title">五套完整试卷</view>
      <view class="head-sub">真题卷与仿真卷 · 讲解无需考试，可直接翻阅</view>
    </view>

    <view class="paper-list">
      <view class="paper-card" v-for="p in list" :key="p.id">
        <view class="paper-top">
          <text class="paper-year">{{ p.year }}</text>
          <text class="badge">{{ p.label.replace(String(p.year), '').trim() }}</text>
        </view>
        <view class="paper-stats">
          <view class="stat">
            <text class="stat-k">最佳</text>
            <text class="stat-v">{{ p.best || '—' }}</text>
          </view>
          <view class="stat">
            <text class="stat-k">已考</text>
            <text class="stat-v">{{ p.attempts }}<text class="stat-u"> 次</text></text>
          </view>
        </view>
        <view class="paper-desc">Part 5 · 6 · 7 共 100 题 · 75 分钟</view>
        <view class="paper-btns">
          <button class="btn-primary" @tap="startPaper(p.id)">{{ p.attempts ? '重考此卷' : '开始模考' }}</button>
          <button class="btn-link" @tap="explainPaper(p.id)">逐题讲解</button>
          <button class="btn-ghost" @tap="toggleCurve(p.id)">进步曲线</button>
        </view>

        <view class="curve-box" v-if="curveVisible[p.id]">
          <view v-if="curvePoints[p.id] && curvePoints[p.id].length" class="curve-wrap">
            <view class="curve-row" v-for="(h, i) in curvePoints[p.id]" :key="i">
              <text class="curve-idx">第 {{ i + 1 }} 次</text>
              <view class="curve-bar-track">
                <view class="curve-bar" :style="{ width: (h.score / 990 * 100) + '%' }"></view>
              </view>
              <text class="curve-score">{{ h.score }}</text>
            </view>
          </view>
          <view v-else class="curve-empty">暂无成绩记录，完成一次模考后显示进步曲线</view>
        </view>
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

/* 试卷卡：纸卡 + 衬线大年份 */
.paper-list { display: flex; flex-direction: column; gap: 16rpx; }
.paper-card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 14rpx; padding: 26rpx; transition: border-color 0.18s ease; }
.paper-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18rpx; }
.paper-year { font-family: var(--font-display); font-size: 64rpx; font-weight: 700; line-height: 1; color: var(--accent-word); letter-spacing: -0.03em; font-variant-numeric: lining-nums tabular-nums; }
.badge { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.06em; color: var(--ink-3); border: 2rpx solid var(--rule-strong); padding: 4rpx 14rpx; border-radius: 6rpx; margin-top: 4rpx; }

.paper-stats { display: flex; gap: 40rpx; margin-bottom: 14rpx; }
.stat { display: flex; align-items: baseline; gap: 10rpx; }
.stat-k { font-family: var(--font-mono); font-size: 20rpx; color: var(--ink-3); }
.stat-v { font-family: var(--font-display); font-size: 38rpx; font-weight: 700; color: var(--ink); line-height: 1; font-variant-numeric: lining-nums tabular-nums; }
.stat-u { font-size: 20rpx; font-weight: 400; color: var(--ink-3); font-family: inherit; }
.paper-desc { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.02em; color: var(--ink-3); }

/* 操作区：次要动作降级为文字链，只保留一个强调按钮 */
.paper-btns { display: flex; align-items: center; gap: 16rpx; margin-top: 20rpx; padding-top: 16rpx; border-top: 2rpx solid var(--rule); }
.btn-primary { order: 3; margin: 0; display: inline-flex; align-items: center; justify-content: center; height: 64rpx; line-height: 64rpx; padding: 0 30rpx; font-size: 24rpx; font-weight: 700; border-radius: 999rpx; background: var(--accent-word); color: #fff; }
.btn-link { order: 2; margin: 0; display: inline-flex; align-items: center; justify-content: center; height: 64rpx; line-height: 60rpx; padding: 0 24rpx; font-size: 24rpx; font-weight: 700; border: 2rpx solid var(--accent-word); border-radius: 999rpx; background: transparent; color: var(--accent-word); }
.btn-ghost { order: 1; margin: 0; margin-right: auto; display: inline-flex; align-items: center; height: 64rpx; line-height: 64rpx; padding: 0 8rpx; font-size: 24rpx; background: transparent; color: var(--ink-3); }
.btn-primary::after, .btn-ghost::after, .btn-link::after { border: none; }

/* 进步曲线 */
.curve-box { margin-top: 20rpx; padding-top: 18rpx; border-top: 2rpx dashed var(--rule); }
.curve-row { display: flex; align-items: center; gap: 12rpx; margin: 14rpx 0; }
.curve-idx { width: 100rpx; font-family: var(--font-mono); font-size: 20rpx; color: var(--ink-3); }
.curve-bar-track { flex: 1; height: 8rpx; background: rgba(29, 63, 143, 0.12); border-radius: 999rpx; overflow: hidden; }
.curve-bar { height: 100%; background: var(--accent-word); border-radius: 999rpx; }
.curve-score { width: 70rpx; text-align: right; font-family: var(--font-display); font-size: 30rpx; font-weight: 700; color: var(--accent-word); font-variant-numeric: tabular-nums; }
.curve-empty { font-size: 24rpx; color: var(--ink-3); text-align: center; padding: 16rpx 0; }

/* 入场 */
@media (prefers-reduced-motion: no-preference) {
  .paper-card { animation: rise 0.34s var(--ease-out) both; }
  .paper-card:nth-child(2) { animation-delay: 50ms; }
  .paper-card:nth-child(3) { animation-delay: 100ms; }
  @keyframes rise { from { opacity: 0; transform: translateY(14rpx); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  .paper-card { animation: none; }
}

/* H5 交互态 */
/* #ifdef H5 */
@media (hover: hover) {
  .paper-card:hover { border-color: var(--rule-strong); }
  .btn-primary:hover { background: #17357a; }
  .btn-ghost:hover { color: var(--ink); }
  .btn-link:hover { background: rgba(29, 63, 143, 0.08); }
}
.paper-card:focus-visible, .btn-primary:focus-visible, .btn-ghost:focus-visible, .btn-link:focus-visible { outline: 2px solid var(--accent-word); outline-offset: 2px; }
/* #endif */

/* PC 宽屏：三列并排，避免单列被拉宽 */
@media (min-width: 768px) {
  .paper-list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18rpx; align-items: start; }
  .paper-card { padding: 24rpx; }
  .paper-stats { gap: 28rpx; }
  .paper-btns { flex-wrap: wrap; gap: 12rpx; }
  .btn-ghost { order: 3; margin: 4rpx 0 0; }
  .btn-link { order: 1; margin-right: auto; }
  .btn-primary { order: 2; }
}
</style>
