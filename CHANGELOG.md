# Changelog

本文件记录 `agent-harness` 母仓自身的版本变化。格式参考 [Keep a Changelog](https://keepachangelog.com/)，版本遵循 [SemVer](https://semver.org/)。

## [Unreleased]

### Changed
- 合并 `i18n-governance` / `theme-governance` / `seo-governance` / `ai-safety-governance` 为统一入口 `enhancement-governance`，按启用项物化 `references/<topic>.md`（全仓 31 → 28 Skill；标准项目 27 → 23 Skill、描述 4324 → 3859 字符）。
- 将 `admin-ui-polish` 的通用判断流程与后台走查细则下沉到 `admin-console-craft/references/visual-direction.md`，项目专属资产与验证命令保留在 `.agents/overrides/admin-console-craft.md`，移除重复 Skill。
- `ai-harness materialize` 同步已启用 Enhancement 的 README；`check-ai-rules` 将 full 档专属模板视为可选路径，消除 standard 项目噪声告警。
- `change archive --legacy` 支持归档已完成、无 TBD 的旧格式变更单；slug 允许安全版本点号（禁止 `..`）。
- `materialize` 修复 Skill 文件排序差异导致的重复 `update` 误报，二次物化幂等；`huida` 完成非 pnpm 迁移并归档 14 个历史变更单。
- `ai-harness mcp` 新增 Codex 项目级受管 `.codex/config.toml` 生成（只写非默认 packs，保留项目自定义 TOML，支持备份/清理）；`context-budget` 同步统计 Codex 项目级 MCP。

## [0.13.0] - 2026-12-25

### Added
- 变更单状态机（`change.mjs`）：新增 `state.json`、`ai:change:status` 与 `ai:change:advance`（`discover → dor → implement → verify → review → dod → archived`），对 High Risk 变更进入 `dod` 强制校验 review 门禁/证据，并将归档变更单周期纳入 `ai:roi` 统计。
- 项目 Skill Overlay（`.agents/overrides/<skill>.md`）：`setup-adapters` 自动合并、`sync-adapters` 校验一致性、`doctor` 检测孤立 override，定制托管 Skill 零 `.template-new` 冲突。
- Manifest v2 自动孤儿清理：`--upgrade` 基于新旧 manifest 差集自动清理上游已移除且本地未修改的废弃托管文件（本地已自定义文件安全保留并告警），`--diff` 同步展示 `-` 删除项。
- `ADAPTER_REGISTRY` 统一声明工具内置 Hooks（Claude `.claude/settings.json` / Codex `.codex/hooks.json`），`gen-tool-matrix.mjs` 自动生成「内置 Hooks」列并同步双语 `TOOL-MATRIX`。

### Changed
- `post-edit-check.mjs` 支持读取 `PostToolUse` stdin 单文件增量扫描与 `--file=` / `--changed` 模式；移除硬编码目录白名单，改为排除噪声目录并支持 `stackPatterns.scanPrefixes` 自定义。
- `stop-validate.mjs` 常规收尾提醒降级为 `level: 'info'`（避免稀释 `ai:roi` 拦截率），并联动提醒处于 `discover`/`dor` 阶段但已有代码改动的活跃变更单。
- `shared/AGENTS.md` 收口为 48 行（严格 ≤50 行），工作流按「主入口 5 + 横切 3 + 治理 2」清晰分层，去重各 `dev-*` Skill 中重复的 Tier 0–3 委派文案。
- `check-ai-rules.mjs` 扩展覆盖 `.agents/memory`、`.agents/overrides`、`skills`/`agents` 内部路径巡检，并同时校验 `npm run <script>` 与 `pnpm <script>`。
- `flavor-patterns.json` 补齐 Node / Python（Alembic）/ Java（Flyway）迁移目录与 `next-env.d.ts` 生成物模式。

### Fixed
- `metrics.mjs` 与全部 Hook 脚本统一通过 `resolveHookRoot()` 解析项目根并支持 `--cwd=`，修复母仓执行 `ai:verify` 或单测时错误写入 `shared/.agents/metrics/ai-events.log` 的问题。
- `MOTHER_REPO_ONLY_SCRIPTS` 补齐 4 个母仓文档生成脚本（`gen-*.mjs`），防止安装/升级时泄漏到下游项目。
- 修复 `--tools=codex` 时 `hooksEnabled`、`--no-hooks` 与 `--upgrade` 保留 `hooksEnabled: false` 的一致性问题，以及 `sync-adapters.mjs` 漏检 `admin-console-craft` 与 `AGENTS.md` 行数单测转义缺陷。

## [0.12.4] - 2026-12-24

### Added
- 新增通用领域 Skill `admin-console-craft`：运营后台权限键单一来源与 fail-closed、管理员身份隔离、游标分页与载荷裁剪、首屏分包预算、视图接线清单与审计留痕（沉淀自 AskSlot / Larvacean 的后台实践）。
- `stability-security` 增补「多应用 / 多实例命名空间隔离」：认证 Cookie 前缀、浏览器本地状态、缓存/队列/幂等键前缀、本地编排 project name 固定。
- `testing-qa` 增补慢上游超时等待、多语言断言与并行环境复跑纪律；`browser-qa` 增补对应验收要点。
- `dev-review` / `diff-reviewer` 增补后台权限 fail-closed、管理端身份隔离、多应用命名空间与文档同步审查项。
- `docs-sync-auditor` 增补文档站/演示站导航与深链、生成物禁手改、基线数字需附测量命令。
- `memory-governance` 增补「跨项目复用踩坑回流上游模板」与模板漂移复核规则。
- `engineering-craft` 新增 `references/workspace-build-order.md`：单仓多包产物重建顺序、类型声明链式重建、`dist` 重建后重启 dev server 与 worktree 依赖安装。
- `ai-safety-governance` 新增检索质量与评测回归章节：配置变更清理作用域语义缓存、分数量纲阈值不可混用、拒答不暴露内部判据。
- `testing-qa/references/browser-qa.md` 新增运行环境就绪（无显示/无系统浏览器）与稳定性纪律（首败优先、慢上游、多语言、并行复跑）。
- `dev-release` 新增发布演练（迁移回放、备份恢复、限流演练与 scratch 隔离）；`dev-gate` DoD 增补文档门禁与后台权限/命名空间验证项。
- `stability-security/references/performance.md` 新增首屏预算与分包（重库独立 chunk、按需预取、刷新保留旧数据）。
- `admin-console-craft` 新增「视觉方向两遍法」（2–3 方向对比 → 确认 → Token 落地 → 减法自审）。
- 7 个 agent 对齐新边界：`ui-ux-designer`（多方向对比 + 后台场景）、`qa-verifier`（环境就绪/首败优先/慢上游）、`test-writer`（夹具幂等/断言稳定）、`diff-reviewer`（只报 diff 引入 + 覆盖范围）、`code-researcher`（源码 vs 产物 + 影响面）、`planner`（AC/Verify/No-Go/并行边界）、`docs-sync-auditor`（项目事实源校准）；`memory-governance` 角色表同步。
- `memory-governance` 的 Tier 2/3 编排与委派五铁律收敛为入口路由，统一由 `dev-orchestrate` 及其 `references/subagent-protocol.md` 承载，消除重复口径。
- 生成项目的 `.github/workflows/ai-harness.yml` 与母仓对齐：`actions/checkout@v7`、`actions/setup-node@v7`、Node 22。

### Changed
- `theme-governance` 增补模式 + 主题色正交维度、主题色 Token 边界与首屏初始化一致性要求。
- `i18n-governance` 增补词典合并顺序（基础词典优先）、键集合对称与未映射错误码本地化兜底。
- `engineering-craft` 的 UI 晋升 L3 改为中性表述（共享设计系统包或各端自有 UI 套件）。
- `contract-sync-skill` 补充 `contract-check` 的 `zod-enum` / `const-array` / `object-keys` 解析模式；`shared/changes/README.md` 补充归档索引与 CI 门禁说明。
- `change.mjs` 章节校验兼容编号标题与「非目标 / Explicit No-Go」写法。
- 移除误带入的 Huida 文档助手挂件 `docs/assets/huida-widget.js` 及所有页面引用。

### Fixed
- `.codex/hooks.json` 修正为真实结构（顶层 `description` + `hooks`、`matcher` 为正则字符串），`doctor.mjs` 新增 Codex Hooks 结构与接线校验。
- `contract-check.mjs` 支持 Zod 枚举、常量数组与对象键值域解析（先前会解析失败或误配）。

## [0.12.3] - 2026-12-17

### Fixed
- 非 Node 根项目的 `AGENTS.md` 也压回 ≤50 行：合并 sync/check 命令块。

## [0.12.2] - 2026-12-17

### Fixed
- `AGENTS.md` 恢复 ≤50 行：已安装栈 Skill 清单移到 `.agents/stack-skills.md`，AGENTS 只保留一行指针。
- 生成项目新增 `stack-skills.md` 托管文件；升级会自动补全。

## [0.12.1] - 2026-12-17

### Added
- 中英文双站：`index/docs/catalog/search` 增加 `.zh-CN.html` 版本，页面互链并声明 `hreflang`。
- 新增中文零克隆提示词 `docs/ai-bootstrap.zh-CN.txt` 与中文发布帖 `docs/LAUNCH.zh-CN.md`。
- 新增中英文发布长文页面 `docs/blog.html` / `docs/blog.zh-CN.html`，并接入导航与搜索索引。

### Changed
- 公开网址统一为 `https://harness.owenyuan.dev`；包与 GitHub 仓库 homepage 同步更新。
- 博客页补齐 OG / Twitter 卡片，社交预览图更新为自定义域名版本。

## [0.12.0] - 2026-12-17

### Changed
- 产品与仓库重命名为 **Agent Harness**：GitHub 仓库 `owenyuan-dev/agent-harness`，包名 `agent-harness`。
- 保留 `ai-template` / `ai-template-setup` bin 别名与旧 adapter marker 兼容，已有生成项目可平滑升级。
- 文档站、README、AI-SETUP、发布帖、社交预览图全部切换新品牌。

### Added
- 新增 `npm run hooks:install` 与 `.githooks/pre-push`：推送前自动重建 `docs/search-index.json`，索引未提交时阻断推送。
- 新增分发资产：`assets/social-preview.svg/png`、`docs/LAUNCH.md` 与文档站 OG/Twitter 卡片。

## [0.11.2] - 2026-12-17

### Changed
- 公开联系方式统一为 `hello@owenyuan.dev`；`package.json` author 增加 email 与 `https://owenyuan.dev`。
- README、SECURITY、CODE_OF_CONDUCT 与文档站 footer 均加入公开联系入口（89 项单测）。

## [0.11.1] - 2026-12-17

### Changed
- 新增零克隆 AI 提示词（README / AI-SETUP / `docs/ai-bootstrap.txt`），AI 自行拉取模板，用户无需下载仓库。
- 提交身份切换为 `Yuan Cheng <249908231+owenyuan-dev@users.noreply.github.com>`；`.mailmap` 统一历史作者显示。

## [0.11.0] - 2026-12-17

### Changed
- 默认文档改为英文：`README.md` / `QUICKSTART.md` 为英文，中文保留 `README.zh-CN.md` / `QUICKSTART.zh-CN.md`。
- 新增 AI-first 接入：`AI-SETUP.md` / `AI-SETUP.zh-CN.md` 提示词与 `scripts/one-click-setup.mjs` 一键安装脚本。
- 页内导航与 Docs Hub 增加 AI setup 入口；`agent-harness-setup` bin 入口对外可用。
- 文档站已部署到 GitHub Pages：`https://harness.owenyuan.dev/`。

## [0.10.2] - 2026-12-16

### Added
- 新增 `docs/search.html` 与 `docs/search-index.json`，支持 Markdown 标题/正文搜索；`check:search` 纳入门禁。
- 文档站首页与 Docs Hub 增加页内锚点导航（Features / Quickstart / Tools / Documentation 等）。
- 搜索页支持分类筛选与相关度/标题/路径/章节排序；新增 `docs/PAGES-SETUP.md`。

## [0.10.1] - 2026-12-16

### Added
- 新增 `docs/skills.json` 与 `docs/catalog.html`，提供搜索、类型筛选与来源链接的交互式 Catalog。
- 新增 `docs/docs.html` 统一文档导航页；三个 HTML 页面共享 Home / Docs / Catalog / GitHub 导航。
- 新增 `tests/site.test.mjs`，校验静态站内链与导航一致性（84 项单测）。

## [0.10.0] - 2026-12-16

### Added
- 新增 `docs/CATALOG.md` 自动生成与 `check:catalog` 门禁，覆盖全部 37 个 Skill（82 项单测）。
- Pages workflow 保留 `ENABLE_PAGES` 开关；`GITHUB_TOKEN` 无权创建 Pages 站点，需仓库管理员在设置中启用。

## [0.9.0] - 2026-12-16

### Added
- 新增 `--list-tools`（支持 `--json`）与 `--no-ci`；工具列表直接来自 adapter registry，CI 模板可按需关闭（79 项单测）。
- 抽出 `shared/lib/install-content.mjs`，`init-template.mjs` 从 997 行降至 837 行。
- 新增第三方扩展机制：`ai:extension:validate/add/list/remove`，只安装 Skills 与规则，记录到 `.agents/extensions/installed.json`（79 项单测）。

## [0.8.1] - 2026-12-16

### Fixed
- 工具矩阵生成器统一 Windows 路径分隔符，修复 Windows `npm run check` 失败。
- 工具矩阵、扩展清单与链接检查归一化 CRLF，兼容 Windows checkout。
- `skills` 发现 job 不再依赖 ANSI 输出 grep，保持 advisory。

## [0.8.0] - 2026-12-16

### Added
- 工具能力矩阵改为由 `ADAPTER_REGISTRY` 自动生成（中英文），新增 `check:tool-matrix` 门禁与单测，测试总数达到 76 项。
- 抽出 `shared/lib/file-ops.mjs`（托管复制、冲突处理、manifest 写入），`init-template.mjs` 降至 997 行。
- 新增 Pages 自动部署 workflow（`ENABLE_PAGES=true` 开关），启用仓库 Pages 后自动发布 `docs/`。
- 新增 Windsurf（`.windsurf/skills`）与 Zed（原生 `.agents/skills`）适配器，工具总数达到 11；新增 smoke（77 项单测）。
- 新增 `extensions.json` 自动生成与 `check:extensions` 门禁，统一暴露 flavors / enhancements / plugins 的路径、Skills、规则与 preset（78 项单测）。
- CI 增加 `skills` CLI advisory job，真实验证 `npx skills add . --list` 可发现全部 Skill（当前 37 个）。
- 新增英文运维文档：`docs/CHECKLIST.en.md`、`docs/EXTENDING.en.md`、`docs/EXTERNAL-SKILLS.en.md`。

## [0.7.0] - 2026-12-16

### Added
- 新增 `ai:import`，把 CLAUDE.md / AGENTS.md / Cursor / Copilot / CodeBuddy / Trae 规则汇总到 `.agents/project/imported-rules.md`。
- 新增 `ai:convert`，支持 claude / agents / copilot / cursor 四种目标格式互转，默认仅输出不写盘。
- 新增 `tests/import-rules.test.mjs`，覆盖导入幂等与格式转换。
- manifest 升级到 schema v2（保留逐文件 SHA-256），`ai:status` 输出 schemaVersion。
- 新增 `ai:update`，默认通过 `npx github:owenyuan-dev/agent-harness --upgrade` 升级，支持 `--check`、`--dry-run`、`--print-command` 与 `AI_TEMPLATE_SOURCE`。
- 新增 `tests/template-update.test.mjs`，覆盖漂移检查与命令预览。
- CLI 改为严格参数解析：未知 flag 退出 2；新增 `--json`（日志走 stderr）与 `--diff`（dry-run 输出 `+ / ~ / =`）。
- Adapter 注册表抽到 `shared/scripts/ai-hooks/lib/adapter-registry.mjs`，由 init / setup / sync 共用，工具清单不再重复定义。
- 抽出 `shared/lib/cli.mjs` 与 `shared/lib/render.mjs`，安装器主体继续向薄入口收敛。
- 新增严格参数、`--json`、`--diff` 单测，测试总数达到 72 项。
- 新增 OpenCode（`.opencode/skills` + `.opencode/agents`）、Gemini CLI（`.gemini/skills`）与 Cline（`.cline/skills`）适配器，三者均原生读取 `AGENTS.md`。
- 新增三工具生成项目 smoke 与 `sync-adapters` 漂移校验，测试总数达到 73 项。
- changes v2：`ai:change:new --full` 可生成 `design.md` 与 `specs/requirements.md`；validate 支持 ADDED / MODIFIED / REMOVED 与 `### Requirement:` 校验。
- 新增 changes v2 单测，测试总数达到 74 项。
- 新增 `docs/index.html` 静态文档站首版（零构建、无站点框架），可直接由 GitHub Pages 以 `/docs` 目录托管。
- 新增英文核心文档：`QUICKSTART.en.md`、`docs/ARCHITECTURE.en.md`、`docs/TOOL-MATRIX.en.md`、`docs/PLAYBOOK.en.md`。
- `examples/demo.mjs` 支持 `--tools` / `--profile`；新增中英文 examples gallery（前端 / Python 后端 / 全栈多工具）。
- CI 增加 macOS / Windows 跨平台 job（核心单测 + demo smoke）。
- 新增 Bug / Feature Issue 表单、PR 模板、`docs/GOOD-FIRST-ISSUES.md` 与 CONTRIBUTING 贡献流程更新。
- 新增目标路径为文件时的安全失败测试，避免初始化误删用户文件。

## [0.4.0] - 2026-12-16

### Fixed
- 修正 README / QUICKSTART 中未替换的 npx 组织占位符，改为真实仓库路径。
- `shared/AGENTS.md` 收敛至 50 行，与“≤50 行”对外口径一致。
- 开源卫生门禁新增 `unreplaced-placeholder` 规则，防止组织占位符再次入库。
- `--enhancement` 帮助补齐 `seo` / `ai-safety`，与 `ENHANCEMENT_OPTIONS` 实际能力一致。
- `frontend-web` Preset 的 Next.js 版本说明由 15 修正为 16，与 Flavor 实现对齐。
- `docs/ARCHITECTURE.md` 中 `AGENTS.md` 行数口径统一为 ≤50 行。

### Added
- `package.json` 声明 `engines.node >= 20`，与文档前置条件对齐。
- 新增 `test:coverage` 脚本（Node 原生覆盖率）与 Dependabot 配置。
- 新增根目录 `skills.sh.json`，让 `npx skills add` 能发现 `shared/`、Flavor、Plugin 与 Enhancement 下的全部 Skill。
- Cursor / Copilot Adapter 升级为“薄入口 + Skills/Subagents 镜像”，并纳入 `sync-adapters` 漂移校验。
- 新增 `--version`、`--list-enhancements` CLI 命令，便于脚本化与增强包发现。
- 新增 `README.en.md` 与 `docs/TOOL-MATRIX.md`，补齐英文入口与多工具能力矩阵。
- 新增 `tests/skills-discovery.test.mjs` 与 `tests/adapters.test.mjs`，覆盖发现路径、镜像落点与漂移检测。
- 新增 `ai:verify` 通用提交前门禁（支持 `--all` 全量扫描），非 Claude 工具与 CI 可复用同一套 Secret / 生成物 / 破坏性 DDL 检查。
- 新增 `ai:change:new|validate|archive|list`，把 `.agents/changes/` 从约定升级为可校验、可归档的轻量 Spec 流程。
- 新增 `ai:status` / `ai:outdated`，按 manifest SHA-256 报告 clean / modified / missing / pending-merge。
- `.githooks/pre-commit` 统一调用 `ai:verify`；最小装配档也包含变更单与模板状态脚本。
- 新增 `tests/verify.test.mjs`、`tests/change.test.mjs`、`tests/template-status.test.mjs`。
- `package.json` 补齐 `repository` / `homepage` / `bugs` / `author` / `files`；npm 发布本季度暂缓。
- 新增 tag 触发的 Release workflow，自动打包 tgz 并生成 `SHA256SUMS`。
- CI 扩展 Node 20 / 22 / 24 矩阵，覆盖三个运行时版本。
- 生成项目默认写入 `.github/workflows/ai-harness.yml`，开箱执行 `ai:verify` 与 `check`。
- 新增 `docs/ROADMAP-2027Q1.md`，记录后续处理、季度排期与已定决策。

### Security
- `init-template` 自检命令改用 `execFileSync(process.execPath, …)`，避免 shell 拼接。
- 模板复制拒绝跟随源目录中的符号链接，防止把仓库外文件带进目标项目。
- 发布包排除 `shared/.agents/` 下的运行时日志，避免指标数据进入 npm tarball。

## [0.3.0] - 2026-12-13

### Changed（2026 AAIF 原生正交架构升级）
- **打破四层套娃 → AAIF 双层正交**：移除重复的 `shared/rules/`、`shared/workflows/`、`shared/hooks/` 与 `shared/skills/core/` 二级嵌套，所有 Skill 统一一级平铺到 `shared/skills/<name>/SKILL.md`（原生兼容 AAIF / Claude Code / Codex / OpenCode 自动发现），`references/` 严格单层扁平。
- **命令与领域能力收敛**：
  - `dev-*` 工作流从 16 收敛为 **9 个正交命令**（`dev-discover` / `dev-development` / `dev-bugfix` / `dev-refactor` / `dev-review` / `dev-test` / `dev-gate` / `dev-release` / `dev-task`）。
  - 通用领域 Skill 从 13 收敛为 **6 个高密度自包含包**（`engineering-craft` / `stability-security` / `testing-qa` / `design-craft` / `git-delivery` / `memory-governance`）。
  - `shared/project/` 11 → **4 份高维护率事实源**（`overview.md` / `conventions.md` / `testing-env.md` / `task-system.md`）；`shared/templates/` 18 → 精简高频模板；`shared/plans/` 升级为轻量 Spec 变更目录 `shared/changes/`。
- **动态渲染根 `AGENTS.md`**：`init-template.mjs` 按实装 Flavors / Enhancements / Plugins 动态填充 `<!-- STACK_SKILLS_START --> ... <!-- STACK_SKILLS_END -->` 精确路径，彻底清零占位符断链与错名引用。
- **仓库本体减重**：创建 Git 标签 `archive/v1-legacy` 完整留底历史归档，从 `main` 移除 138 文件 / 15.6k 行的 `docs/archive/`，更新 `docs/MIGRATION-2026.md` 找回指南。

### Added（Executable Harness 硬传感器 + 5 大增强包 + 按需装配 + 零依赖单测）
- **4 个新可选增强包（共 5 包）**：新增 `i18n`（多语言文案治理 + 开关门控硬编码检测）、`theme`（语义 Design Tokens + 开关门控散色检测）、`seo`（元数据/OG/爬虫协议治理）与 `ai-safety`（Prompt 防注入、结构化校验、Token 成本预算与日志脱敏），与原有 `multi-project-config` 组成完整按需增强层。
- **全链路确定性硬门禁**：新增 `pre-tool-guard.mjs`（PreToolUse 拦截危险 `rm -rf`、`git push --force`/直推主干、`--no-verify`、`publish`、`curl | bash` 与 `.env.prod*` 写入，默认接入 `.claude/settings.json`）；`post-edit-check.mjs` 与 `scan-sensitive.mjs` 共用 `lib/sensitive-patterns.mjs`，对 4 类红线（明文密钥、手改生成物、未带 `-- allow-destructive` 豁免的破坏性 DDL、`--strict-contract` 契约漂移）执行 `exit 2` 硬阻断；普通质量提示保持 `exit 0` 软告警（支持 `--warn-only` 降级），并修复 `contract-check.mjs` 根目录定位与虚拟环境静态检查适配。
- **多栈实战反哺与学习文档**：新增轻量 `vue-admin` Flavor，并在各技术栈专项 Skill 中吸收多端全栈、流式 SSE、反应式网关、只读 SQL 守卫、MCP 桥接与端到端测试模板的实战避坑；补齐架构原理（`docs/ARCHITECTURE.md`）、实战剧本（`docs/PLAYBOOK.md`）与二次扩展（`docs/EXTENDING.md`）三份学习指南。
- **按需装配、六工具生态与一键体检**：
  - `init-template.mjs` 新增 `--profile=minimal|standard|full`、`--tools=claude,codex,cursor,copilot,codebuddy,trae`（默认仅 `claude`；`cursor` 生成 `.cursor/rules/ai-harness.mdc`，`copilot` 无损生成 `.github/copilot-instructions.md`）、`--help` 与 `package.json` `bin` 入口（支持 npx github 免 clone 直跑）。
  - 新增 `scripts/ai-hooks/doctor.mjs`（`npm run ai:doctor`，支持 `--json`），一条命令体检 Node 版本、`AGENTS.md` 占位符、一级 Skills、四阶段 Hooks 接线、`sync-adapters`、`check-ai-rules` 与 `contract-sync`。
  - 默认无损合并 `.claude/settings.json` 四阶段 Hooks（支持 `--hooks` / `--no-hooks`）及可选 `--git-hooks`（`.githooks/pre-commit`），升级支持 `--prune-legacy` 自动清理旧版四层残留。
- **强化母仓校验门禁**：`check-skill-spec.mjs` 硬拦截二级嵌套与 `references/` 套娃；`check-links.mjs` 新增 `AGENTS.md` / `SKILL.md` 技能名路由校验；`sync-adapters.mjs` 全面对齐一级 AAIF Skill 与 `stack-profile.json` 配置工具。
- **零依赖自动化单测**：新增 `tests/*.test.mjs`（Node 20+ 原生 `node:test`，**27 项用例全绿**，覆盖三档初始化、动态 `AGENTS.md`、无损 Hooks 合并、多工具按需派生、升级保留、增强包装配、硬阻断 Hooks 与契约同步），接入 `npm test` 与 GitHub Actions CI。

## [0.10.0] - 2026-12-12

### Added（多 Agent 编排协议）
- 新增第 10 个正交工作流 `dev-orchestrate`：主控 + Worker 角色抽象、任务 DAG 派发、DoR/DoD 证据验收，配套 `references/orca-commands.md` 与 `references/templates.md`
- `sync-adapters` 必装清单纳入 `dev-orchestrate`；根 `AGENTS.md` / README / TEAM_USAGE / QUICKSTART / ARCHITECTURE 路由口径由 9 个同步为 10 个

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
