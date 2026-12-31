# agent-harness 路线图（2027 Q1）

> 更新日期：2026-12-31
>
> 当前基线：v0.13.0；28 个 Skill / 13 个适配器 / 170 项零依赖单测；双语文档站位于 `site/` VitePress。
>
> 历史排期与完成记录见 [`archive/ROADMAP-2026-Q1-Q3.md`](./archive/ROADMAP-2026-Q1-Q3.md)。

## 1. 当前状态

- **工程底座**：`AGENTS.md` + `.agents/` 单一事实源、AAIF 一级平铺 Skill、12 项确定性门禁、4 阶段 Hooks、`changes` 状态机、Skill Overlay、Manifest v2 无损升级与 ROI 统计；提供 `profiles/`（bundle / 预算）、动态 `AGENTS.md` 路由、`ai-harness context/materialize` 与 pnpm 运行时 CLI。
- **多工具适配**：13 个工具入口（Claude Code、Codex、Cursor、GitHub Copilot、CodeBuddy、Trae、OpenCode、Gemini CLI、Cline、Windsurf、Zed、DeepSeek Harness、Antigravity）；Gemini CLI 使用 `GEMINI.md` 薄路由入口。
- **Skill 质量**：`check-skill-spec` 校验一级平铺、扁平 references、frontmatter、重复名、`applicable_flavors`、description 触发词与正文完整性；`check:skills` 运行离线触发用例并告警跨 Skill 触发词重叠。
- **全局配置与运行时**：`ai-profiles/` 管理 provider、MCP packs、全局 AGENTS 与全局 Skill 清单；`ai-sync` 支持写前备份、恢复、copied 内容 drift 检测、外部 Skill 的 commit/hash 与策略审计；`ai-harness mcp` 按项目生成增量 MCP 配置。
- **文档与发布**：VitePress 双语文档站、Skill 交互目录、确定性链接/目录/搜索门禁、社交预览与发布资产。

## 2. 已完成里程碑（摘要）

| 版本 | 主题 | 关键交付 |
| :--- | :--- | :--- |
| v0.4.0 ~ v0.7.0 | 发布工程与多工具 | Release / 校验和、迁移与锁文件、9 个适配器、changes v2、英文文档与示例 |
| v0.8 ~ v0.10 | 扩展与分发 | `--list-tools` / `--no-ci`、第三方 extension、Skill Catalog、Pages 安全开关 |
| v0.11 ~ v0.13 | 文档站与硬化 | VitePress 双语文档站、变更单状态机、Skill Overlay、Manifest v2 孤儿清理、增量 Hooks |
| 2026-12-30 | 参考吸收与质量 | 证据化审查 / 原则 / TDD seam、Skill 校验负测、Flavor / 触发词校验、全局 Skills 与备份能力 |
| 2026-12-31 | 装配体系升级 | `ai-profiles` 合仓与部署器、profiles / bundles / 上下文预算、`ai-harness` 运行时 CLI、Flavor 合并、MCP core/packs 分级 |

## 3. 后续候选（按价值排序）

1. **Skill 质量评测**：扩充正反例规模与离线质量报告；真实模型 bench 仅作为显式 opt-in，不进入默认 CI。
2. **外部 Skill 来源治理**：在现有 commit / content hash / 年龄 / 签名校验基础上补充抓取与缓存自动化。
3. **模板增强**：维护可选 ADR、领域术语表与可重跑验证计划模板；`standard` 保持核心 6 份。
4. **装配策略复核**：新增能力优先下沉 references 或项目 override，避免常驻 Skill 与上下文继续膨胀。
5. **适配器按需扩展**：只根据真实使用反馈增加工具目标，不追求覆盖数量。
6. **文档体验**：持续优化双语内容一致性、移动端阅读与 Skill 目录检索。

## 4. 发布门禁

- `npm run check`（12 项确定性门禁）全绿。
- `npm test`（当前 170 项零依赖单测）全绿。
- `node init-template.mjs /tmp/agent-harness-smoke --profile=standard --tools=codex --dry-run --yes` 通过。
- `git diff --check` 通过；文档/生成物（CATALOG、TOOL-MATRIX、search-index）无漂移。
- 不新增运行时依赖；升级保留 `.agents/project`、`.agents/memory`、`.agents/changes`、`overrides` 与插件工作流。

## 5. 明确暂缓

- 遥测与托管 catalog（需先有隐私与 opt-in 设计）。
- npm 正式发布决策（当前以 `npx github` 与 skills.sh 为主）。
- 50+ 工具全覆盖与付费 Skill 打包。
