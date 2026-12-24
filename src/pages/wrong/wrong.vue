<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getStore } from '../../common/store-factory.js';
import { getWrongQuestions } from '../../common/stats.js';

const store = getStore();
const questions = ref([]);
const activeFilter = ref('all');
const topics = ref([]);
const expandedId = ref(null);
const LETTERS = ['A', 'B', 'C', 'D'];

function toggleExpand(id) {
  expandedId.value = expandedId.value === id ? null : id;
}
function answerLabel(q) {
  if (!q || !Array.isArray(q.options) || typeof q.answer !== 'number') return '';
  const opt = q.options[q.answer];
  return opt === undefined ? '' : `${LETTERS[q.answer] || ''}. ${opt}`;
}
function refresh() {
  const all = getWrongQuestions(store);
  topics.value = [...new Set(all.map(q => q.topic))];
  applyFilter(all);
}
function applyFilter(all = getWrongQuestions(store)) {
  if (activeFilter.value.startsWith('part')) {
    const p = Number(activeFilter.value.slice(4));
    questions.value = all.filter(q => q.part === p);
  } else if (activeFilter.value !== 'all') {
    questions.value = all.filter(q => q.topic === activeFilter.value);
  } else {
    questions.value = all;
  }
}
function setFilter(f) { activeFilter.value = f; applyFilter(); }
function removeWrong(id) {
  store.toggleWrong(id);
  uni.showToast({ title: '已移除', icon: 'success' });
  refresh();
}
function redo(id) {
  // practice 是 tabBar 页，navigateTo 会被拦截；先存待重做题，再 switchTab
  store.setPendingRedo(id);
  uni.switchTab({ url: '/pages/practice/practice' });
}
onShow(refresh);
</script>

<template>
  <view class="page">
    <view class="head">
      <view class="head-main">
        <view class="head-eyebrow">REVIEW · 待复习</view>
        <view class="head-num-row">
          <text class="head-num">{{ questions.length }}</text>
          <text class="head-unit">道错题</text>
        </view>
      </view>
      <view class="head-sub">按 Part 或知识点回顾<br />掌握了就移除</view>
    </view>

    <scroll-view class="filter-bar" scroll-x>
      <view class="filter-chips">
        <text class="chip" :class="{ active: activeFilter === 'all' }" @tap="setFilter('all')">全部</text>
        <text class="chip" :class="{ active: activeFilter === 'part5' }" @tap="setFilter('part5')">Part 5</text>
        <text class="chip" :class="{ active: activeFilter === 'part6' }" @tap="setFilter('part6')">Part 6</text>
        <text class="chip" :class="{ active: activeFilter === 'part7' }" @tap="setFilter('part7')">Part 7</text>
        <text class="chip" v-for="t in topics" :key="t" :class="{ active: activeFilter === t }" @tap="setFilter(t)">{{ t }}</text>
      </view>
    </scroll-view>

    <view v-if="questions.length" class="wrong-list">
      <view
        class="wrong-item"
        v-for="q in questions"
        :key="q.id"
        :class="{ expanded: expandedId === q.id }"
        @tap="toggleExpand(q.id)"
      >
        <view class="item-top">
          <text class="badge">Part {{ q.part }}</text>
          <text class="topic">{{ q.topic }}</text>
          <text class="toggle">{{ expandedId === q.id ? '收起 −' : '展开 +' }}</text>
        </view>
        <view class="q-mini">{{ q.question }}</view>
        <view class="q-detail" v-if="expandedId === q.id">
          <view class="q-answer">
            <text class="q-answer-label">正确答案</text>
            <text class="q-answer-text">{{ answerLabel(q) }}</text>
          </view>
          <view class="q-explain">{{ q.explanation }}</view>
        </view>
        <view class="wrong-btns" @tap.stop>
          <button class="btn-primary" @tap="redo(q.id)">重做 →</button>
          <button class="btn-ghost" @tap="removeWrong(q.id)">已掌握，移除</button>
        </view>
      </view>
    </view>
    <view v-else class="empty">
      <view class="empty-mark">✓</view>
      <view class="empty-title">暂无错题{{ activeFilter !== 'all' ? '（当前筛选）' : '' }}</view>
      <view class="empty-sub">做错的题会自动收进这里，随时回来复习</view>
    </view>
  </view>
</template>

<style scoped>
.page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 20rpx 24rpx 180rpx;
  background-color: var(--paper);
  background-image: radial-gradient(120% 50% at 100% 0%, rgba(184, 69, 42, 0.09), transparent 62%);
}

/* 页眉：用数据代替重复标题，导航栏已有「错题本」 */
.head { display: flex; align-items: flex-end; justify-content: space-between; padding: 16rpx 8rpx 26rpx; }
.head-eyebrow { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.18em; color: var(--ink-3); }
.head-num-row { display: flex; align-items: baseline; gap: 12rpx; margin-top: 8rpx; }
.head-num { font-family: var(--font-display); font-size: 88rpx; line-height: 1; color: var(--accent-wrong); letter-spacing: -0.03em; font-variant-numeric: lining-nums tabular-nums; }
.head-unit { font-size: 24rpx; color: var(--ink-2); }
.head-sub { font-size: 22rpx; color: var(--ink-3); text-align: right; line-height: 1.7; padding-bottom: 8rpx; }

