<script setup>
import { ref, computed } from 'vue';
import { onShow, onLoad } from '@dcloudio/uni-app';
import { getStore } from '../../common/store-factory.js';
import { getCategories, getWords, buildQuiz, gradeQuiz } from '../../common/words.js';

const store = getStore();
const SESSION = 'wordsSession';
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
const quizSeed = ref(0);
const LEVELS = ['A', 'B', 'C', 'D'];

// 学习/考核状态同步到地址栏：本地存储被清理时刷新也能恢复
function syncWordsUrl() {
  if (typeof window === 'undefined' || !window.history) return;
  try {
    const params = new URLSearchParams();
    if (mode.value === 'study') {
      params.set('cat', activeCategory.value);
      params.set('mode', 'study');
      params.set('idx', String(index.value));
      params.set('rev', revealed.value ? '1' : '0');
    } else if (mode.value === 'quiz') {
      params.set('cat', activeCategory.value);
      params.set('mode', 'quiz');
      params.set('seed', String(quizSeed.value));
      params.set('ans', answers.value.map(a => (a === null ? '-' : String(a))).join(''));
      if (quizResult.value) params.set('done', '1');
    }
    const url = new URL(window.location.href);
    url.hash = params.toString() ? `#/pages/words/words?${params.toString()}` : '#/pages/words/words';
    window.history.replaceState(null, '', url.toString());
  } catch { /* ignore */ }
}

// 按分类保存记忆位置与考核作答：切分类、返回列表后仍可接上，不互相覆盖
function normalizeWordsSession(s) {
  const out = {
    mode: ['list', 'study', 'quiz'].includes(s?.mode) ? s.mode : 'list',
    activeCategory: s?.activeCategory || s?.categoryId || null,
    activeName: s?.activeName || s?.categoryName || '',
    study: (s?.study && typeof s.study === 'object' && !Array.isArray(s.study)) ? { ...s.study } : {},
    quizzes: (s?.quizzes && typeof s.quizzes === 'object' && !Array.isArray(s.quizzes)) ? { ...s.quizzes } : {},
  };
  // 兼容旧的单分类会话格式
  if (s?.categoryId && s.mode === 'study') {
    out.study[s.categoryId] = { index: s.index, revealed: s.revealed === true };
  } else if (s?.categoryId && s.mode === 'quiz' && Array.isArray(s.quiz)) {
    out.quizzes[s.categoryId] = { seed: s.seed, quiz: s.quiz, answers: s.answers, result: s.result || null };
  }
  return out;
}

function saveWordsSession() {
  const s = normalizeWordsSession(store.getSession(SESSION));
  s.mode = mode.value;
  s.activeCategory = activeCategory.value;
  s.activeName = activeName.value;
  if (mode.value === 'study' && activeCategory.value) {
    s.study[activeCategory.value] = { index: index.value, revealed: revealed.value };
  }
  if (mode.value === 'quiz' && activeCategory.value && quiz.value.length) {
    s.quizzes[activeCategory.value] = {
      seed: quizSeed.value,
      quiz: quiz.value,
      answers: answers.value,
      result: quizResult.value,
    };
  }
  store.setSession(SESSION, s);
  syncWordsUrl();
}

function applyWordsSession(s) {
  const norm = normalizeWordsSession(s);
  if (norm.mode === 'list') return false;
  const cat = getCategories().find(c => c.id === norm.activeCategory);
  if (!cat) return false;
  activeCategory.value = cat.id;
  activeName.value = norm.activeName || cat.name;
  if (norm.mode === 'study') {
    const list = getWords(cat.id);
    const st = norm.study[cat.id];
    if (!list.length || !st) return false;
    words.value = list;
    const idx = Number(st.index);
    index.value = Number.isInteger(idx) ? Math.max(0, Math.min(idx, list.length - 1)) : 0;
    revealed.value = st.revealed === true;
    mode.value = 'study';
    return true;
  }
  if (norm.mode === 'quiz') {
    const q = norm.quizzes[cat.id];
    if (!q || !Array.isArray(q.quiz) || !q.quiz.length) return false;
    quiz.value = q.quiz;
    answers.value = Array.isArray(q.answers) && q.answers.length === q.quiz.length ? q.answers.slice() : q.quiz.map(() => null);
    quizResult.value = q.result || null;
    quizSeed.value = Number.isInteger(q.seed) ? q.seed : 0;
    mode.value = 'quiz';
    return true;
  }
  return false;
}

