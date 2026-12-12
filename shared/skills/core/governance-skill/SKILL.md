---
name: governance-skill
description: "记忆沉淀、架构体检、迁移、周期巡检。触发：记忆/memory/架构审计/迁移/定期巡检。"
metadata:
  applicable_flavors: "all"
---

# 治理与记忆（governance-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 跨会话记忆 | `references/memory-skill/memory-skill.md` |
| 架构体检 | `references/architecture-audit-skill/architecture-audit-skill.md` |
| 大规模迁移 | `references/migration-skill/migration-skill.md` |
| 周期巡检 | `references/scheduled-audit-skill/scheduled-audit-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
