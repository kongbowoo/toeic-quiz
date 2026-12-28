# 托业阅读学习 · TOEIC Reading Practice

一套基于 **uni-app + Vue 3 + Vite** 的托业（TOEIC）阅读学习应用，面向电脑和手机浏览器的响应式 **H5 网页**。面向个人刷题与系统复习，覆盖练习、模考、错题、单词与逐题讲解。

## 功能特性

- **专项练习**：1000 道真题，按 Part 5（300）/ Part 6（160）/ Part 7（540）分组逐题作答，提交后查看句子中文翻译、关键词释义、本题解析与文章译文
- **随机模考**：可复现 seed 抽题，限时作答与自动评分，换算托业分数
- **完整试卷**：5 套互不重复的 100 题全真真题卷（30 + 16 + 54），支持重考对比与进步曲线
- **逐题讲解**：免考直达，逐题给出句子中文翻译、关键词释义、文章体裁与全文译文、选项辨析、考点拆解
- **错题本**：自动收集错题，按 Part 或知识点筛选，支持展开解析、单题重做与掌握后移除
- **单词记忆**：15 类主题约 3000 词，翻卡记忆 + 分类考核，记录掌握度
- **进度持久化**：专项练习按题目 ID 记录作答状态，切换 Part、刷新或错题重做都不会丢失已做题；模考、单词记忆与考核状态均本地持久化，单词按分类独立保存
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
    data.js           # 题库：Part5/6/7 共 1000 道真题 + 190 篇短文 + 5 套真题卷
    translations.js   # 句子中文译文、关键词释义与短文译文（按稳定 key 索引）
    words-data.js     # 全量词库（15 类约 3000 词）
    words.js          # 单词记忆与考核逻辑
    exam.js           # 组卷与抽题
    exam-state.js     # 考试会话状态机
    practice-state.js # 专项练习逐题作答状态（按题 ID 持久化与恢复）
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
    login/            # 用户名账号登录（用于跨设备同步）
  pages.json          # 路由与 tabBar 配置
  manifest.json       # 各端构建配置
  App.vue             # 全局样式与设计令牌
tests/                # 单元测试
```

## 题库与词库说明

- 题库来自腾讯 ima 知识库「大学英语学习3 / 托业【TOEIC】」中的《全新全真题库》三～八与《新托业全真题库》ACTUAL TEST 1～4，共 **1000 道阅读真题**（Part 5 300 题 / Part 6 160 题 / Part 7 540 题）与 **190 篇短文**，每题均带答案与解析。全库按「题干 + 选项」指纹去重，零重复；5 套完整试卷取自《全新全真题库》四～八（含最新第八册），按真题蓝图（Part 5 30 题 / Part 6 16 题 / Part 7 54 题）组卷，彼此零重复。
- 上述资料为出版全真/实战模拟试题，**非 ETS 官方历年真题**；个别 PDF 存在 OCR 识别噪声，已做文本清洗与定点校对。4 道短信截图题因原始 PDF 未提取出图片文字，已用《全新全真题库一》同型题组补位。如需扩充，编辑 `src/common/data.js`。
- 2026-12 对题干与选项做了一轮逐题校对（共涉及 89 道题干、108 道选项，答案与题目 ID 均未改动）：补回 Part 5 丢失的 56 处空格占位（`全新全真题库四` 1 题、`新托业全真题库 1` 2 题写成 LaTeX 转义、`新托业全真题库 3` 23 题、`新托业全真题库 4` 全部 30 题）；裁掉选项尾部混入的下一页说明、页码与分数表；修复 2 道重复选项题（`GB7-127` 的 C 改为 `theirs`，`GB3-160` 的 D 换成与短文不符的干扰项）与 1 道题干残留题号；修正 XDF 卷的断词连字符、粘连词、全角标点与少量拼写错误；并同步清理 202 条解析、58 篇短文中的页眉噪声。`tests/data.test.js` 已加入对应回归测试。
- 2026-12-27 对 190 篇 Part 6/7 短文逐篇校对（131 篇有修订，题目 ID、答案与选项均未改动）：按词典分词补回丢失的词间空格（如 `foreveryone → for everyone`、`notavailable → not available`、`you'llfind → you'll find`、`KacperBukowski` 等专名保持完整），修复时间/邮箱/URL 粘连（`9'21 → 9:21`、`2 00 p.m. → 2:00 p.m.`、`p.m.on → p.m. on`、`comFrom: → com From:`），清理 `$\blackdiamond$`、`$\bullet$`、`〓` 等 LaTeX 与 OCR 乱码及西里尔误识（`Techних → Technic`），并清理题干中的西里尔误识（2 题 `Techних → Technic`），逐篇修正拼写与语义错字（`execu- tive → executive`、`pleased innocent → pleaded innocent`、`IMPORANT → IMPORTANT`、`biases → bicycles`、`denoted → donated`、`spikesman → spokesman`、`ElectroFone`、`deLacour` 等）。受影响的句子译文与短文译文已同步重译，`tests/data.test.js` 已加入短文质量回归测试。
- 单词数据取自「印帐多益单字资料集」（CC BY-SA 4.0），经繁简转换、筛选与分类整理，仅用于学习用途。原始数据源：https://zifu-digital.web.app/articles/toeic-word-list

