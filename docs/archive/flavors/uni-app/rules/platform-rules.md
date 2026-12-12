# Platform Rules（uni-app 多端）

> 本文件为 uni-app flavor 版，安装时替换 shared 通用骨架（同名覆盖）。内容源自源项目实战。

> 来源：`docs/guide/04-multi-platform-adapter.md`、`docs/guide/11-multi-platform-diff-matrix.md`
> 最后校准：2026-07-06

## 平台能力收敛

平台差异不要散落在页面、hooks、组件、store、API 中。

推荐链路：

```text
page
→ hooks
→ services
→ nativeBridge / adapter
```

平台能力优先收敛到：

- `src/utils/nativeBridge/`（子域索引见下）
- services 层
- 已有 adapter 或 permission interceptor

### nativeBridge 子域索引

`src/utils/nativeBridge/` 已落地骨架（阶段 1，2026-07-06）：每子域含 `types.ts`（业务语义类型）+ `README.md`（职责/契约/散落点/分支表/Fallback/迁移状态）。详细散落点 → 子域映射见各子域 README.md（源项目 docs/guide/04 未随迁）。

| 子域 | 优先级 | 主要散落点 | 阶段 | 状态 |
|------|:---:|----------|:---:|:---:|
| `payment/` | P0 | `hooks/usePay.ts`、`services/wxSdkService.ts` | 3 | 骨架 |
| `clipboard/` | P0 | `hooks/common/useCopy.ts`、`services/shareService.ts`、弹窗组件 | 2 | 骨架 |
| `scan/` | P0 | `hooks/useScanQrCode.ts`、权限拦截 | 3 | 骨架 |
| `appUpdate/` | P0 | `store/appUpdate/{index,update-plus,update-harmony,version}.ts` | 2 | 骨架 |
| `permission/` | P0 | `ensureAppPermission`、`x-perm-apply-instr`、`uni.authorize`（三套并行） | 2 | 骨架 |
| `picker/` | P1 | `hooks/useUpload.ts`、上传组件、上传工具 | 2 | 骨架 |
| `share/` | P1 | `services/shareService.ts`、海报弹窗、直播分享弹窗 | 3 | 骨架 |
| `push/` | P1 | `hooks/useTencentCloudPush.ts`、`hooks/usePushMessage.ts` | 3 | 骨架 |
| `auth/` | P1 | `services/authService.ts`、`hooks/useAuth.ts` | 3 | 骨架 |
| `scheme/` | P2 | `hooks/useAppParams.ts`（plus.runtime.arguments） | 2 | 骨架 |

已实现平铺模块（阶段 0 产物，保留）：`navigator.ts`（状态栏）、`io.ts`（文件 I/O）、`database.ts`（数据库）。

## 平台分支规则

| 平台 | 标识 | 注意 |
| --- | --- | --- |
| 微信小程序 | `MP-WEIXIN` | 登录、支付、分享、小程序跳转必须验证；**禁 `<component :is>`**（Schema 渲染用静态 v-if 双轨） |
| 支付宝小程序 | `MP-ALIPAY` | 覆盖薄弱，发布前专项回归 |
| 抖音小程序 | `MP-TOUTIAO` | 覆盖薄弱，发布前专项回归 |
| App Android/iOS | `APP-PLUS` | 不包含鸿蒙；平台分支需评估是否含 `APP-HARMONY` |
| 鸿蒙 App | `APP-HARMONY` | 不假设 `plus.*` 可用；第三方插件查 `package.json` 的 `harmony` 字段 |
| 全部 App | `APP` | 包含 Android/iOS/鸿蒙 |
| H5 | `H5` | 浏览器能力、微信 JS-SDK、URL 跳转差异 |

规则：

- 平台分支只支持 `||`，不支持 `&&`。
- iOS / Android 不用平台分支区分，使用 `uni.getSystemInfoSync().platform`。
- 鸿蒙逻辑不要写进 `APP-PLUS`。

## 禁止事项

- 页面、通用 hooks、通用组件、store、API 不直接写 `wx.*`、`my.*`、`tt.*`、`plus.*`、`window.*`、`document.*`。
  - **门禁协同**：ESLint `no-restricted-globals` 已配置 `warn` 起步拦截 `wx`/`plus`/`window`/`document` 裸用（2026-07-06）；阶段 2/3 nativeBridge 子域迁移完成后升 `error`。
  - `[平台分支]-PLUS` 内合法的 `plus.*` 调用会被误报，**临时**用 `// eslint-disable-next-line no-restricted-globals -- 说明` 行级豁免，阶段 2 迁入子域后移除。
- 不假设微信能跑，支付宝/抖音就能跑。
- 不发布未填平台回归矩阵的端。
- `<image>` 不用 SVG，跨端图标使用 PNG、iconfont 或组件库图标。
- 普通业务页面不引入 nvue。

## 发布或回归重点

- 支付宝、抖音覆盖较薄弱，发布前必须专项回归。
- 鸿蒙需确认无 `plus.*` 残留或有明确降级。
- 支付、分享、扫码、上传、定位、推送必须按目标端验证。

