---
name: review-skill
description: "代码审查统一入口：写完自审、PR 审查、风险识别与测试缺口。触发：code review/自审/PR/评审。"
metadata:
  applicable_flavors: "all"
---

# 代码审查（review-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| PR 审查与风险清单 | `references/review-skill/review-skill.md` |
| 写完自审与代码质量 | `references/code-review-skill/code-review-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
