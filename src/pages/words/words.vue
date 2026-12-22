<script setup>
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getStore } from '../../common/store-factory.js';
import { getCategories, getWords, buildQuiz, gradeQuiz } from '../../common/words.js';

const store = getStore();
const mode = ref('list'); // list | study | quiz
const categories = ref([]);
const progress = ref({});
const history = ref([]);
const activeCategory = ref(null);
const activeName = ref('');

const words = ref([]);
const index = ref(0);
const revealed = ref(false);
const currentWord = computed(() => words.value[index.value] || null);

const quiz = ref([]);
const answers = ref([]);
const quizResult = ref(null);
const LEVELS = ['A', 'B', 'C', 'D'];

function refresh() {
  categories.value = getCategories();
  progress.value = store.getWordProgress();
  history.value = store.getWordQuizHistory().slice(-5).reverse();
}
onShow(refresh);

function mastered(cat) {
  return getWords(cat.id).filter(w => progress.value[w.id] && progress.value[w.id].status === 3).length;
}
function statusOf(id) {
  return progress.value[id] ? progress.value[id].status : 0;
}

function startStudy(id) {
  const cat = categories.value.find(c => c.id === id);
  if (!cat) return;
  activeCategory.value = id;
  activeName.value = cat.name;
  words.value = getWords(id);
  index.value = 0;
  revealed.value = false;
  mode.value = 'study';
}
function mark(status) {
  const w = currentWord.value;
  if (!w) return;
  store.setWordStatus(w.id, status);
  progress.value = store.getWordProgress();
  if (index.value + 1 >= words.value.length) {
    uni.showToast({ title: '本组已完成', icon: 'success' });
    backToList();
  } else {
    index.value++;
    revealed.value = false;
  }
}

function startQuiz(id) {
  const cat = categories.value.find(c => c.id === id);
  if (!cat) return;
  activeCategory.value = id;
  activeName.value = cat.name;
  quiz.value = buildQuiz(id, Date.now() % 100000);
  answers.value = quiz.value.map(() => null);
  quizResult.value = null;
  mode.value = 'quiz';
}
function choose(qi, oi) {
  if (answers.value[qi] !== null || quizResult.value) return;
  const next = answers.value.slice();
  next[qi] = oi;
  answers.value = next;
}
function submitQuiz() {
  if (answers.value.some(a => a === null)) {
    uni.showToast({ title: '还有题目未作答', icon: 'none' });
    return;
  }
  quizResult.value = gradeQuiz(quiz.value, answers.value);
  store.addWordQuizResult({
    categoryId: activeCategory.value,
    categoryName: activeName.value,
    score: quizResult.value.score,
    correct: quizResult.value.correct,
    total: quizResult.value.total,
    ts: Date.now(),
  });
  history.value = store.getWordQuizHistory().slice(-5).reverse();
}
function backToList() {
  mode.value = 'list';
  refresh();
}
</script>

