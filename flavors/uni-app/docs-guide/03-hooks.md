# 03 · Hooks 分层指南

> 优先级：P1  
> 目标：让组合式函数负责业务状态和动作编排，避免 common、业务 hooks、平台 hooks 混在一起。

---

## 1. 分层规则

| 目录 | 放什么 | 判定标准 |
|------|--------|----------|
| `src/hooks/common/` | 基础通用 hooks | 无业务 store、无具体业务接口、无平台专属 API |
| `src/hooks/` | 全局业务编排 hooks | 跨分包复用，编排接口、store、服务 |
| `src/subPackages/*/hooks/` | 分包级 hooks | 同一分包多页面复用 |
| 页面 `hooks/` | 页面私有 hooks | 只服务当前页面 |

原则：

- 页面私有逻辑不提升到全局。
- `common/` 保持纯净，不放业务跳转、业务 store、平台专属能力。
- 平台能力通过 adapter/nativeBridge 进入 hooks。
- hooks 返回稳定接口，页面不关心内部实现。

---

## 2. 当前 `src/hooks/` 梳理

### 顶层 hooks

| hook | 当前类型 | 建议 |
|------|----------|------|
| `useScroll` | 基础分页/滚动 | 移入 `common/` 或和分页方案统一 |
| `useRequest` | 基础请求状态 | 移入 `common/` |
| `useZPaging` | z-paging 组件配套 | 移入 `common/` 或保留为分页标准入口 |
| `useNodesRef` | 节点引用基础能力 | 移入 `common/` |
| `useAuth` | 认证业务编排 | 保留顶层 |
| `useIMLogin` | IM 登录/推送/SQLite 编排 | 保留顶层，平台细节收敛 |
| `usePay` | 支付业务编排 | 保留顶层，支付分支收敛到 adapter |
| `useInviteCodeFlow` | 邀请码业务编排 | 保留顶层 |
| `useAgreement` | 协议跳转业务 | 保留顶层 |
| `useCommonStoreSetting` | 跨分包门店配置 | 保留顶层 |
| `useUpload` | 上传和平台选择能力 | 保留顶层，选择器/文件能力收敛 |
| `useAppParams` | App 参数和平台分支 | 保留顶层，scheme/app 参数收敛 |
| `useScanQrCode` | 扫码平台能力 | 保留顶层，扫码收敛 |
| `usePushMessage` | 推送 | 保留顶层，推送收敛 |
| `useTencentCloudPush` | 腾讯云推送 | 保留顶层，推送收敛 |
| `useOfficialAcount` | 公众号切换业务 | 若只服务特定分包则下沉；保留顶层时修正拼写为 `useOfficialAccount` 并明确语义 |

### `common/` hooks

| hook | 建议 |
|------|------|
| `useBoolean` | 保留 |
| `useLoading` | 保留 |
| `useMessages` | 保留，轻量包装 `uni.showToast` 可接受 |
| `usePaginatedFetch` | 与 `useScroll` / `useZPaging` 统一分页策略 |
| `usePolling` | 保留并统一导出 |
| `useCopy` | 保留，作为真正剪贴板 hook |
| `useRectInfo` | 保留，系统信息类轻平台能力可接受 |
| `useClipboard` | 名称误导，实际是 webview 跳转；改名 `useWebviewJump` 并迁出 `common/` |

---

## 3. 页面 hooks 拆分方式

推荐按业务能力拆，而不是按变量类型拆：

```text
pages/order-detail/
  hooks/
    useOrderDetail.ts      # 初始化、详情数据、刷新
    useOrderActions.ts     # 支付、取消、确认收货
    useOrderPopup.ts       # 弹窗状态
```

避免：

- `useData.ts`、`useMethods.ts`、`useComputed.ts` 这种按语法分类的拆法。
- 一个 hook 同时处理请求、弹窗、支付、分享、埋点全部逻辑。
- 页面里散落大量 `ref` 和接口调用，hooks 只做摆设。

---

## 4. 返回值接口

复杂 hooks 应定义返回接口。

```ts
export interface UseOrderActionsReturn {
  actionLoading: Ref<OrderActionType | ''>;
  payOrder: (orderId: string) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
}
```

约定：

- 状态用名词：`orderDetail`、`loading`、`errorMessage`。
- 计算值用业务语义：`canPay`、`visibleActions`。
- 动作用动词：`refresh`、`submitOrder`、`openPopup`。
- 不返回一整个无类型对象让页面随意解构。

---

## 5. 副作用处理

有副作用的 hooks 必须能清理：

| 副作用 | 要求 |
|--------|------|
| 定时器 | `clearTimeout` / `clearInterval`，必要时 `onScopeDispose` |
| 事件监听 | 提供取消监听或在 `onUnmounted` 清理 |
| IM/推送订阅 | 页面离开或作用域销毁时取消订阅 |
| 网络轮询 | 支持停止和重试，避免页面离开后继续请求 |

---

## 6. 分页 hooks 统一方向

当前 `useScroll`、`useZPaging`、`usePaginatedFetch` 都涉及分页，建议统一口径：

| 场景 | 推荐 |
|------|------|
| 页面使用 z-paging 组件 | 以 `useZPaging` 为主 |
| 纯接口分页状态机 | 以 `usePaginatedFetch` 为主 |
| 历史滚动分页 | 逐步评估 `useScroll` 是否合并或废弃 |

新增分页逻辑前先查现有 hooks，不再新增第四套分页实现。

> 三套分页（`useScroll` / `useZPaging` / `usePaginatedFetch`）的收敛治理见源项目「17 技术债」文档。

---

## 7. 红线

- `common/` 不放业务跳转、业务 store、平台专属 API。
- hooks 不直接散写 `wx.*`、`plus.*`、`window.*`、`document.*`。
- 复杂 hooks 不省略返回值类型。
- 有定时器、监听、订阅但不清理。
- 页面私有 hooks 长期放在 `src/hooks/`。
- 新造与现有 hooks 功能重叠的实现。
