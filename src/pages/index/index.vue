<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getStore } from '../../common/store-factory.js';
import { getDashboard } from '../../common/stats.js';

const store = getStore();
const dash = ref({ totalAnswered: 0, accuracy: 0, mastery: { 5: 0, 6: 0, 7: 0 }, paperDone: 0, wrongCount: 0, bestScores: {} });

// #ifdef H5
import { currentUser, signOut } from '../../common/cloud.js';
import { pullAndApply } from '../../common/sync.js';
const user = ref(null);
function goLogin() { uni.navigateTo({ url: '/pages/login/login' }); }
function doLogout() {
  uni.showModal({
    title: '退出登录',
    content: '退出后本地进度保留，重新登录会再次同步。确定退出吗？',
    success: (r) => { if (r.confirm) { signOut(); user.value = null; dash.value = getDashboard(store); } },
  });
}
// #endif

async function refresh() {
  dash.value = getDashboard(store);
  // #ifdef H5
  user.value = currentUser();
  if (user.value) {
    try {
      await pullAndApply();
      dash.value = getDashboard(store);
    } catch (e) { console.warn('[sync] 拉取失败', e); }
  }
  // #endif
}
onShow(refresh);

function go(page) {
  // tabBar 页用 switchTab，非 tabBar 页用 navigateTo
  const tabPages = ['/pages/index/index', '/pages/practice/practice', '/pages/papers/papers', '/pages/wrong/wrong'];
  if (tabPages.includes(page)) uni.switchTab({ url: page });
  else uni.navigateTo({ url: page });
}
</script>

<template>
  <view class="page">
    <view class="hero">
      <view class="hero-title">托业阅读学习</view>
      <view class="hero-sub">Part 5 / 6 / 7 系统练习 · 稳步提分</view>
    </view>

    <!-- #ifdef H5 -->
    <view class="user-bar" v-if="user">
      <view class="user-info">
        <text class="user-avatar">{{ (user.username || 'U').slice(0, 1).toUpperCase() }}</text>
        <text class="user-name">{{ user.username }}</text>
        <text class="sync-badge">☁ 已同步</text>
      </view>
      <text class="logout" @tap="doLogout">退出</text>
    </view>
    <view class="login-bar" v-else @tap="goLogin">
      <text>☁ 登录以跨设备同步学习进度</text>
      <text class="login-arrow">去登录 →</text>
    </view>
    <!-- #endif -->

    <view class="stats-grid">
      <view class="stat-card blue">
        <view class="stat-num">{{ dash.totalAnswered }}</view>
        <view class="stat-label">累计作答（题）</view>
      </view>
      <view class="stat-card green">
        <view class="stat-num">{{ dash.accuracy }}%</view>
        <view class="stat-label">总正确率</view>
      </view>
      <view class="stat-card amber">
        <view class="stat-num">{{ dash.paperDone }}</view>
        <view class="stat-label">已完成模考（次）</view>
      </view>
      <view class="stat-card red">
        <view class="stat-num">{{ dash.wrongCount }}</view>
        <view class="stat-label">待复习错题（题）</view>
      </view>
    </view>

    <view class="card">
      <view class="card-title">各 Part 掌握度</view>
      <view class="progress-row" v-for="part in [5, 6, 7]" :key="part">
        <text class="progress-label">Part {{ part }}</text>
        <view class="progress-track">
          <view class="progress-fill" :style="{ width: dash.mastery[part] + '%' }"></view>
        </view>
        <text class="progress-val">{{ dash.mastery[part] }}%</text>
      </view>
    </view>

    <view class="section-title">快速开始</view>
    <view class="entry-grid">
      <view class="entry-card blue" @tap="go('/pages/practice/practice')">
        <view class="entry-icon">练</view>
        <view class="entry-name">专项练习</view>
        <view class="entry-desc">按 Part 逐题练习</view>
      </view>
      <view class="entry-card green" @tap="go('/pages/mock/mock')">
        <view class="entry-icon">考</view>
        <view class="entry-name">随机模考</view>
        <view class="entry-desc">100 题限时模拟</view>
      </view>
      <view class="entry-card violet" @tap="go('/pages/papers/papers')">
        <view class="entry-icon">卷</view>
        <view class="entry-name">往年试卷</view>
        <view class="entry-desc">仿真卷重考对比</view>
      </view>
      <view class="entry-card amber" @tap="go('/pages/wrong/wrong')">
        <view class="entry-icon">错</view>
        <view class="entry-name">错题本</view>
        <view class="entry-desc">按知识点回顾</view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.page { padding: 24rpx; }