function restoreFromWordsUrl(options) {
  if (!options || !options.mode || !options.cat) return false;
  const cat = getCategories().find(c => c.id === options.cat);
  if (!cat) return false;
  if (options.mode === 'study') {
    const list = getWords(options.cat);
    if (!list.length) return false;
    activeCategory.value = options.cat;
    activeName.value = cat.name;
    words.value = list;
    const idx = Number(options.idx);
    index.value = Number.isInteger(idx) ? Math.max(0, Math.min(idx, list.length - 1)) : 0;
    revealed.value = options.rev === '1';
    mode.value = 'study';
    return true;
  }
  if (options.mode === 'quiz') {
    const seed = Number(options.seed);
    if (!Number.isInteger(seed)) return false;
    const q = buildQuiz(options.cat, seed);
    if (!q.length) return false;
    const ansStr = String(options.ans || '');
    if (ansStr.length !== q.length) return false;
    const ans = ansStr.split('').map(ch => (ch >= '0' && ch <= '3' ? Number(ch) : null));
    activeCategory.value = options.cat;
    activeName.value = cat.name;
    quiz.value = q;
    answers.value = ans;
    quizSeed.value = seed;
    quizResult.value = options.done === '1' ? gradeQuiz(q, ans) : null;
    mode.value = 'quiz';
    return true;
  }
  return false;
}

onLoad((options) => {
  const saved = store.getSession(SESSION);
  if (applyWordsSession(saved)) {
    syncWordsUrl();
    return;
  }
  if (restoreFromWordsUrl(options)) {
    saveWordsSession();
  }
});

// 例句格式为「英文 —— 中文」，拆成两行排版，阅读更轻松
const exampleParts = computed(() => {
  const raw = (currentWord.value && currentWord.value.example) || '';
  const i = raw.indexOf('——');
  if (i === -1) return { en: raw, zh: '' };
  return { en: raw.slice(0, i).trim(), zh: raw.slice(i + 2).trim() };
});
const totalWords = computed(() => categories.value.reduce((s, c) => s + c.count, 0));
const totalMastered = computed(() => categories.value.reduce((s, c) => s + mastered(c), 0));
const answeredCount = computed(() => answers.value.filter(a => a !== null).length);
const quizWrong = computed(() => {
  if (!quizResult.value) return [];
  return quizResult.value.details
    .map((d, i) => {
      const q = quiz.value[i];
      const opts = q ? q.options : [];
      return {
        word: d.word,
        correct: d.correct,
        answerText: q ? opts[q.answer] : '',
        chosenText: d.chosen === null ? '未作答' : (opts[d.chosen] || ''),
      };
    })
    .filter(d => !d.correct);
});
const scoreComment = computed(() => {
  const s = quizResult.value ? quizResult.value.score : 0;
  if (s >= 90) return '表现出色，这组词已经稳了';
  if (s >= 70) return '掌握不错，错题再过一遍';
  return '建议回到记忆模式巩固本组单词';
});

function pad(n) {
  return String(n).padStart(2, '0');
}
function toTop() {
  try { uni.pageScrollTo({ scrollTop: 0, duration: 0 }); } catch (e) { /* ignore */ }
}
function refresh() {
  categories.value = getCategories();
  progress.value = store.getWordProgress();
  history.value = store.getWordQuizHistory().slice(-5).reverse();
}
onShow(refresh);

function mastered(cat) {
  return getWords(cat.id).filter(w => progress.value[w.id] && progress.value[w.id].status === 3).length;
}
function pct(cat) {
  return cat.count ? Math.round(mastered(cat) / cat.count * 100) : 0;
}
function statusOf(id) {
  return progress.value[id] ? progress.value[id].status : 0;
}

