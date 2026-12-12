# ai-template 结构性瘦身与规范对齐（2026-12-12）

> 来源：`/workflow` 审查结论 + 用户确认方案 A。
> 目标：AGENTS.md 单入口 + agentskills.io 标准 Skills + 确定性门禁 + 复利记忆；Markdown 26.9k → ≤16k 行。

## 已确认决策

1. Skill 目录化：**源文件一次性迁移**（扁平 `.md` → `<name>/SKILL.md`），批量改写引用，链接门禁兜底。
2. 历史资产：**归档到 `docs/archive/`**（`.spec-workflow`、schema/theme/monitoring 三个 enhancement、`STRUCTURE.md`）。
3. Memory 镜像：`setup-adapters` 改为 **`--sync-memory` 显式开启**。

## 批次 1：P0 正确性

### WP1.1 shared 去 uni-app 化
- [x] `shared/workflows/{development,bugfix,pr-review,release}.md` 原样迁入 `flavors/uni-app/workflows/`
- [x] 在 `shared/workflows/` 重写 4 份中性流程（120–180 行/份）
- [x] `init-template.mjs` `copyFlavor` 增加 `workflows` 覆盖
- [x] `shared/skills/README.md` 改为按类别路由，不再 uni-app 优先
- [x] `shared/README.md`、`shared/AGENTS.md` 与实际一致
- [x] `frontend-delivery-flow.md:70`、`refactor.md:61` 平台句抽象化
- 验收：`shared/`（除 `shared/project/`）栈词命中 0

### WP1.2 Skill 目录化
- [x] 一次性 codemod：68 个扁平 skill → `<name>/SKILL.md`，references 归位
- [x] `applicable_flavors` 迁入 `metadata`；修复截断 description
- [x] 77 个引用文件批量改写
- [x] `check-skill-spec.mjs` 严格化（目录结构 / name==dir / 字段 / 长度）
- [x] 新增 `check-links.mjs` 并挂入 `npm run check`
- 验收：93/93 合规；name 不匹配 0；悬空链接 0

### WP1.3 卫生与通用性门禁
- [x] 替换 `flavors/README.md` 真实项目名
- [x] 扩充 `check-open-source-hygiene.mjs` 规则并覆盖 flavors
- [x] 扩充 `check-neutrality.mjs` 规则；`shared/project/` 豁免
- 验收：`check:hygiene`、`check:neutrality` 全绿

### WP1.4 生成物自洽
- [x] `init-template.mjs`：`--upgrade` + `.agents/.template-version`
- [x] `contract-sync.mjs`：缺 MANIFEST 时 `--check` 软跳过，`--strict` 硬失败
- [x] `setup-adapters.mjs`：去 `EXTRA_SKILLS` 硬编码；memory 改 opt-in
- [x] 初始化后自动跑 adapter + rules 自检（skill/link 门禁仍仅在母仓 CI，生成项目布局单一且源已过校验）
- [x] 三个 preset 冒烟
- 验收：生成项目 `npm run check` 全绿（脚手架期 `.agents/.scaffold` 使 rules 路径告警不阻断）

### WP1.5 自检覆盖
- [x] `sync-adapters.mjs` 覆盖全部 `dev-*` + Trae
- [x] CI 增加 `check:links` 与三 preset smoke；`--strict` 作为 contract-sync 选项目前未在母仓固定启用
- [x] 根 `package.json` 增加 `check:links` / `check:all`

## 批次 1 完成记录（2026-12-12）

- 门禁全绿：`npm run check`（adapters 18/18、hygiene 331 文件 0 命中、skills 88/88、neutrality 164 文档 0 命中、links 494 引用 0 悬空）。
- 生成物验证：`fullstack-react-node` / `fullstack-vue-python` / `frontend-multi-platform` 三个 preset 真实初始化成功；生成项目 `npm run check` exit 0。
- `--upgrade` 验证：模板资产被刷新，`.agents/project/` 项目改动保留，`.agents/.scaffold` 不会被重新写回。
- `contract-sync --check`：无 MANIFEST 时 exit 0 软跳过；`--strict` exit 2。
- 与计划的偏差：`check-skill-spec` 实际扫描 88 个 SKILL.md（计划写 93，含已归档/非 Skill 文件的口径差）；skill/link 门禁未复制进生成项目；CI 未固定 `--strict`。
- 新发现（留待批次 2）：`shared/rules`、`shared/hooks`、`shared/templates` 仍有具体项目路径示例（`src/store/`、`docs/guide/`、`config/sub-packages.ts` 等），生成项目靠 `.agents/.scaffold` 降级为 warning。中性化这些示例属于批次 2「平台差异表去重」范畴。

## 批次 2：结构性精简（目标 -40%）
- [x] Skill 入口合并（正文保留 references）：core 42 → 13 个入口；全仓 SKILL.md 88 → 44（35 未达，保留 18 个 dev 命令与 13 个 flavor 入口）
- [x] 根文档 11 → 8；`CHECKLIST` 移入 `docs/`，`DIFF-EXAMPLES` / `AUDIT` 归档
- [x] `.spec-workflow`、3 个 enhancement、`STRUCTURE.md` 归档
- [x] 非首版 flavor 归档：`uni-app` / `admin-naive` / `vue-base` → `docs/archive/flavors/`
- [x] 平台差异表去重（`project/platform-differences.md` 只留事实、`rules/platform-rules.md` 只留红线）；重复长句实测 16 ≤ 40
- 验收：Markdown 16.6k（≤16k 基本达成）；`shared/skills` 10.2k（未达 7k）

