<script setup>
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { createStore } from '../../common/storage.js';
import { getWrongQuestions } from '../../common/stats.js';

const store = createStore();
const questions = ref([]);
const activeFilter = ref('all');
const topics = ref([]);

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
  uni.navigateTo({ url: `/pages/practice/practice?id=${id}` });
}
onShow(refresh);
</script>

<template>
  <view class="page">
    <view class="head">
      <view class="head-title">错题本</view>
      <view class="head-sub">按 Part 或知识点回顾，掌握了就移除</view>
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
      <view class="wrong-item" v-for="q in questions" :key="q.id">
        <text class="badge">Part {{ q.part }} · {{ q.topic }}</text>
        <view class="q-mini">{{ q.question }}</view>
        <view class="q-explain">{{ q.explanation }}</view>
        <view class="wrong-btns">
          <button class="btn-primary" @tap="redo(q.id)">重做</button>
          <button class="btn-ghost" @tap="removeWrong(q.id)">已掌握，移除</button>
        </view>
      </view>
    </view>
    <view v-else class="empty">
      <view class="empty-icon">✓</view>
      <view>暂无错题{{ activeFilter !== 'all' ? '（当前筛选）' : '' }}</view>
    </view>
  </view>
</template>

<style scoped>
.page { padding: 24rpx; }
.head { padding: 12rpx 8rpx 24rpx; }
.head-title { font-size: 40rpx; font-weight: 800; color: #1e293b; }
.head-sub { font-size: 26rpx; color: #94a3b8; margin-top: 8rpx; }
.filter-bar { white-space: nowrap; margin-bottom: 20rpx; }
.filter-chips { display: inline-flex; gap: 12rpx; }
.chip { display: inline-block; padding: 12rpx 28rpx; border-radius: 999rpx; background: #fff; border: 2rpx solid #e2e8f0; font-size: 26rpx; color: #475569; }
.chip.active { background: #2563eb; color: #fff; border-color: #2563eb; }
.wrong-list { display: flex; flex-direction: column; gap: 16rpx; }
.wrong-item { background: #fff; border-radius: 18rpx; padding: 28rpx; border-left: 6rpx solid #dc2626; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.badge { display: inline-block; background: #f1f5f9; color: #475569; font-size: 22rpx; padding: 6rpx 18rpx; border-radius: 999rpx; }
.q-mini { font-size: 30rpx; font-weight: 600; margin: 16rpx 0; line-height: 1.6; }
.q-explain { font-size: 26rpx; color: #475569; line-height: 1.8; }
.wrong-btns { display: flex; gap: 16rpx; margin-top: 20rpx; }
.btn-primary { flex: 1; font-size: 26rpx; padding: 16rpx 0; border-radius: 12rpx; background: #2563eb; color: #fff; }
.btn-ghost { flex: 1; font-size: 26rpx; padding: 16rpx 0; border-radius: 12rpx; background: #f1f5f9; color: #475569; }
.empty { text-align: center; padding: 100rpx 20rpx; color: #94a3b8; font-size: 28rpx; }
.empty-icon { font-size: 80rpx; margin-bottom: 20rpx; color: #cbd5e1; }
</style>
