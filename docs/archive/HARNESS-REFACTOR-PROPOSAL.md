# Harness 重构分析与方案（B / C 路线）

> 日期：2026-12-31
> 状态：执行中（阶段 1-5 已落地：ai-profiles 合仓、profiles/context/materialize/ai-harness CLI、Flavor 合并、larvacean/askslot/MonoOps 迁移、MCP core/packs 分级）
> 关联：[ROADMAP-2027Q1.md](../ROADMAP-2027Q1.md)

## 1. 摘要

当前 Harness 的问题不是单个 `SKILL.md` 太长，而是**常驻暴露面与工程重复面偏大**：

- 原先 6 个全局 MCP Server 会向每个会话注入工具定义，通常远大于 Skill 描述的开销；现已降为全局 `core` 3 个 + 项目按需 packs；
- 单个标准项目装载 28–33 个 Skill、8 个 Agent，Skill 描述约 1.3–1.5k tokens；
- 每个项目重复复制 26 个通用脚本（约 144–173KB）与完整的 `.claude/skills` 镜像；
- 全局 `AGENTS.md` 与项目 `AGENTS.md` 存在规则重复；
- 历史 `changes / memory` 资产缺少归档边界，部分项目已经明显膨胀。

**建议路线：B+（三平面重构为主体，按 C-ready 边界设计）。** 先解决全局/项目分层、Skill 精简、MCP 分级和通用运行时复用；当资产稳定后，再把同一套边界包装成固定版本包或插件，进入 C 路线，而不是现在直接跳到纯包/插件分发。

## 2. 上一轮分析存档

### 2.1 当前装配量化（基于三个实际项目）

三个项目均使用 `standard` 档位，覆盖 pnpm 全栈 Monorepo 与 Vue + Python + Java 混合仓：

| 项目类型 | Skill 数 | Agent | 通用脚本复制 | 项目脚本 | `.agents/changes` | Memory |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| 项目 A：全栈 Monorepo | 32 | 8 | 26 个 / ~168KB | 42 | 80 文件 / 4.5k 行 | 28 文件 / 602 行 |
| 项目 B：全栈 Monorepo | 33 | 8 | 26 个 / ~173KB | 39 | 219 文件 / 32k 行 | 23 文件 / 508 行 |
| 项目 C：Vue + Python + Java | 28 | 8 | 28 个 / ~144KB | 12 | 39 文件 / 1.6k 行 | 6 文件 / 172 行 |

补充观察：

- 项目 B 存在项目自定义 Skill `admin-ui-polish`，与通用设计/后台 Skill 有职责重叠。
- 项目 C 仍有 4 个母仓专用生成脚本，且缺少新版的 `admin-console-craft`，说明生成项目需要统一的 `prune/doctor` 清理能力。
- 项目 A 同时存在 `.spec-workflow/` 与 `.agents/changes/`，属于双 Spec 事实源。
- 三个项目的 `.claude/skills` 都是 `.agents/skills` 的全量副本，磁盘占用约 350–420KB/仓。

### 2.2 当前母仓量化

- 母仓原有 38 个一级 Skill（Flavor 合并前：shared 17、flavor 15、enhancement 4、plugin 2）；Flavor 合并后为 31 个（flavor 8）。
- 合并前 38 个 `SKILL.md` 正文规模可控（标准项目 28 个正文合计约 1256 行，全仓 references 合计约 857 行），**正文不是主要矛盾**。
- 标准项目 Skill 描述总字符约 4.1–4.8k（约 1.3–1.5k tokens）；Agent 描述约 1.7k 字符。
- 通用运行时脚本约 26 个文件；合并前 `MINIMAL_SKILLS` 包含 8 个 shared Skill，叠加 Flavor 后 `minimal` 为 19 个 Skill；Flavor 合并后 `minimal` 为 13 个 Skill。

### 2.3 外部资料共识

