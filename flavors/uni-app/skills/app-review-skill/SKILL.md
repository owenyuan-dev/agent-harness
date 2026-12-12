---
name: app-review-skill
description: 沉淀 iOS/微信小程序/鸿蒙/Android 四平台提审资质清单、拒审原因与规避策略，辅助生成提审检查报告。触发：提审分析、拒审风险排查、上架清单、资质合规。
metadata:
  freedom: "medium"
  applicable_flavors: "uni-app"
---

# App Review Skill（提审知识库）

## 1. Skill 目标

本 Skill 沉淀 **iOS / 微信小程序 / 鸿蒙 / Android 四平台 App 提审**的资质清单、常见拒审原因与风险规避策略，用于 AI 辅助生成「提审检查报告」。AI 不能替代法务/合规负责人做最终提审决策，也不能代填需营业执照/ICP 等真实资质字段。

## 2. 适用场景

- 提审前资质核验（开发者账号 / 证书 / 类目 / 备案）。
- 拒审风险排查（对照历史高发拒审项自检）。
- 隐私合规深度审查（信息收集项 / SDK 清单 / 权限说明对齐）。
- 生成提审检查报告（输出格式见 §5）。

### 不适用（边界声明，避免与既有 Skill 职责重叠）

| 场景 | 去向 |
|------|------|
| 日常发布前的构建/配置/域名/版本检查 | `release-skill/SKILL.md` |
| 隐私政策/用户协议文档内容生成 | `privacy-doc-skill/SKILL.md`（生成本 Skill 审查的对象） |
| 微信小程序隐私接口运行时授权（onNeedPrivacyAuthorization） | `src/utils/wxPrivacy.ts` + memory `mp-privacy-errno-112` |
| App 端 Info.plist / androidPrivacy.json 生成 | `scripts/generate-info-plist.ts` + `generate-android-privacy.ts` |

> 关系：`privacy-doc-skill` 生成隐私文档 → **本 Skill 审查其合规性** → `release-skill` 做发布前最后检查。三者互补，不重叠。

## 3. 通用资质清单（四平台共性）

所有平台提审前须齐备：

| 类别 | 资质 | 备注 |
|------|------|------|
| 主体资质 | 营业执照（公司全称与协议落款一致） | `privacyDoc.company` 须对齐 |
| 软件著作权 | App 软著登记证书 | 部分市场强制（华为/小米/应用宝） |
| 域名备案 | ICP 备案号（协议页脚） | `privacyDoc.icpNumber` |
| 协议页面 | 隐私政策 + 用户协议（可访问 URL） | `agreement.privacyPolicyUrl` / `userAgreementUrl` |
| 内容合规 | 类目资质（医疗/金融/教育/直播等需特殊资质） | 直播电商类目涉及 ICP/网络文化经营许可 |
| 应用图标/截图 | 各端规格图标 + 商店截图 | `config/projects/{name}/assets/app-icons/` |

## 3.5 合规审查框架（法规依据）

提审与隐私合规审查须对照国家法规标准（详见 `references/compliance-basis.md`）：

### 双清单制度（工信部强制）

App 须公开**双清单**（独立于隐私政策，App 内二级菜单展示）：

| 清单 | 内容 |
|------|------|
| **已收集个人信息清单** | 信息种类 / 使用目的 / 使用场景（含内嵌第三方 SDK 收集的） |
| **与第三方共享个人信息清单** | 第三方名称 / 共享种类 / 目的 / 场景 / 共享方式 |

审查要点：双清单是否存在 / 是否在二级菜单 / 是否与隐私政策声明一致 / 是否覆盖所有 SDK。**本系统的双清单模板由 `privacy-doc-skill` 生成**（`collected-info-list.md` + `third-party-sharing-list.md`）。

### 164 号文 6 类违规（《App违法违规收集个人信息行为认定方法》）

> 6 类违规对照自查清单（未公开收集规则 / 未明示目的 / 未经同意收集 / 违反必要原则 / 未经同意提供 / 未提供删除更正）见 `references/compliance-basis.md §3`（**单一事实源**，本文件不重复）。任一命中即合规风险（四部门联合认定）。

> **法规标准链**：PIPL（法律基础，2021）→ GB/T 35273-2020（技术规范）→ GB/T 44588-2024（撰写要求）→ 164 号文（违规认定）。源链接见 `references/compliance-basis.md`。

## 4. 拒审高发项索引（按平台路由）

通用拒审根因（四平台共有）：**功能不符声明**（声明权限/SDK 实际未用或反之）/ **隐私描述空泛**（`privacyDescription` 套模板未贴合业务）/ **崩溃/白屏**（首屏/核心链路不可用）/ **内容违规**（UGC 无举报入口/无审核机制）。

分平台细则按需读取 `references/`：

| 平台 | Reference | 读取时机 |
|------|-----------|---------|
| iOS（App Store） | `references/platform-ios.md` | App iOS 提审 / Info.plist 审查 |
| 微信小程序 | `references/platform-mp-weixin.md` | 小程序提审 / `--review` 审核包 |
| 鸿蒙（华为 AG） | `references/platform-harmony.md` | 鸿蒙 App 提审（项目适配中，内容以官方源为准） |
| Android（各市场） | `references/platform-android.md` | Android 多市场分发 / androidPrivacy.json 审查 |

