# flavors/fullstack — 全栈跨端契约、认证安全与 AI 流式协同场景层

> 连接前端（Vue3 / React / Next.js / uni-app）与后端（Node / Python / Java + DB/Redis）的跨边界工程协议。解决全栈开发最常见的“前后端字段漂移、雪花大数精度丢失、水平越权、Webhook 重放、SSE 缓冲卡死与断连白烧 Token”六大顽疾。

## 包含资产
- `skills/fullstack-contract-delivery-skill/SKILL.md`：契约先行交付顺序（DB → 后端 → 契约 → 前端 → 联调）、`int64` 字符串铁律、统一错误码与 `X-Request-ID` 贯通。
- `skills/core/stability-skill/references/security-skill/security-skill.md`：双 Token 无感刷新与并发防重刷、行级租户/用户隔离防 IDOR、支付/渠道 Webhook 验签与幂等。
- `skills/fullstack-streaming-ai-skill/SKILL.md`：全栈 SSE / 生成式 UI 协议、Nginx 零缓冲配置、前后端断连联动止损与异步任务状态机。
- `rules/fullstack-patterns.mdc`：全栈仓库（Monorepo 或前后端联调项目）核心红线索引。
