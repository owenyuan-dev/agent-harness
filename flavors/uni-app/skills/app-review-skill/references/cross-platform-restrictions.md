# 平台技术硬限制（审核规则）

> **校验日期**: 2026-08-13
> 各平台**技术硬限制**（独立于资质/隐私文档）。规则会变，核对官方源。

---

## 1. iOS（App Store）

### 1.1 Sign in with Apple（Guideline 4.8）⚠️ 规则有争议，以实际审核为准

Apple 4.8 条款要求：若 App 使用第三方/社交登录设置或验证用户**主要账户**，须提供具备同等隐私保护的其他登录方式（典型即 Sign in with Apple）。2024-01-25 有媒体（掘金）称「放宽/不再强制」，但 Apple 官方对 4.8 的更新是**编辑澄清「主要账户」场景**，并未取消该要求。

| 来源 | 说法 | 可信度 |
|------|------|--------|
| Apple 官方 4.8（现行） | 使用第三方登录设置主要账户 → 须提供 Sign in with Apple 等等效登录 | 官方权威 |
| 掘金 2024-01-25 | 称「不再强制第三方登录必须接 Apple 登录」 | 媒体解读，与官方措辞不一致 |
| 2024-2025 实测案例（知识星球/CSDN/博客园） | 使用微信/QQ 登录仍被审核要求补 Apple 登录，未安装客户端亦被拒 | 实测仍高频被拒 |

> ⚠️ **风险提示**：本项目 `<PROJECT_A>` 用微信登录（`loginByWeixinApp`），**不能假设已豁免**。若被拒要求补 Apple 登录，须准备接入方案。「是否构成主要账户」由审核员判定，存在不确定性。

**若需接入**：Apple 开发者后台开 Sign In with Apple 服务 + 微信开放平台「多端身份管理」配置（Bundle ID/Team ID/Key ID/Private Key）；并处理「未安装微信客户端时回退 Apple 登录」（历史被拒高发点）。

**源**：
- App Store 审核指南 4.8：https://developer.apple.com/cn/app-store/review/guidelines/
- Apple 审核指南更新通知（4.8 编辑澄清）：https://developer.apple.com/cn/news/?id=7j1f99yf
- 掘金「不再强制」解读（与官方措辞存在出入）：https://juejin.cn/post/7329699704094736395

### 1.2 IAP 内购（Guideline 3.1.1）

- **虚拟商品/服务**（数字内容/订阅/解锁功能/会员/虚拟币）**必须走 IAP**，禁第三方支付（含 Apple Pay）。
- **抽佣 15-30%**（小型开发者计划 15%）。
- **禁止引导外部支付**（跳出 App / 文案提示 / 客服引导均算违规）。
- **实物商品**可第三方支付（微信/支付宝）。
- **项目适用**：`<PROJECT_A>` 实物电商可微信支付 ✅；若新增虚拟会员/币须 IAP（当前无虚拟商品）。

### 1.3 ATT 隐私框架（Guideline 5.1.1(iv)，iOS 14.5+）

- 使用 IDFA 须通过 ATT（AppTrackingTransparency）弹窗征得明确同意。
- 不接入则无法读 IDFA（影响广告归因/个性化推荐）。
- **项目适用**：`app.distribute.ios.idfa=false`，不涉及 ✅。

### 1.4 隐私清单 PrivacyInfo.xcprivacy（2024 春起强制）

四字段：NSPrivacyTracking / NSPrivacyTrackingDomains / NSPrivacyCollectedDataTypes / NSPrivacyAccessedAPITypes。
**项目待接入**（follow-up，iOS 提审前必补）。

## 2. 微信小程序

### 2.1 虚拟支付 ⚠️ 2026-04-01 全终端强制

- **2026-04-01 起**微信小程序虚拟交易**全终端（iOS/安卓/鸿蒙/Windows）必须走官方「虚拟支付」**接口 + 专用商户号，禁普通支付/外链跳转（微信 2026-02-27 公告《小程序虚拟支付业务管理规范更新》）。
- 虚拟商品（课程/知识付费/会员/游戏道具/代币）适用；**实物商品不受约束**，可走普通支付。
- **项目适用**：`<PROJECT_A>` 实物电商用普通支付，不涉及 ✅；**若新增虚拟商品（会员/虚拟币/付费课程）必须接入虚拟支付**。

**源**：
- 微信虚拟支付文档：https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/virtual-payment.html
- 移动支付网「4月1日全终端接入」：https://www.mpaypass.com.cn/news/202603/02164733.html
- 掘金/迅课合规解读：https://juejin.cn/post/7635259516817571891

### 2.2 类目与真人直播
- 真人直播需对应类目 + 资质（秀场需网络文化经营许可，电商直播不需要，见 `business-qualifications.md`）。

### 2.3 隐私接口（详见 `platform-mp-weixin.md`）
- `onNeedPrivacyAuthorization` + PrivacyPopup（项目已实现）。

## 3. Android（各市场）

### 3.1 后台自启动 / 关联唤醒（工信部严查）
- **禁止**：开机自启动 / 网络变化监听 / 与其他 App 互相唤醒。
- 审查：检查 manifest 的 `BOOT_COMPLETED` / `NETWORK_CHANGE` 监听，移除非必要。

### 3.2 权限说明（每权限对应业务消费点）
- 参考iOS `privacyDescription` 范式，逐条标注用途（示例项目 `app.ts:67-82` 范本）。
- 移除未用敏感权限（`READ_CONTACTS` / `READ_SMS` / `READ_PHONE_STATE` 等）。

### 3.3 androidPrivacy.json
- 首次启动合规弹窗（项目已实现 `generate-android-privacy.ts`）。

## 4. 鸿蒙（HarmonyOS NEXT）
- `APP-HARMONY` 条件编译（禁 `plus.*` 用 `uni.*`）。
- 第三方插件须 `package.json` 声明 `harmony` 字段。
- module.json5 权限 + 华为 client_id。
- 项目适配中（详见 `platform-harmony.md`）。

## 5. 审查对照（项目，2026-08-13）

| 限制 | 项目状态 |
|------|---------|
| Sign in with Apple（iOS） | ⚠️ 争议项（见 §1.1）：用微信登录不能假设豁免，被拒须补接入方案 |
| IAP（iOS） | ✅ 实物电商用微信支付合规；无虚拟商品 |
| ATT（iOS） | ✅ idfa=false 不涉及 |
| PrivacyInfo.xcprivacy（iOS） | ⚠️ 待接入（iOS 提审前） |
| 虚拟支付（微信） | ✅ 当前实物电商不涉及；若加虚拟商品须接入 |
| 后台自启动（Android） | ⚠️ 待审计 manifest 监听 |
| 权限说明（Android） | ✅ <PROJECT_A> app.ts 范本 |

## 6. 源
- App Store 审核指南：https://developer.apple.com/cn/app-store/review/guidelines/
- Sign in with Apple 2024 变化：https://juejin.cn/post/7329699704094736395
- Apple Sign in with Apple HIG：https://developer.apple.com/cn/design/human-interface-guidelines/sign-in-with-apple
- 微信虚拟支付 2026-04-01：https://www.csweigou.com/article/3389.html
- 微信虚拟支付文档：https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/virtual-payment.html