function startStudy(id) {
  const cat = categories.value.find(c => c.id === id);
  if (!cat) return;
  const s = normalizeWordsSession(store.getSession(SESSION));
  const st = s.study[id];
  activeCategory.value = id;
  activeName.value = cat.name;
  words.value = getWords(id);
  const idx = Number(st?.index);
  index.value = Number.isInteger(idx) ? Math.max(0, Math.min(idx, words.value.length - 1)) : 0;
  revealed.value = st?.revealed === true;
  mode.value = 'study';
  saveWordsSession();
  toTop();
}
function toggleReveal() {
  revealed.value = !revealed.value;
  saveWordsSession();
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
    saveWordsSession();
  }
}

function startQuiz(id, fresh = false) {
  const cat = categories.value.find(c => c.id === id);
  if (!cat) return;
  const s = normalizeWordsSession(store.getSession(SESSION));
  const prev = fresh ? null : s.quizzes[id];
  activeCategory.value = id;
  activeName.value = cat.name;
  if (prev && !prev.result && Array.isArray(prev.quiz) && prev.quiz.length && Number.isInteger(prev.seed)) {
    // 未提交的同分类考核：恢复题目与已作答选项
    quiz.value = prev.quiz;
    quizSeed.value = prev.seed;
    answers.value = Array.isArray(prev.answers) && prev.answers.length === prev.quiz.length
      ? prev.answers.slice() : prev.quiz.map(() => null);
    quizResult.value = null;
  } else {
    quizSeed.value = Date.now() % 100000;
    quiz.value = buildQuiz(id, quizSeed.value);
    answers.value = quiz.value.map(() => null);
    quizResult.value = null;
  }
  mode.value = 'quiz';
  saveWordsSession();
  toTop();
}
function choose(qi, oi) {
  if (answers.value[qi] !== null || quizResult.value) return;
  const next = answers.value.slice();
  next[qi] = oi;
  answers.value = next;
  saveWordsSession();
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
  saveWordsSession();
  toTop();
}
function backToList() {
  mode.value = 'list';
  saveWordsSession();
  refresh();
  toTop();
}
</script>