<template>
  <view class="page">
    <!-- 分类列表 -->
    <view v-if="mode === 'list'">
      <view class="head">
        <view class="head-title">单词记忆</view>
        <view class="head-sub">按分类记忆托业高频词，学完即可自测</view>
      </view>

      <view class="cat-list">
        <view class="cat-card" v-for="cat in categories" :key="cat.id" :class="cat.color">
          <view class="cat-top">
            <view class="cat-name">{{ cat.name }}</view>
            <view class="cat-count">{{ cat.count }} 词</view>
          </view>
          <view class="cat-desc">{{ cat.desc }}</view>
          <view class="cat-progress">
            <view class="cat-track"><view class="cat-fill" :style="{ width: (mastered(cat) / cat.count * 100) + '%' }"></view></view>
            <text class="cat mastered">已掌握 {{ mastered(cat) }}</text>
          </view>
          <view class="cat-btns">
            <button class="btn-primary" @tap="startStudy(cat.id)">开始记忆</button>
            <button class="btn-ghost" @tap="startQuiz(cat.id)">分类考核</button>
          </view>
        </view>
      </view>

      <view class="card" v-if="history.length">
        <view class="card-title">最近考核</view>
        <view class="history-row" v-for="(h, i) in history" :key="i">
          <text class="history-name">{{ h.categoryName || h.categoryId }}</text>
          <text class="history-score">{{ h.score }} 分</text>
          <text class="history-time">{{ h.correct }}/{{ h.total }}</text>
        </view>
      </view>
    </view>

    <!-- 记忆模式 -->
    <view v-else-if="mode === 'study' && currentWord">
      <view class="sub-head">
        <text class="back" @tap="backToList">← 返回分类</text>
        <text class="sub-title">{{ activeName }} · {{ index + 1 }}/{{ words.length }}</text>
      </view>
      <view class="word-card" @tap="revealed = !revealed">
        <view class="word-status" v-if="statusOf(currentWord.id)">状态：{{ ['', '需复习', '模糊', '已掌握'][statusOf(currentWord.id)] }}</view>
        <view class="word-text">{{ currentWord.word }}</view>
        <view class="word-phonetic" v-if="currentWord.phonetic">{{ currentWord.phonetic }}</view>
        <view class="word-divider"></view>
        <view v-if="revealed">
          <view class="word-meaning">{{ currentWord.meaning }}</view>
          <view class="word-example">{{ currentWord.example }}</view>
        </view>
        <view class="word-tip" v-else>点击卡片查看释义与例句</view>
      </view>
      <view class="mark-btns">
        <button class="mark red" @tap="mark(1)">不认识</button>
        <button class="mark amber" @tap="mark(2)">模糊</button>
        <button class="mark green" @tap="mark(3)">认识</button>
      </view>
    </view>

    <!-- 考核模式 -->
    <view v-else-if="mode === 'quiz'">
      <view class="sub-head">
        <text class="back" @tap="backToList">← 返回分类</text>
        <text class="sub-title">{{ activeName }} · 考核</text>
      </view>

      <view v-if="!quizResult">
        <view class="quiz-item" v-for="(q, qi) in quiz" :key="qi">
          <view class="quiz-prompt">{{ qi + 1 }}. {{ q.prompt }}</view>
          <view class="quiz-hint">{{ q.hint }}</view>
          <view class="quiz-options">
            <view
              class="quiz-option"
              v-for="(opt, oi) in q.options"
              :key="oi"
              :class="{ chosen: answers[qi] === oi }"
              @tap="choose(qi, oi)"
            >
              <text class="opt-key">{{ LEVELS[oi] }}</text>
              <text class="opt-text">{{ opt }}</text>
            </view>
          </view>
        </view>
        <button class="btn-primary submit" @tap="submitQuiz">提交考核</button>
      </view>

      <view v-else>
        <view class="score-hero">
          <view class="score-num">{{ quizResult.score }}</view>
          <view class="score-label">答对 {{ quizResult.correct }} / {{ quizResult.total }} 题</view>
        </view>
        <view class="card">
          <view class="card-title">错题回顾</view>
          <view class="review-row" v-for="(d, i) in quizResult.details" :key="i" v-if="!d.correct">
            <text class="review-word">{{ d.word }}</text>
            <text class="review-answer">正确答案：{{ d.answer }}</text>
          </view>
          <view class="review-empty" v-if="quizResult.correct === quizResult.total">全部答对，保持住！</view>
        </view>
        <view class="quiz-btns">
          <button class="btn-primary" @tap="startQuiz(activeCategory)">再测一次</button>
          <button class="btn-ghost" @tap="backToList">返回分类</button>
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
.cat-list { display: flex; flex-direction: column; gap: 18rpx; }
.cat-card { background: #fff; border-radius: 20rpx; padding: 26rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); border-left: 8rpx solid #2563eb; }
.cat-card.violet { border-left-color: #7c3aed; }
.cat-card.amber { border-left-color: #d97706; }
.cat-card.green { border-left-color: #16a34a; }
.cat-top { display: flex; align-items: center; justify-content: space-between; }
.cat-name { font-size: 32rpx; font-weight: 800; color: #1e293b; }
.cat-count { font-size: 22rpx; color: #94a3b8; }
.cat-desc { font-size: 24rpx; color: #64748b; margin-top: 8rpx; }
.cat-progress { display: flex; align-items: center; gap: 14rpx; margin-top: 20rpx; }
.cat-track { flex: 1; height: 14rpx; background: #f1f5f9; border-radius: 999rpx; overflow: hidden; }
.cat-fill { height: 100%; background: linear-gradient(90deg, #2563eb, #60a5fa); border-radius: 999rpx; }
.cat.mastered { font-size: 22rpx; color: #2563eb; font-weight: 700; flex-shrink: 0; }
.cat-btns, .mark-btns, .quiz-btns { display: flex; gap: 14rpx; margin-top: 22rpx; }
.btn-primary { flex: 1; font-size: 26rpx; padding: 16rpx 0; border-radius: 12rpx; background: #2563eb; color: #fff; font-weight: 600; }
.btn-ghost { flex: 1; font-size: 26rpx; padding: 16rpx 0; border-radius: 12rpx; background: #f1f5f9; color: #475569; }
.card { background: #fff; border-radius: 20rpx; padding: 26rpx; margin-top: 24rpx; box-shadow: 0 4rpx 20rpx rgba(15,23,42,.05); }
.card-title { font-size: 28rpx; font-weight: 700; color: #475569; margin-bottom: 16rpx; }
.history-row { display: flex; align-items: center; gap: 14rpx; font-size: 25rpx; padding: 12rpx 0; border-bottom: 2rpx solid #f1f5f9; }
.history-name { flex: 1; color: #475569; }
.history-score { color: #2563eb; font-weight: 700; }
.history-time { color: #94a3b8; font-size: 23rpx; }
.sub-head { display: flex; align-items: center; justify-content: space-between; padding: 8rpx 8rpx 24rpx; }
.back { font-size: 26rpx; color: #2563eb; }
.sub-title { font-size: 26rpx; color: #94a3b8; }
.word-card { background: #fff; border-radius: 24rpx; padding: 56rpx 32rpx; text-align: center; box-shadow: 0 8rpx 30rpx rgba(15,23,42,.06); min-height: 420rpx; }
.word-status { font-size: 22rpx; color: #94a3b8; }
.word-text { font-size: 64rpx; font-weight: 800; color: #1e293b; margin-top: 24rpx; }
.word-phonetic { font-size: 28rpx; color: #64748b; margin-top: 12rpx; }
.word-divider { height: 2rpx; background: #e2e8f0; margin: 32rpx 0; }
.word-meaning { font-size: 36rpx; font-weight: 700; color: #2563eb; }
.word-example { font-size: 26rpx; color: #64748b; margin-top: 20rpx; line-height: 1.8; }
.word-tip { font-size: 24rpx; color: #cbd5e1; }
.mark { flex: 1; font-size: 28rpx; padding: 20rpx 0; border-radius: 14rpx; color: #fff; font-weight: 700; }
.mark.red { background: #ef4444; }
.mark.amber { background: #f59e0b; }
.mark.green { background: #16a34a; }
.quiz-item { background: #fff; border-radius: 18rpx; padding: 26rpx; margin-bottom: 18rpx; box-shadow: 0 4rpx 16rpx rgba(15,23,42,.04); }
.quiz-prompt { font-size: 30rpx; font-weight: 700; color: #1e293b; }
.quiz-hint { font-size: 22rpx; color: #94a3b8; margin-top: 6rpx; }
.quiz-options { display: flex; flex-direction: column; gap: 12rpx; margin-top: 18rpx; }
.quiz-option { display: flex; align-items: center; gap: 16rpx; padding: 16rpx 18rpx; border: 3rpx solid #e2e8f0; border-radius: 12rpx; }
.quiz-option.chosen { border-color: #2563eb; background: #dbeafe; }
.opt-key { width: 40rpx; height: 40rpx; flex-shrink: 0; border-radius: 8rpx; display: grid; place-items: center; background: #f1f5f9; font-weight: 700; font-size: 24rpx; color: #475569; }
.opt-text { font-size: 26rpx; }
.submit { margin-top: 12rpx; }
.score-hero { text-align: center; padding: 56rpx 32rpx; border-radius: 20rpx; background: linear-gradient(135deg, #2563eb, #4f46e5); color: #fff; margin-bottom: 24rpx; }
.score-num { font-size: 100rpx; font-weight: 850; line-height: 1; }
.score-label { font-size: 26rpx; opacity: .9; margin-top: 14rpx; }
.review-row { display: flex; justify-content: space-between; font-size: 26rpx; padding: 12rpx 0; border-bottom: 2rpx solid #f1f5f9; }
.review-word { font-weight: 700; color: #1e293b; }
.review-answer { color: #16a34a; }
.review-empty { font-size: 26rpx; color: #16a34a; text-align: center; padding: 20rpx; }
</style>
