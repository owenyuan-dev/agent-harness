# Monitoring Skill

## 1. Skill 目标

本 Skill 用于规范错误监控、<ERROR_SDK>、埋点（自有接口 eventBatch）、接口错误上报和日志链路变更，确保监控可用但不干扰业务。

关联文档：

- `docs/guide/08-error-monitoring.md`
- `src/utils/monitor/`
- `src/services/<biz-track>/`（埋点上报，原 `cls/` 已迁移并去 Cls 化）
- `src/api/track.ts`

## 2. 适用场景

- 新增或修改 <ERROR_SDK> 初始化、用户标识、错误上报。
- 修改 `src/utils/monitor/**`。
- 修改 `src/services/<biz-track>/**`、直播埋点、曝光埋点、批量上报。
- 修改 `src/api/track.ts` 或埋点 endpoint。
- 接入全局错误捕获、未处理 Promise、API 错误监控。
- Review 监控、日志、埋点相关 diff。

### 不适用

- 普通 API 封装与业务错误处理 → `api-skill/SKILL.md`
- 性能优化与包体分析 → `stability-skill/references/performance-skill/performance-skill.md`
- 发布检查与线上验证 → `release-skill/SKILL.md`
- 测试计划与回归清单 → `testing-skill/SKILL.md`

## 3. 通道边界

本项目有两类监控 / 埋点通道：

```text
src/utils/monitor/      <ERROR_SDK> 前端监控：错误、API 错误、自定义事件
src/services/<biz-track>/     自有埋点（/api/dw/eventBatch）：直播、曝光、行为日志
src/api/track.ts        自有埋点接口封装
```

规则：

1. <ERROR_SDK> 用于前端异常、API 错误和少量自定义监控事件。
2. 自有埋点（track / eventBatch）用于业务行为、直播、曝光、心跳等事件。
3. 两类通道不要混用语义；业务行为不要全部塞进 <ERROR_SDK> error。
4. 上报失败不得阻断业务、不得二次抛错。
5. 不上报完整 token、cookie、手机号、身份证、地址等敏感信息。

## 4. <ERROR_SDK> 规则

- 初始化只在应用启动链路执行一次（App.vue onLaunch；主包瘦身背景下已异步加载）。
- 未配置 <ERROR_SDK> id 时必须静默跳过，不阻塞启动。
- API 业务错误和网络错误优先由 `src/http/alova.ts` 统一上报，页面 catch 不重复上报。
- 登录 / 登出涉及用户标识时，应同步设置或清理 <ERROR_SDK> userId。
- 修改 `src/http/alova.ts` 的上报逻辑属于 High Risk，需要 `review-skill/SKILL.md` + `testing-skill/SKILL.md`。

## 5. 埋点规则（src/services/<biz-track>/）

链路：`uploadLog` / `bufferLog` / `uploadLogsBatch`（通用）+ `live/index.ts`（直播事件）+ `live/exposure.ts`（直播广场曝光）。传输层 `client.ts` 的 `sendTrackEvents` 走 `/api/dw/eventBatch`，携带 `X-Token` 鉴权，单批上限 50 条（超量自动切片），失败必 reject 进入重试队列（指数退避 `[2,4,8,16,32]s`，最多 5 次）。

关键机制：

- **双队列持久化**：pending / retry 队列（`uni.setStorageSync`，TTL 24h，上限 200 条）；`sendAndRetry` 先持久化再发，避免 await 期间崩溃丢事件；`persistLogForRetry` 用于页面关闭兜底。
- **上下文自动采集**（`context.ts`）：每条埋点合入 `trackDeviceId`（按项目隔离）/ `pagePath` / `platform` / `osName` / `appVersion` / `networkType` 等。
- **eventSequence**：同一 `<BIZ_SESSION_ID>` 的事件序号，`leaveRoom` 后清理。
- **直播埋点**（`live/index.ts`）：`setupLiveTracking()` 覆盖 `<BIZ_TRACK_LIVE>` 三大回调，注入 `TrackUploadAdapter`；`<BIZ_USER_SCOPE>` 异步获取，不阻塞 Core 激活会话，就绪后由 adapter 补齐。
- **直播广场曝光**（`live/exposure.ts`）：`ExposureBatchReporter` 累计 ≥3 秒批量上报。

规则：

- 直播、曝光、心跳、点击商品等事件优先走 `src/services/<biz-track>/live/` 既有约定。
- 埋点参数必须是可序列化、可脱敏的稳定字段。
- 批量上报保留弱网重试、失败降级和防重复机制（已内置于 `index.ts`）。
- 埋点接口失败不弹 toast，不影响主流程（`meta.toast=false` 静默）。
- 新增埋点必须说明事件名、触发时机、字段、上报通道和验证方式。
- 401 触发全局登出，重登后 retry 队列自动补传。

## 6. 错误上报规则

统一错误上报 helper 应满足：

```text
level: fatal | error | warn
name: 捕获来源
message / stack: 截断后的基本类型字段
extra: route、platform、version、userId 等脱敏上下文
```

检查点：

- 捕获点外层要 try/catch，防止上报失败拖垮应用。
- 错误对象序列化要处理循环引用和超长 stack。
- 高频同类错误要限频或合并。
- API 错误已由 <HTTP_LIB> 统一处理时，不在每个业务 catch 重复上报。
- 支付、登录、下单等关键链路可显式上报，但必须标注 High Risk。

## 7. 多端风险

- H5：注意浏览器 API 隔离、路由上下文、刷新 / 回跳场景。
- 微信小程序：确认错误捕获、网络失败、后台切前台重试。
- App Android / iOS：确认真机弱网、SDK 初始化、隐私合规。
- 鸿蒙：确认 <ERROR_SDK> SDK 与 `APP-HARMONY` 兼容，不假设 `APP-PLUS` 覆盖。
- 支付宝 / 抖音：发布前需要专项验证，不能只复用微信结论。

## 8. 输出格式

```md
## Monitoring Scope

## Channel Changes

## Event / Error Contract

## Privacy & Security

## Platform Risks

## Tests / Validation

## Human Review Focus
```

## 9. Review Checklist

```text
[ ] 是否区分 <ERROR_SDK> 与 track / eventBatch 通道
[ ] 是否避免业务 catch 重复上报
[ ] 是否保证上报失败不阻断业务
[ ] 是否脱敏 token / 手机号 / 用户隐私
[ ] 是否保留弱网重试或失败降级
[ ] 是否标注事件名、触发时机、字段和通道
[ ] 是否覆盖 H5 / 小程序 / App / 鸿蒙差异
[ ] 是否涉及全局 request、登录、支付、订单等 High Risk 链路
```

## 10. 禁止事项

- 禁止在页面、组件、hook 中散落重复埋点封装。
- 禁止上报完整 token、cookie、手机号、身份证、地址等敏感信息。
- 禁止让监控接口失败影响业务流程。
- 禁止把业务行为埋点伪装成错误监控。
- 禁止忽略 `APP-HARMONY` 兼容性。
- 禁止修改全局错误 / request 上报链路而不标记 High Risk。
- 禁止引用已废弃的 `src/services/cls/` 路径（已迁移到 `src/services/<biz-track>/`）。
