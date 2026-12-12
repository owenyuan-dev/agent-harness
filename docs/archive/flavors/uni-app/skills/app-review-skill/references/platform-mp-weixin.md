# 微信小程序提审知识库

> **校验日期**: 2026-08-12
> **官方源**: [小程序运营规范](https://developers.weixin.qq.com/miniprogram/product/) / [审核常见被拒](https://developers.weixin.qq.com/community/develop/doc) / [用户隐私保护指引](https://developers.weixin.qq.com/miniprogram/dev/framework/user-privacy/)
> ⚠️ 规则会变，超 3 个月须核对官方源。

---

## 1. 资质清单

| 资质 | 说明 | 项目对应 |
|------|------|---------|
| 小程序账号 | 主体认证（企业/个体工商户） | 外部 |
| AppID | 小程序唯一标识 | `environments.{env}.wxAppId` |
| 服务类目 | 与功能匹配（直播电商需对应类目 + 资质） | 外部后台配置 |
| 服务器域名 | request/socket/upload/download/合法域名 | 须与 `apiBaseUrl` 等一致，后台配置 |
| **用户隐私保护指引** | 2023-09-15 起强制：声明收集信息 + 隐私接口 | 后台「设置-服务内容声明-用户隐私保护指引」 |
| 业务域名（web-view） | H5 页面若 web-view 引入须配置业务域名 | `agreement` URL 若 web-view 打开须配 |

## 2. 拒审高发项

| 类别 | 拒审原因 | 规避策略 |
|------|---------|---------|
| **类目不符** | 选了与功能不匹配的类目（如「工具」实际做电商） | 类目与实际功能一致；直播电商选对应类目并提交资质 |
| **虚拟支付** | iOS 端虚拟商品走微信支付（违反 3.6） | iOS 端虚拟商品隐藏支付入口或走苹果 IAP；实物商品不受限 |
| **诱导行为** | 诱导分享/下载/关注才能用功能 | 去除「分享后解锁」等强制诱导 |
| **内容安全（UGC）** | 用户产生内容无安全审核 + 无举报入口 | 接入 `security.msgSecCheck`/`imgSecCheck`；UGC 页加举报入口 |
| **隐私接口未声明** | 用了 chooseMedia/chooseImage/saveImageToPhotosAlbum/scanCode 等隐私接口但隐私指引未声明 | 见 §3（errno 112 踩坑） |
| **审核模式暴露** | 提审包含敏感入口（直播/短剧/娱乐）但未裁 | `--review` 裁 `pages.review`（见 §4） |
| **功能不完整** | 页面空白/接口报错/测试数据残留 | 真机走查核心链路 |
| **诱导登录** | 强制登录才能用基础功能 | 首页/浏览类功能免登录可看 |

## 3. 隐私保护指引（2023-09-15 强制）

### 3.1 机制

- 后台「用户隐私保护指引」声明收集的信息类型 + 对应隐私接口。
- 用户首次调用隐私接口前必须同意指引，否则接口 **直接 fail**（无回调）。
- `wx.onNeedPrivacyAuthorization` 可自定义授权弹窗（替代微信默认弹窗）。

### 3.2 项目实现

| 能力 | 位置 |
|------|------|
| 隐私授权监听（被动模式） | `src/utils/wxPrivacy.ts` `setupWxPrivacyListener` |
| 自定义授权弹窗 | `PrivacyPopup` 组件（原生 `<button open-type="agreePrivacyAuthorization">`） |
| 主动查询授权（剪贴板等静默失败接口） | `wxPrivacy.ts` `checkAndRequestPrivacy` |
| manifest 开关 | `mp-weixin __usePrivacyCheck__: true` |
| 代开发配置隐私指引（第三方服务商） | 微信服务端 [`setprivacysetting`](https://developers.weixin.qq.com/doc/oplatform/openApi/miniprogram-management/privacy-management/api_setprivacysetting.html) 接口（**不可前端调用**） |

### 3.3 ⚠️ 踩坑：errno 112

`saveImageToPhotosAlbum` 等 fail，errMsg 含 `api scope is not declared in the privacy agreement` + errno 112 = **后台隐私指引未声明该接口，非代码 bug**。

> 详见 memory `mp-privacy-errno-112`：代码侧三件套已就绪（manifest `__usePrivacyCheck__` + wxPrivacy + PrivacyPopup），errno 112 只能去小程序后台声明接口解决，**别改弹窗代码**。

诊断 errMsg 区分三种隐私 fail：
- `errno 112` → 后台漏声明
- `permission is not authorized` → 用户未同意
- `auth deny` → 用户拒绝授权

## 4. 审核模式（--review）

项目已实现双开关（memory `review-mode-unified`）：

| 开关 | 作用 | 适用 |
|------|------|------|
| `VITE_REVIEW_EXCLUDE` | 构建期裁 `pages.review` 的 excludePages/excludeTabBar/excludeSubPackages | 仅小程序 |
| `VITE_REVIEW_MODE` | 运行时 `isReviewMode()` 藏敏感入口 | app/鸿蒙/H5 |

用法：`pnpm build:project <项目> mp prod --review`。

审查时核对：
- `config/projects/{name}/index.ts` 的 `pages.review` 裁剪是否充分（entertainment/short-play 等审核高危页是否排除）。
- ⚠️ <LIVE_MODULE> 分包不可裁（含 IM SDK，裁了崩）。
- `--review` 产物 `reviewMode:!1`（false，仅裁页面不触发 isReviewMode）。

## 5. 包体与性能

- 主包 < 2MB（硬限）；总包 < 20MB（建议）。
- 分包异步加载；主包瘦身见 memory `mp-main-package-slimming`。
- 提交前 `pnpm build:{project}:mp` 检查产物体积。

## 6. 提交流程

- 真机预览（开发者工具不能完全模拟）。
- 体验版完整测试。
- 提交审核（7 个工作日内），驳回后按修改建议整改。
- 版本号：`app.versionName` / `versionCode`（小程序后台可独立设版本）。
- 合法域名提前在后台配置（`apiBaseUrl` / `httpUrlPrefix` / 协议域名）。
