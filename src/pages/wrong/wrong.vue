<script setup>
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getStore } from '../../common/store-factory.js';
import { getWrongQuestions } from '../../common/stats.js';

const store = getStore();
const questions = ref([]);
const activeFilter = ref('all');
const topics = ref([]);
const expandedId = ref(null);

function toggleExpand(id) {
  expandedId.value = expandedId.value === id ? null : id;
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
  uni.navigateTo({ url: `/pages/practice/practice?id=${id}` });
}
onShow(refresh);
</script>

<template>
  <view class="page">
    <view class="head">
      <view class="head-left">
        <view class="head-title">错题本</view>
        <view class="head-sub">按 Part 或知识点回顾，掌握了就移除</view>
      </view>
      <view class="head-count">{{ questions.length }} 题</view>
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
          <text class="chevron">{{ expandedId === q.id ? '收起' : '展开' }}</text>
        </view>
        <view class="q-mini">{{ q.question }}</view>
        <view class="q-explain" v-if="expandedId === q.id">{{ q.explanation }}</view>
        <view class="wrong-btns" @tap.stop>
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
.head { display: flex; align-items: center; justify-content: space-between; padding: 12rpx 8rpx 24rpx; }
.head-title { font-size: 40rpx; font-weight: 800; color: #1e293b; }
.head-sub { font-size: 26rpx; color: #94a3b8; margin-top: 8rpx; }
.head-count { flex-shrink: 0; background: #fee2e2; color: #dc2626; font-size: 24rpx; font-weight: 700; padding: 10rpx 22rpx; border-radius: 999rpx; }

/* 横向筛选条：固定高度 + 禁止收缩，避免标签文字被压成两行 */
.filter-bar { height: 72rpx; white-space: nowrap; margin-bottom: 20rpx; }
.filter-chips { display: inline-flex; flex-wrap: nowrap; align-items: center; gap: 12rpx; height: 100%; }
.chip { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; white-space: nowrap; height: 60rpx; line-height: 1; padding: 0 30rpx; border-radius: 999rpx; background: #fff; border: 2rpx solid #e2e8f0; font-size: 26rpx; color: #475569; }
.chip.active { background: linear-gradient(135deg, #2563eb, #4f46e5); color: #fff; border-color: transparent; box-shadow: 0 6rpx 16rpx rgba(37,99,235,.25); }

.wrong-list { display: flex; flex-direction: column; gap: 16rpx; }
.wrong-item { position: relative; background: #fff; border-radius: 20rpx; padding: 24rpx 26rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); overflow: hidden; }
.wrong-item::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 8rpx; background: linear-gradient(180deg, #f87171, #dc2626); }
.item-top { display: flex; align-items: center; gap: 14rpx; margin-bottom: 14rpx; }
.badge { background: #dbeafe; color: #1d4ed8; font-size: 22rpx; font-weight: 700; padding: 6rpx 18rpx; border-radius: 999rpx; }
.topic { font-size: 22rpx; color: #94a3b8; flex: 1; }
.chevron { font-size: 22rpx; color: #2563eb; flex-shrink: 0; }

/* 默认单行省略，卡片不再被长文本撑高；点击卡片展开全文 */
.q-mini { font-size: 30rpx; font-weight: 600; color: #1e293b; line-height: 1.5; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wrong-item.expanded .q-mini { white-space: normal; text-overflow: clip; }
.q-explain { margin-top: 16rpx; background: #f8fafc; border-left: 6rpx solid #2563eb; border-radius: 10rpx; padding: 18rpx 20rpx; font-size: 26rpx; color: #475569; line-height: 1.8; }

.wrong-btns { display: flex; gap: 16rpx; margin-top: 20rpx; }
.btn-primary { flex: 1; font-size: 26rpx; padding: 16rpx 0; border-radius: 12rpx; background: #2563eb; color: #fff; }
.btn-ghost { flex: 1; font-size: 26rpx; padding: 16rpx 0; border-radius: 12rpx; background: #f1f5f9; color: #475569; }
.empty { text-align: center; padding: 100rpx 20rpx; color: #94a3b8; font-size: 28rpx; }
.empty-icon { font-size: 80rpx; margin-bottom: 20rpx; color: #cbd5e1; }
</style>
