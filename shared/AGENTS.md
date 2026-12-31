# AGENTS.md — AI Engineering Harness (Single Entry Point)
> **单一事实源**：本文件 + `.agents/` 是项目唯一 AI 工程规范入口（AAIF `AGENTS.md` + `agentskills.io` 一级 Skill）。按需加载对应 Skill，项目专属补丁放 `.agents/overrides/<skill>.md`（零升级冲突）。

## 1. 工作流路由

<!-- WORKFLOW_SKILLS_START -->
| 分类 | Skill 入口 | 场景与职责 |
| :--- | :--- | :--- |
| **主入口** | `.agents/skills/dev-discover/SKILL.md` | 需求调研 / 盘问 / 拆解（`product` / `grill` / `breakdown`） |
| **主入口** | `.agents/skills/dev-development/SKILL.md` | 新功能 / 页面 / 接口 / 全栈切片开发与构建验证 |
| **主入口** | `.agents/skills/dev-bugfix/SKILL.md` | 先复现 → 根因定位 → 最小修复 → 回归单测 |
| **主入口** | `.agents/skills/dev-refactor/SKILL.md` | 行为不变重构与性能优化（锁基线 → 小步对比） |
| **主入口** | `.agents/skills/dev-release/SKILL.md` | 发版检查、构建冒烟、受控打标与回滚预案 |
| **横切** | `.agents/skills/dev-review/SKILL.md` | 独立盲审（`self` / `pr` 六维审计，`[CRITICAL]` 清零） |
| **横切** | `.agents/skills/dev-test/SKILL.md` | 影响面回归与浏览器验收（`impact` / `verify`） |
| **横切** | `.agents/skills/dev-orchestrate/SKILL.md` | Tier 0–3 委派协议、多 Agent DAG 与跨模型盲审 |
| **治理** | `.agents/skills/dev-gate/SKILL.md` | 研发门禁（`dor` / `dod` / `release` / `retro`） |
| **治理** | `.agents/skills/dev-task/SKILL.md` | 任务系统契约入口（按插件扩展，未装时人工清单） |
<!-- WORKFLOW_SKILLS_END -->

## 2. 通用领域能力 Skills（按任务按需读取）

<!-- DOMAIN_SKILLS_START -->
- **工程与安全**：`.agents/skills/engineering-craft/SKILL.md`、`.agents/skills/stability-security/SKILL.md`
- **质量与交付**：`.agents/skills/testing-qa/SKILL.md`、`.agents/skills/git-delivery/SKILL.md`、`.agents/skills/memory-governance/SKILL.md`
- **界面与后台**：`.agents/skills/design-craft/SKILL.md`、`.agents/skills/admin-console-craft/SKILL.md`
- **可选增强**：`.agents/skills/enhancement-governance/SKILL.md`（仅启用 i18n / theme / seo / ai-safety 时安装，按需读取 references）
<!-- DOMAIN_SKILLS_END -->

## 3. 已安装技术栈专项 Skills（由 `init-template` 按实装 Flavor 动态维护）

<!-- STACK_SKILLS_START -->
- 已安装技术栈 Skills：`.agents/stack-skills.md`（按需读取，禁止全量加载）
<!-- STACK_SKILLS_END -->

## 4. 全局执行铁律

1. **先读后写**：先查 `.agents/project/overview.md`、`.agents/project/conventions.md` 与 `.agents/memory/MEMORY.md`；跨模块 / 高风险 / >3 文件任务先在 `.agents/changes/<slug>/` 建变更单并按状态机推进。
2. **高风险链路强制复核**：涉及认证、权限、支付、配额、多租户隔离、数据库迁移或全局配置时，必读 `stability-security` 并在交付中标明 **High Risk**。
3. **确定性红线禁越**：严禁明文密钥入库、严禁手改生成物、严禁未带 `-- allow-destructive` 豁免的破坏性 DDL（由 `post-edit-check` 硬阻断）。
4. **反自评偏差与真实验证**：复杂/高危改动委派 `diff-reviewer` 独立盲审；未实际运行的测试命令严禁宣称通过。
5. **标准交付五项**：收尾输出 `Summary` / `Changed Files` / `Risks & Compatibility` / `Tests & Validation` / `Human Review Focus`，非平凡踩坑写入 `.agents/memory/MEMORY.md`。

## 5. 治理与门禁命令

<!-- GOV_COMMANDS_START -->
```bash
npm run ai:setup-adapters && npm run ai:doctor   # 派生工具入口 + 一键体检
npm run check && npm run ai:verify               # 规则防漂移 + 提交前硬门禁
npm run ai:change:new <slug> && npm run ai:change:status  # 变更单状态机（advance / archive）
npm run ai:status && npm run ai:roi              # 托管文件漂移 + AI 效能 ROI
```
<!-- GOV_COMMANDS_END -->
