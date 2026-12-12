# 代码层合规检查（文档 vs 代码一致性）

> **校验日期**: 2026-08-13
> 代码实现的合规审查（**非文档**）。依据网信办《互联网应用程序个人信息收集使用规定》(2026-01) + 各市场自检指南。
> 这是 privacy-doc-skill 生成文档后的「代码是否与文档一致」审查层。

---

## 1. 五大检查维度

### 1.1 声明一致性（代码收集行为 = 隐私政策声明）

**违规**：代码实际收集 ≠ 隐私政策声明（多收集 / 少声明 / SDK 未声明）。

**审查方法**（grep 项目个人信息收集 API，对照隐私政策 collectionScopes）：

| 信息类 | API |
|--------|-----|
| 位置 | `uni.getLocation` / `uni.chooseLocation` / `uni.openLocation` |
| 用户信息 | `uni.getUserProfile` / `uni.getUserInfo` |
| 设备 | `uni.getSystemInfo` / `uni.getDeviceInfo` / `plus.getDeviceInfo` |
| 相机/相册 | `uni.chooseImage` / `uni.chooseMedia` / `uni.saveImageToPhotosAlbum` |
| 剪切板 | `uni.getClipboardData` / `uni.setClipboardData` |
| 通讯录 | `uni.addPhoneContact` / `uni.makePhoneCall`（拨号） |
| 文件 | `uni.chooseFile` / `uni.downloadFile` |

**对照基线**：`privacyDoc.collectionScopes` + `privacy-policy.md` 收集项 + Info.plist `privacyDescription` + androidPrivacy.json。任一 API 调用须有对应声明（不能多收集）。

#### 项目实际 SDK 清单（审查基准，2026-08-13 实证）

| SDK | 来源 | 是否收集个人信息 | 须进隐私双清单 |
|-----|------|----------------|---------------|
| 腾讯云 IM (TIM/TUIKit) | `@tencentcloud/chat-uikit-uniapp ^2.5.5` | 是（账号/设备/消息） | ✅ 必须 |
| 腾讯直播 roomkit/<LIVE_CORE> | `@tencentcloud/roomkit-web-vue3 ^5.1.2` + 本地 <LIVE_CORE>-core | 是（设备/网络） | ✅ 必须 |
| **Aegis 前端监控** | `aegis-uniapp-sdk ^0.2.0` | 是（设备标识/日志/自定义事件） | ✅ 必须（**易漏**） |
| 百度地图 | HBuilderX 原生模块 Maps/Geolocation | 是（位置/设备） | ✅ 必须 |
| 微信开放平台 | uni_module `tt-wechat-pro` | 是（账号/设备） | ✅ 必须 |
| 微信商户转账 | uni_module `uni-requestMerchantTransfer` | 否（支付通道） | 按需 |
| 腾讯云 Push | `useTencentCloudPush` | 是（设备标识） | ⚠️ 模块缺失待回归，接入时补 |
| SQLite | uni_module `laoqianjunzi-sqlite` + APP_MODULES | 否（本地持久化） | 否 |
| crypto-es | `crypto-es ^3.1.3` | 否（本地签名计算） | 否 |
| **— 框架 SDK 组（HBuilderX 云打包固定注入，2026-08-13 补录）—** | | | |
| uni-app DCloud 运行时 | HBuilderX 打包注入 | 是（设备标识/崩溃日志） | ✅ 必须 |
| weexSDK | HBuilderX 打包注入 | 是（设备信息） | ✅ 必须 |
| fresco / glide | HBuilderX 打包注入（Android 图片库） | 是（设备标识） | ✅ 必须 |
| gif-drawable | HBuilderX 打包注入 | 否（GIF 解码） | 按需 |
| fastjson | HBuilderX 打包注入 | 否（JSON 解析） | 否 |
| 移动安全联盟 OAID | HBuilderX 打包注入 | 是（设备标识 OAID） | ✅ 必须 |
| **— 鸿蒙 SDK 组（HarmonyOS NEXT，2026-08-13 补录）—** | | | |
| 华为账号登录 | `appHarmony.modules.uni-oauth.huawei` | 是（账号/设备） | ✅ 必须 |
| 百度地图鸿蒙 | `appHarmony.sdkConfigs.baidu` | 是（位置/设备） | ✅ 必须 |
| 鸿蒙微信分享/登录 | `appHarmony.modules.uni-share` / `uni-oauth.weixin` | 是（账号/设备） | ✅ 必须 |

