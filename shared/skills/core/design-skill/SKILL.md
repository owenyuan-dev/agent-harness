---
name: design-skill
description: "视觉基线、设计稿拆解、微交互、视觉验收、存量 UI 翻新。触发：设计稿/视觉/交互/动效/UI 验收/换肤。"
metadata:
  applicable_flavors: "all"
---

# 设计与交互（design-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 无设计稿视觉基线 | `references/design-taste-skill/design-taste-skill.md` |
| 设计稿拆解 | `references/design-analysis-skill/design-analysis-skill.md` |
| 微交互与无障碍 | `references/interaction-craft-skill/interaction-craft-skill.md` |
| 视觉验收 | `references/ui-verification-skill/ui-verification-skill.md` |
| 存量 UI 翻新 | `references/ui-redesign-skill/ui-redesign-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
