> 归档说明：本文件保留 2026-12-16 编制的 Q1–Q3 历史排期与完成记录；当前状态与后续计划见 [`../ROADMAP-2027Q1.md`](../ROADMAP-2027Q1.md)。

# agent-harness 开发排期与完成记录（2026-12 ~ 2027-03）

> 编制日期：2026-12-16（2026-12-30 更新）
> 历史基线：v0.3.0 + 已合并的 P0/P1（提交 89e2dad）
> 当前基线：v0.13.0；38 个 Skill / 13 个适配器 / 130 项零依赖单测；文档站已迁至 `site/` VitePress
> 文档定位：排期与完成记录的唯一事实源；§0–§13 保留 2026-12-16 的历史计划，实际进度以 §14–§17 为准。
> 当前状态：v0.13.0 已发布；2026-12-30 完成外部参考技能精简吸收（pstack / potato-skills / mattpocock-skills）。

## 0. 历史后续处理（2026-12-17 ~ 12-31，已归档）

> 原则（历史）：v0.4.0 发布前只做稳定性、发布工程与文档，不引入新功能；后续版本已按 §15 完成记录继续演进。

| ID | 事项 | 当前状态 | 完成标准 | 截止 |
| :--- | :--- | :--- | :--- | :--- |
| FUP-1 | 提交本路线图与 README 双语文档链接 | 已完成（845e424） | 文档入库，`npm run check` 全绿 | 12-17 |
| FUP-2 | 冻结 v0.4.0 范围 | 已完成 | 只含已合并 P0/P1 + 发布工程，不再加功能 | 12-18 |
| FUP-3 | 版本号 0.3.0 → 0.4.0，CHANGELOG 切版 | 已完成 | `--version`、CHANGELOG、tag 一致 | 12-22 |
| FUP-4 | package 元数据；npm 暂不发布 | 已完成 | 补齐 repository/homepage/bugs/files；`npm pack --dry-run` 只含预期文件 | 12-22 |
| FUP-5 | Release workflow + 校验和 | 已完成 | 打 tag 自动生成 Release 与 SHA256 | 12-24 |
| FUP-6 | CI Node 20/22/24 矩阵 | 已完成 | 三个版本全绿 | 12-26 |
| FUP-7 | 生成项目 CI 模板（`ai:verify` + `change validate`） | 已完成 | 新项目开箱即有 CI 门禁 | 12-29 |
| FUP-8 | 发布回归：多工具 smoke + 二次 upgrade + tag | 已完成 | v0.4.0 与 v0.7.0 均已发布，后续已发布至 v0.13.0 | 12-31 |

## 1. 季度目标

把 agent-harness 从“个人可用的可执行 Harness”推进到“团队可交付、可分发、可维护”：

1. **可复现发布**：v0.4.0 → v0.7.0，每个版本有 tag、Release Notes、校验和与升级说明。
2. **降低接入成本**：支持从既有规则导入、提供锁文件与更新命令，减少首次接入摩擦。
3. **多工具真兼容**：从“只写路由”升级为 Skills/Subagents 真落盘，并新增 OpenCode / Gemini CLI / Cline 三个开源适配器。
4. **规格流程闭环**：changes 支持 design、specs 增量、validate、archive 与 CI 门禁。
5. **建立分发入口**：skills.sh 可发现、GitHub Pages 文档站、英文核心文档。

### 成功指标

- 新用户 30 分钟内完成 `init` + `ai:doctor` + `ai:verify`。
- 二次 `--upgrade` 零变更；用户自有 `.agents/project`、`.agents/memory`、`.agents/changes` 永不覆盖。
- 现有 6 个工具 + 新增 3 个开源工具（OpenCode / Gemini CLI / Cline）的 smoke 全绿。
- 每个 release 通过 `npm run check:all`、65+ 单测、`ai:verify --all`。

## 2. 容量假设

| 项目 | 假设 |
| :--- | :--- |
| 人力 | 1 名维护者 + AI 辅助 |
| 有效开发日 | 每周约 3 人日（预留维护、评审、Issue 响应） |
| 季度可用 | 约 40 人日（12 周） |
| 迭代长度 | 双周；每迭代最多 2 个并行主题 |
| 缓冲 | 最后 2 周保留 30% 缓冲，不排满 |

若后续增加贡献者，优先并行“适配器扩展”和“英文文档”，不改变发布门禁。

## 3. 里程碑

