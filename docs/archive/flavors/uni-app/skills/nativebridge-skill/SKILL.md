---
name: nativebridge-skill
description: "NativeBridge Skill — 本 Skill 用于规范平台能力适配，要求 AI 将登录、支付、分享、扫码、权限、剪贴板、上传、App 更新、推送等多端差异收敛到 adapter / nativeBridge，而不是散落在页面、组件、hooks、store、API 中。"
metadata:
  applicable_flavors: "uni-app"
---
# NativeBridge Skill

## 1. Skill 目标

本 Skill 用于规范平台能力适配，要求 AI 将登录、支付、分享、扫码、权限、剪贴板、上传、App 更新、推送等多端差异收敛到 adapter / nativeBridge，而不是散落在页面、组件、hooks、store、API 中。

关联文档（init 后位于 `.agents/` 下）：

- `.agents/docs-guide/04-multi-platform-adapter.md`
- `.agents/docs-guide/11-multi-platform-diff-matrix.md`
- `.agents/skills/uniapp-skill/SKILL.md`

## 2. 适用场景

- 新增或修改支付。
- 新增或修改分享。
- 扫码、剪贴板、定位、上传、相册、文件选择。
- App 更新、权限、推送。
- H5 / 小程序 / App / 鸿蒙平台差异。
- 发现 `wx.*`、`my.*`、`tt.*`、`plus.*`、`window.*`、`document.*` 散落。

### 不适用

- 页面路由与生命周期 → `uniapp-skill/SKILL.md`
- 请求层与接口类型 → `api-skill/SKILL.md`
- 权限业务流程（登录态、风控）→ `api-skill/SKILL.md` + `review-skill/SKILL.md`
- 门禁与 CI 配置 → `testing-skill/references/quality-gates-skill/quality-gates-skill.md`

## 3. 分层原则

```text
page
  → hooks
    → services
      → nativeBridge / adapter
```

页面表达业务意图：

```ts
await paymentService.payOrder(orderId)
```

adapter 处理平台分支：

```text
MP-WEIXIN
MP-ALIPAY
MP-TOUTIAO
APP-PLUS
APP-HARMONY
H5
```

## 4. 推荐目录

`src/utils/nativeBridge/` 已落地骨架（阶段 1，2026-07-06）。每子域含 `types.ts`（业务语义类型）+ `README.md`（职责/契约/散落点/分支表/Fallback/迁移状态）：

```text
src/utils/nativeBridge/
  index.ts              # 根入口（仅导出已实现模块）
  navigator.ts          # ✅ 已实现：状态栏适配
  io.ts                 # ✅ 已实现：文件 I/O
  database.ts           # ✅ 已实现：数据库适配
  payment/              # 🚧 骨架（阶段 3 迁移）
  clipboard/            # 🚧 骨架
  scan/                 # 🚧 骨架
  appUpdate/            # 🚧 骨架
  permission/           # 🚧 骨架
  picker/               # 🚧 骨架
  share/                # 🚧 骨架
  push/                 # 🚧 骨架
  auth/                 # 🚧 骨架
  scheme/               # 🚧 骨架
```

阶段 2/3 各端实现落地时，每个子域的目标完整结构：

```text
src/utils/nativeBridge/<domain>/
  index.ts              # adapter 出口（条件编译分发）
  types.ts              # 业务语义类型（不泄漏平台原始参数）
  README.md             # 职责/契约/散落点/分支表/Fallback/迁移状态
  h5.ts                 # H5 实现
  mp-weixin.ts          # 微信小程序实现
  app.ts                # APP-PLUS 实现
  harmony.ts            # APP-HARMONY 实现
```

`types.ts` 使用业务语义类型，不泄漏平台原始参数。收敛进度见 §6.1。

## 5. 条件编译规则

| 平台 | 标识 | 注意 |
| --- | --- | --- |
| 微信小程序 | `MP-WEIXIN` | 登录、支付、分享、扫码必须验证 |
| 支付宝小程序 | `MP-ALIPAY` | 覆盖薄弱，发布前专项回归 |
| 抖音小程序 | `MP-TOUTIAO` | 覆盖薄弱，发布前专项回归 |
| App Android/iOS | `APP-PLUS` | 不包含鸿蒙 |
| 鸿蒙 App | `APP-HARMONY` | 不假设 `plus.*` 可用 |
| 全部 App | `APP` | 包含 Android/iOS/鸿蒙 |
| H5 | `H5` | 浏览器能力必须隔离 |

规则：

- `APP-PLUS` 不含鸿蒙。
- iOS / Android 不用条件编译区分，用 `uni.getSystemInfoSync().platform`。
- 条件编译只支持 `||`，不支持 `&&`。
- adapter 必须有不可用兜底。

---

> **详细规范**：完整章节（实现细节 / 示例 / 边界）见 [references/nativebridge-skill-core.md](references/nativebridge-skill-core.md)，按需读取，不要整篇加载。
