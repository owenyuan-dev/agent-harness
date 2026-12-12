# 合规依据（法规标准与权威源）

> **校验日期**: 2026-08-13
> App 提审与隐私合规审查的法定框架。超 6 个月须核对官方源更新（规则会修订）。

---

## 1. 法律与国家标准

| 依据 | 定位 | 官方源 |
|------|------|--------|
| **PIPL**《个人信息保护法》(2021-11-01 施行) | 法律基础：处理个人信息须有合法依据 + 告知-同意 + 单独同意（敏感信息/跨境/公开） | 全国人大常委会 |
| **GB/T 35273-2020**《信息安全技术 个人信息安全规范》 | 核心技术参考：最小必要 / 告知同意 / 个人敏感信息 / 安全要求 | https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=4568F276E0F8346EB0FBA097AA0CE05E |
| **GB/T 44588-2024**《隐私政策撰写要求》 | 新国标（网数条例下）：隐私政策撰写规范 | https://www.dehenglaw.com/CN/tansuocontent/0008/032592/7.aspx |
| **164 号文**《App违法违规收集使用个人信息行为认定方法》(2019) | 6 大类违规认定（网信办/工信部/公安部/市场监管总局联合） | https://www.cac.gov.cn/2019-12/27/c_1578986455686625.htm |

## 2. 双清单制度（工信部）

App 须公开「双清单」（二级菜单清晰展示，独立于隐私政策）：

- **已收集个人信息清单**：信息种类 / 使用目的 / 使用场景
- **与第三方共享个人信息清单**：第三方 / 信息种类 / 目的 / 场景 / 共享方式

源：http://www.news.cn/tech/20211109/8ba36c71ff76411bb193b9044959c04c/c.html

## 3. 164 号文 6 类违规（审查对照清单）

1. **未公开收集使用规则** — 无隐私政策 / 首次运行未弹窗提示阅读
2. **未明示收集目的/方式/范围** — 未逐一列出（含第三方 SDK）
3. **未经同意收集** — 同意前收集 / 拒绝后仍收集 / 频繁征求同意
4. **违反必要原则** — 收集与服务无关的个人信息（违反最小必要）
5. **未经同意向他人提供** — 未脱敏共享 / 未获用户独立同意
6. **未按法律规定提供删除/更正功能** — 无注销 / 无更正途径 / 注销难

## 4. 第三方 SDK 合规要点

SDK 清单须含：**名称 / 提供方 / 用途 / 收集信息种类 / 隐私政策链接 / 共享方式**。

App 运营者对 SDK 须尽**审慎义务**（审查来源、评估安全），SDK 安全漏洞或收集规则不明确是监管重点。

源：https://www.secrss.com/articles/26664（第三方 SDK 个人信息保护合规趋势）

## 5. 开源参考（成熟方案，借鉴而非照搬）

| 项目 | 借鉴点 |
|------|--------|
| [nisrulz/app-privacy-policy-generator](https://github.com/nisrulz/app-privacy-policy-generator) | SDK 模块化选择机制（Android/iOS/KaiOS/Web 通用） |
| [goodjack/chinese-privacy-policy-template](https://github.com/goodjack/chinese-privacy-policy-template) | 中文模板（政府规范基础） |
| [lyrasoft/privacy-policy-template](https://github.com/lyrasoft/privacy-policy-template) | 中英双语 |
| [GitHub Topic: privacy-policy-template](https://github.com/topics/privacy-policy-template) | 合集（GDPR/CCPA PolicyForge） |

## 6. 律所解读参考（深度条款解析）

- 环球律师事务所《隐私政策文件如何合规编制》：https://www.glo.com.cn/Content/2022/06-22/1606461812.html
- 汉坤律师事务所《2020 版个人信息安全规范重点解析》：https://www.hankunlaw.com/portal/article/index/cid/8/id/6220
- 汇业律师事务所《个人信息隐私政策落地中国十大最新合规要点》：https://www.huiyelaw.com/news-1504.html

## 7. 使用约束

- 本 reference 仅作审查对照，**不替代法务意见**。
- 真实资质字段（公司/ICP/软著）须法务核实，AI 不得编造。
- 规则修订时优先以官方源为准，本文件及时更新校验日期。
