<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { createStore } from '../../common/storage.js';
import { buildPractice, getPassageById, getQuestionById } from '../../common/exam.js';

const store = createStore();
const SESSION = 'practice';
const part = ref(5);
const questions = ref([]);
const index = ref(0);
const chosen = ref(null);
const answered = ref(false);
const correctCount = ref(0);
const redoMode = ref(false);

const LEVELS = ['A', 'B', 'C', 'D'];

function saveProgress() {
  if (!questions.value.length) return;
  store.setSession(SESSION, {
    mode: redoMode.value ? 'redo' : 'part',
    part: part.value,
    questionIds: questions.value.map(q => q.id),
    index: index.value,
    chosen: chosen.value,
    answered: answered.value,
    correctCount: correctCount.value,
  });
}

function restoreProgress() {
  const s = store.getSession(SESSION);
  if (!s || !Array.isArray(s.questionIds)) return false;
  if (s.questionIds.length !== questions.value.length || s.questionIds.some((id, i) => id !== questions.value[i].id)) return false;
  if ((s.mode === 'redo') !== redoMode.value) return false;
  index.value = Number.isInteger(s.index) ? Math.max(0, Math.min(s.index, questions.value.length - 1)) : 0;
  chosen.value = Number.isInteger(s.chosen) ? s.chosen : null;
  answered.value = s.answered === true;
  correctCount.value = Number.isInteger(s.correctCount) ? s.correctCount : 0;
  return true;
}

onLoad((options) => {
  if (options && options.id) {
    // 错题重做：单题模式
    const q = getQuestionById(options.id);
    if (q) {
      redoMode.value = true;
      part.value = q.part;
      questions.value = [q];
      if (!restoreProgress()) saveProgress();
      return;
    }
  }
  const saved = store.getSession(SESSION);
  const urlPart = options && options.part ? Number(options.part) : null;
  // 首页入口不带 part：沿用上次练习的 Part，保证刷新后接着做
  const preferred = urlPart || (saved && saved.mode === 'part' ? saved.part : 5);
  part.value = [5, 6, 7].includes(preferred) ? preferred : 5;
  questions.value = buildPractice(part.value);
  if (!restoreProgress()) saveProgress();
});

const current = computed(() => questions.value[index.value]);
const passage = computed(() => current.value?.passageId ? getPassageById(current.value.passageId) : null);
const isCorrect = computed(() => chosen.value === current.value?.answer);

function select(i) {
  if (answered.value) return;
  chosen.value = i;
  saveProgress();
}
function submit() {
  if (answered.value || chosen.value === null) return;
  const q = current.value;
  const correct = chosen.value === q.answer;
  if (correct) correctCount.value++;
  else if (!store.getWrongIds().includes(q.id)) store.toggleWrong(q.id);
  store.addRecords([{ questionId: q.id, correct, chosen: chosen.value, ts: Date.now() }]);
  answered.value = true;
  saveProgress();
}
function next() {
  if (index.value + 1 >= questions.value.length) {
    if (redoMode.value) {
      store.clearSession(SESSION);
      uni.showToast({ title: '重做完成', icon: 'success' });
      setTimeout(() => uni.navigateBack(), 800);
    } else {
      uni.showModal({
        title: '练习完成',
        content: `本组共 ${questions.value.length} 题，答对 ${correctCount.value} 题。是否再来一组？`,
        confirmText: '继续练习',
        cancelText: '返回首页',
        success: (r) => {
          if (r.confirm) {
            index.value = 0; chosen.value = null; answered.value = false; correctCount.value = 0;
            saveProgress();
          } else {
            store.clearSession(SESSION);
            uni.switchTab({ url: '/pages/index/index' });
          }
        },
      });
    }
    return;
  }
  index.value++;
  chosen.value = null;
  answered.value = false;
  saveProgress();
}
function switchPart(p) {
  part.value = p;
  questions.value = buildPractice(p);
  index.value = 0; chosen.value = null; answered.value = false; correctCount.value = 0;
  redoMode.value = false;
  saveProgress();
  // H5 同步 URL，避免刷新时按旧参数重建试卷
  // #ifdef H5
  if (typeof window !== 'undefined' && window.history) {
    const url = new URL(window.location.href);
    url.hash = `#/pages/practice/practice?part=${p}`;
    window.history.replaceState(null, '', url.toString());
  }
  // #endif
}
</script>

