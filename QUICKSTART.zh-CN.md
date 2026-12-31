# AI 快速开始

> 不需要手动执行命令。把本页或 `AI-SETUP.zh-CN.md` 发给你的 AI 编程助手。

## 直接复制这段提示词

> 读取 `AI-SETUP.zh-CN.md`，在当前仓库接入 agent-harness。使用 preset `<preset>`、profile `<profile>`、tools `<tools>`。执行一键安装、验证生成结果、填写四份项目事实文件、删除 `.agents/.scaffold`，并汇报结果。不要让我手动执行命令。

## AI 会做什么

1. 检查仓库并识别技术栈。
2. 确认 preset、profile、工具清单与可选增强包。
3. 从模板仓执行一键安装。
4. 运行 `ai:doctor`、`check`、`ai:verify` 并修复环境问题。
5. 填写 `.agents/project/overview.md`、`conventions.md`、`testing-env.md`、`task-system.md`。
6. 导入既有规则（如果存在）。
7. 删除 `.agents/.scaffold`，切换到硬门禁。
8. 输出 Summary / Changed Files / Risks / Tests / Human Review Focus。

## AI 可能追问的信息

- Preset：`frontend-web`、`backend-node`、`backend-python`、`backend-java`、`fullstack-react-node` 等。
- Profile：`minimal`（**小项目推荐**，8 个核心共享 Skill，不含 agents/templates）、`standard`（默认，中小团队与多模块）、`full`（大型/高风险，追加完整模板与契约同步脚本）。
- Tools：`claude`、`codex`、`cursor`、`copilot`、`codebuddy`、`trae`、`opencode`、`gemini`、`cline`、`windsurf`、`zed` 的任意组合。
- 无法从仓库推断的高风险模块与真实测试命令。

## 档位怎么选

- 不确定或小型项目：优先 `--profile=minimal`，后续升级可随时切换档位。
- 需要独立 `diff-reviewer`、`dev-orchestrate`、标准工程模板：选 `standard`。
- 需要 ADR/术语表/验证计划/E2E 模板与契约同步脚本：选 `full`。

## 成功标准

- `ai:doctor` 通过；警告有解释。
- `check` 全绿。
- `ai:verify` 通过。
- `.agents/project/` 描述真实仓库。
- `.agents/.scaffold` 已删除。
- 最终报告包含完整五项。

## 相关

- [AI-SETUP.zh-CN.md](./AI-SETUP.zh-CN.md) — 带占位符和边界的完整提示词
- [README.zh-CN.md](./README.zh-CN.md) — 项目概览
- [架构说明](./docs/ARCHITECTURE.md)
- [工具矩阵](./docs/TOOL-MATRIX.md)
- [实战剧本](./docs/PLAYBOOK.md)
- [English quickstart](./QUICKSTART.md)

