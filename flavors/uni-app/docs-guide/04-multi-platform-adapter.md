# 04 · 多端适配与 nativeBridge 指南

> 优先级：P2  
> 目标：平台能力逐步收敛到 adapter/nativeBridge，避免条件编译散落到页面、组件和 hooks。

---

## 1. 适配层原则

平台差异不要散落在页面、hooks、组件里。

```text
page
  → hooks
    → services
      → nativeBridge / adapter
```

页面表达业务意图，例如：

```ts
await paymentService.payOrder(orderId);
```

adapter 负责处理：

- `MP-WEIXIN`
- `APP-PLUS`
- `APP-HARMONY`
- `H5`
- App 内 iOS / Android 运行时差异

---

## 2. 条件编译速查

| 平台 | 标识 | 注意 |
|------|------|------|
| 微信小程序 | `MP-WEIXIN` | 登录、支付、分享、小程序跳转必须真机/开发者工具验证 |
| App Android/iOS | `APP-PLUS` | 不包含鸿蒙 |
| 鸿蒙 App | `APP-HARMONY` | 不假设 `plus.*` 可用 |
| 全部 App | `APP` | 包含 Android/iOS/鸿蒙 |
| H5 | `H5` | 浏览器能力、微信 JS-SDK、URL 跳转差异 |

易错点：

- `APP-PLUS` 不含鸿蒙。
- iOS / Android 不能用条件编译区分，使用 `uni.getSystemInfoSync().platform`。
- 条件编译只支持 `||`，不支持 `&&`。

---

## 3. 推荐目录

`src/utils/nativeBridge/` 已落地骨架（阶段 1，每子域含 `types.ts` + `README.md`）：

```text
src/utils/nativeBridge/
  index.ts              # 根入口（仅导出已实现模块）
  navigator.ts          # ✅ 已实现：状态栏适配
  io.ts                 # ✅ 已实现：文件 I/O
  database.ts           # ✅ 已实现：数据库适配
  payment/              # 🚧 骨架：types.ts + README.md（阶段 3 迁移）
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

每个子域的目标完整结构（阶段 2/3 落地各端实现时形成）：

```text
src/utils/nativeBridge/<domain>/
  index.ts              # adapter 出口（条件编译分发）
  types.ts              # 业务语义类型（不泄漏平台原始参数）
  README.md             # 职责/契约/散落点/分支表/Fallback/迁移状态
  h5.ts                 # H5 实现
  mp-weixin.ts          # 微信小程序实现
  mp-alipay.ts          # 支付宝小程序实现（薄弱端）
  mp-toutiao.ts         # 抖音小程序实现（薄弱端）
  app.ts                # APP-PLUS 实现（按需内部 iOS/Android 分支）
  harmony.ts            # APP-HARMONY 实现
```

`types.ts` 使用业务语义类型，不泄漏平台原始参数。

```ts
export interface PaymentParams {
  orderId: string;
  amount: number;
  channel: 'wechat' | 'alipay' | 'yeepay';
}