## 题库扩容与 ID 稳定性

题目 ID（`P5-001`…`P7-540`）与短文 ID（`PS6-001`…）是位置编号，错题本、答题记录、模考成绩和未完成会话都按这些 ID 关联。为避免后续加题导致已有记录错位，题库使用 `tools/id_map.json` 把每个 ID 永久绑定到**来源键**（题目为 `卷前缀+原题号`，如 `GB8-101`；短文为解析时的原始 passage 键）：

- `src/common/data.js` 中每道题与每篇短文都带 `key` 字段；`tools/id_map.json` 记录 `key → id` 的固定映射和每个 Part 的 `next` 水位。
- 映射表随仓库提交，**只能追加新条目，不能手改或删除旧条目**。
- 扩题时在构建脚本的 `ORDER` 末尾追加新卷并重新生成题库：旧来源键沿用原 ID，新来源键从水位起领取新号（Part 5 ≥ 301、Part 6 ≥ 161、Part 7 ≥ 541），水位只增不减，已下架题目的编号也不会被复用。
- `tests/data.test.js` 会校验 `data.js` 与映射表逐一对应，一旦旧题 ID 被改动测试即失败。

## 句子译文与关键词释义

`src/common/translations.js` 提供三份按题库稳定 key 索引的数据，与题目 ID 无关：

- `SENTENCE_ZH`：每题「填入正确答案后的完整句」的中文译文；
- `KEYWORD_ZH`：每题关键词及其中文释义（优先取内置词库，未收录的词用机器释义补全）；
- `PASSAGE_ZH`：Part 6/7 每篇短文的中文全文译文。

数据为机器翻译初稿并经抽检，仅用于学习参考。新增题目或短文后，需要为新的 key 补齐对应的译文与关键词，测试会校验每个 `key` 都有覆盖。

## 在线学习与账号同步

访问 [TOEIC Quiz](https://kongbowoo.github.io/toeic-quiz/)。H5 使用用户名（3–32 位字母、数字或下划线，不区分大小写）和密码注册、登录，不需要提供邮箱。不同应用共用认证服务，学习记录使用独立的 `toeic_learning_state` 表及 RLS 所有权限制。网页仅包含 publishable key。

基于 Supabase Auth 的密码认证，内部将用户名映射为保留域 `toeic-quiz.example.com` 下的专用标识，不向任何真实邮箱发送邮件。项目管理员已授权关闭共享项目的 Confirm email；此全局设置也会影响其他应用的新账号邮件确认。现有 Site URL 和其他应用的 Redirect URLs 保持不变。用户名账号暂无自助邮件找回密码，用户需妥善保管密码。

- 游客历史记录仍保存在本机，登录后可明确选择导入；不会自动把历史数据迁移到其他账号。
- 账户本地数据按用户 UUID 隔离；退出后不删除本机记录。登录会话按浏览器标签页保存，刷新后可继续使用。
- 答题、历史、错题、逐题作答状态、词汇及当前练习会话按数据类别同步。版本条件更新避免直接覆盖并发写入；累计记录去重合并，错题移除保留，逐题作答与词汇按题/词条时间戳合并，进行中的会话采用本地编辑优先策略。
- 进入首页、登录、重新联网及本地写入会触发同步。失败的本地改动保留待重试；点击首页同步状态可手动重试。

数据库定义保存在 `supabase/schema/toeic_learning_state.sql`。部署流程由 GitHub Actions 自动完成，不能将管理员密钥写入仓库。

### 跨设备端到端验证

CI 在独立浏览器上下文中自动创建两个随机用户名（`toeic_e2e_` 前缀）的测试账号，并用随机密码验证注册、桌面与手机双向同步、账号隔离及 RLS。只使用公开 API，不需要管理员密钥或 GitHub Secrets。测试账号和测试记录保留供审计，不写入其他应用的数据表。
