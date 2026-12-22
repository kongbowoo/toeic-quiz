<script setup>
// #ifdef H5
import { ref } from 'vue';
import { register, signIn } from '../../common/cloud.js';
import { pullAndApply, scheduleSync } from '../../common/sync.js';

const mode = ref('login');
const username = ref('');
const password = ref('');
const busy = ref(false);
const error = ref('');

function switchMode(m) {
  mode.value = m;
  error.value = '';
}

async function submit() {
  if (busy.value) return;
  error.value = '';
  const name = username.value.trim();
  if (!name || !password.value) {
    error.value = '请输入用户名和密码';
    return;
  }
  busy.value = true;
  try {
    if (mode.value === 'register') await register(name, password.value);
    else await signIn(name, password.value);
    await pullAndApply();
    scheduleSync();
    uni.showToast({ title: '登录成功', icon: 'success' });
    setTimeout(() => uni.switchTab({ url: '/pages/index/index' }), 600);
  } catch (e) {
    error.value = e.message || '操作失败，请重试';
  } finally {
    busy.value = false;
  }
}
// #endif
</script>

<template>
<!-- #ifdef H5 -->
  <view class="page">
    <view class="head">
      <view class="head-title">跨设备同步</view>
      <view class="head-sub">登录同一账号，练习进度、错题本与模考成绩自动同步</view>
    </view>

    <view class="card">
      <view class="tabs">
        <view class="tab" :class="{ active: mode === 'login' }" @tap="switchMode('login')">登录</view>
        <view class="tab" :class="{ active: mode === 'register' }" @tap="switchMode('register')">注册</view>
      </view>

      <view class="field">
        <text class="label">用户名</text>
        <input v-model="username" class="input" type="text" placeholder="3-32 位字母、数字或下划线" />
      </view>
      <view class="field">
        <text class="label">密码</text>
        <input v-model="password" class="input" type="password" placeholder="至少 8 位" @confirm="submit" />
      </view>

      <text class="error" v-if="error">{{ error }}</text>

      <button class="btn-primary" :disabled="busy" @tap="submit">{{ busy ? '请稍候…' : (mode === 'login' ? '登录并同步' : '注册并同步') }}</button>
      <text class="hint">进度保存在云端，换设备登录后会自动拉取；未登录时可正常离线使用。</text>
    </view>
  </view>
<!-- #endif -->
<!-- #ifndef H5 -->
  <view class="page">
    <view class="head">
      <view class="head-title">进度保存在本机</view>
      <view class="head-sub">小程序端暂不支持跨设备同步，答题记录会保存在当前设备中。</view>
    </view>
  </view>
<!-- #endif -->
</template>

<style scoped>
.page { padding: 24rpx; }
.head { padding: 16rpx 8rpx 28rpx; }
.head-title { font-size: 42rpx; font-weight: 800; color: #1e293b; }
.head-sub { font-size: 26rpx; color: #94a3b8; margin-top: 10rpx; line-height: 1.6; }
.card { background: #fff; border-radius: 20rpx; padding: 32rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.tabs { display: flex; background: #f1f5f9; border-radius: 12rpx; padding: 6rpx; margin-bottom: 32rpx; }
.tab { flex: 1; text-align: center; padding: 16rpx 0; font-size: 28rpx; color: #64748b; border-radius: 10rpx; }
.tab.active { background: #fff; color: #2563eb; font-weight: 700; box-shadow: 0 2rpx 8rpx rgba(15,23,42,.08); }
.field { margin-bottom: 24rpx; }
.label { display: block; font-size: 26rpx; color: #475569; margin-bottom: 12rpx; font-weight: 600; }
/* uni-input 内部输入框高度依赖宿主的确定高度，必须显式给出 height */
.input { display: block; width: 100%; height: 88rpx; box-sizing: border-box; border: 2rpx solid #e2e8f0; border-radius: 12rpx; padding: 0 20rpx; font-size: 28rpx; }
.error { display: block; color: #dc2626; font-size: 26rpx; margin-bottom: 16rpx; }
.btn-primary { width: 100%; background: #2563eb; color: #fff; font-size: 30rpx; font-weight: 600; border-radius: 14rpx; padding: 22rpx; margin-top: 8rpx; }
.btn-primary[disabled] { opacity: .5; }
.hint { display: block; margin-top: 24rpx; font-size: 24rpx; color: #94a3b8; line-height: 1.7; }
</style>