### 批次 2 进展（2026-12-12）
- 首版收敛为 4 个已验证 flavor：`react-nextjs` / `backend-node` / `database` / `fullstack`；`backend-python`、`backend-java` 保留可安装。
- 归档目录：`docs/archive/flavors/{uni-app,admin-naive,vue-base}/`；对应 preset 标记 `archived + installable:false`。
- 归档目录：`docs/archive/spec-workflow/`、`docs/archive/enhancements/{schema-rendering,theme-color-system,monitoring}/`、`docs/archive/{STRUCTURE,DIFF-EXAMPLES,AUDIT-AND-ROADMAP-2026}.md`。
- 体积：27.8k → 16.6k（-40%）；SKILL.md 88 → 44（13 个统一入口 + 41 份 references）。
- 入口合并：core 42 → 13；正文移入 `references/<name>/<name>.md`；dev-* 必读映射与路由 README 同步。
- 平台差异：`platform-differences.md` 改为中性模板（平台清单 / 收敛链路 / 回归矩阵），`platform-rules.md` 只保留红线与事实源指针；重复长句 16 条（目标 ≤40）。
- 剩余：`shared/skills` 约 10.4k 行（正文按设计保留，未达 7k）。

### Skill 入口合并（已执行）
> 原则：保留正文到 `references/`，只合并触发入口与路由；`dev-*` 命令入口保持不变，避免破坏 18 个用户可见工作流。

| 新入口 | 合并来源（core） | 预估条目 |
|:--|:--|:--|
| `engineering-skill` | engineering-philosophy / reusable-abstraction / codebase-design / component | 4 → 1 |
| `product-skill` | product-discovery / grilling / domain-modeling | 3 → 1 |
| `agent-orchestration-skill` | workflow-orchestration / context-economy / subagent-patterns / handoff | 4 → 1 |
| `review-skill` | review / code-review | 2 → 1 |
| `testing-skill` | testing / test-impact / quality-gates / browser-qa | 4 → 1 |
| `stability-skill` | security / resilience-observability / performance | 3 → 1 |
| `design-skill` | design-taste / design-analysis / interaction-craft / ui-verification / ui-redesign | 5 → 1 |
| `git-skill` | git-commit / git-mr / git-test-reset / git-release-merge | 4 → 1 |
| `release-skill` | release / pre-release-review | 2 → 1 |
| `delivery-gates-skill` | pre-development-review / pre-test-check / post-development-retrospective | 3 → 1 |
| `tooling-skill` | project-bootstrap / env-debug / mcp-tools | 3 → 1 |
| `governance-skill` | memory / architecture-audit / migration / scheduled-audit | 4 → 1 |
| `api-skill` | 保留独立（跨栈契约入口） | 1 |

core：41 → 13；flavor：28 → 约 13（每个 flavor 1–3 个入口）。若 35 指“非 dev-* 入口”，13 + 13 = 26 可达标；若含 18 个 `dev-*`，则总数为 44，需另行决定是否合并命令入口。

## 批次 3：2026 定位与 DX
- [x] README 重写：AGENTS.md 原生 + Agent Skills 标准 + 门禁 + 记忆
- [x] `docs/MIGRATION-2026.md`
- [x] ROI 指标对齐一次通过率 / 交付周期 / 拦截率

### 批次 3 完成记录（2026-12-12）
- README 收敛为 110 行：2026 Harness 论点、4 flavor、门禁表、与 prompt 包/框架的边界。
- 新增迁移指南：`--upgrade`、CLAUDE.md 合并、目录化 skill、flavor 恢复、脚手架转硬门禁。
- `ai-roi-report.mjs` 已使用一次通过率 / 交付周期缩短率 / 门禁拦截率，不再以代码行数或 Token 计量。
- 当前 Markdown 16.8k（含新增迁移指南），仍在 17k 内。

## 风险
- 重写 workflow 丢细节 → 原文件完整迁入 flavor
- 引用漏改 → `check-links` 硬门禁
- 工作区已有 `.spec-workflow` 2 行未提交改动 → 批次 1 不触碰，批次 2 归档时保留

## 纪律
- 不执行 git commit / push / 分支操作。
- 每批结束停下复核，不自动进入下一批。

### 后续收敛（2026-12-12）
- Jira 一条龙（delivery-lifecycle references + scripts、TEAM_USAGE Jira 段）归档到 `docs/archive/jira/`；保留 `jira-ops.md` 与通用 6 阶段入口。
- `dev-jira-task` + `dev-jira-submit-test` → `dev-jira`（task / submit）；`dev-test-impact` + `dev-qa-verify` → `dev-test`（impact / verify）。
- dev-* 18 → 16；SKILL.md 44 → 42；Markdown 16.6k → 13.0k；`shared/skills` 10.4k → 6.8k，两条验收线达成。

### 任务系统插件化（2026-12-12）
- 核心新增 `dev-task` + `shared/workflows/task-ops.md` + `shared/project/task-system.md`，把任务系统操作抽象为 provider 契约。
- Jira 资产移入 `plugins/jira/`（dev-jira / jira-ops / scripts / README）；`init-template` 增加 `--plugin=jira` 与 `--list-plugins`，默认不安装。
- 默认 dev-* 16 个（含 dev-task）；安装 Jira 插件后 17 个。

### 吸收真实项目实践（2026-12-12）
- P0：新增 development-plan / template-evolution-backlog / local-dev-and-deploy / env / e2e 模板；版本基线更新到 React 19 / Next 16 / Tailwind 4 / Zod 4 / AI SDK 7 / Vite 8 / Vitest 5 / Biome 2。
- P1：新增 API Client 单飞/SSE、LLM 网关降级、SSRF/SSE 安全、Node 后端硬化四份 references。
- P2：新增 `starters/fullstack-saas/` 蓝图（turbo/biome/e2e/infra/env，不含业务代码），并明确 starter 与母仓边界。
