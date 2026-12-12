# uniapp-skill — 详细规范

> 从主文件拆出的完整细节。主文件保留红线与路由，按需读取本文件。

## 5. 页面与分包归属

新页面判断顺序：

```text
1. 是否启动必需或高频入口？
   是 → src/pages/

2. 是否商品、订单、支付、售后、地址？
   是 → src/subPackages/Mall/

3. 是否直播间、回放、课程房间？
   是 → src/subPackages/<LIVE_MODULE>/

4. 是否短视频、图文内容详情？
   是 → src/subPackages/Life/

5. 是否个人中心、账号、认证、资产、收藏、足迹？
   是 → src/subPackages/Mine/

6. 是否门店后台、核销、员工、财务、营销管理、直播运营？
   是 → src/subPackages/Store/；不要继续塞 Mine

7. 是否 IM 聊天、通讯录、好友、群聊、素材库？
   是 → src/subPackages/Message/

8. 是否协议、H5 容器页？
   是 → src/pages/ 主包公共页（WebView 走主包协议页，无独立分包）
```

页面目录模板：

```text
src/subPackages/Mall/pages/order-detail/
  index.vue
  types.ts
  hooks/
    useOrderDetail.ts
  components/
    OrderStatusHeader.vue
```

红线：

- 不把店长、店员、门店、核销、员工、财务、营销管理、直播管理类新页面继续放入 Mine。
- 不跨分包引用其他分包私有 `components/`、`hooks/`、`utils/`。
- 不迁页面但遗漏跳转、分享、推送、scheme、二维码入口。

## 6. 页面生命周期

必须从 `@dcloudio/uni-app` 引入页面生命周期：

```ts
import {
  onLoad,
  onShow,
  onUnload,
  onPullDownRefresh,
  onReachBottom,
} from '@dcloudio/uni-app'
```

使用原则：

- `onLoad` 读取页面参数和做一次性初始化。
- `onShow` 处理页面返回后的刷新、登录态变化、订单状态变化。
- `onUnload` 清理定时器、监听、订阅、轮询。
- `onPullDownRefresh` 必须最终调用 `uni.stopPullDownRefresh()`。
- `onReachBottom` 必须防重复请求。
- 不把页面初始化全部放进 Vue `onMounted`。

## 7. 页面跳转

使用 UniApp 导航 API：

```text
uni.navigateTo       普通页面
uni.redirectTo       替换当前页
uni.switchTab        tabBar 页面
uni.navigateBack     返回
uni.reLaunch         清空页面栈
```

规则：

1. tabBar 页面必须使用 `uni.switchTab`。
2. 页面路径必须来自 `pages.config.ts` 对应的生成路径。
3. URL 参数必须 encode。
4. 复杂对象不要直接塞 URL。
5. 页面迁移必须同步检查所有跳转入口、分享入口、推送入口、scheme、二维码。
6. 不使用 Vue Router 思路处理 UniApp 页面跳转。

## 8. Hooks 与 Service 分层

页面 `index.vue` 负责：

- 读取路由参数。
- 绑定生命周期。
- 调用 hooks。
- 组装组件。

页面 `index.vue` 不负责：

- 大段接口编排。
- 复杂业务状态机。
- 平台能力分支。
- 大块可复用 UI。

Hook 归属：

```text
src/hooks/common/              基础通用 hooks
src/hooks/                     跨分包业务编排 hooks
src/subPackages/*/hooks/       分包级 hooks
页面 hooks/                    页面私有 hooks
```

平台能力进入：

```text
src/utils/nativeBridge/
```

服务流程进入：

```text
src/services/
```

## 9. 条件编译与平台差异

常用标识：

| 平台 | 标识 | 注意 |
| --- | --- | --- |
| 微信小程序 | `MP-WEIXIN` | 登录、支付、分享、扫码需真机或开发者工具验证 |
| App Android/iOS | `APP-PLUS` | 不包含鸿蒙 |
| 鸿蒙 App | `APP-HARMONY` | 不假设 `plus.*` 可用 |
| 全部 App | `APP` | 包含 Android/iOS/鸿蒙 |
| H5 | `H5` | 浏览器能力、微信 JS-SDK、URL 跳转差异 |
| 支付宝小程序 | `MP-ALIPAY` | 覆盖薄弱，发布前专项回归 |
| 抖音小程序 | `MP-TOUTIAO` | 覆盖薄弱，发布前专项回归 |

易错点：

- `APP-PLUS` 不含鸿蒙。
- iOS / Android 不用条件编译区分，使用 `uni.getSystemInfoSync().platform`。
- 条件编译只支持 `||`，不支持 `&&`。
- 不假设微信能跑，支付宝 / 抖音就能跑。

