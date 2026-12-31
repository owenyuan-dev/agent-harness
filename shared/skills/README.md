# Skill Router（AAIF 一级平铺索引）

> 所有 Skill 统一一级平铺在 `.agents/skills/<name>/SKILL.md`，原生兼容 AAIF / Claude Code / Codex / OpenCode 自动发现。
> 先查根 `AGENTS.md` 与 `.agents/stack-profile.json` 确认已安装的技术栈 Flavor，按任务按需读取，禁止一次性全量加载造成上下文稀释。
> 不同 profile 可能只安装本索引的子集（例如 `minimal` / `standard` 不含 discovery 工作流）；**实际可用 Skill 以根 `AGENTS.md` 与 `.agents/skills/` 目录为准**。

## 1. 工作流 Skills（10 个正交 `dev-*`）

| 入口 | 定位与覆盖 |
| :--- | :--- |
| `dev-discover` | `product` 商业立项调研 / `grill` 逐题盘问澄清 / `breakdown` 需求与微任务拆解 |
| `dev-development` | 新功能、页面、接口与全栈切片主开发流（先读后写 + 契约先行 + 实跑验证 + 自审） |
| `dev-bugfix` | Bug 复现、根因定位、最小安全修复与回归单测 |
| `dev-refactor` | 行为不变前提下的结构重构与性能优化（锁基线 → 小步演进 → 前后对比） |
| `dev-review` | `self` 提交前自审 / `pr` 独立上下文 PR 审查（六维清单，`[CRITICAL]` 清零） |
| `dev-test` | `impact` Diff 影响面回归清单 / `verify` 交互式浏览器运行态验收 |
| `dev-gate` | 研发四阶段质量门禁：`dor`（开发前）/ `dod`（提测前）/ `release`（上线前）/ `retro`（迭代复盘） |
| `dev-release` | 发版冻结、构建冒烟、受控合并打标与回滚预案 |
| `dev-task` | 任务系统 Provider 契约入口（默认人工清单；安装 `jira` / `github-issues` 插件后自动路由） |
| `dev-orchestrate` | 后端无关多 Agent 编排与委派（Tier 2 跨模型盲审/单任务快派 + Tier 3 任务 DAG 与证据验收） |

## 2. 通用领域能力 Skills（7 个常驻包 + 1 个按需增强入口）

| 入口 | 覆盖领域 | 扁平 `references/` |
| :--- | :--- | :--- |
| `engineering-craft` | 极简编码哲学、三次法则、契约先行与抽象准入五问 | `decision-principles.md`、`reusable-abstraction.md`、`workspace-build-order.md` |
| `stability-security` | 安全防越权、SSRF/SSE、容错幂等、性能预算与高风险链路红线 | `performance.md`、`ssrf-and-sse-safety.md` |
| `testing-qa` | L0–L4 分层验收、四象限测试、运行态验证与浏览器联调 | `browser-qa.md` |
| `design-craft` | 视觉品味、异步四态、防溢出防御布局与微交互工艺 | `design-taste.md`、`interaction-craft.md` |
| `admin-console-craft` | 运营后台权限模型、身份隔离、列表分页、首屏分包、视图接线与视觉方向 | `visual-direction.md` |
| `git-delivery` | 提交规范、PR 拆分、分支合并、打标与安全回滚红线 | — |
| `memory-governance` | 上下文经济、Subagent 委派隔离、复利记忆与架构体检 | — |
| `enhancement-governance` | 可选增强统一入口：i18n / theme / seo / ai-safety，按启用项读取对应 reference | 由各 Enhancement 包提供：`i18n.md`、`theme.md`、`seo.md`、`ai-safety.md` |

## 3. 技术栈专项 Skills（按安装项动态挂载）

- 已安装的技术栈 Flavor Skill 会被 `init-template.mjs` 直接平铺安装到 `.agents/skills/<flavor-skill>/SKILL.md`，并在根 `AGENTS.md` 动态渲染精确路径。
- **原则**：只加载当前项目已安装的 Flavor Skill，严禁读取或臆造未安装技术栈的约定。

## 4. 高风险链路强制叠加

涉及以下任一链路时，必须叠加阅读 `stability-security` + `testing-qa`，并在收尾委派 `diff-reviewer` 独立审查、标注 **High Risk**：

- 认证、授权、多租户隔离与数据边界
- 支付、订单、退款、配额、计费与 Webhook 幂等
- 数据库迁移、共享契约、全局请求拦截与构建发布配置

## 5. 新增或引入第三方 Skill 纪律

- 必须采用一级目录 `<name>/SKILL.md` + 单层扁平 `references/<topic>.md`（禁止二次嵌套目录）。
- 第三方 Skill 仅吸收方法论并本地化，禁止直接执行未经审计的第三方脚本；引入外部来源时必须固定 commit 与内容 hash，并通过 `ai-sync skills audit` 校验最小年龄、签名/来源证明与安装状态，不信任热榜或自动更新。
- 新增后运行 `npm run check:skills` 与 `npm run check:links` 校验规范与可达性。

## 6. 规则单源地图（新增规则前先查这里）

| 规则主题 | 单一权威位置 | 其它位置只写指针 |
| :--- | :--- | :--- |
| 代码审查六维、分级准入、双轴与证据化 | `dev-review/SKILL.md` | `agents/diff-reviewer.md`、`dev-orchestrate/references/templates.md` |
| DoR / DoD / Release / Retro 门禁清单 | `dev-gate/SKILL.md` + `dev-gate/references/gate-checklists.md` | `dev-orchestrate/SKILL.md` §6、`dev-release/SKILL.md` |
| 测试分层、验证档位、四象限、seam、坏测试 | `testing-qa/SKILL.md` | `dev-test/SKILL.md`、`agents/test-writer.md`、`agents/qa-verifier.md` |
| 浏览器验收门禁与稳定性纪律 | `testing-qa/references/browser-qa.md` | `dev-test/SKILL.md`、`agents/qa-verifier.md` |
| 工程信条、认知负荷红线、API 契约、资产准入五问 | `engineering-craft/SKILL.md` | `dev-development`、`dev-refactor`、`engineering-craft/references/*` |
| 组件晋升、三次法则、删除测试、Port 边界 | `engineering-craft/references/reusable-abstraction.md` | `decision-principles.md` §5、`dev-refactor/SKILL.md` |
| 后台视觉方向、两遍法、壳层/列表/表单/登录页走查 | `admin-console-craft/references/visual-direction.md` | `admin-console-craft/SKILL.md` §4、`design-craft/SKILL.md` |
| i18n / theme / seo / ai-safety 增强治理细则 | `enhancement-governance/SKILL.md` + 对应 Enhancement `references/<topic>.md` | `design-craft`、`admin-console-craft`、`diff-reviewer` 只写指针 |

新增或修改规则时：先把规则写进上表的权威位置，再在其他文件补一句指针；禁止在 Agent 或次级 Skill 中复述阈值与清单。
