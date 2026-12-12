---
name: tooling-skill
description: "项目事实生成、环境排错、MCP 工具使用。触发：接入/bootstrap/环境问题/MCP/工具配置。"
metadata:
  applicable_flavors: "all"
---

# 接入与工具（tooling-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 接入项目事实源 | `references/project-bootstrap-skill/project-bootstrap-skill.md` |
| 环境与依赖排错 | `references/env-debug-skill/env-debug-skill.md` |
| MCP 工具使用 | `references/mcp-tools-skill/mcp-tools-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