> 上下文经济：只读当前任务涉及平台的 reference，不全量加载。

> **平台边界**：本 Skill 覆盖**实际提审的 4 端**（iOS / Android / 微信小程序 / 鸿蒙）。`CLAUDE.md` 虽列支付宝小程序（mp-alipay）/ 抖音小程序（mp-toutiao）为目标平台，但二者为**声明级未适配端**（无项目 appid / 无项目构建命令 / 无审核配置），暂不建提审 reference；未来真实适配再补。

**横切维度**（非分平台，提审查按需补读）：

| 维度 | Reference | 读取时机 |
|------|-----------|---------|
| 业务资质（分行业矩阵） | `references/business-qualifications.md` | 资质核验 / 类目选择 / 行业准入判定 |
| 代码层合规（文档 vs 代码一致性） | `references/code-compliance-check.md` | 隐私合规深度审查（代码层 API/SDK/权限/授权审查） |
| 平台技术硬限制 | `references/cross-platform-restrictions.md` | Sign in with Apple / IAP / ATT / 虚拟支付 等技术规则核查 |
| 合规法规依据 | `references/compliance-basis.md` | PIPL/GB35273/GB44588/164号文 源 |
| 内容安全 / UGC 审核 | `references/content-safety.md` | 直播/IM/短剧 UGC 内容审核、举报入口、违法信息处置 |
| 未成年人保护 | `references/minor-protection.md` | 青少年模式 / 主播年龄核验 / 防沉迷 / 消费限制 |
| 广告合规 | `references/ad-compliance.md` | 开屏广告≤3s / ATT / 广告法 / 微信流量主 |
| 自检工具 / 检测机构 | `references/compliance-tools-and-testing.md` | 各市场官方自检 / 第三方送检 / 工信部通报查询 |
| 可借鉴资源 | `references/learning-resources.md` | iOS 避坑博客 / 隐私模板开源 / 律所解读 |
| 提审前自检清单 | `references/pre-submission-checklist.md` | 提审就绪度 DoD 勾选清单（全平台 + 横切，配合 §9 时效维护） |

## 5. 输出格式（提审检查报告）

```md
## App Review Report

### Review Scope
- 项目 / 平台 / 环境 / 版本

### Qualification Checks（资质核验）
| 资质 | 状态 | 缺失/风险 |

### Privacy Compliance（隐私合规）
- 信息收集项 vs privacyDescription 对齐
- 第三方 SDK 清单 vs 实际集成对齐
- 权限说明贴合度（拒绝空泛套话）

### Rejection Risks（拒审风险）
| 风险项 | 平台规则 | 严重级别 | 规避策略 |

### Human Review Focus（需人工复核）
- 法务字段核实（公司全称/ICP/注册地址）
- 真机验证项（对齐 memory no-dev-debug，交人工）

### Action Items（整改清单）
```

## 6. 与既有体系协同

- **隐私合规审查对象**：`privacy-doc-skill` 生成的 `local/privacy-docs/{project}/` 产物 + `config/templates/{Info.plist,androidPrivacy.json}`。
- **运行时合规**：小程序隐私接口授权见 `wxPrivacy.ts` + `PrivacyPopup`；隐私指引声明踩坑见 memory `mp-privacy-errno-112`（errno 112 = 后台未声明接口，非代码 bug）。
- **审核模式**：`--review` flag 裁页面（`VITE_REVIEW_EXCLUDE`）+ 运行时藏敏感入口（`isReviewMode`），本 Skill 审查「裁剪是否充分」。
- **版本/签名**：包名签名见 `app.distribute.android.packageName` / iOS Bundle ID。

## 7. 高风险规则

以下必须人工确认（AI 不得代决）：

- 真实资质字段（公司全称/ICP/软著/类目资质）填写。
- 隐私权限描述与实际业务功能的贴合度（iOS `NSXxxUsageDescription` 拒绝套话）。
- 第三方 SDK 的隐私政策链接与数据收集声明。
- 提审版本的环境（必须 production，参考 memory `wx-open-appid-multi-env` 的 generate-info-plist 默认 production 教训）。

## 8. 禁止事项

- 禁止 AI 编造资质编号（ICP/软著/营业执照）。
- 禁止用通用模板套写 iOS 隐私描述（须逐条核对实际消费点，参考 `<PROJECT_A>/app.ts:67-82` 消费点核查范式）。
- 禁止在未读对应平台 reference 前下结论。
- 禁止忽略「规则时效性」——各 reference 顶部标注校验日期，超 3 个月须核对官方源。

## 9. 规则时效维护

各 reference 顶部标注「校验日期」，平台规则与法规会修订：

- **核对周期**：平台规则（`platform-*` / `cross-platform-restrictions`）超 **3 个月**、法规（`compliance-basis`）超 **6 个月**须核对官方源。
- **核对方式**：提审前对照各 reference 顶部「官方源」链接核查最新版本，更新校验日期。
- **争议规则优先**：Sign in with Apple（`cross-platform-restrictions §1.1`）等争议性规则，每次提审前必查最新案例与官方措辞。
- **变更记录**：规则更新后在 reference 内标注「[更新 YYYY-MM-DD] 说明」，并视情同步 memory `app-review-privacy-system`。
- **可执行自检**：提审就绪度走 `references/pre-submission-checklist.md`。
