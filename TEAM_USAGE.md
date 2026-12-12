# 团队 AI 工作流使用手册（模板版）

> 面向**接入了本模板的目标项目**中的日常研发成员。你不需要理解 `.agents/` 的全部实现细节，只需要按流程选对工作流入口、说清楚需求，Jira 操作按本手册对齐 **<JIRA_TOOLKIT>** 工具仓库。
>
> - 流程主线依据团队《前端开发工作流程》：**需求评审与任务拆分 → 领取任务 → 开发 → 提测 → 冒烟+UI 验收 → 修复 Bug → 验收与上线**。
> - 核心目标：需求有评审、任务有归属、进度有更新、提测有标准、上线有验收、问题有复盘。
> - 本文件是模板包级手册；文中 `.agents/...` 路径指 **init 接入后目标项目内**的落位（模板源码中对应 `shared/...`，如 `.agents/workflows/task-ops.md` = `shared/workflows/task-ops.md`）。接入者如何把它裁剪进自己的项目见文末「十一、接入者：如何复用本手册」。

## 一句话使用方式

```text
请使用 <dev-workflow-name> 工作流，处理：<你的需求>
```

示例：

```text
请使用 dev-development 工作流，处理：新增一个商城订单详情页。
```

团队成员日常使用 `dev-*` 名称即可。`development.md` 等是内部主流程文件，由 adapter 自动引用，不要求成员直接输入文件路径。AI 会自动读取对应 workflow 与 skills、判断是否需要 SDD、识别高风险链路，并在结束时输出 Summary / Changed Files / Platform Risks / Tests / Validation / Human Review Focus。

---

## 一、七阶段流程总览（这一步用哪个工作流）

每阶段给「主责 / Jira 状态 / 团队入口 / 关键产出」。逐阶段详解（输入输出、AI 介入度、边界）见 `.agents/workflows/frontend-delivery-flow.md`。

| 阶段 | 主责 | Jira 状态 | 团队入口 | 关键产出 |
| ---- | ---- | ---- | ---- | ---- |
| ① 需求评审与任务拆分 | 产品评审 / 开发拆分 | — | `dev-pre-development-review`（DoR 评审）→ `dev-requirement-breakdown`（拆 Jira 子任务） | 迭代文件夹 00-05 + 前端开发/自测子任务（0.5～8h、含预估工时） |
| ② 领取任务 | 前端开发 | 待处理 → 处理中 | `dev-task claim`（WIP 检查 → `start`）+ 建分支 | 经办人指派本人、主/子任务切「处理中」、剩余工时确认、分支就绪 |
| ③ 开发 | 前端开发 | 处理中 | `dev-development`（编码）→ `dev-code-review`（强制自审）；`dev-ponytail` 可叠加 | 代码 + 自测通过 + 评审通过；每日更新工时 |
| ④ 提测 | 前端开发 | 处理中 → 提测 | `dev-pre-test-check`（gate 判 Go）→ `git-test-reset` → `dev-task submitTest`（dry-run 先行） | 自测报告 + 提测说明（环境/账号/回归点）+ 任务系统转「提测」+ 群通知文案 |
| ⑤ 冒烟测试 + 设计师 UI 验收 | 前端开发 / 设计师 | 提测 | vitest 自动化 · `ui-verification` 配合 UI 走查；问题转 ⑥ | 冒烟部署通过 + UI 验收通过（UI 缺陷记 Jira） |
| ⑥ 修复 Bug | 前端开发 | 修复中 → 提测 | `dev-bugfix` → 复审 + 回归 → `dev-task submitTest` 转回测试 | 修复 + 自测（含关联场景）+ 修复说明 |
| ⑦ 验收与上线（+ 复盘） | 发布负责人 / 产品 | 提测 → 已完成/关闭 | `dev-release`；迭代复盘 `dev-post-development-retrospective` | 验收记录 + 发布报告 + 复盘沉淀 |

三条贯穿全程的纪律（红线细则见「八」）：

1. **状态先行**：`start` 是领取任务后的第一个动作，分支随后建（分支命名按团队规范 `feature/项目-模块-简述-Jira号`；子任务级细则见归档手册 `docs/archive/jira/delivery-lifecycle/references/git_workflow.md`）。
2. **提交号纪律**：commit message 任务号前置（如 `TASK-XXXX-NN feat(order): ...`），工时建议与夜间归档都靠它匹配。
3. **每日工时**：每天更新 Jira 剩余工时 / 已花工时；阻塞立即切「暂停」并 @ 相关人，不拖 deadline。

---

## 二、选择哪个工作流（16 个 `dev-*`）

