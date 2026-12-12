---
name: delivery-gates-skill
description: "DoR、提测 DoD、上线 Go/Hold/No-Go、复盘。触发：开发前评审/提测前/上线前/复盘。"
metadata:
  applicable_flavors: "all"
---

# 交付门禁（delivery-gates-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 开发前 DoR | `references/pre-development-review-skill/pre-development-review-skill.md` |
| 提测前 DoD | `references/pre-test-check-skill/pre-test-check-skill.md` |
| 交付后复盘 | `references/post-development-retrospective-skill/post-development-retrospective-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