/* 索引式筛选：底部墨线 + 朱砂下划线，替代蓝紫胶囊 */
.filter-bar { height: 76rpx; white-space: nowrap; border-bottom: 2rpx solid var(--rule); margin-bottom: 8rpx; }
.filter-chips { display: inline-flex; align-items: stretch; height: 100%; }
.chip { position: relative; flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; white-space: nowrap; height: 74rpx; line-height: 1; padding: 0 26rpx; font-size: 26rpx; color: var(--ink-3); }
.chip.active { color: var(--ink); font-weight: 700; }
.chip.active::after { content: ''; position: absolute; left: 26rpx; right: 26rpx; bottom: 0; height: 4rpx; background: var(--accent-wrong); border-radius: 4rpx; }

/* 错题卡片：纸卡 + 发丝边，去掉每张卡一颗大蓝按钮 */
.wrong-list { display: flex; flex-direction: column; gap: 16rpx; margin-top: 20rpx; }
.wrong-item { position: relative; background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 26rpx 26rpx 20rpx; transition: border-color 0.18s ease, background-color 0.18s ease; }
.wrong-item.expanded { border-color: var(--rule-strong); background: #fffefb; }
.item-top { display: flex; align-items: center; gap: 14rpx; margin-bottom: 14rpx; }
.badge { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.06em; color: var(--accent-wrong); background: rgba(184, 69, 42, 0.07); border: 2rpx solid rgba(184, 69, 42, 0.3); padding: 4rpx 14rpx; border-radius: 6rpx; }
.topic { font-size: 22rpx; color: var(--ink-3); flex: 1; }
.toggle { font-size: 22rpx; color: var(--ink-3); flex-shrink: 0; }
.wrong-item.expanded .toggle { color: var(--accent-wrong); }

/* 默认单行省略，展开后显示全文 */
.q-mini { font-size: 30rpx; font-weight: 600; color: var(--ink); line-height: 1.55; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wrong-item.expanded .q-mini { white-space: normal; text-overflow: clip; }

.q-detail { margin-top: 20rpx; padding-top: 18rpx; border-top: 2rpx dashed var(--rule); }
.q-answer { display: flex; align-items: baseline; gap: 14rpx; margin-bottom: 12rpx; }
.q-answer-label { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.08em; color: var(--ink-3); flex-shrink: 0; }
.q-answer-text { font-size: 28rpx; font-weight: 700; color: var(--ok-green); }
.q-explain { font-size: 26rpx; color: var(--ink-2); line-height: 1.8; padding-left: 20rpx; border-left: 4rpx solid rgba(184, 69, 42, 0.45); }

/* 操作区：次要动作降级为文字链，只保留一个强调按钮 */
.wrong-btns { display: flex; align-items: center; gap: 16rpx; margin-top: 18rpx; padding-top: 16rpx; border-top: 2rpx solid var(--rule); }
.btn-primary { order: 2; margin: 0; display: inline-flex; align-items: center; justify-content: center; height: 60rpx; line-height: 60rpx; padding: 0 30rpx; font-size: 24rpx; font-weight: 700; border-radius: 999rpx; background: var(--accent-wrong); color: #fff; }
.btn-ghost { order: 1; margin: 0; margin-right: auto; display: inline-flex; align-items: center; height: 60rpx; line-height: 60rpx; padding: 0 8rpx; font-size: 24rpx; background: transparent; color: var(--ink-3); }
.btn-primary::after, .btn-ghost::after { border: none; }

.empty { text-align: center; padding: 120rpx 20rpx; }
.empty-mark { width: 96rpx; height: 96rpx; margin: 0 auto 24rpx; border-radius: 50%; border: 3rpx solid var(--rule-strong); color: var(--ok-green); font-size: 48rpx; line-height: 96rpx; }
.empty-title { font-size: 30rpx; font-weight: 700; color: var(--ink-2); }
.empty-sub { font-size: 24rpx; color: var(--ink-3); margin-top: 10rpx; }

/* 入场：卡片错峰上浮，减少动效偏好下直接显示 */
@media (prefers-reduced-motion: no-preference) {
  .wrong-item { animation: rise 0.36s var(--ease-out) both; }
  .wrong-item:nth-child(2) { animation-delay: 50ms; }
  .wrong-item:nth-child(3) { animation-delay: 100ms; }
  .wrong-item:nth-child(4) { animation-delay: 150ms; }
  .wrong-item:nth-child(5) { animation-delay: 200ms; }
  .wrong-item:nth-child(n + 6) { animation-delay: 250ms; }
  @keyframes rise { from { opacity: 0; transform: translateY(16rpx); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  .wrong-item { animation: none; }
}

/* H5 交互态 */
/* #ifdef H5 */
@media (hover: hover) {
  .wrong-item:hover { border-color: var(--rule-strong); }
  .chip:hover { color: var(--ink); }
  .btn-primary:hover { background: #a23c24; }
  .btn-ghost:hover { color: var(--ink); }
}
.wrong-item:focus-visible, .chip:focus-visible, .btn-primary:focus-visible, .btn-ghost:focus-visible { outline: 2px solid var(--accent-wrong); outline-offset: 2px; }
/* #endif */

/* PC 宽屏：两列索引卡，避免单列被拉成超宽长条 */
@media (min-width: 768px) {
  .wrong-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18rpx; align-items: start; }
}
</style>
