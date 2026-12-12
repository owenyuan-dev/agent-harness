# 提审前自检 Checklist（DoD）

> **校验日期**: 2026-08-13
> 提审前**可勾选的就绪度清单**。配合各 reference（platform-* / 横切）使用——勾选项对应 reference 的审查要点。
> AI 辅助核查代码/配置项；法务/真机项标 `[人工]`。`⚠️` 为本项目当前已知缺口（2026-08-13），提审前必须处理。

---

## 1. 通用（全平台必备）

### 1.1 资质

- [ ] 营业执照（公司全称与协议落款一致，`privacyDoc.company` 核实）
- [ ] ICP 备案号已填（`privacyDoc.icpNumber`，非占位「待填」）⚠️ 本项目当前全占位
- [ ] 软件著作权登记（国内市场强制：华为/小米/应用宝）
- [ ] 行业资质（电商直播：食品经营许可等按品类）→ `business-qualifications.md`
- [ ] 主体一致性（资质主体 = 开发者主体，多数市场不接受第三方授权）

### 1.2 隐私文档

- [ ] 隐私政策 + 用户协议已生成（`privacy-doc-skill` 产物 `local/privacy-docs/{project}/`）⚠️ 仅 <PROJECT_A> 有
- [ ] 双清单（已收集信息 + 第三方共享）已生成 ⚠️ 仅 <PROJECT_A> 有
- [ ] `agreement.privacyPolicyUrl` / `userAgreementUrl` 线上可访问
- [ ] `collectionScopes` 显式声明（非默认全量，避虚报）
- [ ] SDK 清单与实际集成一致（对照 `code-compliance-check.md` SDK 基准，补 Aegis 等）⚠️ 当前漏报
- [ ] `pnpm check:privacy` 通过（占位残留/URL/法务字段）

### 1.3 构建

- [ ] production 环境构建（`--mode production`）
- [ ] 版本号 `versionName` / `versionCode` 已更
- [ ] 测试残留清理（grep 测试域名/账号/Toast/`console.log`）

## 2. 微信小程序专项

- [ ] 后台「用户隐私保护指引」声明所有隐私接口（errno 112 排查 → memory `mp-privacy-errno-112`）
- [ ] 服务器域名 / 业务域名已配（`apiBaseUrl` / `httpUrlPrefix` / `agreement`）
- [ ] 服务类目与功能匹配（直播电商选对应类目 + 资质）
- [ ] `--review` 审核包裁剪充分（entertainment / short-play 排除；<LIVE_MODULE> 不裁）
- [ ] 主包 < 2MB（`pnpm build:{project}:mp` 检查产物）
- [ ] UGC 举报入口齐全 → `content-safety.md`
- [ ] [人工] 真机预览 + 体验版全链路

## 3. iOS 专项

- [ ] `Info.plist` 隐私描述贴合业务（`NSXxxUsageDescription` 非套话，见 `<PROJECT_A>/app.ts` 范式）
- [ ] `PrivacyInfo.xcprivacy` 宿主清单接入（✅ 模板已创建 `config/templates/PrivacyInfo.xcprivacy` 2026-08-13；⏳ 待 HBuilderX 离线打包拷入 iOS 工程根生效，见 `platform-ios.md §3.2`）
- [ ] 截图 / 描述与实际一致
- [ ] 测试账号备好（审核备注提供）
- [ ] 权限声明 vs 实际调用解释材料（Location/Mic 业务零调用，SDK 集成层必需 → `code-compliance-check.md §1.6`）
- [ ] [人工] TestFlight 内测验证

## 4. Android 专项

- [ ] `androidPrivacy.json` 生成（`generate-android-privacy.ts`）+ 文案含收集类型
- [ ] 包名 `packageName` 确认（一经上架不可改）
- [ ] 签名证书 MD5/SHA1 各市场备案
- [ ] 权限审查（移除 `READ_CONTACTS` / `READ_SMS` 等未用敏感权限）
- [ ] 后台自启动 / 关联唤醒排查（`BOOT_COMPLETED` / `NETWORK_CHANGE` 监听）
- [ ] 开屏广告 ≤3s **且立即可关闭**（华为：不等倒计时）→ `ad-compliance.md` ⚠️ 当前默认 5s
- [ ] [人工] 各市场分别上传 APK/AAB + 真机

## 5. 鸿蒙专项（项目适配中）

- [ ] `module.json5` 权限 + `client_id` 同步（`sync-harmony-module-json.ts`）
- [ ] `APP-HARMONY` 条件编译无遗留 `plus.*`
- [ ] 第三方插件 `package.json` 的 `harmony` 字段核查
- [ ] `AppPrivacyGate` 闸门文案合规 → `platform-harmony.md §3.1`
- [ ] [人工] HarmonyOS NEXT 真机全链路

## 6. 横切合规

- [ ] 内容安全：UGC 场景有审核 + 举报 → `content-safety.md`
- [ ] 未成年人保护：评估是否需青少年模式 / 防沉迷 → `minor-protection.md` ⚠️ 当前无机制
- [ ] 广告合规：开屏 ≤3s + 立即可关闭 + 广告法 → `ad-compliance.md`
- [ ] 送检：各市场官方自检 + 必要时第三方 → `compliance-tools-and-testing.md`
- [ ] 工信部 / 网信办通报自查（近 3 月未涉同类问题）

---

> 完成所有勾选 + ⚠️ 缺口处理后，方可提审。任一 ⚠️ 未解决 = 高拒审风险。