| 里程碑 | 日期 | 版本 | 主题 | 退出标准 |
| :--- | :--- | :--- | :--- | :--- |
| M0 | 2026-12-31 | v0.4.0 | 发布工程与稳定性 | 版本号、CHANGELOG、tag、Release、校验和齐全；Node 20/22/24 CI 通过 |
| M1 | 2027-01-30 | v0.5.0 | 迁移、锁文件与安装器 | `ai:import` 可用；manifest v2 与 `ai:update` 可用；安装器拆模块且零依赖 |
| M2 | 2027-02-27 | v0.6.0 | 适配器、Spec v2 与文档站 | 新增 OpenCode / Gemini CLI / Cline 适配器；changes 支持 design/specs；GitHub Pages 上线 |
| M3 | 2027-03-31 | v0.7.0 | 分发、硬化与社区 | 英文核心文档完成；Windows/macOS 测试通过；Issue/PR 模板与贡献指南就绪 |

## 4. 双周迭代

| 迭代 | 日期 | 重点 | 主要交付 |
| :--- | :--- | :--- | :--- |
| S0 | 2026-12-21 ~ 12-31 | 发布 v0.4.0 | 版本与 CHANGELOG、package 元数据、Release workflow、Node 矩阵、升级幂等测试 |
| S1 | 2027-01-04 ~ 01-15 | 迁移与锁文件 | `ai:import`（CLAUDE.md / AGENTS.md / Cursor / Copilot）、`ai:convert`、manifest v2 内容哈希 |
| S2 | 2027-01-18 ~ 01-29 | 安装器工程化 | 拆分 `init-template.mjs` 为 lib 模块、严格参数解析、`--json` / `--diff`、`ai:update` |
| S3 | 2027-02-01 ~ 02-12 | 适配器扩展 | adapter registry 单一事实源、矩阵生成、OpenCode / Gemini CLI / Cline 三个适配器 |
| S4 | 2027-02-15 ~ 02-26 | Spec v2 与文档站 | design.md、specs 增量、生成项目 CI 模板、GitHub Pages 首版 |
| S5 | 2027-03-01 ~ 03-12 | 英文文档与示例 | 英文 QUICKSTART/ARCHITECTURE/TOOL-MATRIX/PLAYBOOK、examples gallery |
| S6 | 2027-03-15 ~ 03-26 | 硬化与社区 | Windows/macOS 路径与软链测试、升级回滚测试、Issue/PR 模板、贡献指南 |
| S7 | 2027-03-29 ~ 03-31 | Q1 复盘 | 发布 v0.7.0、复盘指标、确定 Q2 方向 |

## 5. P0 任务清单（本季度必须完成）

| ID | 任务 | 预估 | 依赖 | 验收 |
| :--- | :--- | :---: | :--- | :--- |
| REL-1 | 发布 v0.4.0：版本号、CHANGELOG、tag、Release Notes | 1d | 无 | GitHub Release 可下载，校验和匹配 |
| REL-2 | package 元数据；npm 发布暂缓，保留 `npx github` 主通道 | 1d | REL-1 | `npm pack --dry-run` 只含预期文件；发布决策记录在案 |
| REL-3 | Release workflow + Node 20/22/24 CI 矩阵 | 2d | REL-1 | 三版本 CI 全绿 |
| MIG-1 | `ai:import`：从 CLAUDE.md / AGENTS.md / `.cursor/rules` / Copilot 指令导入 | 3d | 无 | 导入后 `check` 通过，冲突有报告 |
| MIG-2 | `ai:convert`：工具间规则转换，默认 dry-run | 1d | MIG-1 | 不写文件即可查看转换结果 |
| LCK-1 | manifest v2：schemaVersion + 每文件内容哈希 | 2d | 无 | 旧 manifest 可平滑升级 |
| LCK-2 | `ai:update` 与 `ai:outdated` 完整化 | 2d | LCK-1 | 更新命令可重复执行，状态可脚本化 |
| INS-1 | 拆分 `init-template.mjs` 为 lib 模块，bin 保持薄入口 | 3d | 无 | 行为不变，仍零运行时依赖 |
| INS-2 | 严格参数解析、未知 flag exit 2、`--json` / `--diff` | 2d | INS-1 | 参数矩阵单测通过 |
| ADP-1 | adapter registry 单一事实源 + 能力矩阵自动生成 | 2d | INS-1 | 文档矩阵与代码零漂移 |
| ADP-2 | Cursor/Copilot Skills 与 Subagents 路径回归校验 | 1d | 无 | 生成项目 smoke 通过 |
| ADP-3 | 新增 OpenCode / Gemini CLI / Cline 三个开源适配器（Roo Code 备选） | 4d | ADP-1 | 每个工具至少一个 smoke 用例 |
| CHG-1 | changes v2：design.md、specs 增量、归档索引 | 2d | 无 | validate 覆盖新结构 |
| CHG-2 | 生成项目 CI 模板：自动运行 change validate 与 ai:verify | 1d | CHG-1 | 新项目开箱即有 CI 门禁 |
| DOC-1 | GitHub Pages 文档站首版（静态 Markdown，无构建依赖） | 3d | 无 | 首页、Quickstart、Tool Matrix、Playbook 可访问 |
| DOC-2 | 英文核心文档：QUICKSTART / ARCHITECTURE / TOOL-MATRIX / PLAYBOOK | 3d | DOC-1 | 英文入口链接全通 |
| DOC-3 | examples gallery：至少 3 个可运行示例 | 2d | 无 | `node examples/*` 可复现 |
| QUA-1 | Windows/macOS 路径、空格、软链测试 | 2d | 无 | CI 矩阵覆盖两平台 |
| QUA-2 | 升级回滚与部分写入失败测试 | 1d | LCK-1 | 失败不破坏原项目 |
| COM-1 | Issue/PR 模板、CONTRIBUTING 刷新、good-first-issue 清单 | 1d | 无 | 新贡献者可自助提交 |

