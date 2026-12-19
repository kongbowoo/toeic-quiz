# 托业阅读学习 · uni-app 双端版

一套代码，同时输出**微信小程序**和 **H5 网页**。基于 uni-app + Vue 3 + Vite。

## 项目信息

- 微信小程序 AppID：`wx0581dd0dc872b178`（已配置在 `src/manifest.json`）
- 功能模块：首页仪表盘、专项练习（Part 5/6/7）、随机模考、往年试卷模考、错题本
- 数据持久化：`uni.setStorageSync`，全部保存在本地，无需后端

## 一、导入微信开发者工具（发布小程序）

1. 安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开工具 → 导入项目 → 目录选择：`dist/build/mp-weixin`
3. AppID 会自动读取为 `wx0581dd0dc872b178`（也可手动填写）
4. 点击「编译」预览；确认无误后点「上传」
5. 登录 [微信公众平台](https://mp.weixin.qq.com/) → 版本管理 → 提交审核 → 审核通过后发布

> 上传和提审必须用你自己的微信账号扫码登录，我不能代操作。

## 二、H5 网页版

```bash
npm run dev:h5      # 本地开发预览
npm run build:h5    # 构建，产物在 dist/build/h5
```

### 已部署到 CloudBase 静态托管

- **访问地址（短链）**：https://tinyurl.com/2xlj7bu3
- **完整地址**：https://smooth-lamprey-d2gzjz5dpaacb15f4-1566805843.tcloudbaseapp.com/
- **环境 ID**：`smooth-lamprey-d2gzjz5dpaacb15f4`（体验版，上海 ap-shanghai）
- **部署方式**：本地 `npm run build:h5` 后，通过 CloudBase MCP `manageHosting(action=upload, isDir=true)` 上传 `dist/build/h5` 到根路径
- **控制台**：https://tcb.cloud.tencent.com/dev?envId=smooth-lamprey-d2gzjz5dpaacb15f4#/static-hosting

更新线上版本：重新构建后用同样命令上传即可；CDN 有数分钟缓存，可在 URL 后加随机参数（`?v=时间戳`）强制刷新。

## 三、日常开发

```bash
npm install                # 安装依赖
npm run dev:mp-weixin      # 开发模式（微信端）
npm run build:mp-weixin    # 构建微信端
npm test                   # 运行逻辑层单元测试（35 项）
```

## 四、项目结构

```
src/
  common/           # 纯逻辑层（可直接 Node 测试）
    data.js         # 题库：Part5/6/7 + 3 套仿真卷
    scoring.js      # 评分与托业分数换算
    exam.js         # 组卷与抽题
    exam-state.js   # 考试会话状态机
    exam-engine.js  # 考试引擎（随机卷/往年卷共用）
    storage.js      # 存储适配层（uni API）
    stats.js        # 学习统计
  pages/            # 五大页面（Vue SFC）
  pages.json        # 路由 + tabBar 配置
  manifest.json     # AppID 与各端配置
tests/              # Node 单元测试
```

## 五、题库说明

题目为**原创仿真题**，非真实托业真题。三套往年卷（2022/2023/2024）由题库按真实题型配额（Part5 30 / Part6 16 / Part7 54）组合，支持重考对比与进步曲线。后续可在 `src/common/data.js` 扩充题目。