<template>
  <view class="page">
    <!-- 分类列表 -->
    <view v-if="mode === 'list'">
      <view class="head">
        <view class="head-main">
          <view class="head-eyebrow">VOCABULARY · 词库</view>
          <view class="head-num-row">
            <text class="head-num">{{ totalMastered }}</text>
            <text class="head-unit">/ {{ totalWords }} 词已掌握</text>
          </view>
        </view>
        <view class="head-sub">{{ categories.length }} 个主题分类<br />按主题逐组攻克</view>
      </view>

      <!-- 最近考核前置为紧凑成绩条，不再埋在最底部 -->
      <view class="recent" v-if="history.length">
        <view class="recent-head">
          <text class="recent-title">最近考核</text>
          <text class="recent-unit">满分 100</text>
        </view>
        <view class="history-row" v-for="(h, i) in history" :key="i">
          <text class="history-name">{{ h.categoryName || h.categoryId }}</text>
          <text class="history-score">{{ h.score }} 分</text>
          <text class="history-time">{{ h.correct }}/{{ h.total }}</text>
        </view>
      </view>

      <view class="cat-list">
        <view class="cat-card" v-for="(cat, ci) in categories" :key="cat.id">
          <view class="cat-top">
            <text class="cat-index">{{ pad(ci + 1) }}</text>
            <view class="cat-title-wrap">
              <view class="cat-name">{{ cat.name }}</view>
              <view class="cat-meta">已掌握 {{ mastered(cat) }} / {{ cat.count }}</view>
            </view>
            <view class="cat-count">{{ cat.count }}<text class="cat-count-unit"> 词</text></view>
          </view>
          <view class="cat-progress">
            <view class="cat-track"><view class="cat-fill" :style="{ width: pct(cat) + '%' }"></view></view>
            <text class="cat-pct">{{ pct(cat) }}%</text>
          </view>
          <view class="cat-btns">
            <button class="btn-primary" @tap="startStudy(cat.id)">开始记忆</button>
            <button class="btn-ghost" @tap="startQuiz(cat.id)">分类考核 →</button>
          </view>
        </view>
      </view>
    </view>

    <!-- 记忆模式 -->
    <view v-else-if="mode === 'study' && currentWord">
      <view class="sub-head">
        <text class="back" @tap="backToList">← 返回分类</text>
        <text class="sub-title">{{ activeName }} · {{ index + 1 }} / {{ words.length }}</text>
      </view>
      <view class="study-progress">
        <view class="study-fill" :style="{ width: ((index + 1) / words.length * 100) + '%' }"></view>
      </view>

      <view class="word-card" :class="{ revealed }" @tap="toggleReveal">
        <view class="word-status" v-if="statusOf(currentWord.id)" :class="'s' + statusOf(currentWord.id)">
          <text class="status-dot"></text>{{ ['', '需复习', '模糊', '已掌握'][statusOf(currentWord.id)] }}
        </view>
        <view class="word-text" :class="{ long: currentWord.word.length > 12 }">{{ currentWord.word }}</view>
        <view class="word-phonetic" v-if="currentWord.phonetic">{{ currentWord.phonetic }}</view>
        <view class="word-divider"></view>
        <view v-if="revealed" class="word-reveal">
          <view class="word-meaning">{{ currentWord.meaning }}</view>
          <view class="word-example-en" v-if="exampleParts.zh">{{ exampleParts.en }}</view>
          <view class="word-example">{{ exampleParts.zh || currentWord.example }}</view>
        </view>
        <view class="word-tip" v-else>轻触卡片查看释义与例句</view>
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
          <view class="quiz-prompt">
            <text class="quiz-no">{{ qi + 1 }}</text>
            <text class="quiz-qtext">{{ q.prompt }}</text>
          </view>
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
        <view class="quiz-count">已答 {{ answeredCount }} / {{ quiz.length }}</view>
        <button class="btn-primary submit" @tap="submitQuiz">提交考核</button>
      </view>

      <view v-else>
        <view class="score-hero">
          <view class="score-eyebrow">RESULT · 考核结果</view>
          <view class="score-row">
            <text class="score-num">{{ quizResult.score }}</text>
            <text class="score-total">/ 100</text>
          </view>
          <view class="score-label">答对 {{ quizResult.correct }} / {{ quizResult.total }} 题</view>
          <view class="score-comment">{{ scoreComment }}</view>
        </view>
        <view class="card">
          <view class="card-title">错题回顾</view>
          <view class="review-row" v-for="(d, i) in quizWrong" :key="i">
            <view class="review-word">{{ d.word }}</view>
            <view class="review-line ok">正确答案：{{ d.answerText }}</view>
            <view class="review-line bad">你的答案：{{ d.chosenText }}</view>
          </view>
          <view class="review-empty" v-if="quizResult.correct === quizResult.total">全部答对，保持住！</view>
        </view>
        <view class="quiz-btns">
          <button class="btn-primary" @tap="startQuiz(activeCategory, true)">再测一次</button>
          <button class="btn-ghost" @tap="backToList">返回分类</button>
        </view>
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

/* 页眉：总掌握度数字，代替与导航栏重复的大标题 */
.head { display: flex; align-items: flex-end; justify-content: space-between; padding: 16rpx 8rpx 24rpx; }
.head-eyebrow { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.18em; color: var(--ink-3); }
.head-num-row { display: flex; align-items: baseline; gap: 12rpx; margin-top: 8rpx; }
.head-num { font-family: var(--font-display); font-size: 88rpx; line-height: 1; color: var(--accent-word); letter-spacing: -0.03em; font-variant-numeric: lining-nums tabular-nums; }
.head-unit { font-size: 24rpx; color: var(--ink-2); }
.head-sub { font-size: 22rpx; color: var(--ink-3); text-align: right; line-height: 1.7; padding-bottom: 8rpx; }

