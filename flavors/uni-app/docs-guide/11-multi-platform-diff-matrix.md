# 11 · 多端能力差异与回归矩阵

> 优先级：P1  
> 目标：[04 多端适配](./04-multi-platform-adapter.md) 的实操姊妹篇。给团队一份"发布某端前要验证什么"的速查矩阵，覆盖登录/支付/分享/扫码/存储等核心能力的各端差异，重点补强支付宝/抖音覆盖薄弱的盲区。  
> 与 04 分工：04 管"adapter 收敛方法论"，11 管"各端差异速查 + 发布回归矩阵"。

---

## 1. 目标平台与覆盖现状

本项目目标 6 端：H5、微信小程序、App(Android/iOS)、鸿蒙、支付宝小程序、抖音小程序。

条件编译实测分布（业务代码，排除第三方 `uni_modules`）：

| 平台 | 标识 | 条件编译处数 | 覆盖评估 |
|------|------|:---:|------|
| App Android/iOS | `APP-PLUS` | 145 | ✅ 主力 |
| 鸿蒙 | `APP-HARMONY` | 86 | ✅ 重点适配 |
| H5 | `H5` | 61 | ✅ 充分 |
| 微信小程序 | `MP-WEIXIN` | 53 | ✅ 小程序主端 |
| 支付宝小程序 | `MP-ALIPAY` | 10 | ⚠️ 薄弱 |
| 抖音小程序 | `MP-TOUTIAO` | 7 | ⚠️ 薄弱 |

> 支付宝 + 抖音合计仅 17 处，远低于微信。这两端发布前必须做专项回归（见 §6.1）。

---

## 2. 登录

| 端 | 主方式 | 关键 API | 注意 |
|----|--------|---------|------|
| 微信小程序 | wx.login → code 换 session | `uni.login({provider:'weixin'})` | code 5 分钟有效，后端即时换 |
| 支付宝 | my.getAuthCode | `uni.login({provider:'alipay'})` | auth_code 换 token，scope 差异 |
| 抖音 | tt.login → code | `uni.login({provider:'toutiao'})` | 需后台配置 |
| App | 各厂商 OAuth（微信/QQ/苹果） | plus.oauth 或原生 SDK | iOS 必须支持 Sign in with Apple（审核） |
| H5 | 微信网页授权 / 账号密码 | OAuth2 跳转 | 公众号 vs 开放平台 AppId 不同 |
| 鸿蒙 | 华为账号 | APP-HARMONY 专属 | 不假设 plus.* 可用 |

项目实现：`services/authService.ts` + `hooks/useAuth.ts`，收敛建议 `nativeBridge/auth/`（见 [04 §4](./04-multi-platform-adapter.md)）。

> 第三方授权登录的平台差异收敛到 `src/utils/nativeBridge/auth/`（阶段 1 骨架 + 阶段 2 散落点隔离已完成，adapter 不强制落地；详见 [04 §5.1 收敛映射表](./04-multi-platform-adapter.md)）。本子域仅封装授权 code 获取，登录态/token 管理仍在 services 层。

---

## 3. 支付

项目多通道：YEEPAY / WECHAT / ALIPAY（见 [06 §1](./06-http-and-store.md)）。

| 端 | 微信支付 | 支付宝 | 注意 |
|----|---------|--------|------|
| 微信小程序 | wx.requestPayment | — | 仅微信支付 |
| 支付宝 | — | my.tradePay | 仅支付宝 |
| 抖音 | tt.requestPayment | tt.requestPayment | 视开通通道 |
| App | plus.payment + 厂商 SDK（tt-wechat-pro） | 同 | iOS 虚拟商品走 IAP（审核） |
| H5 | JSAPI / H5 支付 | 网页支付 | 需配置支付域名授权目录 |
| 鸿蒙 | 华为 Pay / 微信 | — | 鸿蒙支付能力有限 |

> App 端微信 SDK 走 `services/wxSdkService.ts`（tt-wechat-pro UTS 插件）。支付是高风险链路，回归必须真机走完整流程（见源项目「13 质量门禁」关键链路显式 reportError）。

---

## 4. 分享

