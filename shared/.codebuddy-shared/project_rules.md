---
alwaysApply: true
---

# CodeBuddy 项目规则入口

> 根 `AGENTS.md` 与 `.agents/` 是团队 AI 工程底座的唯一权威源。CodeBuddy 仅做入口路由，不复制规则正文。
> `.codebuddy/skills/*` 由 `npm run ai:setup-adapters` 从 `.agents/skills/` 派生，禁止手改。

## AI Workflow Router（10 个正交 `dev-*` Skills）

| 任务类型 | Skill 入口 | 定位 |
| :--- | :--- | :--- |
| 产品调研 / 盘问 / 需求拆解 | `.agents/skills/dev-discover/SKILL.md` | `product` / `grill` / `breakdown` |
| 新功能 / 页面 / 接口 / 全栈切片 | `.agents/skills/dev-development/SKILL.md` | 契约先行 + 实跑验证 + 自审 |
| Bug 定位与最小修复 | `.agents/skills/dev-bugfix/SKILL.md` | 复现 → 根因 → 最小修复 → 回归 |
| 行为不变重构 / 性能优化 | `.agents/skills/dev-refactor/SKILL.md` | 锁基线 → 小步演进 → 数据对比 |
| 代码自审 / PR 独立审查 | `.agents/skills/dev-review/SKILL.md` | `self` / `pr` 六维审计 |
| 影响面分析 / 浏览器联调验收 | `.agents/skills/dev-test/SKILL.md` | `impact` / `verify` |
| 研发四阶段门禁 | `.agents/skills/dev-gate/SKILL.md` | `dor` / `dod` / `release` / `retro` |
| 发版与上线检查 | `.agents/skills/dev-release/SKILL.md` | 门禁 → 构建冒烟 → 合并打标 |
| 任务系统操作 | `.agents/skills/dev-task/SKILL.md` | Provider 契约入口 |
| 多 Agent 编排 / 并行派发 | `.agents/skills/dev-orchestrate/SKILL.md` | 主控 + Worker / 任务 DAG / 证据验收 |

## 执行约束

- 先读 `AGENTS.md`、`.agents/project/overview.md`、`.agents/project/conventions.md` 与 `.agents/memory/MEMORY.md`，再按任务加载对应领域与已装 Flavor Skill。
- 确定性红线禁越：严禁明文密钥入库、严禁手改生成物、严禁未带 `-- allow-destructive` 豁免的破坏性 DDL。
- 高风险链路（认证/权限/支付/配额/多租户/迁移/全局配置）必读 `.agents/skills/stability-security/SKILL.md` 并标明 High Risk。
- 交付五项齐全：Summary / Changed Files / Risks & Compatibility / Tests & Validation / Human Review Focus。