/* 最近考核：紧凑成绩条 */
.recent { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 20rpx 24rpx; margin-bottom: 20rpx; }
.recent-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6rpx; }
.recent-title { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--ink-3); }
.recent-unit { font-size: 20rpx; color: var(--ink-3); }
.history-row { display: flex; align-items: baseline; gap: 14rpx; font-size: 24rpx; padding: 10rpx 0; border-bottom: 2rpx solid var(--rule); }
.history-row:last-child { border-bottom: none; padding-bottom: 0; }
.history-name { flex: 1; color: var(--ink-2); }
.history-score { color: var(--accent-word); font-weight: 700; font-variant-numeric: tabular-nums; }
.history-time { color: var(--ink-3); font-size: 22rpx; font-variant-numeric: tabular-nums; }

/* 分类卡：编号索引 + 单强调色，去掉重复描述与彩色边框 */
.cat-list { display: flex; flex-direction: column; gap: 14rpx; }
.cat-card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 22rpx 24rpx 20rpx; transition: border-color 0.18s ease, background-color 0.18s ease; }
.cat-top { display: flex; align-items: center; gap: 18rpx; }
.cat-index { font-family: var(--font-display); font-size: 34rpx; color: var(--accent-word); letter-spacing: -0.02em; font-variant-numeric: lining-nums tabular-nums; flex-shrink: 0; width: 52rpx; }
.cat-title-wrap { flex: 1; min-width: 0; }
.cat-name { font-size: 32rpx; font-weight: 700; color: var(--ink); line-height: 1.3; }
.cat-meta { font-size: 22rpx; color: var(--ink-3); margin-top: 4rpx; }
.cat-count { font-size: 26rpx; color: var(--ink-2); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.cat-count-unit { font-size: 20rpx; color: var(--ink-3); }
.cat-progress { display: flex; align-items: center; gap: 14rpx; margin-top: 16rpx; }
.cat-track { flex: 1; height: 8rpx; background: rgba(29, 63, 143, 0.12); border-radius: 999rpx; overflow: hidden; }
.cat-fill { height: 100%; background: var(--accent-word); border-radius: 999rpx; transition: width 0.4s var(--ease-out); }
.cat-pct { font-family: var(--font-mono); font-size: 20rpx; color: var(--ink-3); width: 64rpx; text-align: right; flex-shrink: 0; }
.cat-btns { display: flex; align-items: center; gap: 16rpx; margin-top: 16rpx; }
.btn-primary { margin: 0; display: inline-flex; align-items: center; justify-content: center; height: 62rpx; line-height: 62rpx; padding: 0 30rpx; font-size: 24rpx; font-weight: 700; border-radius: 999rpx; background: var(--accent-word); color: #fff; }
.btn-ghost { margin: 0; display: inline-flex; align-items: center; height: 62rpx; line-height: 62rpx; padding: 0 8rpx; font-size: 24rpx; background: transparent; color: var(--ink-3); }
.btn-primary::after, .btn-ghost::after { border: none; }

/* 记忆 / 考核页头 */
.sub-head { display: flex; align-items: center; justify-content: space-between; padding: 12rpx 8rpx 18rpx; }
.back { font-size: 26rpx; color: var(--accent-word); font-weight: 600; }
.sub-title { font-family: var(--font-mono); font-size: 22rpx; color: var(--ink-3); font-variant-numeric: tabular-nums; }

.study-progress { height: 6rpx; background: rgba(29, 63, 143, 0.12); border-radius: 999rpx; overflow: hidden; margin-bottom: 22rpx; }
.study-fill { height: 100%; background: var(--accent-word); border-radius: 999rpx; transition: width 0.35s var(--ease-out); }

/* 单词卡：衬线大字 + 纸面，翻面内容渐显 */
.word-card { position: relative; background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 16rpx; padding: 64rpx 36rpx 56rpx; text-align: center; min-height: 480rpx; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.word-status { position: absolute; top: 24rpx; right: 24rpx; display: inline-flex; align-items: center; gap: 8rpx; font-size: 22rpx; color: var(--ink-3); }
.status-dot { width: 12rpx; height: 12rpx; border-radius: 50%; background: var(--ink-3); }
.word-status.s1 .status-dot { background: var(--accent-wrong); }
.word-status.s2 .status-dot { background: var(--amber); }
.word-status.s3 .status-dot { background: var(--ok-green); }
.word-text { font-family: var(--font-display); font-size: 78rpx; font-weight: 700; color: var(--ink); line-height: 1.1; letter-spacing: -0.02em; word-break: break-word; max-width: 100%; }
.word-text.long { font-size: 58rpx; letter-spacing: -0.01em; }
.word-phonetic { font-family: var(--font-mono); font-size: 26rpx; color: var(--ink-3); margin-top: 14rpx; }
.word-divider { width: 72rpx; height: 4rpx; background: var(--accent-word); margin: 36rpx auto 28rpx; border-radius: 4rpx; }
.word-meaning { font-size: 36rpx; font-weight: 700; color: var(--ink); line-height: 1.5; }
.word-example-en { font-family: var(--font-display); font-style: italic; font-size: 27rpx; color: var(--ink-2); margin-top: 22rpx; line-height: 1.65; }
.word-example { font-size: 24rpx; color: var(--ink-3); margin-top: 10rpx; line-height: 1.7; }
.word-tip { font-size: 22rpx; color: var(--ink-3); letter-spacing: 0.08em; }

/* 掌握度标记：三个按钮同一结构（素底描边同尺寸），仅语义色区分，颜色取自设计令牌 */
.mark-btns { display: flex; gap: 14rpx; margin-top: 22rpx; }
.mark { flex: 1; margin: 0; height: 92rpx; line-height: 92rpx; font-size: 28rpx; font-weight: 700; border-radius: 12rpx; border: 2rpx solid var(--rule); background: var(--paper-card); color: var(--ink-2); transition: border-color 0.15s ease; }
.mark.red { color: var(--accent-wrong); }
.mark.amber { color: var(--amber); }
.mark.green { color: var(--ok-green); }
.mark::after { border: none; }

/* 考核 */
.quiz-item { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 24rpx; margin-bottom: 16rpx; }
.quiz-prompt { display: flex; align-items: baseline; gap: 14rpx; }
.quiz-no { font-family: var(--font-display); font-size: 34rpx; color: var(--accent-word); line-height: 1; flex-shrink: 0; font-variant-numeric: lining-nums tabular-nums; }
.quiz-qtext { font-size: 30rpx; font-weight: 700; color: var(--ink); line-height: 1.45; }
.quiz-hint { font-size: 22rpx; color: var(--ink-3); margin-top: 6rpx; padding-left: 48rpx; }
.quiz-options { display: flex; flex-direction: column; gap: 12rpx; margin-top: 18rpx; }
.quiz-option { display: flex; align-items: center; gap: 16rpx; padding: 16rpx 18rpx; border: 2rpx solid var(--rule); border-radius: 10rpx; background: #fffefb; transition: border-color 0.15s ease, background-color 0.15s ease; }
.quiz-option.chosen { border-color: var(--accent-word); background: #eef2fb; }
.opt-key { width: 44rpx; height: 44rpx; flex-shrink: 0; border-radius: 6rpx; display: grid; place-items: center; border: 2rpx solid var(--rule-strong); font-family: var(--font-mono); font-weight: 700; font-size: 22rpx; color: var(--ink-2); }
.quiz-option.chosen .opt-key { background: var(--accent-word); border-color: var(--accent-word); color: #fff; }
.opt-text { font-size: 26rpx; color: var(--ink); line-height: 1.5; }
.quiz-count { text-align: center; font-size: 22rpx; color: var(--ink-3); margin: 22rpx 0 14rpx; font-variant-numeric: tabular-nums; }
.submit { width: 100%; height: 88rpx; line-height: 88rpx; font-size: 28rpx; border-radius: 12rpx; }

/* 成绩单：纸面大数字替代蓝紫渐变 */
.score-hero { position: relative; background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 16rpx; padding: 44rpx 32rpx 36rpx; text-align: center; margin-bottom: 22rpx; overflow: hidden; }
.score-hero::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 8rpx; background: var(--accent-word); }
.score-eyebrow { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.18em; color: var(--ink-3); }
.score-row { display: flex; align-items: baseline; justify-content: center; gap: 10rpx; margin-top: 14rpx; }
.score-num { font-family: var(--font-display); font-size: 132rpx; font-weight: 700; line-height: 1; color: var(--accent-word); letter-spacing: -0.04em; font-variant-numeric: lining-nums tabular-nums; }
.score-total { font-size: 26rpx; color: var(--ink-3); }
.score-label { font-size: 26rpx; color: var(--ink-2); margin-top: 12rpx; }
.score-comment { font-size: 24rpx; color: var(--ink-3); margin-top: 10rpx; padding-top: 16rpx; border-top: 2rpx solid var(--rule); }

.card { background: var(--paper-card); border: 2rpx solid var(--rule); border-radius: 12rpx; padding: 24rpx; margin-bottom: 22rpx; }
.card-title { font-family: var(--font-mono); font-size: 20rpx; letter-spacing: 0.12em; color: var(--ink-3); margin-bottom: 12rpx; }
.review-row { padding: 16rpx 0; border-bottom: 2rpx solid var(--rule); }
.review-row:last-child { border-bottom: none; padding-bottom: 0; }
.review-word { font-family: var(--font-display); font-size: 30rpx; font-weight: 700; color: var(--ink); line-height: 1.3; }
.review-line { font-size: 24rpx; line-height: 1.6; margin-top: 4rpx; }
.review-line.ok { color: var(--ok-green); }
.review-line.bad { color: var(--accent-wrong); }
.review-empty { font-size: 26rpx; color: var(--ok-green); text-align: center; padding: 20rpx; }
.quiz-btns { display: flex; gap: 14rpx; }
.quiz-btns .btn-primary, .quiz-btns .btn-ghost { flex: 1; height: 84rpx; line-height: 84rpx; font-size: 28rpx; border-radius: 12rpx; justify-content: center; }
.quiz-btns .btn-primary { background: var(--accent-word); color: #fff; }
.quiz-btns .btn-ghost { background: transparent; border: 2rpx solid var(--rule-strong); color: var(--ink-2); }

/* 入场与降级 */
@media (prefers-reduced-motion: no-preference) {
  .cat-card { animation: rise 0.34s var(--ease-out) both; }
  .cat-card:nth-child(2) { animation-delay: 40ms; }
  .cat-card:nth-child(3) { animation-delay: 80ms; }
  .cat-card:nth-child(4) { animation-delay: 120ms; }
  .cat-card:nth-child(5) { animation-delay: 160ms; }
  .cat-card:nth-child(n + 6) { animation-delay: 200ms; }
  .word-reveal { animation: fade 0.28s var(--ease-out) both; }
  @keyframes rise { from { opacity: 0; transform: translateY(14rpx); } to { opacity: 1; transform: none; } }
  @keyframes fade { from { opacity: 0; transform: translateY(8rpx); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) {
  .cat-card, .word-reveal { animation: none; }
  .cat-fill, .study-fill { transition: none; }
}

/* H5 交互态 */
@media (hover: hover) {
  .cat-card:hover, .quiz-option:hover, .word-card:hover { border-color: var(--rule-strong); }
  .quiz-option:hover { background: #faf7f0; }
  .quiz-option.chosen:hover { background: #eef2fb; }
  .btn-primary:hover { background: #17357a; }
  .btn-ghost:hover { color: var(--ink); }
  .mark.red:hover, .mark.amber:hover, .mark.green:hover { border-color: currentColor; }
}
.cat-card:focus-visible, .quiz-option:focus-visible, .word-card:focus-visible, .btn-primary:focus-visible, .btn-ghost:focus-visible, .mark:focus-visible, .back:focus-visible { outline: 2px solid var(--accent-word); outline-offset: 2px; }

/* PC 宽屏：分类两列网格，记忆卡与考核保持舒适阅读宽度 */
@media (min-width: 768px) {
  .cat-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16rpx; }
  .quiz-item, .word-card { max-width: 680px; margin-left: auto; margin-right: auto; }
  .mark-btns, .quiz-btns { max-width: 680px; margin-left: auto; margin-right: auto; }
  .submit { max-width: 680px; margin-left: auto; margin-right: auto; }
}
</style>