## 10. 平台能力收敛

业务层表达业务意图：

```ts
await paymentService.payOrder(orderId)
```

adapter / nativeBridge 处理平台分支：

```text
src/utils/nativeBridge/payment/
src/utils/nativeBridge/share/
src/utils/nativeBridge/scan/
src/utils/nativeBridge/permission/
src/utils/nativeBridge/clipboard/
src/utils/nativeBridge/appUpdate/
src/utils/nativeBridge/picker/
src/utils/nativeBridge/push/
```

当前优先收敛能力：

- 微信生态。
- 支付。
- 剪贴板。
- 扫码。
- 版本更新。
- 权限。
- 相册 / 文件选择。
- 分享。
- 推送。
- 第三方登录。

红线：

- 页面和通用 hooks 不直接写平台专属 API。
- adapter 不泄漏平台原始参数到业务层。
- adapter 必须提供不可用兜底。
- 鸿蒙逻辑不写进 `APP-PLUS`。

## 11. 分页和刷新

分页优先复用：

```text
src/hooks/useZPaging.ts
```

或按 `docs/guide/03-hooks.md` 中分页收敛方向选择现有 hook。新增分页前先查：

- `useZPaging`
- `usePaginatedFetch`
- `useScroll`

分页必须处理：

- 首次加载。
- 下拉刷新。
- 上拉加载。
- 防重复请求。
- empty。
- error。
- no more。
- 平台滚动差异。

## 12. 上传、支付、分享、扫码

这些能力都属于高风险或多端差异能力。

要求：

- 页面不直接写平台分支。
- 优先通过 hook / service / nativeBridge。
- 输出平台风险。
- 输出验证端。
- 涉及支付、订单、钱包必须人工 Review。

项目相关入口：

```text
src/hooks/usePay.ts
src/hooks/useUpload.ts
src/hooks/useScanQrCode.ts
src/hooks/useAppParams.ts
src/services/wxSdkService.ts
src/services/shareService.ts
src/utils/nativeBridge/
```

## 13. UI 与组件

UI 规则详见 `.agents/skills/ui-style-skill/SKILL.md`。

UniApp 侧必须注意：

- 导航栏优先使用 `up-navbar`。
- `<image>` 不使用 SVG。
- 小程序和 App 原生组件层级风险。
- 小程序页面/组件模板里使用的本地组件必须能被编译器静态识别：推荐 `import Xxx from '@/path/Xxx.vue'`；从 barrel 文件导入时，构建后必须核对对应页面 JSON 的 `usingComponents`。
- schema/低代码渲染器这类运行时组合组件必须使用静态 import + 静态 `v-if` 分支，并保留真实根节点；禁止 `<component :is>`。
- safe-area。
- rich-text / webview / canvas 多端差异。

## 14. 输出格式

当任务涉及 UniApp 页面或多端能力时，输出：

```md
## UniApp Scope

## Page / Package Ownership

## Route / Config Impact

## Lifecycle Design

## Hooks / Services / NativeBridge

## Platform Risks

## High Risk Areas

## Tests / Validation

## Human Review Focus
```

## 15. Review Checklist

```text
[ ] 是否判断主包 / 分包归属
[ ] 是否误改 src/pages.json / src/manifest.json
[ ] 是否需要修改 pages.config.ts / manifest.config.ts
[ ] 是否使用 UniApp 页面生命周期
[ ] 是否误用 Vue Router
[ ] tabBar 是否使用 switchTab
[ ] 是否直接使用 wx.* / my.* / tt.* / plus.* / window.* / document.*
[ ] 平台能力是否收敛到 nativeBridge / service
[ ] 是否区分 APP-PLUS 与 APP-HARMONY
[ ] 是否说明支付宝 / 抖音 / 鸿蒙风险
[ ] 是否处理 loading / empty / error / refresh / pagination
[ ] 小程序模板组件是否直接 import `.vue`，或已核对页面 JSON `usingComponents`
[ ] 是否避免 `<component :is>` / render 动态组件用于小程序页面
[ ] 是否需要真机验证
```

## 16. 禁止事项

- 禁止手改生成文件：`src/pages.json`、`src/manifest.json`、`src/types/`、`env/.env.project`。
- 禁止把普通 Vue Router 写法用于 UniApp 页面跳转。
- 禁止页面直接调用 `uni.request`。
- 禁止页面散落平台专属 API。
- 禁止继续把后台管理类页面塞进 Mine。
- 禁止跨分包引用私有资源。
- 禁止忽略鸿蒙、支付宝、抖音薄弱端。
- 禁止对登录、支付、订单、钱包、权限做未经说明的大改。
- 禁止在小程序关键页面依赖 barrel export 自动注册模板组件而不检查 `usingComponents`。


