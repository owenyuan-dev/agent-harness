# 接入检查清单（CHECKLIST）

> 初始化目标仓库后，按本清单依次完成项目事实填写、门禁启用与自检验证。

---

## 一、填写 4 份核心项目事实（`.agents/project/`）

初始化写入的 `.agents/project/` 是精简骨架，决定了 AI 是否真正理解你的仓库边界、命令与高风险链路：

- [ ] `.agents/project/overview.md` — 项目定位、目录布局、核心业务链路与高风险模块（★★★ 必填）
- [ ] `.agents/project/conventions.md` — 构建 / Lint / 类型检查 / 测试真实命令、生成物禁手改清单、核心编码约定（★★★ 必填）
- [ ] `.agents/project/testing-env.md` — 本地启动端口、测试账号、关键环境变量与浏览器验收入口（★★ 推荐，`minimal` 档可跳过）
- [ ] `.agents/project/task-system.md` — 任务系统 Provider 与状态映射（默认 `provider: none`；安装 `--plugin=jira` 或 `--plugin=github-issues` 后按实际填写）
- [ ] `.agents/project/agent-routing.md` — 多 Agent 路由与编排后端映射（★ 可选，`minimal` 档跳过；需要跨模型盲审或 Orca / CLI 编排时填写）

> 若使用了 `--profile=full`，可先运行 `npm run scan:project`（或 `ai-harness scan`）自动扫描目录结构与脚本清单辅助填写。

---

## 二、确认已装技术栈与动态路由

- [ ] 检查 `.agents/stack-skills.md`，确认所选 Flavors 对应的 `.agents/skills/<name>/SKILL.md` 路径齐全且无占位符残留。
- [ ] 检查 `.agents/stack-profile.json` 中的 `profile`、`tools`、`flavors`、`plugins` 与实际项目一致。
- [ ] 已接入 pnpm 运行时的项目运行 `ai-harness context`，确认 Skill/Agent 描述、活跃 changes 与 MCP 暴露面在预算内；自包含脚本模式人工核对 `.agents/skills` 数量与 `description` 长度。
- [ ] 若安装了可选增强包 `multi-project-config`（多品牌/多租户构建期配置）：
  - [ ] 选定实施模式（env 双维度矩阵 或 `config/projects/<name>/` 目录化）
  - [ ] 登记 `<PROJECT_NAMES>` 及每项目域名 / 构建命令矩阵到 `.agents/project/conventions.md`

---

## 三、确认确定性硬门禁已生效

- [ ] 检查 `.claude/settings.json` 已无损接入 4 条 Hooks（`PreToolUse` → `pre-tool-guard.mjs`、`UserPromptSubmit` → `scan-sensitive.mjs`、`PostToolUse` → `post-edit-check.mjs`、`Stop` → `stop-validate.mjs`）；若启用了 Codex（`--tools=codex`），同时检查 `.codex/hooks.json` 的 3 阶段内置 Hooks。
- [ ] 若使用 Git 提交前拦截（初始化传 `--git-hooks`），执行：
  ```bash
  git config core.hooksPath .githooks
  ```
- [ ] 若启用前后端契约同步，按项目实际配置 `scripts/contract-sync.manifest.json` 并运行 `npm run check:contract:sync`。

---

## 四、派生工具入口与转硬门禁

```bash
# 按 stack-profile.json 的 tools 派生本地工具入口（如 .claude/skills/）
npm run ai:setup-adapters

# 校验 Adapter 一致性与规则防漂移
npm run check
```

- [ ] 删除 `.agents/.scaffold`（删除后 `npm run check:rules` 从脚手架 warning 模式转为硬门禁）。
- [ ] 再次运行 `npm run check`，确认全绿。
- [ ] 试跑一次 `dev-development` 或 `dev-review`，确认 AI 能正确读取 `AGENTS.md` 与 `.agents/project/`，且输出完整交付五项（Summary / Changed Files / Risks & Compatibility / Tests & Validation / Human Review Focus）。

---

## 附：历史归档技术栈说明

旧版 `uni-app`、`admin-naive`、`vue-base` 等归档栈保存在母仓 Git 标签 `archive/v1-legacy`，找回步骤见 [MIGRATION-2026.md](./MIGRATION-2026.md)。