合计约 37 人日，匹配 40 人日季度容量；S6/S7 保留缓冲。

## 6. P1 任务清单（有余力再做）

| ID | 任务 | 预估 | 说明 |
| :--- | :--- | :---: | :--- |
| ADP-4 | 继续补齐 OpenCode/Gemini/Kiro/Amp/Zed 等适配器 | 8d | 每次只加 2 个，避免矩阵失控 |
| MIG-3 | Monorepo 嵌套规则加载（参考 Ruler） | 3d | 多包仓库按目录加载规则 |
| EXT-1 | flavor/plugin/enhancement 统一 extension manifest | 2d | 为第三方扩展做准备 |
| CAT-1 | 由 SKILL frontmatter 自动生成 catalog | 2d | 供文档站与 skills.sh 使用 |
| DIST-1 | CI 验证 `npx skills add` 可发现全部 Skill | 1d | 网络失败时降级为本地路径校验 |
| DOC-4 | 全量英文文档翻译 | 3d | 只翻长期维护文档，不翻历史归档 |
| STARTER-1 | 增加 backend-only、vue-admin 两个 starter | 3d | 先验证再扩 |

## 7. P2 / 暂缓

- 遥测与使用分析：默认关闭，需先有隐私说明与 opt-in 机制。
- 托管 catalog / 在线市场：本季度不做；Agensi 相关事项继续暂缓。
- npm 发布：本季度暂不发布，继续以 `npx github` 与 skills.sh 为主要分发方式。
- 50+ 工具全覆盖：不做，优先保证已支持工具的深度。
- 付费 Skill 打包：不做，避免与 MIT 开源主仓定位冲突。
- 多语言文档（英文以外）：Q2 再评估。

## 8. 发布门禁

每个版本发布前必须全部通过：

- [ ] `npm run check:all`
- [ ] `node shared/scripts/ai-hooks/verify.mjs --all`
- [ ] 生成项目 smoke：minimal / standard / full + 至少 3 个工具
- [ ] 连续两次 `--upgrade`，第二次零变更
- [ ] `ai:status` 全部 clean；`ai:outdated` 退出 0
- [ ] 文档链接检查通过，CHANGELOG 与版本号一致
- [ ] 无新增运行时依赖
- [ ] GitHub Release 附带校验和与升级说明

## 9. 风险与应对

| 风险 | 影响 | 应对 |
| :--- | :--- | :--- |
| 单人维护容量不足 | 里程碑延期 | 每迭代最多 2 个主题；S6 保留缓冲；P1 可整体后移 |
| 上游工具规则路径变化 | 适配器失效 | 每次 release 跑多工具 smoke；矩阵由 registry 生成 |
| npm 发布暂缓 | 少一个分发渠道 | 本季度以 `npx github` + skills.sh 为主；npm 作为 Q2 评估项 |
| Windows 路径与软链差异 | 安装器失败 | S0 起加 CI 矩阵；路径统一 `path.join`，测试含空格目录 |
| `npx skills` 网络不稳定 | CI 偶发失败 | 独立可选 job；本地路径校验作为主门禁 |
| 文档站引入构建依赖 | 主仓零依赖边界 | `site/` 使用独立 VitePress 子包（v0.13.0 迁移），主仓脚本与生成项目保持零运行时依赖 |
| 范围蔓延 | 季度目标失焦 | 适配器本季度最多 3 个；市场/付费能力明确暂缓 |