| 端 | 方式 | 注意 |
|----|------|------|
| 微信小程序 | onShareAppMessage / button open-type=share | 需配分享图，朋友圈独立 onShareTimeline |
| 支付宝 | onShareAppMessage | 能力弱于微信 |
| 抖音 | 视频/图文分享 | 平台特性强 |
| App | plus.share（微信/QQ/微博 SDK） | 需各 SDK 配置 |
| H5 | 无原生分享 | 微信 JS-SDK 分享或复制链接兜底 |
| 鸿蒙 | 系统分享 | — |

项目：`services/shareService.ts`（含口令码解析），收敛 `nativeBridge/share/`。

> 分享平台差异收敛到 `src/utils/nativeBridge/share/`（阶段 1 骨架 + 阶段 2 散落点隔离已完成）。口令码解析属业务逻辑，保留在 services 层。

---

## 5. 其他核心能力

| 能力 | 微信 | 支付宝 | 抖音 | App | H5 | 鸿蒙 |
|------|:---:|:---:|:---:|:---:|:---:|:---:|
| 扫码 | uni.scanCode | 同 | 同 | plus.barcode | ❌ 需 web 库 | 系统 |
| 剪贴板 | setClipboardData | 同 | 同 | 原生 | navigator.clipboard | 系统 |
| 本地存储 | uni.setStorage | 同 | 同 | plus.storage | localStorage | 系统 |
| 相册选择 | chooseImage | 同 | 同 | plus.gallery | input file | 系统 |
| 推送 | 订阅消息 | 模板消息 | 订阅 | TPNS/个推 | ❌ | 鸿蒙缺口 |
| 定位 | getLocation | 同 | 同 | plus.geolocation | geolocation | 系统 |

> ❌ 表示该端无原生能力，需降级或替代；推送鸿蒙侧需补实现（见 [04 §5](./04-multi-platform-adapter.md)）。

---

## 6. 发布回归矩阵

每端发布前必验项（MR 验证清单的来源，见源项目「12 Git 工作流」§5.2）：

| 验证项 | H5 | 微信 | 支付宝 | 抖音 | App | 鸿蒙 |
|--------|:---:|:---:|:---:|:---:|:---:|:---:|
| 登录/登出 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 支付完整流程 | ✅ | ✅ | ✅ | ✅ | ✅ | ◐ |
| 分享 | ◐ | ✅ | ✅ | ✅ | ✅ | ◐ |
| 扫码 | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| 列表/分页 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 图片上传 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 直播间 | ✅ | ✅ | ◐ | ◐ | ✅ | ◐ |
| 包体检查 | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| 首屏性能 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

> ✅ 必验 / ◐ 视能力验证 / — 不适用。

### 6.1 支付宝/抖音专项（薄弱端）

这两端条件编译覆盖少，发布前额外必做：

- 全量页面冒烟（不只核心链路），重点排查 `#ifdef MP-WEIXIN` 是否漏了支付宝/抖音分支。
- 登录、支付、分享三件套真机走通。
- 检查微信专属 API（`wx.*`）是否泄漏未走 `uni.*`。
- 组件兼容：rich-text、webview、canvas 在支付宝/抖音行为可能不同。

### 6.2 鸿蒙专项

- 确认无 `plus.*` 残留（见 [04 §5 平台 API 违规点](./04-multi-platform-adapter.md)）。
- 热更新走 `uni-harmony-hot-update` 插件，验证 WGT 全量/增量。
- 推送降级：腾讯云推送鸿蒙缺口，确认降级路径。
- `<image>` 无 SVG。

---

## 7. 组件与样式兼容注意

| 项 | 说明 |
|----|------|
| SVG | 各端支持不一，**统一禁用**（见 [04 红线](./04-multi-platform-adapter.md)） |
| `position: sticky` | nvue 不支持，小程序部分场景失效 |
| `100vh` 叠层 | 优先 Flex |
| rich-text | 各端节点支持差异，复杂富文本用 quill 解析 utils |
| webview 嵌套 | 各端差异大，协议页走 WebView 分包 |
| 字体图标 | iconfont 跨端，PNG 兜底 |

---

## 8. 红线

- 不假设"微信能跑支付宝就能跑"，薄弱端必须专项回归。
- 不在业务代码直接写 `wx.*`/`my.*`/`tt.*`，统一 `uni.*` 或 adapter。
- 不发布未填满回归矩阵的端。
- 不遗漏 iOS 审核（Apple 登录、IAP 虚拟商品）。
- 不忽视鸿蒙 `plus.*` 残留。