.user-bar { display: flex; align-items: center; justify-content: space-between; background: #eef2ff; border-radius: 16rpx; padding: 20rpx 24rpx; margin-bottom: 20rpx; }
.user-info { display: flex; align-items: center; gap: 14rpx; }
.user-avatar { width: 52rpx; height: 52rpx; border-radius: 50%; background: #4f46e5; color: #fff; display: grid; place-items: center; font-size: 26rpx; font-weight: 700; }
.user-name { font-size: 28rpx; font-weight: 600; color: #1e293b; }
.sync-badge { font-size: 22rpx; color: #16a34a; background: #dcfce7; padding: 6rpx 14rpx; border-radius: 999rpx; }
.logout { font-size: 26rpx; color: #64748b; }
.login-bar { display: flex; align-items: center; justify-content: space-between; background: #dbeafe; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; font-size: 27rpx; color: #1d4ed8; }
.login-arrow { font-weight: 700; }
.hero { padding: 20rpx 8rpx 30rpx; }
.hero-title { font-size: 44rpx; font-weight: 800; color: #1e293b; }
.hero-sub { font-size: 26rpx; color: #94a3b8; margin-top: 8rpx; }
.stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18rpx; margin-bottom: 24rpx; }
.stat-card { background: #fff; border-radius: 20rpx; padding: 28rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.stat-num { font-size: 52rpx; font-weight: 800; line-height: 1; }
.stat-label { font-size: 24rpx; color: #94a3b8; margin-top: 12rpx; }
.blue .stat-num { color: #2563eb; }
.green .stat-num { color: #16a34a; }
.amber .stat-num { color: #f59e0b; }
.red .stat-num { color: #dc2626; }
.card { background: #fff; border-radius: 20rpx; padding: 28rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); margin-bottom: 24rpx; }
.card-title { font-size: 28rpx; font-weight: 700; color: #475569; margin-bottom: 20rpx; }
.progress-row { display: flex; align-items: center; gap: 16rpx; margin: 16rpx 0; }
.progress-label { width: 110rpx; font-size: 26rpx; font-weight: 600; color: #475569; }
.progress-track { flex: 1; height: 16rpx; background: #f1f5f9; border-radius: 999rpx; overflow: hidden; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #2563eb, #60a5fa); border-radius: 999rpx; }
.progress-val { width: 80rpx; text-align: right; font-size: 26rpx; font-weight: 700; color: #1d4ed8; }
.section-title { font-size: 30rpx; font-weight: 700; margin: 8rpx 8rpx 16rpx; }
.entry-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18rpx; }
.entry-card { background: #fff; border-radius: 20rpx; padding: 28rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.entry-icon { width: 64rpx; height: 64rpx; border-radius: 16rpx; display: grid; place-items: center; font-size: 30rpx; font-weight: 700; margin-bottom: 16rpx; }
.entry-card.blue .entry-icon { background: #dbeafe; color: #2563eb; }
.entry-card.green .entry-icon { background: #dcfce7; color: #16a34a; }
.entry-card.violet .entry-icon { background: #ede9fe; color: #7c3aed; }
.entry-card.amber .entry-icon { background: #fef3c7; color: #d97706; }
.entry-name { font-size: 30rpx; font-weight: 700; }
.entry-desc { font-size: 24rpx; color: #94a3b8; margin-top: 6rpx; }

/* PC 宽屏：统计与入口改为四列，充分利用容器宽度 */
@media (min-width: 768px) {
  .page { padding: 32rpx; }
  .stats-grid, .entry-grid { grid-template-columns: repeat(4, 1fr); }
  .hero-title { font-size: 52rpx; }
  .stat-num { font-size: 60rpx; }
}
</style>
