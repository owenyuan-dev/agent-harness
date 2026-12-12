# 占位符规范（Placeholder Spec）

> 隐私文档模板占位符清单与 ProjectConfig 字段映射的单一事实源。
> `privacy-doc-skill` 生成时按本表逐项替换；`scripts/check-privacy-docs.mjs` 按本表检测残留。

## 1. 占位符映射表

| 占位符 | ProjectConfig 来源 | 降级策略（未配置时） |
|--------|---------------------|----------------------|
| `{{appName}}` | `app.name` | 必填，无降级 |
| `{{company}}` | `privacyDoc.company` | 降级 `app.name` + ⚠️ 告警（须法务核实全称） |
| `{{contactEmail}}` | `privacyDoc.contactEmail` | 降级显示 `{{contactPhone}}` + ⚠️ 告警 |
| `{{contactPhone}}` | `service.phone` | 留空 + ⚠️ 告警 |
| `{{icpNumber}}` | `privacyDoc.icpNumber` | 留占位「待填 ICP」+ ⚠️ 告警 |
| `{{registeredOffice}}` | `privacyDoc.registeredOffice` | 留占位「待填地址」+ ⚠️ 告警 |
| `{{privacyPolicyUrl}}` | `agreement.privacyPolicyUrl` 或 `baseUrl+privacyPath` | 见 AgreementConfig 优先级 |
| `{{userAgreementUrl}}` | `agreement.userAgreementUrl` 或 `baseUrl+userPath` | 见 AgreementConfig 优先级 |
| `{{domain}}` | `agreement.baseUrl` 提取主域 | 降级从 `apiBaseUrl` 提取 |
| `{{packageName}}` | `app.distribute.android.packageName` | 仅 Android 相关章节使用，无则略 |
| `{{bundleName}}` | `appHarmony.distribute.bundleName` | 仅鸿蒙相关章节使用，无则略 |
| `{{collectionItems}}` | `collection-items.md` 按 `privacyDoc.collectionScopes` 裁剪 | 未配 scopes = 全量保留 |
| `{{sdkList}}` | 从 `sdkConfigs` + `modules` **派生**（见 §2） | 无 SDK 时显示「本应用未集成第三方 SDK」 |
| `{{versionDate}}` | 生成时注入（bash `date`） | — |
| `{{updateDate}}` | 同 `{{versionDate}}` | — |

> **双清单渲染形态**：`{{collectionItems}}` / `{{sdkList}}` 在**隐私政策**中渲染为段落（`**账号信息**：当您注册...`），在**双清单**（collected-info-list / third-party-sharing-list）中渲染为**表格行**（`| 账号信息 | 注册登录 | 注册时 | 否 |`）。**同一数据源（collectionScopes + sdkConfigs），两种渲染形态**——生成时按目标模板输出对应格式，保证隐私政策与双清单声明一致（DRY）。

## 2. `{{sdkList}}` 派生规则

**不手列**（DRY），从配置派生：

```text
sdkConfigs.oauth.weixin       → 微信开放平台 SDK（登录/分享）
sdkConfigs.share.weixin       → 微信分享 SDK（与 oauth 同源，去重）
sdkConfigs.geolocation.baidu  → 百度地图定位 SDK
sdkConfigs.maps.baidu         → 百度地图 SDK（与 geolocation 同源，去重）
appHarmony.modules.uni-share.weixin   → 鸿蒙微信分享
appHarmony.modules.uni-oauth.huawei   → 华为登录
appHarmony.modules.uni-oauth.weixin   → 鸿蒙微信登录
appHarmony.sdkConfigs.baidu    → 鸿蒙百度地图
subPackagePlugins liveRoomPlugin → 直播组件插件（仅小程序）
# —— 以上原派生源（sdkConfigs + modules）。以下补充派生源（2026-08-13 补全，原仅上述源致 Aegis/tt-wechat-pro 漏报）——
environments.{mode}.aegisId              → 腾讯 Aegis 前端监控（aegisId 非空才列，**易漏**）
package.json @tencentcloud/chat-uikit-uniapp → 腾讯云 IM SDK
package.json @tencentcloud/roomkit-web-vue3  → 腾讯直播 roomkit/<LIVE_CORE>
uni_modules/tt-wechat-pro                → 微信支付 UTS 插件（oauth 已覆盖登录分享，此处补支付能力）
uni_modules/uni-requestMerchantTransfer  → 微信商户转账 UTS 插件（<PAYMENT_PROVIDER>通道，按需列）
```

**框架 SDK 基准**（HBuilderX 云打包固定注入，不从项目配置派生，须按基准列入双清单）：uni-app DCloud 运行时 / weexSDK / fresco / glide / gif-drawable / fastjson / 移动安全联盟 OAID。完整基准表见 `app-review-skill/references/code-compliance-check.md`「项目实际 SDK 清单」（单一事实源：框架 + 应用 + 鸿蒙三组）。

派生后去重（同 SDK 跨平台只列一条，注明多端）。每条 SDK 卡片字段：

| 字段 | 内容 |
|------|------|
| 名称 | 微信开放平台 SDK / 百度地图 SDK / 腾讯云 IM SDK / 华为登录 SDK / ... |
| 提供商 | 腾讯 / 百度 / 华为 / ... |
| 用途 | 登录分享 / 定位导航 / 即时通讯 / ... |
| 收集信息 | 设备标识 / 位置 / 账号信息 / ... |
| 隐私政策链接 | 官方链接；缺失标 ⚠️ 待补 |

> ⚠️ 腾讯云 IM SDK（TUIKit）虽在 `subPackages/Message/TUIKit`，属第三方 SDK，须列入清单。<PAYMENT_PROVIDER>（yeepay）属支付通道，按需列。

## 3. `{{collectionItems}}` 裁剪协议

`collection-items.md` 每个信息收集片段用标注：

```md
<!-- @scope: camera @required: true -->
**相机**：用于扫码核销、识别二维码、拍照上传。
<!-- /@scope: camera -->
```

裁剪规则：
- `@required: true` 的片段**始终保留**（项目核心功能必需，如账号/设备/日志）。
- `@required: false` 的片段仅当 `privacyDoc.collectionScopes` 显式含该 scope 时保留。
- `privacyDoc.collectionScopes` 未配置 → **仅保留 @required: true**（不默认全量）+ 生成时告警提示显式配置。

> ⚠️ **不默认全量的原因**：全量会"声明收集但实际不收集"（虚报，如 idfa 对 `ios.idfa=false` 的项目），与漏报同样是合规违规（App Store 5.1 / 各市场隐私规则）。项目须显式声明实际收集项，不依赖默认猜测。

## 4. 占位符语法约定

- 格式：`{{camelCaseName}}`，双花括号 + 驼峰。
- 嵌套：不支持（占位符值内不得含其他占位符）。
- 大小写：敏感，`{{appName}}` ≠ `{{appname}}`。
- 空格：`{{ appName }}` 视为 `{{appName}}`（生成时 trim，但模板内建议不留空格）。

## 5. 检测脚本对齐

`scripts/check-privacy-docs.mjs` 按本表：
1. 扫产物残留 `{{xxx}}`（除 `{{versionDate}}` 注入时机外不应残留）。
2. 校验 `{{privacyPolicyUrl}}` / `{{userAgreementUrl}}` 替换值与 `agreement` 配置一致。
3. 校验 `{{sdkList}}` 派生结果与 `sdkConfigs` + `modules` 对齐（无遗漏/虚报）。
