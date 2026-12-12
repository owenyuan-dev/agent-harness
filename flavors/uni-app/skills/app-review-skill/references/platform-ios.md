# iOS App Store 提审知识库

> **校验日期**: 2026-08-12
> **官方源**: [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) / [App Store Connect](https://appstoreconnect.apple.com) / [Privacy details](https://developer.apple.com/app-store/app-privacy-details/)
> ⚠️ 规则会变，超 3 个月须核对官方源。AI 不得代填真实资质字段。

---

## 1. 资质清单

| 资质 | 说明 | 项目对应 |
|------|------|---------|
| Apple Developer 账号 | 个人/公司（公司需 D-U-N-S 编码） | 外部申请，非仓库资产 |
| 分发证书 + Provisioning Profile | Distribution Certificate + Provisioning | HBuilderX 打包时配置 |
| App ID（Bundle Identifier） | 唯一标识 | `app.distribute` 段（manifest 合并） |
| App Store Connect 记录 | App 元数据（名称/描述/截图/分类） | 外部 |
| **隐私清单 PrivacyInfo.xcprivacy** | 2024-05-01 起强制；缺失发 ITMS-91053 **警告**（非立即拒，本项目历史已验证能过审——第三方 UTS 插件自带 xcprivacy 部分覆盖 Required Reason API）。优先级 **P1（警告级）**，不阻塞上架 | ✅ 宿主模板已就绪 `config/templates/PrivacyInfo.xcprivacy`（NSPrivacyCollectedDataTypeName 等均为 Apple 官方有效常量），待拷入 iOS 工程根 |
| 隐私权限描述 | Info.plist 的 `NSXxxUsageDescription` | `app.distribute.ios.privacyDescription` |

## 2. 拒审高发项（App Store Guidelines）

| 条款 | 拒审原因 | 规避策略 |
|------|---------|---------|
| **2.1 App Completeness** | 崩溃/白屏/核心链路不可用/测试账号未提供 | 真机全链路验证；首次提审在审核备注提供测试账号 |
| **2.3 Accurate Metadata** | 截图/描述与实际不符；名称含违规词 | 截图取真实页面；描述对齐功能 |
| **2.4.5 / iPad** | 未适配 iPad（分屏/方向） | `config/templates/Info.plist` 已声明 `UIRequiresFullScreen=true` + iPad 方向（修 2.1(a) 白屏，见模板注释 2026-08-06） |
| **4.3 Spam/重复应用** | 与其他 App 高度同质化（多租户项目高风险） | 各租户 App 视觉/功能/内容差异化（主题色/包名/截图区分） |
| **4.2 Minimum Functionality** | 功能过于简单/WebView 套壳无原生价值 | 确保有原生功能（直播/IM/支付等，非纯 H5 包装） |
| **5.1.1 / 5.1.2 隐私** | 数据收集未声明 / 描述空泛 / ATT 缺失 | 见 §3 隐私合规 |
| **3.1.1 IAP** | 虚拟商品未走 Apple 内购 | 实物商品可走第三方支付；虚拟（会员/币）必须 IAP。本项目直播电商实物为主 |
| **5.2 知识产权** | 含第三方商标/版权素材未授权 | 图标/字体/SDK 许可证齐备 |

## 3. 隐私合规深度

### 3.1 Info.plist 隐私权限描述（`privacyDescription`）

**核心原则**：每条 `NSXxxUsageDescription` 必须贴合实际业务消费点，**拒绝套话**。范本见 `config/projects/<PROJECT_A>/app.ts:67-82`（相机/麦克风/相册/定位逐条标注消费点）。

| 权限键 | 项目消费点（须逐一核查） |
|--------|------------------------|
| `NSCameraUsageDescription` | 扫码核销/邀请码/商品直播二维码/拍照上传 |
| `NSMicrophoneUsageDescription` | 语音消息（若有 IM 语音）；SDK 集成层声明也须保留描述 |
| `NSPhotoLibraryUsageDescription` | 选图上传 + 海报保存到相册 |
| `NSLocationWhenInUseUsageDescription` | 附近门店/城市商品（核查是否有 uni.getLocation 调用） |
| `NSUserTrackingUsageDescription` | iOS 14.5+ ATT（若用 IDFA；本项目 `app.distribute.ios.idfa=false`） |

### 3.2 隐私清单 PrivacyInfo.xcprivacy（2024 春起强制）

四字段：
- `NSPrivacyTracking`（是否跨 App 跟踪）
- `NSPrivacyTrackingDomains`（跟踪域名）
- `NSPrivacyCollectedDataTypes`（收集的数据类型 + 用途）
- `NSPrivacyAccessedAPITypes`（所需 API 理由，如 UserDefaults/文件时间戳等）

> ✅ **宿主模板已创建（2026-08-13）**：`config/templates/PrivacyInfo.xcprivacy`（`NSPrivacyTracking=false` 适配 idfa=false + 8 类收集数据对齐 collectionScopes + UserDefaults `CA92.1` reason）。文件头注释含法务核实项 + 接入步骤。
>
> **接入位置**（生效步骤，交原生/HBuilderX）：iOS 宿主工程根目录（与 Info.plist 同级）。HBuilderX 离线打包→Xcode「Add Files」勾选 target；云打包是否支持宿主 xcprivacy 注入须核对 DCloud 最新文档。第三方 UTS 插件（tt-wechat-pro / laoqianjunzi-sqlite / uni-requestMerchantTransfer）自带 xcprivacy 由 Xcode 自动合并，无需重复声明。
>
> ⚠️ **纠正旧判定**：归档 plan「主工程无需（Apple 2024 针对 SDK）」不准确——2024-05-01 起 App 用了 Required Reason API（如 UserDefaults，uni.setStorage 底层必用）**必须**声明 reasons，缺失会被拒。第三方 SDK 各自声明 ≠ 宿主豁免。
>
> **法务核实**：`NSPrivacyCollectedDataTypes` 须与 App Store Connect「App 隐私详情」+ 隐私政策「信息收集项」三方一致。

### 3.3 与隐私文档的关系

`privacy-doc-skill` 生成的隐私政策 HTML 内容须与 Info.plist `privacyDescription` + PrivacyInfo.xcprivacy 声明**三方一致**。审查时核对：政策「信息收集项」章节 ↔ Info.plist 权限 ↔ xcprivacy 数据类型。

## 4. 提交流程要点

- TestFlight 内测验证（必须先过 TestFlight 再提交审核）。
- 审核备注：提供测试账号 + 特殊功能说明（如直播需说明直播场景）。
- 版本号：`app.versionName` / `versionCode` 与 App Store Connect 一致。
- 驳回后可申诉（Resolution Center），不要重复提交相同版本。

## 5. 项目相关资产

| 资产 | 位置 |
|------|------|
| Info.plist 模板（微信 appid + iPad 适配） | `config/templates/Info.plist` |
| Info.plist 生成脚本 | `scripts/generate-info-plist.ts`（⚠️ `--mode` 默认 production，见 memory `wx-open-appid-multi-env`） |
| iOS 隐私描述配置 | `app.distribute.ios.privacyDescription`（各项目 `config/projects/{name}/app.ts`） |
| UniversalLink / 关联域 | `app.distribute.ios.capabilities.entitlements` |
