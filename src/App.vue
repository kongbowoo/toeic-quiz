<script setup>
// 应用根容器，页面由 pages.json 路由渲染
// #ifdef H5
import { onLaunch } from '@dcloudio/uni-app';
import { resumePendingSync } from './common/sync.js';
onLaunch(() => { resumePendingSync(); window.addEventListener('online', resumePendingSync); });
// #endif
</script>

<template>
  <slot />
</template>

<style>
/* 全局样式：与 H5 版设计语言一致 */
page {
  background-color: #f5f2ea;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #1f1b16;
  line-height: 1.6;

  /* 错题 / 单词页共用的「纸感」设计令牌（对比度均实测 ≥ 4.5:1） */
  --paper: #f5f2ea;
  --paper-card: #fffdf8;
  --ink: #1f1b16;
  --ink-2: #57534e;
  --ink-3: #6f695f;
  --rule: rgba(31, 27, 22, 0.10);
  --rule-strong: rgba(31, 27, 22, 0.22);
  --accent-wrong: #b8452a;
  --accent-word: #1d3f8f;
  --ok-green: #15803d;
  --amber: #92400e;
  --font-display: Georgia, "Times New Roman", "Noto Serif SC", "Songti SC", serif;
  --font-mono: "SF Mono", Menlo, Consolas, "Courier New", monospace;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}

/* #ifdef H5 */
/* 允许正文文本选中复制（uni-app H5 基础样式默认在 html,body 上禁用 user-select） */
html, body, uni-page, uni-page-wrapper, uni-page-body, .page {
  -webkit-user-select: text;
  -moz-user-select: text;
  user-select: text;
}
/* 交互控件不参与选中，避免点击/长按误选 */
uni-button, .uni-tabbar, .tabs, .tab, .chip, .part-tab, .part-pill, .sheet-item,
.sheet-toggle, .opt-key, .mark, .badge, .back, .leave-link, .submit-link {
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}
::selection { background: rgba(29, 63, 143, 0.18); color: inherit; }
/* #endif */

/* #ifdef H5 */
/* PC 宽屏：内容限宽居中，避免移动端布局被拉伸到整屏 */
@media (min-width: 768px) {
  html, body { background: #e7e2d6; }
  uni-app {
    display: block;
    max-width: 960px;
    min-height: 100vh;
    margin: 0 auto;
    background: #f5f2ea;
    box-shadow: 0 0 60px rgba(31, 27, 22, .12);
  }
  .uni-tabbar {
    left: 50% !important;
    right: auto !important;
    transform: translateX(-50%);
    width: 100%;
    max-width: 960px;
  }
}
/* #endif */
</style>
