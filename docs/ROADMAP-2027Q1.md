# agent-harness 当前状态与后续计划（2027 Q1）

> 更新日期：2026-12-31
> 当前基线：v0.13.0；28 个 Skill / 13 个适配器 / 168 项零依赖单测；双语文档站位于 `site/` VitePress。
> 历史排期与完成记录（Q1–Q3 原始计划）：见 [`archive/ROADMAP-2026-Q1-Q3.md`](./archive/ROADMAP-2026-Q1-Q3.md)。

## 1. 当前状态

- **工程底座**：`AGENTS.md` + `.agents/` 单一事实源、AAIF 一级平铺 Skill、12 项确定性 `check`、4 阶段 Hooks、`changes` 状态机、Skill Overlay、Manifest v2 无损升级与 ROI 统计；新增 `profiles/`（bundle/预算）、动态 `AGENTS.md` 路由、`ai-harness context/materialize` 与 pnpm 运行时 CLI。
- **多工具适配**：13 个工具入口（Claude / Codex / Cursor / Copilot / CodeBuddy / Trae / OpenCode / Gemini CLI / Cline / Windsurf / Zed / dsh / Antigravity）；Gemini CLI 已改为生成 `GEMINI.md` 薄路由入口。
- **参考吸收**：完成 `pstack`、`potato-skills`、`mattpocock-skills` 的精简吸收，覆盖证据化审查、盘问 frontier、测试 seam、工程原则、Skill 校验负测与文档写作原则。
- **Skill 质量**：`check-skill-spec` 校验一级平铺、扁平 references、frontmatter、重复名、`applicable_flavors` 真实 Flavor、description 触发词提示与正文完整性；`check:skills` 同时运行离线触发用例校验，覆盖 shared / Flavor / Enhancement / Plugin Skill 的正向、unexpected 与无技能场景，并告警跨 Skill 触发词重叠。
- **全局配置生态**：`ai-profiles` 已合仓到 `ai-template/ai-profiles/` 并通过 `npm run profiles:deploy` 部署；支持四端 provider/MCP/AGENTS 同步、`global-skills.json` 清单与 `ai-sync skills plan/check/apply/audit`、写前备份/恢复、copied 内容 drift 检测、`dev-*` 冲突提示，以及外部 Skill 的 commit/hash、最小年龄与签名验证策略。
- **B+ 重构进度**：Flavor 15 → 8，4 个 Enhancement Skill 合并为 `enhancement-governance` + 按需 references（全仓 38 → 28 Skill）；`standard` 缩为 17 Skill / 4 Agent / 6 templates；`larvacean`、`askslot`、`MonoOps` 已完成 pnpm 运行时迁移与 Enhancement 合并，`admin-ui-polish` 规则下沉 `admin-console-craft/references/visual-direction.md` 后移除重复 Skill；`huida` 已完成非 pnpm 自包含脚本迁移（24 Skill / 4 Agent / 0 活跃变更，历史变更已归档）；MCP 已拆为全局 `core` 3 个 + `ui` / `spec` / `code` 可选 packs，项目通过 `ai-harness mcp` 生成增量 `.mcp.json`（Claude）与受管 `.codex/config.toml`（Codex）。

## 2. 已完成里程碑（摘要）

| 版本 | 主题 | 关键交付 |
| :--- | :--- | :--- |
| v0.4.0 ~ v0.7.0 | 发布工程与多工具 | Release/校验和、迁移与锁文件、9 个适配器、changes v2、英文文档与示例 |
| v0.8 ~ v0.10 | 扩展与分发 | `--list-tools` / `--no-ci`、第三方 extension、Skill Catalog、Pages 安全开关 |
| v0.11 ~ v0.13 | 文档站与硬化 | VitePress 双语文档站、AskSlot 可选问答、变更单状态机、Skill Overlay、Manifest v2 孤儿清理、增量 Hooks |
| 2026-12-30 | 参考吸收与质量 | 证据化审查/原则/TDD seam、Skill 校验负测、Gemini `GEMINI.md` 路由、Flavor/触发词校验、全局 Skills 与备份能力 |
| 2026-12-31 | B+ 重构第一阶段 | `ai-profiles` 合仓与部署器、profiles/bundles/上下文预算、`ai-harness` 运行时 CLI、Flavor 合并 15→8、三项目 pnpm 迁移、MCP core/packs 分级 |

## 3. 后续候选（按价值排序）

1. **Skill 质量评测**：离线触发用例校验已覆盖全部容器并告警触发词重叠（`check:skills`）；下一步可扩充正反例规模与离线质量报告；真实模型 bench 只作为显式 opt-in，不进入默认 CI。
2. **外部 Skill 来源治理**：已落地 `global-skills.json` 外部条目 schema、commit + content hash 锁定、`minimumAgeDays` / `verifiedOnly` / 签名校验与 `ai-sync skills audit`；后续只需按真实来源补充抓取/缓存自动化。
3. **模板增强**：已提供可选 ADR、领域术语表与可重跑验证计划模板（仅 `full` 档装配，`standard` 保持核心 6 份）。
4. **装配策略复核**：README / QUICKSTART / AI-SETUP / ARCHITECTURE 已将 `minimal` 明确为小项目推荐档，并记录三档实测规模；已完成 Enhancement Skill 合并与 `admin-ui-polish` 去重，后续新增能力优先下沉 references / 项目 override，而不是继续增加常驻 Skill。
5. **适配器按需扩展**：只根据真实使用反馈增加工具目标，不追求覆盖数量。
6. **B / C 重构方案**：见 [HARNESS-REFACTOR-PROPOSAL.md](./HARNESS-REFACTOR-PROPOSAL.md)（B 为主体、按 C-ready 边界设计；含 `ai-profiles` 合仓、上下文预算、Skill/Agent/MCP 精简与三项目迁移路线）。

## 4. 发布门禁

- `npm run check`（12 项确定性门禁）全绿。
- `npm test`（当前 162 项零依赖单测）全绿。
- `node init-template.mjs /tmp/agent-harness-smoke --profile=standard --tools=codex --dry-run --yes` 通过。
- `git diff --check` 通过；文档/生成物（CATALOG、TOOL-MATRIX、search-index）无漂移。
- 不新增运行时依赖；升级保留 `.agents/project`、`.agents/memory`、`.agents/changes`、`overrides` 与插件工作流。

## 5. 明确暂缓

- 遥测与托管 catalog（需先有隐私与 opt-in 设计）。
- npm 正式发布决策（当前以 `npx github` 与 skills.sh 为主）。
- 50+ 工具全覆盖与付费 Skill 打包。
