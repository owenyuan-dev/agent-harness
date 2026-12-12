---
name: release-skill
description: "发布检查、发布说明、回滚、上线前评审。触发：发布/release/上线/回滚/上线评审。"
metadata:
  applicable_flavors: "all"
---

# 发布与上线（release-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 发布流程与回滚 | `references/release-skill/release-skill.md` |
| 上线前评审 | `references/pre-release-review-skill/pre-release-review-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
