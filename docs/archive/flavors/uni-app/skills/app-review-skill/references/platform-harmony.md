# 鸿蒙（HarmonyOS NEXT）提审知识库

> **校验日期**: 2026-08-12
> **官方源**: [华为 AppGallery Connect](https://developer.huawei.com/consumer/cn/agconnect/) / [HarmonyOS 应用开发](https://developer.huawei.com/consumer/cn/harmonyos/) / [应用审核指南](https://developer.huawei.com/consumer/cn/agconnect/doc/guides)
> ⚠️ **项目鸿蒙适配中**（根 AGENTS.md 标注 app-harmony 适配中），尚未进入正式提审阶段。本 reference 内容以官方源为准，遇到分歧以华为最新文档判定。

---

## 1. 资质清单

| 资质 | 说明 | 项目对应 |
|------|------|---------|
| 华为开发者账号 | 实名认证（个人/企业） | 外部 |
| AppGallery Connect 应用 | 创建 HarmonyOS 应用 | 外部 |
| bundleName | 应用唯一标识（反向域名） | `appHarmony.distribute.bundleName` |
| 签名证书 + Profile | HarmonyOS 专属（非 Android 证书） | HBuilderX 本地维护（`signingConfigs`，含加密密码不入仓库） |
| 鸿蒙启动图标/启动屏 | `startWindowIcon` / `startWindowBackground` | `appHarmony.distribute.icons` / `splashScreens` |
| 模块能力（modules） | 声明使用的系统能力 | `appHarmony.distribute.modules` |

## 2. 审核要点（参考华为指南 + 项目适配经验）

| 要点 | 说明 | 规避 |
|------|------|------|
| **APP-HARMONY 条件编译** | 鸿蒙禁 `plus.*` 改 `uni.*`；原生差异须 `#ifdef APP-HARMONY` 隔离 | 排查遗留 `plus.*`；见根 AGENTS.md「鸿蒙适配」 |
| **插件 harmony 字段** | 第三方插件须在 `package.json` 声明 `harmony` 支持字段 | 集成前查插件 harmony 支持；无则评估替代 |
| **module.json5 权限** | 权限须声明 + 合理使用 | `scripts/sync-harmony-module-json.ts` 同步 metadata |
| **图片资源禁 SVG** | `<image>` 标签不支持 SVG | 用 PNG/WebP；iconfont 走字体（见 memory `iconfont-integration`） |
| **华为登录 client_id** | module.json5 metadata 须配 client_id | `sync-harmony-module-json` 按 `modules['uni-oauth'].huawei.client_id` 同步 |
| **启动屏白屏/方向** | 启动期 WebView 不稳定 | 参考 iOS `UIRequiresFullScreen` 思路（若鸿蒙有等价） |

## 3. 隐私合规（参考华为隐私规范）

> 鸿蒙隐私规范对齐 Android/通用标准，以下为通用要点，具体以华为最新文档为准。

- 隐私政策可访问 URL（`agreement.privacyPolicyUrl`）。
- 权限逐项说明用途（module.json5 的 `requestPermissions`）。
- 第三方 SDK 清单（从 `appHarmony.distribute.modules` + `sdkConfigs.baidu` 派生）。
- 数据收集与隐私政策声明一致。

### 3.1 首次启动隐私同意闸门（AppPrivacyGate）

鸿蒙无 Android 的 `androidPrivacy.json` 原生机制，改用 Vue 层运行时闸门 `src/components/AppPrivacyGate/index.vue`：

- **挂载**：`#ifdef APP-HARMONY`（App.ku.vue 根挂载）。
- **机制**：store `appPrivacy.isAgreed` 驱动显隐——首次启动/协议版本变更时弹窗，同意后持久化不再弹；拒绝 `exitApp`（鸿蒙 `terminateSelf`）。
- **守卫**：同意前拦截剪贴板读取等个人信息收集（剪贴板守卫消费 `isAgreed`，对应邀请码识别场景）。
- **合规**：对齐华为应用市场「用户同意前不收集信息」要求。

> **审查要点**：闸门文案须明确收集类型（剪贴板/设备标识等），协议链接可访问且与隐私政策一致。Android 扩展此闸门见 `platform-android.md §4.4`。

## 4. 项目鸿蒙适配现状（2026-08-12）

| 能力 | 状态 |
|------|------|
| 配置化（bundleName/icons/modules/sdkConfigs） | ✅ `config/types.ts` `AppHarmonyDistributeConfig` 全字段配置源驱动 |
| module.json5 同步 | ✅ `scripts/sync-harmony-module-json.ts`（client_id + scheme） |
| 华为登录 | ✅ `loginByHuaweiApp`（memory `auth-login-three-platform-architecture`） |
| 微信分享/登录 | ✅ `modules['uni-share']` / `uni-oauth.weixin` |
| 百度地图 | ✅ `sdkConfigs.baidu.ak`（鸿蒙 AK 独立；实际集成靠 ohpm + module.json5 metadata） |
| 字体加载 | ✅ `fontService.ts` `loadFontFace`（memory `harmony-loadfontface-onlaunch-trap`） |
| 构建链路 | ✅ `pnpm build:project <项目> harmony prod` → HBuilderX 打包（CLI 不 spawn） |

## 5. ⚠️ 待办（项目尚未到提审）

- 正式提审前需补：华为签名证书正式版（当前 HBuilderX 本地维护）。
- 启动屏/图标正式版（当前 assets 占位）。
- HarmonyOS NEXT 真机全链路验证（交人工，对齐 memory `no-dev-debug`）。
- 鸿蒙隐私合规深度审查（提审前用本 Skill + 官方最新文档）。

## 6. 项目相关资产

| 资产 | 位置 |
|------|------|
| 鸿蒙配置 | `appHarmony` 段（各项目 `config/projects/{name}/app.ts`） |
| module.json5 同步 | `scripts/sync-harmony-module-json.ts` |
| 构建预处理 | `scripts/utils/run-project.ts` `runHarmonyPreprocess` |
| 构建命令 | `pnpm build:project <项目> harmony prod` |
| 跨项目切换清理 | `runHarmonyPreprocess` `cleanHarmonyStaleApps`（memory 见 scripts changelog） |