| 我要做什么 | 团队使用入口 | 内部真源 | 适用场景 |
| --- | --- | --- | --- |
| 开发（新功能 / PRD / 新页面 / 新组件 / 接接口 / 需求分析） | `dev-development` | `development.md` | 新业务流程、新模块、新页面、新组件、接口接入联调、PRD 拆解、技术评审 |
| 修 Bug | `dev-bugfix` | `bugfix.md` | 页面报错、接口异常、兼容问题、回归问题 |
| 重构 / 优化 | `dev-refactor` | `refactor.md` | 结构优化、性能优化、包体优化、流程优化、逻辑收敛、hooks/services/components 归位 |
| Review 代码 / 提交前审查 / PR | `dev-pr-review` | `pr-review.md` | 检查当前 diff、本次提交、PR 风险、多端风险、缺失测试 |
| 发布检查 | `dev-release` | `release.md` | Web / Node 发布、回滚方案；内置 pre-release 的 Go/Hold/No-Go 判定 |
| 代码自审 / 安全性能审计 | `dev-code-review` | `review-skill` 的 code-review reference | 改完代码强制自审（6 维度 checklist）、PR 质量放大、安全/性能审计 |
| 需求完整交付（需求→编码→提测） | `dev-delivery-lifecycle` | 集成 requirement/development/ponytail/code-review | 通用 6 阶段编排；只拆任务不编码走 `dev-requirement-breakdown` |
| 需求拆解（拆子任务+工时） | `dev-requirement-breakdown` | `dev-requirement-breakdown/references/` | 从需求与原型拆开发/自测子任务与预估工时 |
| 极简编码模式（可叠加） | `dev-ponytail` | 极简模式 | 写代码/重构/修 Bug 时追求最少代码与最短路径 |
| 开发前评审（DoR gate） | `dev-pre-development-review` | `delivery-gates-skill` 的 DoR reference | PRD 评审 + 任务拆分 + 工时 + 风险，产出迭代文件夹 |
| 提测前检查（DoD gate） | `dev-pre-test-check` | `delivery-gates-skill` 的 DoD reference | 自测后提测前对照验收标准输出 Go/Conditional Go/Hold |
| 上线前审查（DoD gate） | `dev-pre-release-review` | `release-skill` 的 pre-release reference | Bug 回归 + 就绪检查后的 Go/Hold/No-Go/Kill（已并入 dev-release，本命令为单段入口） |
| 迭代复盘 | `dev-post-development-retrospective` | `delivery-gates-skill` 的 retrospective reference | blameless postmortem：偏差量化+5why 归因+经验沉淀 |
| 任务系统（查看 / 领取 / 流转 / 提测） | `dev-task` | `.agents/workflows/task-ops.md` | provider 可插拔；未接入时输出人工清单。Jira 用户安装 `--plugin=jira` |

命令 × 流程环节的完整映射见 `.agents/workflows/frontend-delivery-flow.md` §5。

---

## 三、任务系统（可选插件）

任务系统统一走 `dev-task`，provider 契约见 `.agents/workflows/task-ops.md`。Jira 用户安装插件：`node init-template.mjs <target> --plugin=jira`，安装后 `dev-task` 自动路由到 `dev-jira`。完整 Jira 手册在 `docs/archive/jira/team-usage-jira.md`；未接入任务系统的项目保持 `provider: none`。

## 四、常用 Prompt 模板

### 开发（新功能 / PRD / 新页面 / 新组件 / 接口 / 需求分析）

```text
请使用 dev-development 工作流实现这个需求。

需求描述：
目标用户：
目标平台：<目标平台>（Web / 服务端 / 移动端，按项目实际填写）
设计稿：<DESIGN_MCP> <DESIGN_FILE> / <DESIGN_MCP> 链接 / 截图（如有）
接口文档：
页面/组件/接口范围：
埋点需求：
相关旧代码 / 可复用模块：
验收标准：
是否高风险链路（登录/支付/订单/钱包/权限）：
```

### Bug 修复

```text
请使用 dev-bugfix 工作流修复问题。

问题现象：
复现步骤：
期望结果：
实际结果：
影响平台：
相关页面/模块：
报错日志：
任务号：（修复后走 dev-task submitTest 转回「提测」）
```

### 代码评审 / 提交前审查 / PR Review

```text
请使用 dev-pr-review 工作流检查当前 diff / 本次提交。

重点关注：
- 多端兼容
- 生成文件
- <HTTP_LIB>/API/Store 分层
- 高风险链路
- 测试缺口
```

### 重构 / 优化

```text
请使用 dev-refactor 工作流优化这个模块。

优化目标：结构优化 / 性能优化 / 包体优化 / 流程优化
当前问题：
保持不变的业务行为：
影响范围：
验证方式：
是否涉及高风险链路：
```

### 发布检查

```text
请使用 dev-release 工作流做发布检查。

发布项目：
发布平台：
版本号：
发布范围：
已执行命令：
需要重点回归的链路：
回滚方案：
```

