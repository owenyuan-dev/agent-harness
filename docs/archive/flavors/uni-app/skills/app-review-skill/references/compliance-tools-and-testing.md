# 上架前自检工具与检测机构（横切）

> **校验日期**: 2026-08-13
> 适用：提审前合规自检 + 第三方送检。各市场均有官方检测，违规面临通报/下架。
> ⚠️ 检测机构与服务会变，核对各官方平台最新。

---

## 1. 各应用市场官方自检（免费，嵌入上架流程）

| 市场 | 自检工具 | 入口 |
|------|---------|------|
| 华为 AppGallery | 开发后自检（上传 APK 自动扫描，输出自检报告） | https://developer.huawei.com/consumer/cn/doc/Security-Guides/prereleasecheck-0000001050174352 |
| 小米 | APP 隐私合规检测（上架/更新免费提供） | https://dev.mi.com/xiaomihyperos/app-distribute/app-privacy-service |
| OPPO | 隐私安全检测服务（管理中心） | https://open.oppomobile.com/documentation/page/info?id=12127 |
| vivo | 应用安全检测平台（隐私合规/安全扫描）+ 云测 | https://developers.vivo.com/product/d/appSecurity |
| 应用宝（腾讯） | 最早跟进工信部合规检测，上架强制 | https://open.tencent.com/ |
| 微信小程序 | 「合规体检」+ 隐私接口检测 | mp 后台 |

## 2. 第三方检测机构（付费，深度检测）

依据 GB/T 35273 / 164 号文 / 认定方法 / 自评估指南，自动化检测 + 专家人工，输出合规报告。

| 机构 | 特点 |
|------|------|
| 网易易盾 / 顶象 / 梆梆安全 / 爱加密 | 主流 App 隐私合规检测平台 |
| 360 天御 / 个推合规检测 / Testin 云测 / 安恒信息 | 检测 + 安全加固 |

> 9 大平台横向对比见博客园《2025 主流 App 隐私合规评估工具》：https://www.cnblogs.com/worktile/articles/19199196

## 3. 监管通报查询（提审前查近 3 月，避免同类问题）

- **工信部**侵害用户权益 App 通报（月度，工信部官网）。
- **网信办** App 个人信息收集使用问题通报（如 2026-04 第 33 款）：https://www.cac.gov.cn/2026-04/27/c_1779028107561553.htm
- **公安部**计算机信息系统安全产品质量监督检验中心违法 App 检测通报。
- 提审前自查：自家 App 是否上榜 / 是否涉通报同类问题（超范围收集/SDK 嵌套采集/无注销等）。

## 4. 送检流程

1. **自检**：官方市场检测工具 + 对照 `code-compliance-check.md` 五维度自评估。
2. **修复**：按检测报告整改（权限/SDK 时机/声明一致性/最小必要）。
3. **深度检测**（必要时）：第三方机构出具报告。
4. **提交审核**：携带检测报告/合规说明应对市场问询。

## 5. 源

- 腾讯云《按各大应用市场审核标准检测》：https://developer.cloud.tencent.com/article/2722618
- 百度《移动应用平台年度隐私安全报告》：https://privacy.baidu.com/resourceCenter/whiteBook?id=2
- 顶象《应用隐私合规检测服务》：https://www.dingxiang-inc.com/business/compliance
