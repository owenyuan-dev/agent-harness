# AI 快速开始

> 不需要手动执行命令。把本页或 [AI-SETUP.zh-CN.md](./AI-SETUP.zh-CN.md) 发给你的 AI 编程助手。

## 30 秒理解

Agent Harness 是一套面向多技术栈仓库的 AI 工程底座：

- 根 `AGENTS.md` 保持精简，技术栈与领域能力按需加载；
- 一级平铺 `.agents/skills/`，兼容 13 个编码 Agent；
- 确定性 Hooks 与 `ai:verify` 拦截密钥、手改生成物、未豁免破坏性 DDL 与契约漂移；
- 仅依赖 Node 20+ 内置模块，零运行时依赖。

## 选择配置

| 配置 | 推荐选择 | 说明 |
| :--- | :--- | :--- |
| `PROFILE` | 小项目或不确定时用 `minimal`；中小团队/多模块用 `standard`；大型/高风险用 `full` | `minimal` 不含独立 agents 与 templates；`full` 追加完整模板与契约同步资产 |
| `TOOLS` | 默认 `claude` | 可组合：`claude`、`codex`、`cursor`、`copilot`、`codebuddy`、`trae`、`opencode`、`gemini`、`cline`、`windsurf`、`zed`、`dsh`、`antigravity` |
| `PRESET` | 不确定时用 `auto` | 常用值：`frontend-web`、`backend-node`、`backend-python`、`backend-java`、`fullstack-react-node` |
| `ENHANCEMENTS` | 默认空 | 按需启用 `i18n`、`theme`、`seo`、`ai-safety`、`multi-project-config` |
| `PLUGINS` | 默认空 | 按需启用 `jira`、`github-issues` |

## 直接复制提示词

```text
读取 AI-SETUP.zh-CN.md，在当前仓库接入 agent-harness。使用 preset auto、profile minimal、tools claude,codex。执行一键安装、验证生成结果、填写四份核心项目事实、删除 .agents/.scaffold，并汇报结果。不要让我手动执行命令。
```

需要完整输入参数、执行边界与失败处理时，使用 [AI-SETUP.zh-CN.md](./AI-SETUP.zh-CN.md)。

## 安装后验收

- `npm run ai:doctor` 通过，警告有明确解释。
- `npm run check` 全绿。
- `npm run ai:verify` 通过。
- `.agents/project/` 描述真实仓库，未编造命令。
- `.agents/.scaffold` 已删除。
- 最终报告包含 Summary / Changed Files / Risks & Compatibility / Tests & Validation / Human Review Focus。

逐项检查见 [docs/CHECKLIST.md](./docs/CHECKLIST.md)。

## 常见问题

- **小项目要不要装 `full`？** 不需要。先用 `minimal` 或 `standard`，需要时再升级。
- **仓库已有旧规则文件？** 让 Agent 运行 `ai:import` 并审阅导入结果。
- **需要多个工具入口？** 在 `--tools` 中传入逗号分隔的工具清单，或后续重跑 `npm run ai:setup-adapters`。
- **已有项目如何升级？** 使用 `init-template.mjs <repo> --upgrade --yes --setup`，保留项目事实、记忆、变更单与自定义配置。
- **验证失败怎么办？** 同一问题连续失败两次即停止，汇报阻塞原因与需要人工决策的事项。

## 下一步

- [AI-SETUP.zh-CN.md](./AI-SETUP.zh-CN.md) — 完整安装提示词
- [docs/AI-USAGE.md](./docs/AI-USAGE.md) — AI 使用指南与任务输入模板
- [docs/AGENT-DELEGATION.md](./docs/AGENT-DELEGATION.md) — 多 Agent 委派与跨引擎调用
- [docs/CHECKLIST.md](./docs/CHECKLIST.md) — 接入检查清单
- [docs/PLAYBOOK.md](./docs/PLAYBOOK.md) — 6 个日常实战剧本
- [examples/README.md](./examples/README.md) — 30 秒 Demo
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — 架构与设计原理
- [English quickstart](./QUICKSTART.md)
