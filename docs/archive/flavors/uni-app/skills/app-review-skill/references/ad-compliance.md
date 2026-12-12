# 广告合规（横切）

> **校验日期**: 2026-08-13
> 适用：App 内广告（开屏/激励/插屏/信息流）的提审合规。本项目当前仅**开屏广告**（`src/components/SplashAd/`）。
> ⚠️ 规则会变，超 6 个月须核对各市场官方源。

---

## 1. 法规与平台规则

| 依据 | 核心要求 |
|------|---------|
| 《广告法》 | 禁绝对化用语（「最/第一/国家级」）/ 虚假宣传 / 未审批医疗·金融·教育广告 |
| iOS ATT（Guideline 5.1.1(iv)，iOS 14.5+） | 跨 App 跟踪须 ATT 弹窗征得同意（用 IDFA） |
| PrivacyInfo.xcprivacy `NSPrivacyTracking` | 广告 SDK 跨 App 跟踪声明 |
| 各 Android 市场（华为/小米/OPPO/vivo） | 开屏广告**显著关闭 + 倒计时 ≤3s + 不诱导误点** |
| 微信流量主 | 小程序广告需开通流量主 + 遵守广告组件规范 |

## 2. 审查维度

### 2.1 开屏广告（本项目相关）

- **倒计时 ≤3s**（小米/OPPO 等市场硬要求，超时高发拒审）。
- **立即可关闭**：华为明确「不得需要倒计时结束才能关闭广告」——一进开屏即须有显著关闭按钮，不等倒计时跑完。
- 显著关闭按钮，不诱导误点（关闭区不与大点击区重叠）；禁止虚假关闭按钮。
- 点「关闭」必须真关闭，不跳转、不弹第二条广告。

### 2.2 ATT / 跟踪（iOS）

- 用 IDFA 做广告归因/个性化推荐 → 须 ATT 弹窗。
- 广告 SDK 须在 PrivacyInfo.xcprivacy 声明 `NSPrivacyTracking` + 跟踪域名。

### 2.3 广告内容合规（《广告法》）

- 文案无绝对化用语 / 虚假承诺。
- 医疗/金融/教育/招商类广告须对应资质。

## 3. 项目现状（2026-08-13 实证）

| 维度 | 现状 | 状态 |
|------|------|------|
| 开屏广告 | `src/components/SplashAd/`（`App.vue` `fetchSplashAd` / `App.ku.vue` 挂载），数据来自 `api/advertising.ts` 后端 | ✅ 已实现 |
| 开屏倒计时 | `globalSplashAdCountdown` 上限 clamp **3s**（`SplashAd/state.ts` `MAX_SPLASH_AD_SECONDS`），后端 `showSeconds` 超 3s 强制收敛 | ✅ 已修复（2026-08-13） |
| 开屏关闭 | 跳过按钮**始终可立即关闭**（不再受 `isSkip` 限制），点击即关，满足华为「立即可关闭」 | ✅ 已修复（2026-08-13） |
| 广告标识 | 左上角「广告」角标（`SplashAd/index.vue` `.ad-label`） | ✅ 已修复（2026-08-13） |
| 激励/插屏/信息流广告 | 未接入（grep 仅开屏） | — 当前不涉及 |
| iOS ATT / IDFA | `app.distribute.ios.idfa=false` | ✅ 当前不涉及（接入广告归因时须开 ATT） |
| 微信流量主 | 未开通（小程序无广告组件） | — |

> ✅ **关键合规风险已修复（2026-08-13）**：原开屏广告默认倒计时 5s 超 3s 红线。已通过前端 clamp（`MAX_SPLASH_AD_SECONDS=3`）+ 跳过按钮始终可关闭 + 广告角标三项修复。**提审前仍建议后端 `advertising` 接口 `showSeconds` 配置 ≤3**（前端 clamp 为兜底防御，避免后端配错）；并真机走查关闭按钮显著、不诱导误点。

## 4. 提审准备

- 开屏倒计时核实 ≤3s（后端 `advertising` 接口 `showSeconds` 字段）。
- 关闭按钮真机走查（显著、不误点）。
- 若未来接入激励/插屏/信息流广告：iOS 开 ATT + PrivacyInfo `NSPrivacyTracking`；广告 SDK 进隐私双清单（见 `code-compliance-check.md` SDK 清单基准）。

## 5. 源

- App Store 审核指南 5.1.1：https://developer.apple.com/cn/app-store/review/guidelines/
- 微信小程序 `<ad>` 广告组件：https://developers.weixin.qq.com/miniprogram/dev/component/ad.html
- 微信流量主广告组件（开通门槛 UV>500 / 规范）：https://ad.weixin.qq.com/docs/49
- 华为应用审核指南「5. 应用广告」（立即可关闭）：https://developer.huawei.com/consumer/cn/doc/App/50104-05
- 华为上架检测 FAQ（广告关闭按钮）：https://developer.huawei.com/consumer/cn/forum/topic/0203201777673996240