<template>
  <view class="page">
    <view class="head">
      <view class="head-title">{{ redoMode ? '错题重做' : '专项练习 · Part ' + part }}</view>
      <view class="head-sub">{{ redoMode ? '重新作答这道错题' : '逐题作答，提交后即时查看解析' }}</view>
    </view>

    <view class="card" v-if="current">
      <view class="meta">
        <text class="badge">Part {{ current.part }} · {{ current.topic }}</text>
        <text class="counter">{{ index + 1 }} / {{ questions.length }}</text>
      </view>

      <view class="passage" v-if="passage">
        <view class="passage-tag">{{ passage.part === 6 ? '段落' : '阅读短文' }}</view>
        <text class="passage-text">{{ passage.text }}</text>
      </view>

      <view class="question">{{ current.question }}</view>

      <view class="options">
        <view
          v-for="(opt, i) in current.options"
          :key="i"
          class="option"
          :class="{ selected: !answered && chosen === i, correct: answered && i === current.answer, wrong: answered && i === chosen && i !== current.answer }"
          @tap="select(i)"
        >
          <text class="opt-key">{{ LEVELS[i] }}</text>
          <text class="opt-text">{{ opt }}</text>
        </view>
      </view>

      <view class="explain" v-if="answered">
        <view class="explain-head" :class="isCorrect ? 'right' : 'incorrect'">{{ isCorrect ? '回答正确' : '回答错误' }} · 正确答案 {{ LEVELS[current.answer] }}</view>
        <text class="explain-text">{{ current.explanation }}</text>
        <view class="explain-topic">知识点：{{ current.topic }}</view>
      </view>

      <button class="btn-primary" v-if="!answered" :disabled="chosen === null" @tap="submit">提交答案</button>
      <button class="btn-primary" v-else @tap="next">{{ index + 1 === questions.length ? '完成练习' : '下一题 →' }}</button>
    </view>

    <view class="side-card" v-if="!redoMode">
      <view class="card-title">切换 Part</view>
      <view class="part-tabs">
        <button
          v-for="p in [5, 6, 7]"
          :key="p"
          class="part-tab"
          :class="{ active: part === p }"
          @tap="switchPart(p)"
        >Part {{ p }}</button>
      </view>
      <view class="mini-stat"><text>已作答</text><text class="v">{{ index + 1 }} / {{ questions.length }}</text></view>
      <view class="mini-stat"><text>答对</text><text class="v green">{{ correctCount }}</text></view>
    </view>
  </view>
</template>

<style scoped>
.page { padding: 24rpx; }
.head { padding: 12rpx 8rpx 24rpx; }
.head-title { font-size: 40rpx; font-weight: 800; color: #1e293b; }
.head-sub { font-size: 26rpx; color: #94a3b8; margin-top: 8rpx; }
.card { background: #fff; border-radius: 20rpx; padding: 32rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24rpx; }
.badge { background: #dbeafe; color: #1d4ed8; font-size: 24rpx; font-weight: 600; padding: 8rpx 20rpx; border-radius: 999rpx; }
.counter { font-size: 26rpx; color: #94a3b8; }
.passage { background: #f8fafc; border-left: 6rpx solid #2563eb; border-radius: 12rpx; padding: 24rpx; margin-bottom: 24rpx; }
.passage-tag { font-size: 22rpx; font-weight: 700; color: #2563eb; margin-bottom: 12rpx; letter-spacing: 2rpx; }
.passage-text { font-size: 27rpx; line-height: 1.9; color: #475569; }
.question { font-size: 32rpx; font-weight: 600; line-height: 1.7; margin-bottom: 28rpx; }
.options { display: flex; flex-direction: column; gap: 16rpx; }
.option { display: flex; align-items: center; gap: 20rpx; padding: 22rpx 24rpx; border: 3rpx solid #e2e8f0; border-radius: 14rpx; }
.opt-key { width: 48rpx; height: 48rpx; flex-shrink: 0; border-radius: 10rpx; display: grid; place-items: center; background: #f1f5f9; font-weight: 700; font-size: 26rpx; color: #475569; }
.opt-text { font-size: 28rpx; }
.option.selected { border-color: #2563eb; background: #dbeafe; }
.option.selected .opt-key { background: #2563eb; color: #fff; }
.option.correct { border-color: #16a34a; background: #dcfce7; }
.option.correct .opt-key { background: #16a34a; color: #fff; }
.option.wrong { border-color: #dc2626; background: #fee2e2; }
.option.wrong .opt-key { background: #dc2626; color: #fff; }
.explain { margin-top: 28rpx; padding: 24rpx; border-radius: 14rpx; background: #fffbeb; border: 2rpx solid #fde68a; }
.explain-head { font-weight: 700; font-size: 28rpx; margin-bottom: 10rpx; }
.explain-head.right { color: #16a34a; }
.explain-head.incorrect { color: #dc2626; }
.explain-text { font-size: 27rpx; line-height: 1.8; }
.explain-topic { margin-top: 10rpx; font-size: 24rpx; color: #94a3b8; }
.btn-primary { margin-top: 32rpx; background: #2563eb; color: #fff; font-size: 30rpx; font-weight: 600; border-radius: 14rpx; padding: 20rpx; }
.btn-primary[disabled] { opacity: .5; }
.side-card { background: #fff; border-radius: 20rpx; padding: 28rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); margin-top: 24rpx; }
.card-title { font-size: 28rpx; font-weight: 700; color: #475569; margin-bottom: 20rpx; }
.part-tabs { display: flex; gap: 12rpx; margin-bottom: 20rpx; }
.part-tab { flex: 1; font-size: 26rpx; padding: 14rpx 0; border-radius: 10rpx; background: #f1f5f9; color: #475569; }
.part-tab.active { background: #2563eb; color: #fff; }
.mini-stat { display: flex; justify-content: space-between; font-size: 26rpx; padding: 8rpx 0; color: #475569; }
.mini-stat .v { font-weight: 700; }
.mini-stat .v.green { color: #16a34a; }
</style>
