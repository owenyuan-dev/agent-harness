---
name: agent-orchestration-skill
description: "多阶段任务编排、上下文预算、子代理委派、会话交接。触发：六阶段/复杂任务/上下文超限/子代理/交接。"
metadata:
  applicable_flavors: "all"
---

# 任务编排与上下文治理（agent-orchestration-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 六阶段任务编排 | `references/workflow-orchestration-skill/workflow-orchestration-skill.md` |
| 上下文预算与压缩 | `references/context-economy-skill/context-economy-skill.md` |
| 子代理委派模式 | `references/subagent-patterns-skill/subagent-patterns-skill.md` |
| 会话交接 | `references/handoff-skill/handoff-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