export interface PaymentResult {
  success: boolean;
  message?: string;
}
```

---

## 4. 当前能力收敛优先级

| 优先级 | 能力 | 当前主要散落点 | 建议目录 |
|--------|------|----------------|----------|
| P0 | 微信生态 | `services/wxSdkService.ts`、`hooks/usePay.ts`、`services/authService.ts` | `nativeBridge/wx/` |
| P0 | 支付 | `hooks/usePay.ts`、`wxSdkService.wxPay`、登录页 | `nativeBridge/payment/` |
| P0 | 剪贴板 | `shareService`、`hooks/common/useCopy`、`useAppParams`、多个弹窗组件 | `nativeBridge/clipboard/` |
| P0 | 扫码 | `hooks/useScanQrCode.ts`、权限拦截 | `nativeBridge/scan/` |
| P0 | 版本更新 | `store/appUpdate/` | `nativeBridge/appUpdate/` |
| P0 | 权限 | `permissionInterceptor`、`appAuthorizeUtils`、`uni.authorize` | `nativeBridge/permission/` |
| P1 | 相册/文件选择 | `useUpload`、上传组件、上传工具 | `nativeBridge/picker/` |
| P1 | 分享 | `shareService`、海报弹窗、直播分享弹窗 | `nativeBridge/share/` |
| P1 | 推送 | `useTencentCloudPush`、`usePushMessage` | `nativeBridge/push/` |
| P1 | 第三方登录 | `authService`、`useAuth` | `nativeBridge/auth/` |
| P2 | 定位、日志、scheme | 定位拦截、CLS、App 参数 | `location/`、`logger/`、`scheme/` |

---

## 5. 已知风险

### 鸿蒙版本更新

鸿蒙 WGT 热更主流程已迁到 `uni.*` 和插件能力，但仍需重点确认全量更新、市场下载等场景是否残留 `plus.runtime.openURL`。这类能力应进入 `nativeBridge/appUpdate/` 并提供鸿蒙实现或明确降级。

### 权限三套并行

当前相机、相册、定位等权限可能同时走：

- `ensureAppPermission`
- `x-perm-apply-instr`
- `uni.authorize`

后续应统一为 `nativeBridge/permission/` 的单一入口。

### 推送鸿蒙缺口

腾讯云推送当前主要面向 `APP-PLUS`，鸿蒙侧需要补实现或给出不可用降级。

### 多端覆盖盲区（实测）

条件编译分布不均，支付宝/抖音端覆盖明显薄弱：

| 平台 | 条件编译处数 | 说明 |
|------|:---:|------|
| `APP-PLUS` | 145 | 最多 |
| `APP-HARMONY` | 86 | 鸿蒙重点适配 |
| `H5` | 61 | — |
| `MP-WEIXIN` | 53 | 小程序主端 |
| `MP-ALIPAY` | 10 | 薄弱 |
| `MP-TOUTIAO` | 7 | 薄弱 |

> 统计口径：业务代码条件编译点，排除第三方 `uni_modules`。支付宝 + 抖音合计仅 17 处，远低于微信 53 处。发布这两端前必须按 [11 多端差异矩阵](./11-multi-platform-diff-matrix.md) 做专项回归。

### 平台 API 违规点（实测收敛进度）

实测发现以下平台 API 调用，按收敛状态分类（2026-07-06 校准）：

| 位置 | 问题 | 状态 | 处置 |
|------|------|------|------|
| `subPackages/Mall/pages/shop/hooks/useShop.ts:189` | `window.location.href` 拨号 | ✅ **已修复**（`#ifdef H5` 包裹，非 H5 走 `uni.makePhoneCall`） | — |
| `hooks/useAppParams.ts:226-257` | `plus.runtime.arguments` | ✅ **已收敛**（`#ifdef APP-PLUS` + `typeof plus` 守卫） | adapter 不落地（uni.* 已跨端） |
| `store/appUpdate/`（`index.ts`/`update-plus.ts`/`update-harmony.ts`） | `plus.runtime`/`plus.downloader`/`window.open` | ✅ **已收敛**（2026-07-06：按平台拆分 + `update-plus.ts` 文件级 eslint 豁免；调用方 `#ifdef` 隔离） | — |
| `utils/navigationBar.ts:102-220` | `plus.android/ios.*` 11 处（三 helper） | ✅ **已收敛**（2026-07-06：三 helper 整体 `#ifdef APP-PLUS` 包裹 + 函数级 eslint 豁免） | — |
| `utils/fileUtils.ts:5,9` | `wx.downloadFile`/`wx.openDocument` 裸用 | ✅ **已修复**（2026-07-06：`#ifdef MP-WEIXIN` 包裹，非端 reject） | — |
| `utils/updateManager.wx.ts` | `wx.canIUse`/`wx.getUpdateManager` | ✅ **已删除**（2026-07-06：0 import 死代码） | — |
| `store/appUpdate/update-harmony.ts:209` + `index.ts:423` | 鸿蒙 `plus.runtime.openURL`（全量跳转市场） | ⚠️ **防御**（2026-07-06：`typeof plus` 守卫 + showModal 兜底；鸿蒙 wgt 热更走 uni-harmony-hot-update 不依赖 plus，仅 openURL 可用性待确认） | — |
| `hooks/useTencentCloudPush.ts` | Push 模块缺失（`const Push = null` + Push.* 必崩） | ⚠️ **止血**（2026-07-06：运行时守卫 + TODO） | `uni_modules/TencentCloud-Push` 不存在，待业务确认替代方案 |
| `hooks/usePay.ts`/`useScanQrCode.ts`/`useCopy.ts` 等 | 业务支付/扫码/复制 hooks | ✅ **已隔离**（核查：`#ifdef` 包裹完整） | adapter 不强制落地（阶段 3 评估） |

