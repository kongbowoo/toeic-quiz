<script setup>
// 应用根容器，页面由 pages.json 路由渲染
</script>

<template>
  <slot />
</template>

<style>
/* 全局样式：与 H5 版设计语言一致 */
page {
  background-color: #f1f5f9;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #1e293b;
  line-height: 1.6;
}

/* #ifdef H5 */
/* PC 宽屏：内容限宽居中，避免移动端布局被拉伸到整屏 */
@media (min-width: 768px) {
  html, body { background: #e2e8f0; }
  uni-app {
    display: block;
    max-width: 960px;
    min-height: 100vh;
    margin: 0 auto;
    background: #f1f5f9;
    box-shadow: 0 0 60px rgba(15, 23, 42, .12);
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
