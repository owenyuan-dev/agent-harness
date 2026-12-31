---
name: fullstack-delivery-skill
description: "Use when delivering fullstack features across database, API and client: contract-first vertical slices, int64 ID safety, trace propagation, JWT/OAuth/RBAC multi-tenant security, file upload/SSRF/webhook hardening, SSE/Generative UI streaming and HITL, and fullstack testing. Trigger words: contract-first, 垂直切片, int64 ID, trace propagation, 全栈功能, JWT, OAuth, 租户隔离, webhook signature, 文件上传安全, SSE 接口, 流式 AI, Generative UI, 任务进度流, 全栈测试, Vitest, Playwright E2E, Drizzle Seed."
metadata:
  applicable_flavors: "fullstack,react-nextjs,backend-node,backend-python,backend-java"
---

# 全栈契约交付、安全与流式 AI 入口

> 一个技术栈只保留一个常驻入口；详细规则按任务读取 `references/`。

## 路由

| 任务 | 读取 |
| :--- | :--- |
| 全栈垂直切片交付 / int64 / trace propagation | `references/contract-delivery.md` |
| 双 Token / OAuth / RBAC / 租户隔离 / Webhook / 上传与 SSRF | `references/auth-security.md` |
| SSE / Generative UI / HITL / 长任务进度 | `references/streaming-ai.md` |
| TS 全栈测试（Vitest / app.inject / Playwright / Seed） | `references/fullstack-testing.md` |
| API 客户端模式 / LLM 网关模式 | `references/api-client-patterns.md`、`references/llm-gateway-patterns.md` |

## 常驻铁律

1. 契约先行：先 Schema/类型，再服务端校验、客户端消费与回归测试。
2. 64 位整数 ID 全链路字符串化；请求链路透传 `X-Request-ID`。
3. 鉴权、租户隔离、Webhook 验签与幂等必须服务端强制；前端鉴权不可替代后端。
4. SSE 必须处理断连取消与资源清理；流式 UI 覆盖加载/流式/完成/错误四态。
5. 测试遵循 `testing-qa` 四象限与 seam；不删弱断言、不虚报通过。