## 10. 每周节奏

| 时间 | 动作 | 产出 |
| :--- | :--- | :--- |
| 周一 | 30 分钟排期对齐 | 本周 1-2 个主题、明确验收命令 |
| 周三 | 风险检查 | 阻塞项、依赖变化、是否需要缩范围 |
| 周五 | Demo + 复盘 | 可运行证据、CHANGELOG 草稿、下周候选 |
| 迭代末 | Release gate | 通过门禁后打 tag / 发 Release |

## 11. 文档与变更纪律

- 本文件是季度排期唯一事实源；迭代评审后直接更新，不另建平行路线图。
- 每个任务进入开发前，用 `npm run ai:change:new <slug>` 建变更单；完成后 `ai:change:archive`。
- 发布说明写入 `CHANGELOG.md`；架构变化同步更新 `docs/ARCHITECTURE.md` 与 `docs/TOOL-MATRIX.md`。
- 本季度不处理 Agensi 上架；如后续重启，先完成英文文档与独立 Skill 打包验证。

## 12. 技术债与遗留项

| ID | 类型 | 位置 | 问题 | 处理方式 | 排期 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| TD-1 | 可测试性 | `shared/scripts/ai-hooks/sync-adapters.mjs` | 导入即执行 `main()`，不利于单测与复用 | 提取 `main()` 并加执行守卫 | S2 |
| TD-2 | 可维护性 | `init-template.mjs` | 单文件超过 1000 行，参数与流程耦合 | 拆为 lib 模块，bin 保持薄入口（INS-1） | S2 |
| TD-3 | 门禁误报 | `check-open-source-hygiene.mjs` | 未跳过 `.zcf`，本地计划文件可能触发绝对路径规则 | 加入忽略目录或规则白名单 | S2 |
| TD-4 | 语义 | `shared/scripts/template-status.mjs` | `--outdated` 表示本地漂移，不是上游新版本 | 文档明确；后续可选远端版本检查 | S2 |
| TD-5 | 文档漂移 | `docs/TOOL-MATRIX.md` | 目前手工维护，易与 registry 不一致 | 由 `ADAPTER_REGISTRY` 自动生成（ADP-1） | S3 |
| TD-6 | 分发 | `package.json` | `private: true`，npm 渠道未打开 | 发布决策后补元数据与 files 白名单（REL-2） | S0 |
| TD-7 | 验证 | `skills.sh.json` | 路径由单测校验，但未验证真实 `npx skills add` | 增加本地路径门禁 + 可选网络 job（DIST-1） | S5 |
| TD-8 | 国际化 | `README.md` / `QUICKSTART.md` | 已将英文设为默认，中文保留 `.zh-CN.md` | 已完成 | S5 |
| TD-9 | 流程 | 生成项目 | 默认没有 CI 模板，`ai:verify` 需要手动接 | 增加生成项目 CI 模板（CHG-2） | S4 |
| TD-10 | 范围 | Agensi | 商业化与 MIT 主仓定位存在冲突 | 本季度暂缓，季度末复盘 | S7 |

## 13. 决策清单（已定）

| 决策 | 选项 | 推荐 | 截止 |
| :--- | :--- | :--- | :--- |
| npm 发布策略 | 仅 `npx github` / 发布 npm scoped 包 / 两者并行 | **已定：本季度不发布 npm**，保留 `npx github` + skills.sh；Q2 再评估 | 已定 |
| 首批 3 个适配器 | Windsurf / Cline / Roo / OpenCode / Gemini / Kiro 中选三 | **已定：OpenCode / Gemini CLI / Cline**（均为开源生态，Roo 备选） | 已定 |
| 文档站方案 | 静态 Markdown + GitHub Pages / 站点框架 | **已定（历史）：静态 Markdown + GitHub Pages**；v0.13.0 已迁移至 `site/` VitePress，`docs/` 保留 Markdown 源与搜索索引 | 已定 |
| 版本节奏 | 每 4 周 minor / 按需发布 | 按推荐执行：每 4–6 周一个 minor，紧急修复走 patch | 已定 |
| Agensi | 暂缓 / 免费试点 / 付费上架 | **已定：本季度暂缓**，先完成英文文档与独立打包验证 | 已定 |

**决策记录**

