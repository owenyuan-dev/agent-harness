# Changelog

本文件记录 `ai-template` 母仓自身的版本变化。格式参考 [Keep a Changelog](https://keepachangelog.com/)，版本遵循 [SemVer](https://semver.org/)。

## [Unreleased]

### Changed（2026 结构精简）
- Skill 目录化：扁平 `skills/*.md` → `<name>/SKILL.md`；core 42 → 13 个统一入口，全仓 SKILL.md 88 → 44
- 首版收敛 4 个已验证 flavor：`react-nextjs` / `backend-node` / `database` / `fullstack`；`uni-app` / `admin-naive` / `vue-base` 归档
- `CLAUDE.md` 引用统一为根/模块级 `AGENTS.md`；根文档 11 → 8，历史资产移入 `docs/archive/`
- `init-template.mjs` 增加 `--upgrade` / `.template-version` / `.scaffold`；升级通过 `.template-manifest.json` 保留自定义文件并生成 `.template-new`；`contract-sync` 未启用时软跳过；memory 镜像改 opt-in
- Jira 一条龙归档到 `docs/archive/jira/`；任务系统改为可选插件（`plugins/jira`、`plugins/github-issues`），核心新增中性 `dev-task` + `task-ops` 适配层
- `dev-jira-task` + `dev-jira-submit-test` 合并为插件内 `dev-jira`；`dev-test-impact` + `dev-qa-verify` 合并为 `dev-test`（默认 dev-* 16）

### Added（吸收真实项目实践）
- 新增开发计划、模板反哺、本地开发发布、env、e2e 五类模板
- 新增 API Client 单飞/SSE、LLM 网关降级、SSRF/SSE 安全、Node 后端硬化四份 references
- 新增 `starters/fullstack-saas/` Monorepo 蓝图（turbo/biome/e2e/infra/env，不含业务代码）
- 新增 `plugins/github-issues` 第二个任务系统 provider，验证 task-ops 契约
- 新增 `check:presets` / `check:starters`，CI 增加真实 init（无插件 / Jira / upgrade）矩阵
- 版本基线更新：React 19 / Next 16 / Tailwind 4 / Zod 4 / AI SDK 7 / Vite 8 / Vitest 5 / Biome 2

### Added
- `shared/presets/project-types.json`：项目类型 × 客户端形态 → 技术栈 preset 决策矩阵（13 个 preset，标注 verified / reference / planned）
- `init-template.mjs`：两步向导 + `--preset` / `--list-presets` / `--list-flavors`；`stack-profile.json` 增 `projectType` / `clientForm` / `preset` / `maturity`
- `check-skill-spec.mjs`：frontmatter 三件套硬校验 + 行数软提醒，接入 `npm run check` 与 CI
- 统一入口与 flavor skill 补齐 `name` / `description` / `applicable_flavors`

### Added（契约执行器）
- `shared/scripts/contract-sync.mjs`：配置驱动的契约同步器——解析锚版本（最新 `contract-*` tag / 显式 `--ref`）→ `git show <ref>:<src>` 生成副本 → 写 MANIFEST（ref/commit/branch/commitDate + sha256）→ `--check` 逐字节重放比对；漂移 exit 1、解析/git 失败 exit 2、`--soft` 无后端仓时降级校验。配套 `contract-sync.manifest.json` 示例与 `sync:contract` / `check:contract:sync` 命令
- `contract-sync-skill` 命令段改为指向可执行脚本

### Added（团队级度量）
- `shared/scripts/ai-roi-report.mjs`：从 `git log` + 事件日志聚合高价值指标——**一次通过率**（返工提交/AI 提交）、**交付周期缩短率**（同任务首末提交差，支持 `--baseline` 上月对比）、**门禁拦截率**（block/触发），附口径与局限声明；明确不用代码行数 / Token 指标
- `ai:roi` 命令（母仓 + 目标项目 snippet）；月度复盘模板改为以 ROI 报告为主、`ai:metrics` 为补充

### Added（DX 门面）
- `examples/demo.mjs`：零依赖 30 秒 demo，生成最小工程 → 接入 harness（`--setup` 派生四工具入口）→ 跑 adapter / 契约门禁 → 输出可复制起点
- `examples/README.md` + 根 README 演示入口

### Added（工程思想沉淀）
- `shared/skills/core/engineering-skill/references/engineering-philosophy-skill/engineering-philosophy-skill.md`：跨语言跨框架的编程思想总纲——更好地开发（垂直切片 / 先读后写 / 显式优于隐式 / 复杂度预算）、**全局组件·内容·方法的准入五问与治理**、性能作为设计属性（测量 / 资源对称 / 预算棘轮）、持续迭代（改进优于重写 / 复利链）、AI 协作纪律与反模式清单
- 接入 `shared/AGENTS.md` 全局执行铁律与 `shared/skills/README.md` 路由表

### Added（吸收生产项目实战沉淀）
- `flavors/fullstack/skills/contract-sync-skill/SKILL.md`：契约真源三层 + MANIFEST 锚定 + 四态 diff + wire 三红线的实战版规范
- `shared/scripts/contract-check.mjs` + `contract-check.manifest.json`：枚举/字典四态 diff（一致/出入/子集视图/已知分歧），fail-loud exit 2/1，opt-in 空配置跳过；`check:contract` 已进目标项目 snippet
- `shared/rules/memory-recall-rules.md`：显式 Grep 召回、不整读索引、**没有任何工具自动注入团队记忆**的真相
- `shared/rules/runtime-verify-rules.md`：页面/交互类改动后 dev + 浏览器验证，启动前查端口不重复起
- `shared/rules/planning-rules.md`：plan 分档硬规则 + 生命周期 + **SDD 可选（非强制）**的生产结论
- `shared/agents/ui-ux-designer.md`：无设计稿场景的只读 UI 方案 agent（第 6 个 Subagent）
- `shared/skills/STRUCTURE.md`：core skill 11 子目录分层蓝图（保留扁平文件名以兼容引用）
- `.spec-workflow/` 增 proposal / spec-delta 模板、specs/INDEX、changes/README

### Changed
- **通用化**：`shared/` 与根文档中约 90 个文件的具体框架 / 库 / 工具 / 路径写法改为 `<UPPER_SNAKE_CASE>` 占位符或抽象表述，消除 AUDIT §二.2 长期欠账；`flavors/` 栈专属内容保持不变
- 通用化产物精修：消除 `<UI_FRAMEWORK> 3`、遗留状态库名等批量替换痕迹
- `init-template.mjs`：新增 `.agents/plans/{active,archive,retrospectives,tasks}` 骨架生成，与 planning-rules 对齐
- `stop-validate.mjs`：收尾提示补充校验档位（L0 / L1 / L2a / R / L2b）与运行时验证要求
- 新增 `check-neutrality.mjs` 通用性门禁（扫描 `shared/` 与根文档），接入 `npm run check` 与 CI
- `frontend-admin-react` preset 标为 `installable: false`：`--preset` 明确报错并列出可安装项，`--list-presets` 标注"未实现·不可安装"，消除"选了却装不上"的误导（admin-antd-pro 仍为阶段 3 项）
- **代码层配置化**：新增 `shared/presets/flavor-patterns.json` + `lib/stack-patterns.mjs`，`post-edit-check.mjs` / `scan-project.mjs` 的框架判定标识符全部改为从 flavor 配置注入；无 profile 时中性降级。验证：uni-app 配置触发 4 条规则，React 配置零误报
- **11 个超长 skill 拆分 references**（api-skill 418→132、workflow-orchestration 359→129、uniapp 406→95、dev-delivery-lifecycle 775→67 等），主文件保留红线与指针；`check-skill-spec` 只对 >200 行告警，薄 skill 按设计允许
- `shared/hooks/validation-checklist.md`：新增 **R 审查档**（审本次改动而非重跑全仓）+ 运行时验证与记忆召回联动
- `shared/skills/core/governance-skill/references/memory-skill/memory-skill.md`：正文改为生产验证的**根因 / 修法 / 关联**三段式，纠正自动 recall 的错误认知
- 文档接入 preset 用法（README / QUICKSTART）

## [0.2.0] - 2026-12-12

### Added
- `LICENSE`（MIT）、`CONTRIBUTING.md`、`SECURITY.md`、`CODE_OF_CONDUCT.md`、`CHANGELOG.md`
- `check-open-source-hygiene.mjs` 开源脱敏硬门禁，配套的 `npm run check:hygiene` / `npm run check`
- GitHub Actions CI：adapter 一致性 + 多栈 smoke init + 脱敏门禁

### Changed
- 对外工具清单统一为 **Claude Code / Codex / CodeBuddy / Trae**，取消 Cursor 入口分发
- 叙事改为 **Multi-Stack Harness Generator**，明确 `AGENTS.md` 为唯一权威入口
- 全仓脱敏：清理本地绝对路径、内部仓库/产品名、内部 Jira 前缀与业务字段，统一为 `<UPPER_SNAKE_CASE>` 占位符
- `shared/.codebuddy-cursor-shared/` 重命名为 `shared/.codebuddy-shared/`
- `enhancements/multi-project-config/` 下带内部项目名的 skill 文件重命名为通用名 `multi-project-config-skill.md`

### Notes
- 发布渠道：GitHub 优先；`package.json` 保留 `private: true` 以防误发 npm。
- 首版内置 flavor：`react-nextjs`、`backend-node`、`database`、`fullstack`。

## [0.1.0] - 2026-12-01

- 初始公开快照：`shared/` 中性内核 + `flavors/` 多栈模块 + `enhancements/` 可选能力 + `init-template.mjs` 一键初始化。
