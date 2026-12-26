<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { register, signIn } from '../../common/cloud.js';
import { pullAndApply, hasGuestProgress, importGuestProgress } from '../../common/sync.js';

const mode = ref('login');
const username = ref('');
const notice = ref('');
const password = ref('');
const busy = ref(false);
const error = ref('');
onLoad(options => {
  if (options?.confirmation === 'returned') notice.value = '验证链接已返回，请使用邮箱和密码登录。';
  if (options?.confirmation === 'error') error.value = '验证链接已失效或无效，请重新注册或联系管理员。';
});

function switchMode(m) {
  mode.value = m;
  error.value = '';
  notice.value = '';
}

function goBack() {
  const pages = getCurrentPages();
  if (pages.length > 1) uni.navigateBack();
  else uni.switchTab({ url: '/pages/index/index' });
}

async function submit() {
  if (busy.value) return;
  error.value = '';
  const name = username.value.trim();
  if (!name || !password.value) {
    error.value = '请输入邮箱和密码';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(name)) {
    error.value = '请输入有效邮箱地址'; return;
  }
  if (mode.value === 'register' && password.value.length < 8) {
    error.value = '注册密码至少需要 8 位'; return;
  }
  notice.value = '';
  busy.value = true;
  try {
    if (mode.value === 'register') {
      const result = await register(name, password.value);
      if (result.needsConfirmation) {
        notice.value = '请检查邮箱及垃圾邮件文件夹。完成验证后，返回此处使用邮箱和密码登录。';
        password.value = '';
        mode.value = 'login';
        return;
      }
    } else await signIn(name, password.value);
    if (hasGuestProgress()) {
      const yes = await new Promise(resolve => uni.showModal({
        title:'导入本机历史记录',
        content:'只有这些历史记录属于你时才选择导入。原本机记录仍保留；不同账号不会自动导入。',
        confirmText:'导入', cancelText:'跳过',
        success:r=>resolve(r.confirm),fail:()=>resolve(false)
      }));
      if(yes) importGuestProgress();
    }
    try {await pullAndApply();} catch {uni.showToast({title:'登录成功，进度待同步',icon:'none'});}
    window.location.hash = '#/';
    window.location.reload();
  } catch (e) {
    error.value = e.message || '操作失败，请重试';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <view class="page">
    <view class="nav-back" @tap="goBack">← 返回</view>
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
        <text class="label">邮箱</text>
        <input v-model="username" class="input" type="text" placeholder="请输入邮箱地址" />
      </view>
      <view class="field">
        <text class="label">密码</text>
        <input v-model="password" class="input" type="password" placeholder="至少 8 位" @confirm="submit" />
      </view>

      <text class="hint" v-if="notice">{{ notice }}</text>
      <text class="error" v-if="error">{{ error }}</text>

      <button class="btn-primary" :disabled="busy" @tap="submit">{{ busy ? '请稍候…' : (mode === 'login' ? '登录并同步' : '注册并同步') }}</button>
      <text class="hint">进度保存在云端，换设备登录后会自动拉取；未登录时可正常离线使用。</text>
    </view>
  </view>
</template>

<style scoped>
.page { min-height: 100vh; box-sizing: border-box; padding: 20rpx 24rpx 120rpx; background-color: var(--paper); background-image: radial-gradient(120% 50% at 100% 0%, rgba(29, 63, 143, 0.08), transparent 62%); }
.nav-back { display: inline-block; font-family: var(--font-mono); font-size: 24rpx; color: var(--ink-3); padding: 8rpx 4rpx 16rpx; }
.nav-back:hover { color: var(--accent-word); }
.head { padding: 16rpx 8rpx 28rpx; }
.head-title { font-family: var(--font-display); font-size: 48rpx; font-weight: 700; color: var(--ink); letter-spacing: -0.01em; line-height: 1.25; }
.head-sub { font-size: 24rpx; color: var(--ink-3); margin-top: 10rpx; line-height: 1.7; }
.card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 14rpx; padding: 32rpx; }
.tabs { display: flex; background: #faf7f0; border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 6rpx; margin-bottom: 32rpx; }
.tab { flex: 1; text-align: center; padding: 16rpx 0; font-size: 28rpx; color: var(--ink-3); border: 2rpx solid transparent; border-radius: 8rpx; transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease; }
.tab.active { background: var(--paper-card); color: var(--accent-word); font-weight: 700; border-color: var(--rule); }
.field { margin-bottom: 24rpx; }
.label { display: block; font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.08em; color: var(--ink-2); margin-bottom: 12rpx; }
/* uni-input 内部输入框高度依赖宿主的确定高度，必须显式给出 height */
.input { display: block; width: 100%; height: 88rpx; box-sizing: border-box; background: #fffefb; border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 0 20rpx; font-size: 28rpx; color: var(--ink); }
.error { display: block; color: var(--accent-wrong); font-size: 26rpx; margin-bottom: 16rpx; }
.btn-primary { width: 100%; height: 88rpx; line-height: 88rpx; padding: 0; margin: 8rpx 0 0; background: var(--accent-word); color: #fff; font-size: 28rpx; font-weight: 700; border-radius: 12rpx; transition: background-color 0.15s ease; }
.btn-primary::after { border: none; }
.btn-primary[disabled] { opacity: .5; }
.hint { display: block; margin-top: 24rpx; font-size: 24rpx; color: var(--ink-3); line-height: 1.7; }

/* H5 交互态 */
@media (hover: hover) {
  .tab:not(.active):hover { color: var(--ink); }
  .input:hover { border-color: var(--rule-strong); }
  .btn-primary:hover:not([disabled]) { background: #17357a; }
}
.tab:focus-visible, .input:focus-visible, .btn-primary:focus-visible { outline: 2px solid var(--accent-word); outline-offset: 2px; }
</style>
