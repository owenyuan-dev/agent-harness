# nativebridge-skill — 详细规范

> 从主文件拆出的完整细节。主文件保留红线与路由，按需读取本文件。

## 6. 优先收敛能力

P0：

- 微信生态。
- 支付。
- 剪贴板。
- 扫码。
- 版本更新。
- 权限。

P1：

- 相册 / 文件选择。
- 分享。
- 推送。
- 第三方登录。

P2：

- 定位。
- 日志。
- scheme / App 参数。

### 6.1 收敛进度表（2026-07-06 校准）

`src/utils/nativeBridge/` 10 子域骨架已落地（types.ts + README.md）。下表是阶段 2/3 的迁移施工蓝图，详细散落点见各子域 README 与 [04 §5.1 收敛映射表](../../../docs-guide/04-multi-platform-adapter.md)：

| 子域 | 优先级 | 主要散落点 | 阶段 | 骨架 | 隔离 |
|------|:---:|----------|:---:|:---:|:---:|
| `payment/` | P0 | `hooks/usePay.ts`、`services/wxSdkService.ts` | 3 | ✅ | ✅ |
| `clipboard/` | P0 | `hooks/common/useCopy.ts`、`services/shareService.ts`、弹窗组件 | 2 | ✅ | ✅ |
| `scan/` | P0 | `hooks/useScanQrCode.ts`、权限拦截 | 3 | ✅ | ✅ |
| `appUpdate/` | P0 | `store/appUpdate/{index,update-plus,update-harmony,version}.ts` | 2 | ✅ | ✅ |
| `permission/` | P0 | `ensureAppPermission`、`x-perm-apply-instr`、`uni.authorize`（三套并行） | 2 | ✅ | ✅ |
| `picker/` | P1 | `hooks/useUpload.ts`、上传组件、上传工具 | 2 | ✅ | ✅ |
| `share/` | P1 | `services/shareService.ts`、海报弹窗、直播分享弹窗 | 3 | ✅ | ✅ |
| `push/` | P1 | `hooks/useTencentCloudPush.ts`、`hooks/usePushMessage.ts` | 3 | ✅ | ✅ |
| `auth/` | P1 | `services/authService.ts`、`hooks/useAuth.ts` | 3 | ✅ | ✅ |
| `scheme/` | P2 | `hooks/useAppParams.ts`（plus.runtime.arguments） | 2 | ✅ | ✅ |

阶段定义：

- **阶段 1（已完成 2026-07-06）**：建骨架 + types.ts + README + ESLint warn。无代码运行风险。
- **阶段 2（散落点隔离已完成 2026-07-06）**：修 `fileUtils.ts` wx 裸用 + 删 `updateManager.wx.ts` 死代码 + `navigationBar.ts`/`update-plus.ts` 补显式隔离 + 鸿蒙全量更新 `plus.runtime` 止血 + `useTencentCloudPush.ts` Push 死赋值守卫。**核查结论**：散落点大多已 `#ifdef` 隔离（隔离列全 ✅）；子域 adapter（h5/mp/app/harmony 实现）不强制落地（`uni.*` 已跨端，再封装违反 KISS）。开放项：① 鸿蒙全量更新正确跳转方案（待调研）；② 腾讯云推送模块恢复（`uni_modules/TencentCloud-Push` 缺失，待业务确认是否回归）。
- **阶段 3（评估中）**：高风险链路（payment/scan/share/auth）当前 hooks 层 `#ifdef` 隔离已满足跨端，子域 adapter 非必要不迁；若后续多端行为分化再立项。

### 6.2 ESLint 门禁协同

- ESLint `no-restricted-globals` 已配 `warn` 起步（2026-07-06），拦截 `wx`/`plus`/`window`/`document` 裸用，见源项目「13 质量门禁」§5 阶段 1（该文档未随模板分发）。
- `#ifdef APP-PLUS` 内合法的 `plus.*` 调用会被误报（ESLint 不识别条件编译），用 `// eslint-disable-next-line no-restricted-globals -- 说明` 行级豁免；阶段 2 迁入子域后移除。
- 第三方 SDK（`lite-chat.js`/`<LIVE_CORE>-*`/`TUIKit/**`/`renderVideoSlot.js`）已加入 ESLint `ignores`。
- 阶段 2/3 nativeBridge 迁移完成后，规则升 `error`（前置：本节进度表所有子域「迁移」列 ✅）。

## 7. 输出格式

```md
## Native Capability

## Current Call Sites

## Adapter Design

## Platform Branches

## Fallback Behavior

## Validation Matrix

## Human Review Focus
```

## 8. Review Checklist

```text
[ ] 页面 / 组件 / hooks 是否散落平台 API
[ ] 是否区分 APP-PLUS 与 APP-HARMONY
[ ] 是否给 H5 / 小程序 / App / 鸿蒙兜底
[ ] adapter 是否泄漏平台原始参数
[ ] 是否需要真机验证
[ ] 是否影响支付、权限、上传、推送等高风险能力
```

## 9. 禁止事项

- 禁止页面直接写平台专属 API。
- 禁止鸿蒙逻辑写进 `APP-PLUS`。
- 禁止 adapter 无兜底直接失败。
- 禁止把平台原始参数泄漏给业务层。
- 禁止只验证微信小程序就默认支付宝 / 抖音可用。


