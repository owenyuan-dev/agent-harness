---
name: testing-skill
description: "测试策略、影响面分析、质量门与浏览器验收。触发：写测试/影响面/质量门/QA/浏览器验收。"
metadata:
  applicable_flavors: "all"
---

# 测试与质量门禁（testing-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 分层测试策略 | `references/testing-skill/testing-skill.md` |
| 改动影响面分析 | `references/test-impact-skill/test-impact-skill.md` |
| 质量门禁定义 | `references/quality-gates-skill/quality-gates-skill.md` |
| 浏览器交互验收 | `references/browser-qa-skill/browser-qa-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
