<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { createStore } from '../../common/storage.js';
import { MOCK_PAPERS } from '../../common/data.js';
import { buildPaper } from '../../common/exam.js';

const store = createStore();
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
      <view class="head-title">往年试卷模考</view>
      <view class="head-sub">原创仿真卷，支持多次重考并对比进步</view>
    </view>

    <view class="paper-list">
      <view class="paper-card" v-for="p in list" :key="p.id">
        <view class="paper-top">
          <text class="paper-year">{{ p.year }}</text>
          <text class="badge">{{ p.label }}</text>
        </view>
        <view class="paper-stats">
          <text>最佳 <text class="v">{{ p.best || '—' }}</text></text>
          <text>已考 <text class="v">{{ p.attempts }}</text> 次</text>
        </view>
        <view class="paper-desc">Part 5 · 6 · 7 共 100 题 · 75 分钟</view>
        <view class="paper-btns">
          <button class="btn-primary" @tap="startPaper(p.id)">{{ p.attempts ? '重考此卷' : '开始模考' }}</button>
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
.page { padding: 24rpx; }
.head { padding: 12rpx 8rpx 24rpx; }
.head-title { font-size: 40rpx; font-weight: 800; color: #1e293b; }
.head-sub { font-size: 26rpx; color: #94a3b8; margin-top: 8rpx; }
.paper-list { display: flex; flex-direction: column; gap: 20rpx; }
.paper-card { background: #fff; border-radius: 20rpx; padding: 28rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.paper-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16rpx; }
.paper-year { font-size: 44rpx; font-weight: 800; color: #1d4ed8; }
.badge { background: #f1f5f9; color: #475569; font-size: 24rpx; padding: 8rpx 20rpx; border-radius: 999rpx; }
.paper-stats { display: flex; gap: 32rpx; font-size: 26rpx; color: #475569; margin-bottom: 10rpx; }
.paper-stats .v { color: #1e293b; font-size: 30rpx; font-weight: 700; }
.paper-desc { font-size: 24rpx; color: #94a3b8; }
.paper-btns { display: flex; gap: 16rpx; margin-top: 24rpx; }
.btn-primary { flex: 1; font-size: 28rpx; font-weight: 600; padding: 18rpx 0; border-radius: 12rpx; background: #2563eb; color: #fff; }
.btn-ghost { flex: 1; font-size: 28rpx; font-weight: 600; padding: 18rpx 0; border-radius: 12rpx; background: #f1f5f9; color: #475569; }
.curve-box { margin-top: 24rpx; padding: 20rpx; background: #f8fafc; border-radius: 14rpx; }
.curve-row { display: flex; align-items: center; gap: 12rpx; margin: 12rpx 0; }
.curve-idx { width: 100rpx; font-size: 24rpx; color: #475569; }
.curve-bar-track { flex: 1; height: 18rpx; background: #e2e8f0; border-radius: 999rpx; overflow: hidden; }
.curve-bar { height: 100%; background: linear-gradient(90deg, #2563eb, #60a5fa); border-radius: 999rpx; }
.curve-score { width: 70rpx; text-align: right; font-size: 24rpx; font-weight: 700; color: #1d4ed8; }
.curve-empty { font-size: 24rpx; color: #94a3b8; text-align: center; padding: 20rpx 0; }
</style>