> ✅ **附录二已完整（2026-08-13 核查纠正）**：经验证 <PROJECT_A>/<PROJECT_B>/<PROJECT_C> 三项目 `privacy-policy` 附录二均已含完整 15 项 SDK（框架 7 + 应用 5 + 鸿蒙 3，含 `<MONITORING_SDK>`/`<PAYMENT_SDK>`/华为/鸿蒙微信，`.md` 与 `.html` 一致）。memory 与本表早期「仅列 4」指**已废弃的独立 `third-party-sharing-list.md`**（2026-08-13 并入附录后删除）。本表补全框架/鸿蒙组 + `placeholder-spec §2` 派生源扩展，用于**防止未来重新生成时漏报**（非修复当前漏报）。审查核对：收集个人信息的 SDK 必须全列入双清单（漏报 = 164 号文第 2 类违规「未明示收集」）。

#### 项目实际隐私 API 调用基线（审查基准，2026-08-13 grep `src/`，排除 uni_modules）

| API 类 | 业务调用 | 审查结论 |
|--------|---------|---------|
| 定位（getLocation/chooseLocation/openLocation） | **0** | 不应声明主动定位收集；定位权限系 SDK 集成层需要（见 §1.6） |
| 用户信息（getUserProfile/getUserInfo） | **0** | 不声明用户信息收集 |
| 录音（startRecord/getRecorderManager） | **0** | 麦克风权限系 IM 语音/Record 模块集成层需要（见 §1.6） |
| 设备信息（getSystemInfo 系） | **50+**（布局计算为主） | 须声明设备信息收集（设备标识/屏幕尺寸） |
| 相机/相册（chooseImage/chooseMedia/saveImageToPhotosAlbum） | 8 文件 | 须声明相册/相机 |
| 剪贴板（getClipboardData/setClipboardData） | 5 业务文件（邀请码识别） | 须声明剪贴板（鸿蒙已声明 `READ_PASTEBOARD`） |
| 电话（makePhoneCall） | 4 处 | 拨号不收集信息，但须说明用途 |
| 文件（chooseFile/downloadFile/uploadFile） | 极少（1-2 业务） | 按需 |

> 审查时对照此**项目基线**（非通用表）。**敏感 API 业务零调用**是本项目特征，权限声明须配合「SDK 集成层必需」解释（§1.6）。

### 1.2 SDK 初始化时机（用户同意后才收集）

**违规**：用户同意隐私政策前，SDK 已初始化/收集。

**审查方法**：
- 检查 IM SDK（腾讯 TIM）/ 微信 SDK / 第三方 SDK 的 init 时机：**应在用户同意隐私政策后**。
- 项目核查点：`App.vue` onLaunch 的隐私同意流程 → 同意后才 `imService.login()`（参考 `wxPrivacy.ts` 流程）。

### 1.3 权限申请时机（对应功能场景）

**违规**：首次启动即申请 / 非功能场景申请 / 一次性申请多个权限。

**审查方法**：
- grep 权限申请（`uni.authorize` / `permissionInterceptor` 调用），检查触发点对应功能场景（如 `getLocation` 须在用户点「附近门店」时，**非启动时**）。
- Android `androidPrivacy.json`：首次启动弹窗同意后才进入（项目已实现 `generate-android-privacy.ts`）。

### 1.4 强制授权（非必要不能强制）

**违规**：不同意隐私政策即拒绝服务 / 强制同意非必要权限。

**审查方法**：
- 检查拒绝隐私政策后的路径：应可浏览基础功能（首页/商品/商城），仅功能页要求单独授权。
- `disagreeMode.support=false`（androidPrivacy.json）= 不同意退出 App（合规，基础服务门槛）；但功能页应单独授权，不一票否决。

### 1.5 最小必要（收集范围 = 功能需要）

**违规**：收集超出功能需要 / 高频持续收集。

**审查方法**：
- 评估每个收集项 vs 功能必要性（非直播 App 不需麦克风；非导航 App 不需持续定位）。
- 持续收集（定位/心跳）频率是否最小必要。

### 1.6 声明权限 vs 业务零调用（SDK 集成层必需场景）

**风险**：iOS 声明 `NSLocationWhenInUseUsageDescription` / `NSMicrophoneUsageDescription`、Android 声明 `ACCESS_FINE_LOCATION` / `RECORD_AUDIO`，但业务代码**零调用**对应 API——审核可能问「为何申请不用」。

**项目现状**（2026-08-13 实证）：定位/用户信息/录音三类敏感 API 业务零调用，权限声明仅因 SDK 集成层需要：

- 定位权限 ← 百度地图 SDK 模块（Maps/Geolocation）集成层。
- 麦克风权限 ← IM 语音消息 / Record 模块集成层。

**审查方法**：

