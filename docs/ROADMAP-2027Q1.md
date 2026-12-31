# agent-harness 当前状态与后续计划（2027 Q1）

> 更新日期：2026-12-30
> 当前基线：v0.13.0；38 个 Skill / 13 个适配器 / 142 项零依赖单测；双语文档站位于 `site/` VitePress。
> 历史排期与完成记录（Q1–Q3 原始计划）：见 [`archive/ROADMAP-2026-Q1-Q3.md`](./archive/ROADMAP-2026-Q1-Q3.md)。

## 1. 当前状态

- **工程底座**：`AGENTS.md` + `.agents/` 单一事实源、AAIF 一级平铺 Skill、12 项确定性 `check`、4 阶段 Hooks、`changes` 状态机、Skill Overlay、Manifest v2 无损升级与 ROI 统计。
- **多工具适配**：13 个工具入口（Claude / Codex / Cursor / Copilot / CodeBuddy / Trae / OpenCode / Gemini CLI / Cline / Windsurf / Zed / dsh / Antigravity）；Gemini CLI 已改为生成 `GEMINI.md` 薄路由入口。
- **参考吸收**：完成 `pstack`、`potato-skills`、`mattpocock-skills` 的精简吸收，覆盖证据化审查、盘问 frontier、测试 seam、工程原则、Skill 校验负测与文档写作原则。
- **Skill 质量**：`check-skill-spec` 校验一级平铺、扁平 references、frontmatter、重复名、`applicable_flavors` 真实 Flavor、description 触发词提示与正文完整性；`check:skills` 同时运行离线触发用例校验（20 条用例，覆盖 17 个 shared Skill 的正向与 unexpected 场景）。
- **全局配置生态**：`ai-profiles` 已支持四端 provider/MCP/AGENTS 同步、`global-skills.json` 清单与 `ai-sync skills plan/check/apply`、写前备份/恢复、copied 内容 drift 检测与 `dev-*` 冲突提示；生态调研结论已沉淀在本地 `ai-cli-unified` 系列的 05 调研文档。

## 2. 已完成里程碑（摘要）

| 版本 | 主题 | 关键交付 |
| :--- | :--- | :--- |
| v0.4.0 ~ v0.7.0 | 发布工程与多工具 | Release/校验和、迁移与锁文件、9 个适配器、changes v2、英文文档与示例 |
| v0.8 ~ v0.10 | 扩展与分发 | `--list-tools` / `--no-ci`、第三方 extension、Skill Catalog、Pages 安全开关 |
| v0.11 ~ v0.13 | 文档站与硬化 | VitePress 双语文档站、AskSlot 可选问答、变更单状态机、Skill Overlay、Manifest v2 孤儿清理、增量 Hooks |
| 2026-12-30 | 参考吸收与质量 | 证据化审查/原则/TDD seam、Skill 校验负测、Gemini `GEMINI.md` 路由、Flavor/触发词校验、全局 Skills 与备份能力 |

## 3. 后续候选（按价值排序）

1. **Skill 质量评测**：离线触发用例校验已落地（`check:skills`）；下一步可扩充正反例规模与离线质量报告；真实模型 bench 只作为显式 opt-in，不进入默认 CI。
2. **外部 Skill 来源治理**：若引入 `npx skills` / 外部仓库，增加 commit + content hash 锁定、`git.minimumAge` / `verifiedOnly` 策略与审计流程。
3. **模板增强**：已提供可选 ADR、领域术语表与可重跑验证计划模板（仅 `full` 档装配，`standard` 保持核心 6 份）。
4. **装配策略复核**：基于真实项目度量 `minimal / standard / full` 的默认 Skill 集合，优先减少重复规则而非继续增加 Skill。
5. **适配器按需扩展**：只根据真实使用反馈增加工具目标，不追求覆盖数量。

## 4. 发布门禁

- `npm run check`（12 项确定性门禁）全绿。
- `npm test`（当前 142 项零依赖单测）全绿。
- `node init-template.mjs /tmp/agent-harness-smoke --profile=standard --tools=codex --dry-run --yes` 通过。
- `git diff --check` 通过；文档/生成物（CATALOG、TOOL-MATRIX、search-index）无漂移。
- 不新增运行时依赖；升级保留 `.agents/project`、`.agents/memory`、`.agents/changes`、`overrides` 与插件工作流。

## 5. 明确暂缓

- 遥测与托管 catalog（需先有隐私与 opt-in 设计）。
- npm 正式发布决策（当前以 `npx github` 与 skills.sh 为主）。
- 50+ 工具全覆盖与付费 Skill 打包。
