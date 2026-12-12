---
name: product-skill
description: "产品发现、竞品调研、MVP 砍范围、逐题盘问、领域建模。触发：立项/竞品/PRD/需求澄清/领域语言。"
metadata:
  applicable_flavors: "all"
---

# 产品发现与需求澄清（product-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 立项、竞品与 MVP 取舍 | `references/product-discovery-skill/product-discovery-skill.md` |
| 逐题盘问消除需求歧义 | `references/grilling-skill/grilling-skill.md` |
| 领域语言与模型边界 | `references/domain-modeling-skill/domain-modeling-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
