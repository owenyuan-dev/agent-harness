# 发布资料（中文）

> `Agent Harness v0.12.0` 的分发资产。先设置 GitHub 元数据与社交预览，再发布帖子。

English version: [LAUNCH.md](./LAUNCH.md)

已发布长文：

- 英文：https://owenyuan-dev.github.io/agent-harness/blog.html
- 中文：https://owenyuan-dev.github.io/agent-harness/blog.zh-CN.html

## 1. GitHub 仓库描述

```text
Multi-stack AI engineering harness: one small AGENTS.md, flat agent skills, deterministic hard gates, and AI-first setup for 11 coding agents.
```

## 2. GitHub Topics

```text
ai
agents-md
agent-skills
ai-engineering
claude-code
codex
cursor
github-copilot
opencode
gemini-cli
cline
windsurf
zed
developer-tools
harness
prompt-engineering
spec-driven-development
nodejs
typescript
llm
```

## 3. 社交预览

上传 `assets/social-preview.jpg`（1280×640）：

**Repository → Settings → General → Social preview → Edit → Upload an image**

如果 GitHub 仍拒绝 JPEG，再试 `assets/social-preview.png`。源文件是 `assets/social-preview.svg`。

## 4. 发布帖（长文）

# 你的 AI 编程助手不缺更大的 Prompt，缺的是一个 Harness

多数团队已经不缺强模型。真正卡住落地的是模型外面的工程层：

- 几百行常驻规则造成的上下文稀释；
- 文档写着旧路径，仓库早已改掉；
- 长会话后半段，模型开始忽略软提醒；
- 同一个上下文写代码又审代码，自评一路放行；
- 会话结束后，踩过的坑全部消失。

**Agent Harness** 把这些当成工程问题，而不是 Prompt 问题。

## 它提供什么

- **一个很小的入口**：≤50 行 `AGENTS.md`，Skills 按需加载。
- **确定性硬门禁**：明文密钥、手改生成物、未豁免破坏性 DDL、契约漂移直接 `exit 2`。
- **一份源，11 个 Agent**：Claude Code、Codex、Cursor、GitHub Copilot、CodeBuddy、Trae、OpenCode、Gemini CLI、Cline、Windsurf、Zed。
- **37 个 Skill**：10 个正交 `dev-*` 工作流、6 个领域包、技术栈包、增强包与插件。
- **AI-first 安装**：不列命令清单。把一段提示词交给 AI，它自己拉取、安装、验证并填写项目事实。
- **零运行时依赖**：只用 Node 20+ 内置模块。

## 为什么是这个形态

项目遵循 `AGENTS.md` + Agent Skills 约定：

```text
AGENTS.md                 唯一权威入口
.agents/
  skills/                 一级平铺 Skills，按需加载
  project/                4 份高维护率项目事实
  memory/                 跨会话复利记忆
  changes/                轻量变更单
```

它不试图让模型更聪明，而是让环境更可预测。

## 免克隆试用

把这段发给你的 AI 编程助手：

> 你要从 `https://github.com/owenyuan-dev/agent-harness` 在当前仓库接入 Agent Harness。不要让我手动 clone 或执行命令。请把仓库拉到临时目录，读取 `AI-SETUP.zh-CN.md` 并执行，验证生成结果并汇报。

完整提示词：

- `https://raw.githubusercontent.com/owenyuan-dev/agent-harness/main/AI-SETUP.zh-CN.md`
- `https://owenyuan-dev.github.io/agent-harness/ai-bootstrap.zh-CN.txt`

## 链接

- 仓库：https://github.com/owenyuan-dev/agent-harness
- 文档：https://owenyuan-dev.github.io/agent-harness/index.zh-CN.html
- Skill 目录：https://owenyuan-dev.github.io/agent-harness/catalog.zh-CN.html
- 搜索：https://owenyuan-dev.github.io/agent-harness/search.zh-CN.html
- Release：https://github.com/owenyuan-dev/agent-harness/releases/tag/v0.12.0

## 5. 短帖

### 微信 / 即刻 / 小红书

```text
AI 编程真正的瓶颈，不是模型，是 Harness。

Agent Harness：
· ≤50 行 AGENTS.md
· 37 个一级平铺 Skills
· 确定性硬门禁
· 支持 11 个编程 Agent
· 零运行时依赖

不用下载仓库，把一段提示词交给 AI，它自己完成安装和验证。
https://owenyuan-dev.github.io/agent-harness/index.zh-CN.html
```

### 掘金 / V2EX / 少数派

```text
标题：我给 AI 编程助手做了一套工程底座：Agent Harness

模型已经够强，但上下文稀释、规则漂移、软提醒失效、自评偏差仍然是日常问题。

Agent Harness 用一份精简 AGENTS.md、一级平铺 Skills 和确定性硬门禁解决这些问题，支持 11 个工具、37 个 Skill，零运行时依赖。

最特别的是安装方式：不用记命令，把一段提示词交给 AI，它自己拉取仓库、安装、验证并填写项目事实。

仓库：https://github.com/owenyuan-dev/agent-harness
文档：https://owenyuan-dev.github.io/agent-harness/index.zh-CN.html
```

## 6. 发布清单

- [x] GitHub description
- [x] GitHub topics
- [x] 社交预览
- [ ] 发布长文
- [ ] 发布短帖
- [ ] 分享到 2–3 个社区
- [ ] 邀请 3–5 个真实项目试点
- [ ] 收集 Issue 并打 `pilot` / `adapter` / `docs` / `good first issue` 标签