> **说明**：旧版本表格中「`store/appUpdate.ts`」与「`utils/navigationBar.ts:129,134` 裸用 `window.setNavigationBarColor`」描述与现状有偏差，已于 2026-07-06 校准。
>
> 违规治理配合源项目「13 质量门禁」文档（ESLint `no-restricted-globals` warn 起步，详见 §5 阶段 1）与「17 技术债」§1.4 推进。

### 5.1 平台 API 散落点收敛映射表

nativeBridge 子域骨架已落地（`src/utils/nativeBridge/{子域}/`，含 types.ts + README），下表是阶段 2/3 的迁移施工蓝图：

| 子域 | 优先级 | 主要散落点 | 阶段 | 状态 |
|------|:---:|----------|:---:|:---:|
| `payment/` | P0 | `hooks/usePay.ts`、`services/wxSdkService.ts` | 3 | 骨架 ✅ |
| `clipboard/` | P0 | `hooks/common/useCopy.ts`、`services/shareService.ts`、弹窗组件 | 2 | 骨架 ✅ |
| `scan/` | P0 | `hooks/useScanQrCode.ts`、权限拦截 | 3 | 骨架 ✅ |
| `appUpdate/` | P0 | `store/appUpdate/{index,update-plus,update-harmony,version}.ts` | 2 | 骨架 ✅ |
| `permission/` | P0 | `ensureAppPermission`、`x-perm-apply-instr`、`uni.authorize`（三套并行） | 2 | 骨架 ✅ |
| `picker/` | P1 | `hooks/useUpload.ts`、上传组件、上传工具 | 2 | 骨架 ✅ |
| `share/` | P1 | `services/shareService.ts`、海报弹窗、直播分享弹窗 | 3 | 骨架 ✅ |
| `push/` | P1 | `hooks/useTencentCloudPush.ts`、`hooks/usePushMessage.ts` | 3 | 骨架 ✅ |
| `auth/` | P1 | `services/authService.ts`、`hooks/useAuth.ts` | 3 | 骨架 ✅ |
| `scheme/` | P2 | `hooks/useAppParams.ts`（plus.runtime.arguments） | 2 | 骨架 ✅ |

> 每个子域的 API 契约、条件编译分支表、Fallback、迁移状态详见各子域 `README.md`。收敛进度同步登记在源项目「17 技术债」§4 治理路线。

---

## 6. adapter 出口示例

```ts
export async function requestPayment(params: PaymentParams): Promise<PaymentResult> {
  // #ifdef MP-WEIXIN
  return requestMpWeixinPayment(params);
  // #endif

  // #ifdef APP-PLUS
  return requestAppPayment(params);
  // #endif

  // #ifdef APP-HARMONY
  return requestHarmonyPayment(params);
  // #endif

  // #ifdef H5
  return requestH5Payment(params);
  // #endif

  throw new Error('当前平台暂不支持支付');
}
```

App 内部再按运行时判断系统：

```ts
export async function requestAppPayment(params: PaymentParams): Promise<PaymentResult> {
  const { platform } = uni.getSystemInfoSync();
  return platform === 'ios'
    ? requestIosPayment(params)
    : requestAndroidPayment(params);
}
```

---

## 7. 回归要求

涉及平台能力时，PR 或任务说明中至少写明验证端：

- 微信小程序：登录、支付、分享、扫码。
- App Android：权限、支付、文件、相册、定位。
- App iOS：权限、安全区、支付、文件路径。
- 鸿蒙：是否避开 `plus.*`，是否有降级。
- H5：浏览器权限、URL 跳转、剪贴板兼容。

---

## 8. 红线

- 页面、通用 hooks、通用组件、store、API 不直接写平台专属 API。
- 鸿蒙逻辑不写在 `APP-PLUS`。
- adapter 不泄漏平台原始参数到业务层。
- adapter 必须提供不可用兜底。
- iOS / Android 不用条件编译区分。
