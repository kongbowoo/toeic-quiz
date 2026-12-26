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
const syncStatus = ref('待同步');
function goLogin() { uni.navigateTo({ url: '/pages/login/login' }); }
function doLogout() {
  uni.showModal({
    title: '退出登录',
    content: '退出后本地记录仅保留在当前账号，重新登录会再次同步。确定退出吗？',
    success: async (r) => { if (r.confirm) {
      try { await pullAndApply(); } catch { /* 待上传记录留在当前账号本机空间 */ }
      try { await signOut(); } catch { /* 本地会话已清除 */ }
      window.location.hash='#/'; window.location.reload();
    } },
  });
}
// #endif

async function refresh() {
  dash.value = getDashboard(store);
  // #ifdef H5
  user.value = currentUser();
  if (user.value) {
    try {
      syncStatus.value = '同步中';
      await pullAndApply();
      syncStatus.value = '已同步';
      dash.value = getDashboard(store);
    } catch { syncStatus.value = '同步待重试'; }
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
      <view class="hero-eyebrow">TOEIC READING · 学习台</view>
      <view class="hero-title">托业阅读学习</view>
      <view class="hero-sub">Part 5 / 6 / 7 系统练习 · 稳步提分</view>
    </view>

    <!-- #ifdef H5 -->
    <view class="user-bar" v-if="user">
      <view class="user-info">
        <text class="user-avatar">{{ (user.username || 'U').slice(0, 1).toUpperCase() }}</text>
        <text class="user-name">{{ user.username }}</text>
        <text class="sync-badge" @tap="refresh">{{ syncStatus }}</text>
      </view>
      <text class="logout" @tap="doLogout">退出</text>
    </view>
    <view class="login-bar" v-else @tap="goLogin">
      <text class="login-text">登录以跨设备同步学习进度</text>
      <text class="login-arrow">去登录 →</text>
    </view>
    <!-- #endif -->

    <view class="stats-grid">
      <view class="stat-card blue">
        <view class="stat-label">累计作答 · 题</view>
        <view class="stat-num">{{ dash.totalAnswered }}</view>
      </view>
      <view class="stat-card green">
        <view class="stat-label">总正确率</view>
        <view class="stat-num">{{ dash.accuracy }}<text class="stat-unit">%</text></view>
      </view>
      <view class="stat-card amber">
        <view class="stat-label">已完成模考 · 次</view>
        <view class="stat-num">{{ dash.paperDone }}</view>
      </view>
      <view class="stat-card red">
        <view class="stat-label">待复习错题 · 题</view>
        <view class="stat-num">{{ dash.wrongCount }}</view>
      </view>
    </view>

    <view class="card">
      <view class="card-title">MASTERY · 各 Part 掌握度</view>
      <view class="progress-row" v-for="part in [5, 6, 7]" :key="part">
        <text class="progress-label">Part {{ part }}</text>
        <view class="progress-track">
          <view class="progress-fill" :style="{ width: dash.mastery[part] + '%' }"></view>
        </view>
        <text class="progress-val">{{ dash.mastery[part] }}%</text>
      </view>
    </view>

    <view class="section-head">
      <text class="section-title">快速开始</text>
      <text class="section-note">4 个模块</text>
    </view>
    <view class="entry-grid">
      <view class="entry-card blue" @tap="go('/pages/practice/practice')">
        <view class="entry-top">
          <text class="entry-index">01</text>
          <text class="entry-icon">练</text>
        </view>
        <view class="entry-name">专项练习</view>
        <view class="entry-desc">按 Part 逐题练习</view>
      </view>
      <view class="entry-card green" @tap="go('/pages/mock/mock')">
        <view class="entry-top">
          <text class="entry-index">02</text>
          <text class="entry-icon">考</text>
        </view>
        <view class="entry-name">随机模考</view>
        <view class="entry-desc">100 题限时模拟</view>
      </view>
      <view class="entry-card violet" @tap="go('/pages/papers/papers')">
        <view class="entry-top">
          <text class="entry-index">03</text>
          <text class="entry-icon">卷</text>
        </view>
        <view class="entry-name">往年试卷</view>
        <view class="entry-desc">仿真卷重考对比</view>
      </view>
      <view class="entry-card amber" @tap="go('/pages/wrong/wrong')">
        <view class="entry-top">
          <text class="entry-index">04</text>
          <text class="entry-icon">错</text>
        </view>
        <view class="entry-name">错题本</view>
        <view class="entry-desc">按知识点回顾</view>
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

/* 页眉：等宽眉题 + 衬线标题，与错题 / 单词页同一套语言 */
.hero { padding: 16rpx 8rpx 26rpx; }
.hero-eyebrow { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.18em; color: var(--ink-3); }
.hero-title { font-family: var(--font-display); font-size: 56rpx; font-weight: 700; color: var(--ink); letter-spacing: -0.01em; line-height: 1.2; margin-top: 10rpx; }
.hero-sub { font-size: 24rpx; color: var(--ink-3); margin-top: 10rpx; }

/* 登录状态条：纸卡 + 发丝边 */
.user-bar { display: flex; align-items: center; justify-content: space-between; background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 18rpx 24rpx; margin-bottom: 20rpx; }
.user-info { display: flex; align-items: center; gap: 14rpx; }
.user-avatar { width: 52rpx; height: 52rpx; border-radius: 50%; background: var(--accent-word); color: #fff; display: grid; place-items: center; font-family: var(--font-display); font-size: 28rpx; font-weight: 700; }
.user-name { font-size: 28rpx; font-weight: 700; color: var(--ink); }
.sync-badge { font-family: var(--font-mono); font-size: 20rpx; color: var(--ok-green); border: 2rpx solid rgba(21, 128, 61, 0.28); padding: 4rpx 12rpx; border-radius: 6rpx; }
.logout { font-size: 24rpx; color: var(--ink-3); padding: 8rpx; }
.login-bar { display: flex; align-items: center; justify-content: space-between; background: #eef2fb; border: 2rpx dashed rgba(29, 63, 143, 0.35); border-radius: 12rpx; padding: 22rpx 24rpx; margin-bottom: 20rpx; }
.login-text { font-size: 26rpx; color: var(--accent-word); }
.login-arrow { font-size: 24rpx; font-weight: 700; color: var(--accent-word); flex-shrink: 0; margin-left: 16rpx; }

/* 统计卡：纸面大数字 + 单一语义色 */
.stats-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16rpx; margin-bottom: 20rpx; }
.stat-card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 24rpx; }
.stat-label { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.06em; color: var(--ink-3); }
.stat-num { font-family: var(--font-display); font-size: 64rpx; font-weight: 700; line-height: 1.1; margin-top: 12rpx; letter-spacing: -0.02em; font-variant-numeric: lining-nums tabular-nums; }
.stat-unit { font-size: 30rpx; font-weight: 700; margin-left: 2rpx; }
.stat-card.blue .stat-num { color: var(--accent-word); }
.stat-card.green .stat-num { color: var(--ok-green); }
.stat-card.amber .stat-num { color: var(--amber); }
.stat-card.red .stat-num { color: var(--accent-wrong); }

/* 掌握度卡 */
.card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 24rpx; margin-bottom: 24rpx; }
.card-title { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--ink-3); margin-bottom: 16rpx; }
.progress-row { display: flex; align-items: center; gap: 16rpx; margin: 16rpx 0; }
.progress-row:last-child { margin-bottom: 4rpx; }
.progress-label { width: 104rpx; font-family: var(--font-mono); font-size: 22rpx; color: var(--ink-2); }
.progress-track { flex: 1; height: 8rpx; background: rgba(29, 63, 143, 0.12); border-radius: 999rpx; overflow: hidden; }
.progress-fill { height: 100%; background: var(--accent-word); border-radius: 999rpx; transition: width 0.4s var(--ease-out); }
.progress-val { width: 72rpx; text-align: right; font-family: var(--font-mono); font-size: 22rpx; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }

