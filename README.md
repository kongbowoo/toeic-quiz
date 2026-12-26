# 托业阅读学习 · TOEIC Reading Practice

一套基于 **uni-app + Vue 3 + Vite** 的托业（TOEIC）阅读学习应用，面向电脑和手机浏览器的响应式 **H5 网页**。面向个人刷题与系统复习，覆盖练习、模考、错题、单词与逐题讲解。

## 功能特性

- **专项练习**：按 Part 5 / Part 6 / Part 7 分组逐题作答，提交后即时查看解析
- **随机模考**：可复现 seed 抽题，限时作答与自动评分，换算托业分数
- **完整试卷**：5 套互不重复的 100 题试卷（30 + 16 + 54），支持重考对比与进步曲线
- **逐题讲解**：免考直达，逐题分析文章体裁与关键句、选项辨析、考点拆解
- **错题本**：自动收集错题，按 Part 或知识点筛选，支持展开解析、单题重做与掌握后移除
- **单词记忆**：15 类主题约 3000 词，翻卡记忆 + 分类考核，记录掌握度
- **进度持久化**：答题、模考、单词记忆与考核状态均本地持久化，刷新后继续作答
- **数据同步**：使用 Supabase Auth 与 PostgreSQL 的账号专属进度，H5 本地与云端双向同步

## 技术栈

| 层次 | 选型 |
|---|---|
| 框架 | uni-app（Vue 3 + Vite） |
| 状态与存储 | 浏览器本地存储，纯逻辑层可独立 Node 测试 |
| 样式 | 纸感编辑风设计令牌，响应式适配手机与 PC 宽屏 |
| 测试 | Node 内置测试运行器（单元测试）+ Playwright（端到端） |

## 快速开始

```bash
npm install                # 安装依赖

npm run dev:h5             # 本地开发预览（H5）
npm run build:h5           # 构建 H5，产物在 dist/build/h5


npm test                   # 运行逻辑层单元测试
```

构建产物为纯静态资源，可部署到任意静态网站托管服务。

## 界面预览

桌面端（宽屏自适应居中）与移动端共用同一套「纸感编辑风」设计令牌。

![桌面端首页](docs/screenshots/home-desktop.png)

| 学习台 | 专项练习 | 试卷列表 |
|---|---|---|
| ![学习台](docs/screenshots/home-mobile.png) | ![专项练习](docs/screenshots/practice-mobile.png) | ![试卷列表](docs/screenshots/papers-mobile.png) |

| 逐题讲解 | 错题本 | 单词记忆 |
|---|---|---|
| ![逐题讲解](docs/screenshots/explain-mobile.png) | ![错题本](docs/screenshots/wrong-mobile.png) | ![单词记忆](docs/screenshots/words-mobile.png) |

## 项目结构

```
src/
  common/             # 纯逻辑层，可直接在 Node 中测试
    data.js           # 题库：Part5/6/7 共 500 题 + 110 篇短文 + 5 套试卷
    words-data.js     # 全量词库（15 类约 3000 词）
    words.js          # 单词记忆与考核逻辑
    exam.js           # 组卷与抽题
    exam-state.js     # 考试会话状态机
    exam-engine.js    # 考试引擎（随机卷 / 试卷共用）
    scoring.js        # 评分与分数换算
    stats.js          # 学习统计
    storage.js        # 存储适配层（含变更钩子）
    store-factory.js  # 网页 store 入口
    sync.js           # 本地与服务端进度同步
    explain.js        # 逐题讲解：文章分析、选项辨析、考点拆解
    cloud.js          # Supabase Auth / REST API
    cloud-config.js   # Supabase 公共客户端配置
    sync-merge.js     # 三方合并与版本冲突处理
  pages/              # 页面（Vue SFC）
    index/            # 学习仪表盘
    practice/         # 专项练习与错题重做
    mock/             # 限时模考
    papers/           # 试卷列表与成绩
    explain/          # 逐题讲解
    wrong/            # 错题本
    words/            # 单词记忆与考核
    login/            # 邮箱账号登录（用于跨设备同步）
  pages.json          # 路由与 tabBar 配置
  manifest.json       # 各端构建配置
  App.vue             # 全局样式与设计令牌
tests/                # 单元测试
```

## 题库与词库说明

- 题目为**原创仿真题**，非真实托业真题。5 套试卷按真题蓝图（Part 5 30 题 / Part 6 16 题 / Part 7 54 题）组卷，彼此题目零重复；如需扩充，编辑 `src/common/data.js`。
- 单词数据取自「印帐多益单字资料集」（CC BY-SA 4.0），经繁简转换、筛选与分类整理，仅用于学习用途。原始数据源：https://zifu-digital.web.app/articles/toeic-word-list

## 在线学习与账号同步

访问 [TOEIC Quiz](https://kongbowoo.github.io/toeic-quiz/)。H5 使用邮箱和密码登录 Supabase Auth；如注册要求邮件确认，先完成验证再登录。不同应用共用认证服务，学习记录使用独立的 `toeic_learning_state` 表及 RLS 所有权限制。网页仅包含 publishable key。

注册邮件的回调地址为 `https://kongbowoo.github.io/toeic-quiz/?auth=signup`。在共享 Supabase 项目 Authentication → URL Configuration 中追加该完整 Redirect URL（不要替换其他应用的 Site URL 或 Redirect URLs）。验证后回到登录页，用户仍须输入自己的密码。若项目未配置自定义 SMTP，默认邮件服务仅支持项目团队的邮箱；公开注册需配置自定义 SMTP，保留邮件确认。

- 游客历史记录仍保存在本机，登录后可明确选择导入；不会自动把历史数据迁移到其他账号。
- 账户本地数据按用户 UUID 隔离；退出后不删除本机记录。登录会话按浏览器标签页保存，刷新后可继续使用。
- 答题、历史、错题、词汇及当前练习会话按数据类别同步。版本条件更新避免直接覆盖并发写入；累计记录去重合并，错题移除保留，词汇按词条时间戳合并，进行中的会话采用本地编辑优先策略。
- 进入首页、登录、重新联网及本地写入会触发同步。失败的本地改动保留待重试；点击首页同步状态可手动重试。

数据库定义保存在 `supabase/schema/toeic_learning_state.sql`。部署流程由 GitHub Actions 自动完成，不能将管理员密钥写入仓库。

### 跨设备端到端验证

测试使用两个经确认的专用 Supabase 测试账号（账号 B 必须没有 TOEIC 学习记录），在 GitHub Actions repository secrets 配置 `TOEIC_TEST_EMAIL_A`、`TOEIC_TEST_PASSWORD_A`、`TOEIC_TEST_EMAIL_B`、`TOEIC_TEST_PASSWORD_B`。不要使用生产学习账号，不要将密码提交到源码。若共享认证项目要求邮件确认，请使用可验证邮件或由项目管理员创建并确认专用账号。CI 测试会写入账号 A 的测试答题记录。
