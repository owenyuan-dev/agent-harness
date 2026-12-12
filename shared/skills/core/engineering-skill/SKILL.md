---
name: engineering-skill
description: "工程判断、抽象时机、模块边界、组件与方法复用、可读与可维护性。触发：抽象/复用/重构边界/组件封装/代码品味/设计模式。"
metadata:
  applicable_flavors: "all"
---

# 工程判断与代码设计（engineering-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 工程哲学与第一性判断 | `references/engineering-philosophy-skill/engineering-philosophy-skill.md` |
| 可复用抽象与封装边界 | `references/reusable-abstraction-skill/reusable-abstraction-skill.md` |
| 代码库结构与深模块设计 | `references/codebase-design-skill/codebase-design-skill.md` |
| 组件设计与跨端组件规范 | `references/component-skill/component-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
