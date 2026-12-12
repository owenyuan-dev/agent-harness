---
name: privacy-doc-skill
description: AI 驱动生成定制化隐私政策/用户协议 md 与 html（读项目配置+md 模板，支持批量+多平台 SDK 差异，html 按样式蓝本渲染非机械转换）。触发：生成隐私政策/隐私文档/privacy-doc/批量生成协议。
metadata:
  freedom: "medium"
  applicable_flavors: "uni-app"
---

# Privacy Doc Skill（隐私文档生成）

## 1. Skill 目标

读取项目配置 + md 基础模板，**AI 驱动生成定制化的隐私政策 / 用户协议 md 与 html**。支持批量（按项目名单循环）与多平台适配（SDK 清单差异）。html 由 AI 按样式蓝本渲染（非机械 md→html 转换，保留视觉定制能力）。

## 2. 触发词

`生成隐私政策` / `生成用户协议` / `隐私文档` / `privacy-doc` / `批量生成协议`

## 3. 输入约定

| 输入 | 来源 | 示例 |
|------|------|------|
| 项目名单 | 用户指定 / `--all`（全 5 项目） | `<PROJECT_A>` / `saas <PROJECT_A>` / `all` |
| 文档类型 | `privacy-policy` / `user-agreement` / `both` | `both` |
| 目标平台 | `ios` / `android` / `mp` / `harmony` / `all`（默认综合清单） | `all` |

## 4. 生成流程（核心 8 步）

```
1. 读项目配置 config/projects/{name}/index.ts
   → app.name / agreement / service / privacyDoc / app.distribute.sdkConfigs / appHarmony.modules
2. 读 md 模板 config/templates/privacy/{privacy-policy|user-agreement}.md
3. 读 collection-items.md，按 privacyDoc.collectionScopes 裁剪片段
   - 未配 collectionScopes → 仅保留 @required: true + 顶部 ⚠️ 告警「未声明可选收集项，请核实 location/camera/album/payment/ime/push 等是否实际使用并显式配置 collectionScopes」
   - 配置后 → required 全保留 + 列表中的 optional 保留，其余剔除（避虚报/漏报）
4. 派生 SDK 清单：多源提取（详见 references/placeholder-spec.md §2 派生规则，2026-08-13 扩展）
   - `sdkConfigs`（oauth.weixin / geolocation.baidu / maps.baidu / share.weixin）
   - `appHarmony.distribute.modules`（uni-share / uni-oauth）
   - `environments.{mode}.aegisId`（腾讯 Aegis 监控，非空才列）
   - `package.json`（@tencentcloud/chat-uikit / roomkit）
   - `uni_modules` UTS 插件（tt-wechat-pro / uni-requestMerchantTransfer）
   - 框架 SDK 基准（HBuilderX 注入 7 项，对照 app-review-skill `code-compliance-check.md`「项目实际 SDK 清单」）
5. 占位符替换（按 references/placeholder-spec.md 映射表逐项替换）
6. md 定稿 → 输出 local/privacy-docs/{name}/{doc}.md
7. 套 html 蓝本（config/templates/privacy/html-blueprint/{doc}.<PROJECT_A>.html）
   → 按 references/html-style-guide.md 的 md 元素 → html class 映射渲染正文，保留蓝本 CSS
   → 输出 local/privacy-docs/{name}/{doc}.html
8. 生成末尾自动跑 pnpm check:privacy（校验占位残留/URL一致性/SDK对齐）
9. 双清单**并入隐私政策附录**（2026-08-13 决策，不再独立产物）：
   - 隐私政策末尾追加「附录一 已收集个人信息清单」+「附录二 与第三方共享个人信息清单」（表格形态）
   - 附录一：`{{collectionItems}}` 渲染为表格行（种类/目的/场景/是否敏感），用 `.table-wrap` 横向滚动容器包裹（多列表格移动端可滑动）
   - 附录二：`{{sdkList}}` 渲染为表格行（SDK/提供方/共享种类/目的/场景/方式/政策链接）
   - 数据源同隐私政策正文（同源 DRY），形态为表格（正文用段落/卡片）。每项目产物 4 文件（privacy-policy + user-agreement 各 md+html）
```

## 5. 批量生成

遍历项目名单逐个执行 §4 流程，每项目独立产物目录。降级策略：

- 未配置 `privacyDoc`：`company` 用 `app.name` 兜底 + 告警提示人工补全法务字段。
- 未配置 `privacyDoc.collectionScopes`：仅保留必需收集项 + 顶部告警提示显式声明实际收集项（避虚报/漏报，见 placeholder-spec §3）。