### Jira 领任务 / 记工时 / 阻塞

```text
请使用 dev-task claim 工作流：
领取任务 TASK-XXXX-NN（先做 WIP 检查，确认后 start 切处理中）
/ 查我的任务 / 记工时 TASK-XXXX-NN 3h「做了什么」（或给我今天的工时补记建议）
/ TASK-XXXX-NN 阻塞了，切暂停并备注「原因，@相关人」
```

### Jira 提测流转

```text
请使用 dev-task submitTest 工作流提测 TASK-XXXX：
先出 /dev-pre-test-check 判定（须 Go），生成自测报告（--run-checks），
再 submit-test --dry-run 预演给我确认，确认后正式执行并给群通知文案。
提测说明补充：环境 xxx / 账号 xxx / 变更 xxx / 影响范围 xxx / 回归点 xxx。
```

---

## 五、团队标配 MCP

成员本机应安装以下 MCP，开发流程会自动调用（调用规范见 `.agents/skills/core/tooling-skill/references/mcp-tools-skill/mcp-tools-skill.md`）：

| MCP | 用途 | 何时用 |
| --- | --- | --- |
| **<DESIGN_MCP>** | `<DESIGN_FILE>` 设计文件读取 / 验收 | 有 <DESIGN_MCP> 设计稿时，自动取稿转 UI 清单 |
| **<BROWSER_MCP>** | H5 浏览器自动化 / 截图 / 控制台 / UI 验收 | H5 视觉验收、交互排查（仅 H5，小程序/App 用各自工具） |
| **<API_DOC_MCP>** | 接口文档 / 契约读取（site 见 `<API_DOC_SITE>`） | 接口接入联调、字段核对 |
| **Context7** | 库 / 框架文档查询 | 引入新库、不确定 API、版本迁移 |
| **<DESIGN_MCP>** | <DESIGN_MCP> 设计稿节点 / 样式 | 有 <DESIGN_MCP> 设计稿时（按需） |
| **<JIRA_TOOLKIT>**（团队自研） | Jira 任务查询 / 工时建议 / 提测流转 | 领任务、记工时、提测（装 Jira 插件后由 `dev-task` 路由；配置见插件 README） |

---

## 六、什么时候必须提醒高风险

如果需求涉及以下内容，在 prompt 中直接写明「这是高风险链路，请标记 High Risk 并列人工复核重点」：

- 登录、认证、权限。
- 支付、订单、退款、钱包、优惠券。
- 上传、定位、推送。
- 全局 request、token、storage、store。
- 路由拦截、公共组件、项目配置、环境配置、构建发布脚本。
- `<ROUTE_CONFIG_FILE>`、`<APP_MANIFEST_FILE>`、`config/projects/*`（<MULTI_PLATFORM_STACK> flavor；admin 对应路由表/环境配置源文件）。

高风险链路写码前先读 `.agents/skills/core/stability-skill/references/security-skill/security-skill.md`；AI 不得对高风险内容做未经人工确认的大改。

---

## 七、不同 Agent 怎么接入

> 以下以开发任务（`dev-development`）为例；其他任务把 `dev-development` 替换为对应入口（如 `dev-bugfix` / `dev-task claim`）。

| Agent | 团队成员怎么用 | 是否需要额外初始化 |
| --- | --- | --- |
| Codex | 直接说 `请使用 dev-development 工作流...` | 不需要；Codex 读取 `AGENTS.md` 和 `.agents/skills/dev-*`。 |
| Claude Code | 使用 `/dev-development` 或在 prompt 中写 `dev-development` | 需要先运行一次 `pnpm ai:setup-adapters` 生成本地 `.claude/skills/dev-*`。 |
| Trae | 直接说 `请使用 dev-development 工作流...` | 不需要；Trae 读取 `.trae/rules/project_rules.md` 路由到 `.agents/workflows/*.md`。 |
| CodeBuddy | 直接说 `请使用 dev-development 工作流...` | 不需要；CodeBuddy 读取 `.codebuddy/rules/` + `.codebuddy/skills/dev-*`。 |

---

## 八、团队红线与「不要这样用」

### 团队红线（5 条，违反即事故级）

1. 🚫 **未自测直接提测**（自测未过 = 禁止提测）。
2. 🚫 **未通过代码评审合并代码**（提交前跑 `dev-code-review`）。
3. 🚫 **不更新工时、不登记已花工时**（每日更新）。
4. 🚫 **阻塞不反馈，拖到 deadline 才说**（立即切「暂停」+ @ 相关人 + 同步发布负责人；24h 内上报）。
5. 🚫 **无法复现直接关 Bug**（主动找提测人沟通：录屏/打日志）。

### 提测红线