- 2026-12-16：npm 本季度不发布；首批适配器选 OpenCode / Gemini CLI / Cline；文档站采用静态 Markdown + GitHub Pages；版本节奏按每 4–6 周 minor 执行；Agensi 继续暂缓。
- 2026-12-26：文档站迁移至 `site/` VitePress，保留 `docs/` Markdown 源与 `docs/search-index.json` 生成链路；旧 `docs/*.html` 退役（由 `tests/site.test.mjs` 守护）。

## 14. 跟踪看板

| 状态 | 事项 |
| :--- | :--- |
| Done | v0.13.0 发布；变更单状态机、Skill Overlay、Manifest v2 孤儿清理、增量 Hooks；13 个适配器；38 个 Skill；VitePress 文档站；130 项单测；2026-12-30 参考技能精简吸收 |
| Review | 无 |
| Doing | 无 |
| Backlog | 可选 formal verification 扩展包、Skill 触发/评测基准、可选的全局 Skill 统一清单、遥测（opt-in）、托管 catalog、Agensi（暂缓） |
| Blocked | 无 |

**更新规则**

- 每周五更新一次看板；任务状态只认仓库证据（commit、PR、命令输出），不认口头完成。
- 进入 Doing 前必须建变更单；Done 必须附验收命令与结果。
- 迭代评审若发现范围超载，优先砍 P1，不砍发布门禁。

## 15. 完成记录

| 日期 | 内容 | 证据 |
| :--- | :--- | :--- |
| 2026-12-16 | v0.4.0 发布工程 | tag `v0.4.0`；Release 资产 `agent-harness-0.4.0.tgz` + `SHA256SUMS`；CI Node 20/22/24 全绿 |
| 2026-12-16 | 迁移与格式转换 | `ai:import` / `ai:convert`；生成项目 dry-run smoke 通过；68 项单测全绿 |
| 2026-12-16 | 锁文件与更新闭环 | manifest schema v2；`ai:update --check/--dry-run/--print-command`；漂移检查单测通过 |
| 2026-12-16 | CLI 与 Adapter 单一事实源 | 严格参数 / `--json` / `--diff`；registry 由 init/setup/sync 共用；72 项单测全绿 |
| 2026-12-16 | 三个开源适配器 | OpenCode / Gemini CLI / Cline；生成项目 smoke 与 `sync-adapters` 校验；73 项单测全绿 |
| 2026-12-16 | changes v2 | `design.md` + `specs/` 增量；ADDED/MODIFIED/REMOVED 校验；74 项单测全绿 |
| 2026-12-16 | 静态文档站首版 | `docs/index.html` + `.nojekyll`；零构建、无站点框架；待仓库设置启用 Pages |
| 2026-12-16 | 英文核心文档 | QUICKSTART / ARCHITECTURE / TOOL-MATRIX / PLAYBOOK 英文版完成并接入 README |
| 2026-12-16 | examples gallery | demo 支持 tools/profile；前端 / Python 后端 / 全栈多工具三个可运行示例 |
| 2026-12-16 | 硬化与社区 | macOS/Windows CI、Issue/PR 模板、CONTRIBUTING、good-first-issues、文件目标安全失败测试 |
| 2026-12-16 | 工具矩阵自动生成 | `gen-tool-matrix.mjs` + `check:tool-matrix`；中英文矩阵零漂移；76 项单测全绿 |
| 2026-12-16 | Q2 安装器与扩展硬化 | file-ops 抽离、Windsurf/Zed、extensions.json、skills 发现、英文运维文档、Pages workflow |
| 2026-12-16 | v0.8.1 修复发布 | Windows 路径与 CRLF 修复；Linux/Windows/macOS CI 全绿；Release 资产已上传 |
| 2026-12-16 | v0.9.0 发布 | `--list-tools` / `--no-ci`、install-content 拆分、第三方扩展机制；81 项单测 |
| 2026-12-16 | v0.10.0 发布 | Skill Catalog、扩展机制、Pages 安全开关；82 项单测；Release 资产已上传 |
| 2026-12-17 | GitHub Pages 上线 | 首页、docs.html、catalog.html、search.html 与索引文件均验证 200 |
| 2026-12-24 | v0.12.4 发布 | `admin-console-craft`、后台/安全/测试/浏览器 QA 增补、7 个 agent 对齐新边界 |
| 2026-12-25 | v0.13.0 发布 | 变更单状态机、Skill Overlay、Manifest v2 孤儿清理、增量 Hooks、13 工具矩阵、106 项单测 |
| 2026-12-26 | VitePress 文档站迁移 | `site/` 双语站与搜索索引生成、AskSlot 可选组件、旧 `docs/*.html` 退役 |
| 2026-12-30 | 参考技能精简吸收 | pstack 证据化审查/原则、potato 负向校验、mattpocock 盘问/TDD seam/文档写作原则；新增 `tests/check-skill-spec.test.mjs`（24 项） |