- 核实权限声明对应的 SDK 集成层是否真实需要（grep SDK 初始化 + 查 `APP_MODULES`）。
- 准备「SDK 集成层必需」解释材料（市场审核问询时回复）。
- 评估能否裁剪：SDK 模块实际未启用对应能力则移除权限声明（降最小必要）。
- iOS `privacyDescription` 文案须说明「由 XX SDK 用于 YY」，非套话（参考 `config/projects/<PROJECT_A>/app.ts` 注释范式）。

### 1.7 Android 敏感权限核查（2026-08-13 实证）

权限源 `config/app-constants.ts` `ANDROID_PERMISSIONS`（三项目共用）。逐项 grep 业务调用点 + 技术必要性核查：

| 权限 | 业务调用 | 处置 | 依据 |
|------|---------|------|------|
| `READ_LOGS` | ❌ 无 | ✅ **已移除**（2026-08-13） | 普通应用需系统签名才能读，实际读不到；工信部通报高发项 |
| `MOUNT_UNMOUNT_FILESYSTEMS` | ❌ 无 | ✅ **已移除**（2026-08-13） | 普通应用无此能力（需系统签名） |
| `CALL_PHONE` | ✅ 5 处（`makePhoneCall` 客服/门店/商城拨号） | 保留 | 客服联系功能必需 |
| `READ_PHONE_STATE` | Aegis 监控设备识别 | 保留 + 双清单声明用途 | SDK 可能用 |
| `RECORD_AUDIO` | ❌ 业务零调用（Message 分包已裁） | 保留 | Record 模块声明 + SDK 集成层（同 §1.6） |
| `WRITE_EXTERNAL_STORAGE` | `saveImageToPhotosAlbum` 等 | 保留 | 相册保存功能 |
| `WRITE_SETTINGS` | ❌ 无 | 🟡 待真机验证后移除 | 无修改系统设置功能；推送 SDK 已移除（TPNS 空转） |
| `SYSTEM_ALERT_WINDOW` | ❌ 无（App 内 UI 悬浮非系统悬浮窗） | 🟡 待真机验证后移除 | 无系统悬浮窗功能 |

> ⚠️ `WRITE_SETTINGS` / `SYSTEM_ALERT_WINDOW` 虽 grep 无业务调用，但移除须**真机验证登录/支付/直播/分享全链路**无 SDK 异常后方可删（对齐 memory `no-dev-debug`，交人工验证）。

## 2. 项目代码合规现状（2026-08-13）

| 检查项 | 项目实现 | 状态 |
|--------|---------|------|
| 隐私接口运行时授权 | `src/utils/wxPrivacy.ts` + PrivacyPopup（onNeedPrivacyAuthorization） | ✅ 已实现 |
| 隐私同意流程 | App.vue + androidPrivacy.json（首次弹窗） | ✅ |
| 权限申请触发点 | `permissionInterceptor.ts`（功能时拦截，非启动时） | ✅ 已实现 |
| 收集项 vs collectionScopes | <PROJECT_A> 13 项 collectionScopes 覆盖实际 API | ✅ 已对齐 |
| IM SDK 初始化时机 | 待核实（须确认在隐私同意后 init） | ⚠️ 需 code review |
| 声明一致性（全量 API grep） | 待审计（privacy-doc 生成项 vs 实际 API 调用） | ⚠️ 需周期审计 |

## 3. 审查产出格式

```md
## Code Compliance Report

### 声明一致性
- API 调用清单（grep 结果）vs 隐私政策 collectionScopes → ✅ 一致 / ❌ 多收集 X 项 / ⚠️ 少声明 X 项

### SDK 初始化时机
- 各 SDK init 时序 vs 隐私同意 → ✅ 同意后 / ❌ 同意前

### 权限申请时机
- 权限触发点 vs 功能场景 → ✅ 场景对应 / ❌ 启动时申请

### 强制授权
- 拒绝路径可用性 → ✅ 基础功能可用 / ❌ 一票否决

### 最小必要
- 收集项必要性评估

### Human Review Focus
```

## 4. 法规与自检源

- 网信办《互联网应用程序个人信息收集使用规定》(2026-01)：https://www.cac.gov.cn/2026-01/10/c_1769603446094128.htm
- 荣耀 App 隐私自检指南：https://developer.honor.com/cn/doc/guides/101581
- 小米 APP 隐私安全自查：https://dev.mi.com/xiaomihyperos/documentation/detail?pId=1281
- OPPO 个人信息保护合规指引：https://open.oppomobile.com/new/developmentDoc/info?id=11106
- 164 号文 6 类违规（见 `compliance-basis.md` §3）
