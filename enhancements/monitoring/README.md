# Enhancement: monitoring（错误监控 + 性能 + 业务埋点）

> 三通道监控架构：错误监控 + 性能监控 + 业务埋点，统一上报策略。

## 适用 / 不适用

- ✅ 需要线上错误监控（捕获异常 / 上报堆栈 / 影响面分析）。
- ✅ 需要性能监控（CLS / LCP / FCP / 首屏时间）。
- ✅ 需要业务埋点（用户行为 / 关键路径转化）。
- ❌ 无监控需求 / 内部小工具 → 不装。

## 与 flavor 的关系

| flavor | SDK 选择 |
|--------|---------|
| uni-app 多端 | `<ERROR_SDK>` 多选（如 Aegis / Sentry-capacitor / 自建）；性能指标多端需另选 |
| admin-naive 浏览器 | `<ERROR_SDK>`（Sentry / 自建）；性能用 `web-vitals` 库 |

## 能力骨架（通用）

- **三通道架构**：
  - 错误监控：全局 `error` / `unhandledrejection` 捕获 + 框架错误边界 + 上报。
  - 性能监控：CLS / LCP / FCP / TTFB / 首屏 + 性能预算。
  - 业务埋点：事件名 + 参数 + 触发时机 + 批量上报。
- **上报策略**：采样率 / 节流 / 离线队列 / 重试退避（如 `[2,4,8,16,32]s`）/ TTL / 批量上限。
- **隐私**：上报前脱敏（用户敏感信息 / token / 完整 URL 参数）。

## skill

- [monitoring-skill.md](./monitoring-skill.md) — 三通道架构 / 上报策略 / 字段规范。

## 接入 checklist

- [ ] `<ERROR_SDK>` — 错误监控 SDK 选型（uni/admin 不同）。
- [ ] `<WEB_VITALS_LIB>` — 性能指标库（admin 用 web-vitals；uni 多端另选）。
- [ ] `<BIZ_TRACK_SCHEMA>` — 业务埋点事件协议（事件名 / 参数 / 触发时机）。
- [ ] `<BIZ_USER_SCOPE>` — 业务用户标识字段（如 userId / customerOwnerId 的语义）。
- [ ] `<MONITOR_LAYER>` — 监控层路径（如 `src/utils/monitor/`）。
- [ ] 上报策略参数（采样率 / 重试退避 / TTL / 批量上限）。

## 去项目特定要点

已去除：Aegis SDK 调用（→ `<ERROR_SDK>`）、CLS 特定采集、直播埋点 `watchReportService`（→ `<BIZ_TRACK_LIVE>`）、`customerOwnerId` 项目语义（→ `<BIZ_USER_SCOPE>`）、具体路径。保留三通道架构 + 上报策略方法论 + 字段命名规范。
