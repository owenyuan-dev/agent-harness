# 接入检查清单（CHECKLIST）

> 初始化目标仓库后，先按“最小可用清单”快速验收；需要完整核对时，再按四阶段逐项展开。

## 最小可用清单

- [ ] `.agents/project/` 已按真实仓库填写，未编造命令或路径。
- [ ] `.agents/stack-profile.json` 与实际的 `profile`、`tools`、`flavors`、`plugins` 一致。
- [ ] 已启用工具的 Hooks 与 Adapter 校验通过。
- [ ] `npm run check` 与 `npm run ai:verify` 通过。
- [ ] `.agents/.scaffold` 已删除。
- [ ] 试跑一次 `dev-development` 或 `dev-review`，输出完整交付五项。

## 1. 填写项目事实（`.agents/project/`）

- [ ] `overview.md` — 项目定位、目录布局、核心业务链路与高风险模块（必填）
- [ ] `conventions.md` — 构建 / Lint / 类型检查 / 测试真实命令、生成物禁手改清单、核心编码约定（必填）
- [ ] `testing-env.md` — 本地启动端口、测试账号、关键环境变量与浏览器验收入口（推荐；`minimal` 可跳过）
- [ ] `task-system.md` — 任务系统 Provider 与状态映射（默认 `provider: none`；安装插件后按实际填写）
- [ ] `agent-routing.md` — 多 Agent 路由与编排后端映射（可选；需要跨模型盲审或并行编排时填写）

若使用 `--profile=full`，可先运行 `npm run scan:project`（或 `ai-harness scan`）辅助扫描目录结构与脚本清单，再人工核对。

## 2. 确认技术栈与装配

- [ ] `.agents/stack-skills.md` 列出所选 Flavors 对应的 `.agents/skills/<name>/SKILL.md` 精确路径，无占位符残留。
- [ ] `.agents/stack-profile.json` 中的 `profile`、`tools`、`flavors`、`plugins`、`enhancements` 与实际项目一致。
- [ ] 已接入 pnpm 运行时的项目运行 `ai-harness context`，确认 Skill / Agent 描述、活跃 changes 与 MCP 暴露面在预算内；自包含脚本模式人工核对 `.agents/skills` 数量与 `description` 长度。
- [ ] 若启用 `multi-project-config`：选定 env 双维度矩阵或 `config/projects/<name>/` 目录化模式，并登记项目域名与构建命令。

## 3. 确认硬门禁与工具入口

- [ ] `.claude/settings.json` 已无损接入 4 条 Hooks：`PreToolUse` → `pre-tool-guard.mjs`、`UserPromptSubmit` → `scan-sensitive.mjs`、`PostToolUse` → `post-edit-check.mjs`、`Stop` → `stop-validate.mjs`。
- [ ] 若启用 Codex（`--tools=codex`），检查 `.codex/hooks.json` 的 3 阶段 Hooks。
- [ ] 若使用 Git 提交前拦截（初始化传 `--git-hooks`），执行 `git config core.hooksPath .githooks`。
- [ ] 若启用契约同步，配置 `scripts/contract-sync.manifest.json` 并运行 `npm run check:contract:sync`。
- [ ] 运行 `npm run ai:setup-adapters`，按 `stack-profile.json` 派生或刷新本地工具入口。

## 4. 转硬门禁与首次任务

```bash
npm run ai:setup-adapters
npm run check
npm run ai:verify
```

- [ ] 删除 `.agents/.scaffold`；`npm run check:rules` 从脚手架 warning 模式转为硬门禁。
- [ ] 再次运行 `npm run check`，确认全绿。
- [ ] 试跑一次 `dev-development` 或 `dev-review`，确认 AI 读取 `AGENTS.md` 与 `.agents/project/`，并输出完整交付五项（Summary / Changed Files / Risks & Compatibility / Tests & Validation / Human Review Focus）。

## 相关

- [QUICKSTART.zh-CN.md](../QUICKSTART.zh-CN.md) — 快速开始
- [AI-SETUP.zh-CN.md](../AI-SETUP.zh-CN.md) — 完整安装提示词
- [PLAYBOOK.md](./PLAYBOOK.md) — 6 个日常实战剧本
- [TOOL-MATRIX.md](./TOOL-MATRIX.md) — 工具能力矩阵
- [EXTENDING.md](./EXTENDING.md) — 项目内定制与扩展