| 来源 | 结论 | 对本项目的启示 |
| :--- | :--- | :--- |
| [Vercel: AGENTS.md outperforms skills](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) | 8KB 压缩文档索引放 `AGENTS.md` 达 100%；Skill 默认 53%，显式触发后 79% | 框架/API 的静态知识做短索引与按需检索；Skill 专注垂直工作流 |
| [HumanLayer: Writing a good CLAUDE.md](https://www.humanlayer.dev/blog/writing-a-good-claude-md) | 根指令文件建议 <60 行；模型可靠遵循约 150–200 条指令；机械规则交给 Linter/Hooks | 全局与项目 `AGENTS.md` 要合并去重，确定性规则下沉到脚本 |
| [Anthropic: Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) | metadata 常驻、`SKILL.md` 按需、`references` 再按需的三级渐进披露 | 当前结构正确；继续用 references 收敛 Flavor Skill，不增加常驻描述 |
| [Anthropic: Context Engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | Context Rot：token 越多，注意力与召回越差；子代理用于隔离探索 | 控制 MCP/Agent/Skill 数量，长调研交给子代理 |
| [Addy Osmani: Agent Skills](https://addyosmani.com/blog/agent-skills/) | Skill 是带检查点、证据、退出条件的工作流；用 router 按任务规模选择 | 保留 `dev-*` 工作流形态；少装知识散文型 Skill，合并同类项 |
| [Claude Code Skills](https://code.claude.com/docs/en/skills) | `/doctor` 会检查未使用 Skill、MCP、Plugin 的上下文成本 | 应把上下文预算与未使用项审计做成确定性检查 |
| 本地 `reference/`：pstack / potato-skills / mattpocock-skills | 63 / 21 / 39 个 Skill 属于技能库或插件，不是每个业务仓全量安装 | 技能库与项目装配分离，项目只装选取子集 |

## 3. 路线选择：B 还是 C

| 路线 | 内容 | 优点 | 代价 | 适用条件 |
| :--- | :--- | :--- | :--- | :--- |
| **B 三平面重构** | `ai-profiles` / Harness Library / Project 三层边界；项目按 bundle 物化 Skill；通用运行时 bundle 化 | 直接解决重复、上下文膨胀与升级漂移；风险可控 | 需要设计 profile/bundle 与一次项目迁移 | 当前阶段最匹配 |
| **C 包/插件分发** | 将 Harness 作为固定版本包或 Claude/Codex 插件分发，配合 skills lock/audit | 多机器、多团队分发最佳；版本可锁 | 需要打包发布、跨工具插件适配、离线/CI 与供应链治理 | 多机/团队分发成为主诉求后 |

**推荐结论：B 为主体，C 作为后续分发层。** 具体做法：

1. 先用 B 完成边界、预算、Skill 合并和运行时复用；
2. 从第一天按 C-ready 设计接口：`ai-harness` CLI / runtime 包边界、`harness.lock.json` 版本锁定、Skill/Agent/MCP bundle 声明、外部 Skill 审计；
3. B 稳定后，再用 C 把同一套 runtime/packs 发布为 npm 包或插件，不需要再拆架构。

只有当“跨机器一键安装、自动跟随版本、由 Marketplace/Plugin 分发”成为首要目标时，才建议跳过 B 直接做 C；当前以三个业务仓为主要服务对象，B 的收益更确定。

## 4. 目标架构：单仓 + 三平面

### 4.1 仓库与部署边界

- 将现有机器配置副本收口到本仓根目录 `ai-profiles/`，与 `shared/`、`flavors/`、`profiles/` 同仓维护；
- `~/.config/ai-profiles/` 仍作为部署后的运行态目录，由仓库中的部署命令生成/更新；
- 外部文档仓只保留指向本仓的说明，不再保存第二份可编辑副本；
- `ai-profiles/` 保持 Python 标准库独立可运行，不与 Node 运行时强耦合；共享 JSON Schema，由 CI 双端契约测试保证一致。

### 4.2 三平面职责

| 平面 | 位置 | 负责 | 不负责 |
| :--- | :--- | :--- | :--- |
| Machine Plane | `ai-profiles/` → `~/.config/ai-profiles/` | providers、keys、MCP registry、全局 AGENTS、全局 Skill 清单与审计、四端同步/备份 | 项目事实、项目脚本、项目变更单 |
| Harness Library | `shared/`、`flavors/`、`profiles/`、`runtime/`、`scripts/` | 可复用 Skill/Agent/模板、bundle 定义、通用 Hooks/Adapters/校验器、生成与迁移工具 | 业务逻辑、项目专有检查 |
| Project Plane | 各业务仓 `AGENTS.md` + `.agents/` + 项目 `scripts/` | 项目事实、选中 Skill/overrides、项目脚本、活跃 changes、项目记忆、版本锁 | 通用运行时脚本副本、全局 provider/MCP 配置 |

### 4.3 建议仓库布局

```text
ai-template/
  ai-profiles/          # 机器能力面（从外部文档仓迁入，独立 Python 运行时）
    providers.json
    mcp.json            # 服务器目录 + defaultPacks + core/ui/spec/code packs
    AGENTS.md
    global-skills.json
    sync.py
    test_sync.py
    install-macos.sh
    keys.env.example
    model-catalog.json
    README.md
  profiles/             # 项目装配预设与 bundle 定义
    minimal.json
    standard.json
    full.json
    bundles.json
  shared/               # 可复用 Skill/Agent/模板/脚本源
  flavors/ enhancements/ plugins/
  bin/ai-harness.mjs    # pnpm 依赖运行时统一 CLI 入口
  scripts/              # deploy / context-budget / materialize / migrate-runtime
  docs/
```

## 5. 上下文与 Skill 预算

| 维度 | 当前 | 建议目标 |
| :--- | :--- | :--- |
| 全局直接安装 Skill | 0 | 保持 0–4 个，仅放跨项目稳定且不需项目覆盖的工具型 Skill |
| 单项目 Skill 总数 | 28–33 | `minimal` 8–14 / `standard` 12–18 / `full` 16–22 |
| 单项目 Agent 数 | 8 | `minimal` 0 / `standard` 4 / `full` 8 |
| 全局 MCP Server | 6（已降为 core 3） | core 2–3 个；项目按需追加 1–2 个 |
| 全局 + 项目 `AGENTS.md` | 61 + 48–51 行 | 全局 ≤35 行，项目 ≤40–50 行，去重 |
| Skill 描述总字符 | 4.1–4.8k | ≤2.5–3k（约 ≤1k tokens） |
| 通用运行时脚本 | 26–28 个 / 144–173KB | 1–3 个 bundle 或 1 个固定版本包 |
| 活跃 Changes | 4–14 个 | ≤2–3 个；历史归档压缩 |
| Memory | 23–28 个文件 | `MEMORY.md` 索引 ≤100 行 + 按需主题文件 |

这些预算应落实为 `ai-harness doctor --context` 与 `check:skills` 的可选检查项，超限时输出 warning，必要时可 fail。

## 6. 精简方案

### 6.1 合并 Flavor / Enhancement Skill

- `react-nextjs` 3 → 1 个 + references（App Router / Query-State / React-TS）；
- `vue-admin` 2 → 1 个 + references；
- `database` 2 → 1 个 + references；
- `fullstack` 5 → 2 个（`contract-sync` + `fullstack-delivery`），其余下沉 references；
- `i18n / theme / seo / ai-safety` 4 → 1 个 `enhancement-governance` + 4 个按需 references。

原则：一个技术栈只保留一个常驻描述，细节通过 `references/` 按需加载。

### 6.2 Bundle 化装配

- `core`：`dev-development`、`dev-bugfix`、`dev-review`、`testing-qa`、`stability-security`、`engineering-craft`
- `delivery`：`dev-test`、`dev-gate`、`git-delivery`
- `discovery`：`dev-discover`、`dev-refactor`、`dev-release`、`dev-task`、`dev-orchestrate`
- `stack`：合并后的 Flavor Skill
- `enhancements`：按项目启用

Profile 只做预设：`minimal` 取 core + 最小 stack；`standard` 取 core + delivery + stack + 4 个核心 Agent；`full` 再追加 discovery、全部 Agent 与完整模板。

### 6.3 Agent 裁剪

核心 4 个：`code-researcher`、`diff-reviewer`、`test-writer`、`qa-verifier`。  
可选 4 个：`planner`、`product-researcher`、`docs-sync-auditor`、`ui-ux-designer`，放入 `full` 或按需包。

### 6.4 MCP 分级

- **已落地**：`mcp.json` 内定义 `defaultPacks` / `packs` / `servers`；全局默认 `core` = Context7 + open-websearch + mcp-deepwiki。
- `ui` pack：Playwright；`spec` pack：spec-workflow（与 `.agents/changes` 二选一，避免双 Spec 事实源）；`code` pack：Serena。
- 项目在 `.agents/stack-profile.json` 写 `mcpPacks`（如 `["ui"]`），`ai-harness mcp` 只把非 `defaultPacks` 的 server 写入项目根 `.mcp.json`（Claude Code）与受管 `.codex/config.toml`（Codex），避免项目 scope 覆盖全局 core；更新前备份到 `.agents/.mcp-backups/`。
- DSH / ZCode 读取全局 pack 选择，机器级切换使用 `ai-sync --mcp-packs=core,ui`。

### 6.5 全局 Skill 的优先级边界

Claude Code 为 Personal > Project，**不要把 `dev-*` 同名 Skill 直接装到 `~/.claude/skills`**。  
建议全局维护 Skill 库与锁文件，由项目按 bundle 物化到 `.agents/skills` / `.claude/skills`；项目需要定制时使用 `.agents/overrides/` 或独立命名。

### 6.6 通用运行时

短期推荐单文件 bundle（R1）：把通用 `ai-hooks`、adapter、change、template-status/update 等打包为 1–3 个入口，项目只提交入口与项目专有脚本。  
长期可选固定版本包（R2）；全局 CLI（R3）只作为个人开发机补充，不作为 CI 唯一依赖。

## 7. 迁移路线

| 阶段 | 目标 | 交付物 | 验收 |
| :--- | :--- | :--- | :--- |
| 0 基线与存档 | 固化分析与基线数据 | 本文件、内部详细分析、三项目基线报告 | 数据与仓库一致 |
| 1 收口 `ai-profiles` | 迁入 `ai-template/ai-profiles/`，`~/.config` 由部署命令更新 | 目录迁移、部署脚本、引用更新、契约测试 | `sync.py --check`、`test_sync.py`、`npm run check` 全绿 |
| 2 装配与预算 | 定义 profiles/bundles、上下文预算检查、dry-run 迁移 | `profiles/`、`check:context`、迁移差异报告 | 三项目 dry-run 可读、无破坏性差异 |
| 3 Skill/Agent 合并 | 合并 Flavor/Enhancement、裁剪 Agent、补触发用例 | 精简 Skill/Agent、更新 CATALOG/搜索索引 | `check:skills`、触发用例、链接/中性门禁全绿 |
| 4 运行时 bundle | 通用脚本 bundle 化；保留项目专有脚本 | 1–3 个运行时入口、项目迁移脚本 | Hooks 实跑、`ai:verify`、`ai:doctor` 通过 |
| 5 MCP 分级（已完成） | 拆分 core/packs；项目按需启用 | `mcp.json` packs、`ai-harness mcp`、项目 `.mcp.json` + `.codex/config.toml`、预算统计 | 全局仅 core 3 个；项目只补非默认 packs；`sync.py --check` 通过 |
| 6 业务仓迁移 | 按「项目 A → B → C」顺序迁移并清理历史 | 三个项目的 dry-run/apply 记录 | 每项目上下文预算达标、核心命令全绿 |
| 7 可选 C | 打包 npm/插件分发 | 固定版本包、锁文件、发布流程 | 跨机器可复现安装 |

迁移顺序建议先迁移一个全栈 Monorepo（项目 A），验证整套流程后再迁项目 B 与混合栈项目 C；每个项目迁移前先备份 `.agents/` 与 `.claude/`，先 dry-run，再 apply。

## 8. 风险与应对

- **全局同名覆盖**：全局不装 `dev-*`；项目物化 + overrides；`skills check` 提示 `dev-*` 冲突。
- **Hooks 延迟/离线**：运行时 bundle 本地执行，Hooks 不依赖网络；不使用每次 `npx` 拉取。
- **混合语言仓**：`ai-profiles/` 保持 Python 标准库独立；共享 JSON Schema + 双端测试，避免 Node/Python 漂移。
- **迁移数据损坏**：部署与项目升级均先备份；保留 `keys.env`、备份目录与用户自定义；支持回滚。
- **上下文预算反弹**：把 Skill/Agent/MCP 数量与描述长度纳入检查；新增 Skill 必须合并或删除旧项。
- **双 Spec 体系**：项目内 `.spec-workflow` 与 `.agents/changes` 明确二选一，不同时启用。

## 9. 已确认决策

1. 采用 **B+（B 为主体、C-ready 边界）** 作为目标路线。
2. pnpm 业务项目统一使用 **R2 `file:` 依赖** 复用运行时；非 pnpm 混合仓再单独评估。
3. `spec-workflow` 保留为可选 `spec` pack；项目默认使用 `.agents/changes`，不启用双 Spec 事实源。
4. 迁移顺序：`larvacean`（模板项目）→ `askslot` → `MonoOps` → `huida`（待迁移）。

## 10. 当前落地进度（2026-12-31）

已完成：

- `ai-profiles/` 合仓并新增 `../../scripts/deploy-ai-profiles.mjs` 白名单部署与备份；`~/.config/ai-profiles` 已从新源仓部署并通过 55 项测试。
- 新增 `profiles/bundles.json`、`profiles/{minimal,standard,full,budgets}.json`，以及 `bin/ai-harness.mjs` 统一 CLI（Hooks / adapters / doctor / change / context / materialize / migrate-runtime）。
- 新增 `../../scripts/context-budget.mjs`、`../../scripts/materialize-skills.mjs`、`../../scripts/migrate-runtime.mjs`；物化器支持 bundle 选择、托管资产裁剪、备份、manifest 哈希更新与 `stack-skills.md` 刷新。
- Flavor 合并完成：15 → 8，旧细粒度正文迁入 `references/`；Enhancement 合并完成：4 个 Skill → `enhancement-governance` + 4 个按需 references（全仓 38 → 28 Skill）；触发用例更新为 39 条且 0 告警。
- `larvacean`、`askslot`、`MonoOps` 已完成 pnpm `file:` 依赖接入与迁移：移除 26 个通用脚本副本；Agent 均 8→4；`ai:doctor` 通过，manifest 无缺失项；`askslot` / `MonoOps` 已移除 `.spec-workflow` 双轨目录。
- `huida` 已完成非 pnpm 自包含脚本迁移：保留 `standard + discovery` 24 Skill / 4 Agent，`AGENTS.md` 压回 50 行，`check:rules` 零告警；14 个已完成旧格式变更单通过 `change archive --legacy` 归档，活跃变更清零。
- `admin-ui-polish` 的通用判断流程与后台专项走查已下沉到 `admin-console-craft/references/visual-direction.md`，项目专属资产与验证命令保留在 `.agents/overrides/admin-console-craft.md`，重复 Skill 已移除。
- MCP core/packs 分级完成：全局默认仅同步 `core` 3 个（context7 / open-websearch / mcp-deepwiki）；`ui` / `spec` / `code` 按需启用；项目 `mcpPacks` 由 `ai-harness mcp` 生成增量 `.mcp.json`（Claude）与受管 `.codex/config.toml`（Codex），不重复覆盖全局 core；`context-budget` 已按实际 pack 与项目级 MCP 计算暴露面。

待继续：

- 如需 DSH / ZCode 项目级可选 MCP，再按各自配置格式扩展生成器；当前 DSH / ZCode 读取全局 packs，机器级切换用 `ai-sync --mcp-packs=core,ui`。
