# 托业阅读 uni-app 双端改造 · 实施计划

> 拆分可验证任务。逻辑层已迁移完成（31 测试绿），以下是剩余工作。

## 已完成
- [x] 项目骨架：package.json / vite.config.ts / manifest.json（AppID）/ pages.json / tabBar 图标
- [x] 逻辑层迁移：data/scoring/exam/exam-state/stats 直接复用，storage 适配 uni API
- [x] 逻辑测试 31/31 绿

## 任务 1：全局样式与 App.vue
- 文件：src/App.vue、src/uni.scss
- App.vue 只做 `<slot/>` 容器；uni.scss 定义色彩变量（与设计规格一致）
- 验证：H5 构建不报错

## 任务 2：首页仪表盘
- 文件：src/pages/index/index.vue
- onShow 时 getDashboard(store) 渲染统计卡 + Part 掌握度 + 四入口
- 入口用 uni.navigateTo（练习/模考/试卷/错题；tabBar 页用 uni.switchTab）
- 验证：H5 首页显示四项统计

## 任务 3：专项练习页
- 文件：src/pages/practice/practice.vue
- onLoad 接收 part 参数；逐题作答、提交判分、显示解析、写 records/错题
- 切换 Part、下一题、完成提示
- 验证：H5 可做完一组看解析

## 任务 4：考试引擎（可复用 mixin/模块）
- 文件：src/common/exam-engine.js
- 封装考试状态：题目、作答、计时、切题、标记、交卷评分、写历史
- 供随机模考和往年卷共用，避免重复逻辑（DRY）
- 验证：Node 测试引擎核心流程

## 任务 5：随机模考页
- 文件：src/pages/mock/mock.vue
- 进入页：开始按钮 → 全屏考试界面（100 题、75 分钟倒计时、答题卡）
- 交卷 → 评分页 + 错题回顾；计时器 onUnload 清理
- 验证：H5 可开考、计时、交卷出分

## 任务 6：往年试卷页
- 文件：src/pages/papers/papers.vue
- 三套卷列表、最佳成绩、重考次数、开始/重考、进步曲线（canvas 或 view 折线）
- 考试复用任务 4 引擎；成绩关联试卷
- 验证：H5 可选卷、重考、看曲线

## 任务 7：错题本页
- 文件：src/pages/wrong/wrong.vue
- Part/知识点筛选、重做（跳转练习对应题）、移除已掌握
- 验证：H5 可筛选、重做、移除

## 任务 8：双端构建验证
- npm run build:h5 → dist/build/h5 产物
- npm run build:mp-weixin → dist/dev/mp-weixin，可导入微信开发者工具
- 验证：两端构建成功无错误

## 任务 9：代码评审与交付
- 两段式评审（规格符合度 + 代码质量）
- 产出交付说明（如何导入微信开发者工具、填 AppID、上传提审）
