# Android 多市场提审知识库

> **校验日期**: 2026-08-12
> **官方源**: [华为 AG](https://developer.huawei.com/consumer/cn/agconnect/) / [小米开放平台](https://dev.mi.com/) / [OPPO 开放平台](https://open.oppomobile.com/) / [vivo 开放平台](https://dev.vivo.com.cn/) / [应用宝](https://open.tencent.com/) / [Google Play](https://play.google.com/console)
> ⚠️ 各市场规则独立且会变，超 3 个月须核对官方源。

---

## 1. 资质清单

| 资质 | 说明 | 项目对应 |
|------|------|---------|
| 各市场开发者账号 | 华为/小米/OPPO/vivo/应用宝分别注册 + 企业认证 | 外部 |
| **软件著作权** | 国内市场强制（华为/小米/应用宝） | 外部申请（软著登记） |
| 包名（Application ID） | 唯一，一经上架不可改 | `app.distribute.android.packageName` |
| 签名证书 | Release keystore（MD5/SHA1 各市场备案） | HBuilderX 打包证书 |
| 应用图标/截图 | 各市场规格（含 feature graphic） | `config/projects/{name}/assets/app-icons/` |
| 隐私政策 URL | 可访问，含收集信息说明 | `agreement.privacyPolicyUrl` |
| SDK 清单 | 各市场要求声明第三方 SDK | 从 `app.distribute.sdkConfigs` 派生 |

## 2. 多市场差异

| 市场 | 特殊要求 |
|------|---------|
| **华为 AppGallery** | 软著强制；启动广告需「广告」标识；隐私政策须含 SDK 清单 |
| **小米** | 软著强制；权限说明严格；「小米合规检测」工具 |
| **OPPO** | 软著强制；权限滥用严查；隐私政策模板校验 |
| **vivo** | 软著强制；功能与描述一致性核查 |
| **应用宝（腾讯）** | 软著强制；社交/直播类目需额外资质 |
| **Google Play（海外）** | 无软著要求；`targetSdkVersion` 门槛（每年提升）；数据安全表（Data Safety）强制；隐私政策 URL 强制 |

## 3. 拋审高发项

| 类别 | 拒审原因 | 规避策略 |
|------|---------|---------|
| **权限滥用** | 申请与功能无关的权限（如读取通讯录/短信） | 只申请业务必需权限；权限说明贴合用途 |
| **功能不符** | 实际功能与描述/类目不符 | 描述与功能一致；类目准确 |
| **隐私政策缺失/不合规** | 无隐私政策 / 政策不含 SDK 清单 / 收集项与实际不符 | `privacy-doc-skill` 生成完整政策；SDK 清单派生 |
| **启动广告违规** | 无关闭按钮 / 倒计时超 3s / 诱导点击 | 广告显著关闭按钮；倒计时 ≤ 3s（详见 `references/ad-compliance.md`） |
| **自启动/关联唤醒** | 后台自启动 / 与其他 App 互相唤醒（工信部严查） | 排查 manifest 的开机/网络变化监听；移除非必要 |
| **重复应用** | 同主体多包同质化 | 多租户各 App 须有实质差异（主题/功能/内容） |
| **存在测试残留** | 测试环境域名/账号/Toast 残留 | 确保生产构建（`--mode production`）；grep 测试标记 |
| **未适配 Android 高版本** | `targetSdkVersion` 过低（Google Play 每年提升） | 跟进 Google Play targetSdk 门槛 |

## 4. androidPrivacy.json（App 启动隐私弹窗）

uni-app App 端（app-plus）首次启动合规弹窗，**用户同意前不收集信息**（工信部要求）。

### 4.1 机制

- `src/androidPrivacy.json` 配置弹窗文案 + 协议链接。
- 用户点「同意」后进入 App；「不同意」退出。
- `disagreeMode.support=false` 表示不同意不可使用。

### 4.2 项目实现

| 资产 | 位置 |
|------|------|
| 模板 | `config/templates/androidPrivacy.json`（占位 URL） |
| 生成脚本 | `scripts/generate-android-privacy.ts`（读 `agreement` 配置替换 URL） |
| 产物 | `src/androidPrivacy.json`（gitignore，构建生成） |

### 4.3 ⚠️ 合规要点

- 弹窗文案须明确收集信息类型（设备标识/操作日志等），不能仅说「了解详细信息」。
- 协议 URL 须可访问，且与隐私政策内容一致。
- `backToExit: true` 防止用户绕过（不同意直接退出）。

### 4.4 App 端运行时隐私闸门（AppPrivacyGate，与 androidPrivacy.json 配合）

Android 启动合规是**双层**：原生层 `androidPrivacy.json`（启动弹窗，§4.1-4.3）+ Vue 层 `AppPrivacyGate`（运行时同意闸门）。

| 层 | 资产 | 作用 | Android 状态 |
|----|------|------|-------------|
| 原生启动弹窗 | `src/androidPrivacy.json`（`generate-android-privacy.ts` 生成） | 首次启动原生层同意 | ✅ 已启用 |
| 运行时闸门 | `src/components/AppPrivacyGate/index.vue`（store `appPrivacy.isAgreed` 驱动） | 同意前拦截剪贴板等个人信息收集；协议版本变更重弹；拒绝 `exitApp` | ⚠️ 待扩展（当前仅 `#ifdef APP-HARMONY` 挂载，见组件注释） |

> **审查要点**：Android 提审若被市场要求「运行时也须同意闸门」，需将 `AppPrivacyGate` 挂载条件从 `APP-HARMONY` 扩展为 `APP-PLUS || APP-HARMONY`，并同步剪贴板守卫。鸿蒙已启用此闸门（见 `platform-harmony.md §3.1`）。

## 5. 隐私合规深度

### 5.1 权限说明（AndroidManifest）

uni-app manifest 的 `app-plus.distribute.android.permissions` 声明权限。审查：
- 每个权限有对应业务消费点（参考 iOS `privacyDescription` 范式，逐条标注用途）。
- 移除未使用的敏感权限（READ_CONTACTS / READ_SMS / READ_PHONE_STATE 等）。

### 5.2 与隐私文档对齐

`privacy-doc-skill` 生成的隐私政策「信息收集项」+「SDK 清单」须与：
- AndroidManifest 权限声明
- 实际集成的第三方 SDK（`sdkConfigs`）

三方一致。`app-review-skill` 审查时核对。

## 6. 项目相关资产

| 资产 | 位置 |
|------|------|
| 包名 / schemes | `app.distribute.android` |
| 签名证书 | HBuilderX 打包配置（非仓库） |
| androidPrivacy 生成 | `scripts/generate-android-privacy.ts` |
| 图标 | `config/projects/{name}/assets/app-icons/`（`pnpm sync:assets` 同步） |
| 构建命令 | `pnpm build:project <项目> app prod` |

## 7. 提交流程

1. 软著登记（国内市场前置，约 30 工作日）。
2. 各市场分别创建应用 + 上传 APK/AAB。
3. 签名一致性：各市场备案的签名指纹（MD5/SHA1）与打包证书一致。
4. 包名一经上架不可改，确认 `packageName` 后再首次提交。
5. 驳回按各市场「审核意见」整改（不同市场意见可能不同，分别处理）。
