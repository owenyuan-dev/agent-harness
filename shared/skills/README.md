# Skill Router（技术栈中性）

> shared skill 路由权威源。先看 `.agents/stack-profile.json` 已安装哪些 flavor，再按任务类型路由。
> 每个 skill 的 frontmatter `metadata.applicable_flavors` 标注适用场景；本表只列**通用 skill**，flavor 专属 skill 见各 `flavors/<stack>/skills/README.md`。

## 1. 先确认已装 flavor

```text
读 .agents/stack-profile.json → flavors 数组
未安装的 flavor，其 skills / rules / workflows 不应被加载
shared/ 通用 skill 对所有项目生效
```

## 2. 通用 skill 清单（shared/core）

| 类别 | skill | 何时读 |
|:--|:--|:--|
| **工程思想** | `engineering-philosophy-skill` / `reusable-abstraction-skill` / `codebase-design-skill` | 全局资产准入、抽象时机、性能取舍、重构边界、组件与方法复用 |
| **产品与需求** | `product-discovery-skill` / `grilling-skill` / `domain-modeling-skill` | 立项、竞品调研、MVP 砍范围、逐题盘问、领域建模 |
| **AI 编排与治理** | `workflow-orchestration-skill` / `context-economy-skill` / `subagent-patterns-skill` / `handoff-skill` / `scheduled-audit-skill` / `memory-skill` / `architecture-audit-skill` / `migration-skill` | 六阶段编排、上下文预算、子代理委派、任务交接、周期巡检、记忆沉淀、架构体检、大规模迁移 |
| **质量与测试** | `code-review-skill` / `review-skill` / `testing-skill` / `test-impact-skill` / `browser-qa-skill` / `quality-gates-skill` | 写完自审、PR 审查、测试策略、影响面分析、浏览器验收、CI 门禁 |
| **安全与稳定** | `security-skill` / `resilience-observability-skill` / `performance-skill` | 高风险链路写码前基线、超时/重试/幂等/可观测三支柱、全栈性能 |
| **设计与交互** | `design-taste-skill` / `design-analysis-skill` / `interaction-craft-skill` / `ui-verification-skill` / `ui-redesign-skill` | 无设计稿视觉基线、设计稿拆解、微交互与无障碍、视觉验收、存量 UI 翻新 |
| **交付与 Git** | `git-commit-skill` / `git-mr-skill` / `git-test-reset-skill` / `git-release-merge-skill` / `release-skill` | 提交生成、MR、提测分支重置、生产合并、发布检查 |
| **交付门禁** | `pre-development-review-skill` / `pre-test-check-skill` / `pre-release-review-skill` / `post-development-retrospective-skill` | DoR、提测 DoD、上线 Go/Hold/No-Go、无指责复盘 |
| **接入与工具** | `project-bootstrap-skill` / `env-debug-skill` / `mcp-tools-skill` | 接入后生成项目事实源、环境排错、MCP 工具使用 |

## 3. 任务路由（通用）

| 任务 | 必读 skill |
|:--|:--|
| 产品立项 / 竞品调研 / MVP 砍范围 | `product-discovery-skill`、`grilling-skill` |
| 需求分析 / 新功能 / PRD | `workflow-orchestration-skill`、`api-skill`（+ 所选 flavor 技能） |
| BugFix | `review-skill`、`testing-skill`（+ 故障域对应技能） |
| 重构 / 优化 | `workflow-orchestration-skill`、`review-skill`、`testing-skill`（+ 对象对应技能） |
| PR Review | `review-skill`、`code-review-skill`、`testing-skill` |
| 发布 | `release-skill`、`testing-skill`、`git-mr-skill`、`env-debug-skill`、`pre-release-review-skill`、`git-release-merge-skill` |
| 开发前 / 提测前 / 上线前 / 复盘 | 对应 `pre-*` / `post-*` 门禁 skill |
| 浏览器联调 / QA 验收 | `browser-qa-skill`、`testing-skill`（配套 `qa-verifier` 子代理） |
| 记忆沉淀 / 踩坑归档 | `memory-skill`；测试避坑写入 `.agents/memory/testing-memory.md` |

## 4. 按对象补充

| 对象 | 补充 skill |
|:--|:--|
| 页面 / 路由 | 所选 flavor 的路由 skill |
| 组件 / 方法封装 | `reusable-abstraction-skill`、`codebase-design-skill` |
| 状态 / 缓存 | 所选 flavor 的状态 skill |
| 样式 / 主题 | 所选 flavor 的 UI skill |
| 接口 / 契约 | `api-skill`（+ 全栈契约 skill，如已装 `fullstack`） |
| 平台能力 | 所选 flavor 的平台能力 skill |
| 性能 | `performance-skill` |
| 设计稿 / 视觉验收 | `design-analysis-skill`、`ui-verification-skill`、`mcp-tools-skill` |
| 无设计稿视觉 / 微交互 | `design-taste-skill`、`interaction-craft-skill` |
| 高稳定 / 高并发 / 第三方集成 | `resilience-observability-skill`、`security-skill`、`performance-skill` |
| 存量 UI 审计 / 换肤 | `ui-redesign-skill` |
| 高风险链路 | `security-skill`、`review-skill`、`testing-skill` |

## 5. 高风险任务额外要求

涉及以下链路，必须额外读 `security-skill` + `review-skill` + `testing-skill`，并在输出含 `Risk Level / Impact Scope / Platform Risks / Tests / Human Review Focus`：

```text
登录 / 认证 / 权限
支付 / 订单 / 退款 / 钱包 / 优惠券
多租户隔离 / 数据边界
全局请求层 / token / 存储
全局状态 / 公共组件 / 路由拦截
数据库迁移 / 构建配置 / CI
```

## 6. 第三方 skill 引入

- 参考即可，必须先本地化到本项目技术栈；禁止直接引入冲突流程。
- 禁止直接执行第三方脚本。
- 只迁移方法论，归档到 `shared/skills/core/<name>/` 并补本表路由与 `metadata.applicable_flavors`。

## 7. 路径 → skill 映射（辅助触发）

| 编辑路径模式 | 建议必读 skill |
|:--|:--|
| 请求层 / API 模块 | `api-skill` |
| 状态 / store | 所选 flavor 的状态 skill |
| hooks / composables | 所选 flavor 的组合式 skill |
| 组件 | `reusable-abstraction-skill`、`codebase-design-skill` |
| 页面 / 视图 | 所选 flavor 的路由 skill、UI skill |
| 类型 / 生成物 | 不手改；改源头后重跑生成 |
| 构建 / lint / CI 配置 | `quality-gates-skill` |
| `.agents/memory/**` | `memory-skill` |
| `.agents/agents/**` | `subagent-patterns-skill` |

命中多行取并集；涉及高风险链路强制追加 `security-skill` + `review-skill` + `testing-skill`。