## 6. 多平台 SDK 适配

默认生成**综合 SDK 清单**（跨平台并集，适合通用隐私政策）。若用户指定 `--platform`：
- `ios` / `android`：取 `app.distribute.sdkConfigs`
- `harmony`：取 `appHarmony.distribute.modules` + `sdkConfigs.baidu`
- `mp`：取小程序 SDK（微信开放能力 + subPackagePlugins，如 liveRoomPlugin）

SDK 清单内容须含：名称 / 提供商 / 用途 / 收集信息 / 隐私政策链接（链接缺失标记 ⚠️ 待补）。

## 7. 输出路径约定

```
local/privacy-docs/{project}/
├── privacy-policy.md / .html              # 隐私政策（含附录一/二双清单，2026-08-13 并入）
└── user-agreement.md / .html
```

`local/` 已 gitignore（对齐 dev-delivery-lifecycle 约定）。产物供上传 OSS，上传后 URL 配到 `agreement.privacyPolicyUrl` / `userAgreementUrl`。

### 双清单（工信部强制，并入隐私政策附录）

依据 GB/T 35273-2020 + 工信部「双清单」制度，App 须公开两份清单。2026-08-13 起改为**并入隐私政策附录**（不再独立产物）：

- **附录一 已收集个人信息清单**：隐私政策末尾追加，`{{collectionItems}}` 渲染为表格行（种类/目的/场景/是否敏感），`.table-wrap` 横向滚动容器（多列表格移动端可滑动）。
- **附录二 与第三方共享个人信息清单**：`{{sdkList}}` 渲染为表格行（SDK/提供方/共享种类/目的/场景/方式/政策链接）。

生成时 `{{collectionItems}}` / `{{sdkList}}` 与隐私政策正文 SDK 章节/收集项同源（同一 collectionScopes + sdkConfigs 派生），保证三方一致。表格 CSS 用 `.table-wrap`（overflow-x:auto）+ `table{min-width:600px}` + `th{white-space:nowrap}`（见 html-style-guide §3 表格映射）。

> 历史模板 `config/templates/privacy/collected-info-list.md` + `third-party-sharing-list.md` 保留作数据结构参考，不再生成独立产物。`scripts/check-privacy-docs.mjs` DOC_FILES 已同步移除双清单条目。

## 8. 与既有体系协同（边界声明）

| 对象 | 关系 |
|------|------|
| `scripts/generate-android-privacy.ts` | 生成 `androidPrivacy.json`（**协议指针 URL**）；本 Skill 生成**指针指向的正文内容** |
| `app-review-skill` | 审查本 Skill 产物的合规性（信息收集项 / SDK / 权限三方对齐） |
| `agreement` 配置 | 本 Skill 产物的访问 URL 由 `agreement` 配置（上传 OSS 后回填） |
| `config/templates/{Info.plist,androidPrivacy.json}` | 平台原生配置模板（非文档正文，归 generate-* 脚本） |

> 内容与指针关系：生成的正文页 URL = `androidPrivacy.json` / Info.plist 协议链接指向的 URL。

## 9. 占位符规范

完整占位符清单与 ProjectConfig 字段映射见 `references/placeholder-spec.md`（单一事实源）。html 渲染规范见 `references/html-style-guide.md`。

## 10. 高风险规则

- **法务字段核实**：`company` / `contactEmail` / `icpNumber` / `registeredOffice` 须法务核实。AI 遇占位值（如「【待填：xxx】」「豫ICP备XXXXXXXX号」）须在产物顶部标注 ⚠️ 待法务补全，不编造。
- **SDK 清单真实**：派生的 SDK 须与实际集成一致，不漏报（过审被查会驳回）不虚报。SDK 隐私政策链接缺失标记待补。
- **条款文字谨慎改写**：隐私条款属法务文案，基于模板条款结构定制（替换项目特定信息），不擅自改写责任/义务条款。示例项目 HTML 条款为基线蓝本。
- **不入 src/**：产物只进 `local/`，避免污染构建。

## 11. 禁止事项

- 禁止编造 ICP/软著/营业执照编号。
- 禁止生成后跳过 `pnpm check:privacy`。
- 禁止把生成产物放进 `src/` 或提交到 git（`local/` 已 ignore）。
- 禁止用机械 md→html 转换工具丢弃蓝本样式（须按 html-style-guide 渲染保留视觉）。
- 禁止在 SDK 清单遗漏实际集成的第三方 SDK。