- 未改 Jira 状态 = 未提测，测试不介入；仅口头/群通知 ≠ 提测（以 Jira 状态为准）。
- 未附提测说明 = 打回重提。
- 提测四步链顺序不可颠倒：`pre-test-check` 判 **Go** → `git-test-reset` → `submit-test --dry-run` → 正式执行；gate 判 Hold/No-Go 禁止流转。

### 不要这样用（AI 协作）

- 不要只说「帮我写一下」，要说明目标、平台、验收标准。
- 不要让 AI 直接改生成文件（清单见 `<GEN_FILES>` 与 `.agents/rules/generated-files-rules.md`）。
- 不要让 AI 在页面里直接写 `<HTTP_CLIENT>`（统一走 `<HTTP_LAYER>` 请求层）。
- 不要让 AI 对 `<DESIGN_FILE>` 设计文件用 Read/Grep（必须走 <DESIGN_MCP> MCP）。
- 不要让 AI 凭记忆断言库 API（应 Context7 核查）。
- 不要让 AI 把踩坑记忆写进工具私有路径（`~/.claude/...`），应写 `.agents/memory/`（进 git 团队共享）。
- 不要让 AI 代替你流转 Jira 状态（写操作须你确认后执行）；AI 不得臆造 Jira 状态。
- 不要把「建议测试」写成「已测试」。

---

## 九、结束前必须看到什么

无论使用哪个工作流，最终输出至少应包含：

- `Summary`
- `Changed Files`
- `Platform Risks`
- `Tests / Validation`
- `Human Review Focus`

如果缺少这些内容，需要要求 AI 补充。

---

## 十、常用命令

| 场景 | 命令 |
| --- | --- |
| 常规质量检查 | `pnpm lint` |
| TypeScript 检查 | `pnpm type-check` |
| 单元测试（已配 <TEST_RUNNER> 的项目） | `pnpm test` |
| 扫描项目技术栈（生成 .agents/project 草稿） | `pnpm scan:project` |
| 生成本地 Claude/CodeBuddy 入口 | `pnpm ai:setup-adapters` |
| Adapter 一致性校验 | `pnpm check:adapters` |
| Memory 反向回流 / 一致性校验 | `pnpm ai:memory-pull` / `pnpm ai:memory-check` |
| AI 度量月报 | `pnpm ai:metrics` |
| 生成任务号前置的标准提交信息 | `pnpm commit:helper --task TASK-XXXX-NN`（dev-delivery-lifecycle 脚本） |
| 提交规范扫描 / 流程执行报告 | `pnpm commit:tracker scan --count 100`（检测提交是否带任务号） |

---

## 十一、接入者：如何复用本手册到你的项目

本手册是**模板包级**文档，init 不自动拷贝（内含团队级事实，占位符化易漂移）。接入模板后建议：

1. 整体拷贝到目标项目根：`cp TEAM_USAGE.md <目标项目>/TEAM_USAGE.md`。
2. 按项目实际裁剪：
   - 占位符替换：`<API_DOC_SITE>`（<API_DOC_MCP> site）、`<HTTP_LIB>` / `<HTTP_LAYER>` / `<GEN_FILES>`（与项目 `docs/CHECKLIST.md` 一致）。
   - 非首版 flavor（uni-app / admin-naive 等）：如需接入，从 `docs/archive/flavors/` 恢复后按对应 README 裁剪。
   - <JIRA_TOOLKIT> 仓库路径、CodeBuddy 注册命令按本机/团队实际改写。
3. 按 <JIRA_TOOLKIT> 工具仓库 `<JIRA_TOOLKIT>/docs/new-project-setup.md` 的「四处登记」约定，把本手册与项目的 `skills/README.md`、`workflows/frontend-delivery-flow.md`、MCP 登记表互相引用。
4. 日常维护：流程主线与团队《前端开发工作流程》对齐；命令清单变更时同步 `.agents/skills/README.md` 路由表（单一事实源）。

与 <JIRA_TOOLKIT> 仓库 `TEAM_USAGE.md` 的关系：那边是实战项目的手册定版；本文件是其**模板化泛化**（占位符 + 双 flavor 兼容），供新项目起步复用。

---

## 维护者文档

团队成员日常只读本文件即可。流程维护者需要看：

- `README.md` / `QUICKSTART.md`（模板三层架构与接入流程）
- `.agents/README.md`（工作区总览与维护入口，init 后位于目标项目）
- `.agents/skills/README.md`（skill 路由权威映射）
- `.agents/workflows/frontend-delivery-flow.md`（七阶段 × skills 完整映射）
- `.agents/workflows/task-ops.md`（任务系统契约）；Jira 用户另装 `plugins/jira/workflows/jira-ops.md`
- <JIRA_TOOLKIT> 工具仓库 `README.md` / `USAGE_GUIDE.md` / `docs/`（命令全表、实战、配置）