## 16. Q1 复盘与 Q2 候选

### 已交付

- 两个可复现版本：`v0.4.0`（发布工程）与 `v0.7.0`（Q1 能力集），均有 GitHub Release 与 `SHA256SUMS`。
- 9 个工具适配器：Claude、Codex、Cursor、Copilot、CodeBuddy、Trae、OpenCode、Gemini CLI、Cline。
- Q2 追加 Windsurf 与 Zed，适配器总数达到 11。
- Q2 追加 `extensions.json` 与 `check:extensions`，为第三方扩展提供稳定清单。
- Q2 追加 `skills` CLI advisory CI job，真实校验 `npx skills add . --list`。
- Q2 追加 `shared/lib/file-ops.mjs`，安装器主体降至 997 行。
- Q2 修复 Windows 路径分隔符与 CRLF 兼容，Linux/Windows/macOS 三平台 CI 全绿。
- 迁移与更新闭环：`ai:import` / `ai:convert`、manifest schema v2、`ai:status` / `ai:update`。
- 规格流程：changes v2（proposal / tasks / design / specs）+ validate / archive + 生成项目 CI 模板。
- 分发与文档：skills.sh 发现配置、静态文档站、英文核心文档、examples gallery、Issue/PR 模板与 good-first-issues。
- 质量：76 项零依赖单测；Linux Node 20/22/24 CI；Windows cross-platform job；工具矩阵与 adapter registry 零漂移。
- 2026-12 后续：v0.12.4 / v0.13.0；13 个工具适配器；38 个 Skill；130 项单测；VitePress 双语文档站；参考技能精简吸收。

### 未完成 / 外部依赖

- GitHub Pages 需仓库管理员在设置中启用（source: GitHub Actions）并设置变量 `ENABLE_PAGES=true`；`GITHUB_TOKEN` 无权创建站点。
- `init-template.mjs` 已抽出 CLI、render、adapter registry、file-ops；copyShared / copyFlavor 等领域编排仍在主体内。

### Q2 候选（按优先级）

1. 继续拆分 copyShared / copyFlavor 等领域编排，目标 bin 只做参数编排。
2. 启用 GitHub Pages 并补文档站搜索/导航。
3. ~~扩展 manifest~~ 已完成；第三方 flavor/plugin 安装机制待设计。
4. ~~再评估 2 个适配器（Windsurf / Zed）~~ 已完成；Q3 再评估下一批。
5. 全量英文文档；~~skills.sh CI 验证~~ 已完成（advisory job）。
6. 遥测与托管 catalog 保持暂缓，需先有隐私与 opt-in 设计。

## 17. Q3 起步

- [x] `--list-tools` / `--list-tools --json`：工具清单由 registry 直接输出。
- [x] `--no-ci`：生成项目可按需跳过 `.github/workflows/ai-harness.yml`。
- [x] 继续拆分 copyShared / copyFlavor 等领域编排（`shared/lib/install-content.mjs`，主体 837 行）。
- [x] 第三方 extension 安装机制：validate / add / list / remove。
- [x] Skill Catalog 自动生成与 `check:catalog` 门禁。
- [x] 交互式 Catalog（`docs/catalog.html`）与 `docs/skills.json`。
- [x] 文档站统一导航页 `docs/docs.html` 与站内链测试（历史；v0.13.0 已迁移至 `site/` VitePress，旧 HTML 退役）。
- [x] 文档站全站搜索（分类筛选 + 相关度/标题/路径/章节排序）与页内锚点导航。
- [x] Pages 启用与 `ENABLE_PAGES` 设置指南（`docs/operations/PAGES-SETUP.md`）。
- [x] 仓库管理员已启用 Pages；`pages.yml` 首次部署成功，首页/Docs/Catalog/Search 均返回 200。
- [x] 默认文档英文化（README/QUICKSTART），中文保留 `.zh-CN.md`。
- [x] AI-first 接入：`AI-SETUP` 提示词与 `one-click-setup.mjs`；87 项单测。
- [ ] Pages 启用后回归文档站。
- [ ] 按需求再评估下一批适配器（最多 2 个）。