/* 快速开始：编号索引卡，去掉四色图标块 */
.section-head { display: flex; align-items: baseline; justify-content: space-between; padding: 8rpx 8rpx 16rpx; }
.section-title { font-size: 30rpx; font-weight: 700; color: var(--ink); }
.section-note { font-family: var(--font-mono); font-size: 20rpx; color: var(--ink-3); }
.entry-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16rpx; }
.entry-card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 22rpx 24rpx; transition: border-color 0.18s ease, background-color 0.18s ease; }
.entry-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18rpx; }
.entry-index { font-family: var(--font-mono); font-size: 22rpx; letter-spacing: 0.08em; color: var(--ink-3); }
.entry-icon { width: 56rpx; height: 56rpx; border-radius: 50%; border: 2rpx solid var(--rule-strong); display: grid; place-items: center; font-size: 26rpx; font-weight: 700; color: var(--ink-2); }
.entry-name { font-size: 30rpx; font-weight: 700; color: var(--ink); }
.entry-desc { font-size: 22rpx; color: var(--ink-3); margin-top: 6rpx; }

/* 入场：卡片错峰上浮 */
@media (prefers-reduced-motion: no-preference) {
  .stat-card, .entry-card { animation: rise 0.34s var(--ease-out) both; }
  .stat-card:nth-child(2), .entry-card:nth-child(2) { animation-delay: 40ms; }
  .stat-card:nth-child(3), .entry-card:nth-child(3) { animation-delay: 80ms; }
  .stat-card:nth-child(4), .entry-card:nth-child(4) { animation-delay: 120ms; }
  @keyframes rise { from { opacity: 0; transform: translateY(14rpx); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  .stat-card, .entry-card { animation: none; }
  .progress-fill { transition: none; }
}

/* H5 交互态 */
/* #ifdef H5 */
@media (hover: hover) {
  .entry-card:hover { border-color: var(--rule-strong); }
  .login-bar:hover { border-color: var(--accent-word); }
  .logout:hover { color: var(--ink); }
}
.entry-card:focus-visible, .login-bar:focus-visible, .logout:focus-visible { outline: 2px solid var(--accent-word); outline-offset: 2px; }
/* #endif */

/* PC 宽屏：统计与入口四列 */
@media (min-width: 768px) {
  .stats-grid, .entry-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .hero-title { font-size: 64rpx; }
}
</style>
