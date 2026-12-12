---
name: stability-skill
description: "安全、超时重试幂等、可观测性、全栈性能。触发：高并发/稳定性/超时/幂等/监控/性能优化。"
metadata:
  applicable_flavors: "all"
---

# 高稳定与性能（stability-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 安全与越权防护 | `references/security-skill/security-skill.md` |
| 超时、重试、幂等与可观测 | `references/resilience-observability-skill/resilience-observability-skill.md` |
| 全栈性能优化 | `references/performance-skill/performance-skill.md` |
| SSRF 与 SSE 连接安全 | `references/ssrf-and-sse-safety.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
