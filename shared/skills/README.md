# Skill Router（技术栈中性）

> shared skill 路由权威源。先看 `.agents/stack-profile.json` 已安装哪些 flavor，再按任务类型路由。
> 每个 skill 的 frontmatter `metadata.applicable_flavors` 标注适用场景；本表只列**通用 skill**，flavor 专属 skill 见各 `flavors/<stack>/skills/README.md`。

## 1. 先确认已装 flavor

```text
读 .agents/stack-profile.json → flavors 数组
未安装的 flavor，其 skills / rules / workflows 不应被加载
shared/ 通用 skill 对所有项目生效
```

## 2. 通用 skill 清单（shared/core，13 个统一入口）

| 入口 | 覆盖 | 何时读 |
|:--|:--|:--|
| `engineering-skill` | 工程哲学、抽象边界、代码库设计、组件复用 | 设计模式、封装时机、可维护性、重构边界 |
| `product-skill` | 产品发现、竞品、MVP、盘问、领域建模 | 立项、需求澄清、领域语言 |
| `agent-orchestration-skill` | 六阶段编排、上下文预算、子代理、交接 | 复杂任务、长会话、委派 |
| `review-skill` | PR 审查、写完自审、风险清单 | 提交前、Review、合并前 |
| `testing-skill` | 测试策略、影响面、质量门、浏览器验收 | 写测试、提测、QA |
| `stability-skill` | 安全、超时重试幂等、可观测、性能 | 高风险链路、高并发、第三方集成 |
| `design-skill` | 视觉基线、设计稿拆解、微交互、验收、翻新 | 页面/组件视觉与交互 |
| `git-skill` | 提交、MR、提测分支、生产合并 | Git 操作与发布分支 |
| `release-skill` | 发布检查、上线评审、回滚 | 上线与发布 |
| `delivery-gates-skill` | DoR、提测 DoD、复盘 | 阶段门禁 |
| `tooling-skill` | 项目事实、环境排错、MCP | 接入与工具问题 |
| `governance-skill` | 记忆、架构体检、迁移、巡检 | 沉淀与治理 |
| `api-skill` | 接口契约与请求层 | 接口设计与契约变更 |

> 每个入口的正文在 `<entry>/references/<细分 skill>/<细分 skill>.md`；先读入口路由表，再按任务加载 1–2 份 reference。

## 3. 任务路由（通用）

| 任务 | 必读入口 |
|:--|:--|
| 产品立项 / 竞品 / MVP | `product-skill` |
| 需求分析 / 新功能 / PRD | `agent-orchestration-skill`、`api-skill` |
| BugFix | `review-skill`、`testing-skill` |
| 重构 / 优化 | `agent-orchestration-skill`、`review-skill`、`testing-skill` |
| PR Review | `review-skill`、`testing-skill` |
| 发布 | `release-skill`、`testing-skill`、`git-skill`、`tooling-skill` |
| 开发前 / 提测前 / 上线前 / 复盘 | `delivery-gates-skill`（上线前叠加 `release-skill`） |
| 浏览器联调 / QA 验收 | `testing-skill`（配套 `qa-verifier`） |
| 记忆沉淀 / 踩坑归档 | `governance-skill`；测试避坑写入 `.agents/memory/testing-memory.md` |

## 4. 按对象补充

| 对象 | 补充入口 |
|:--|:--|
| 页面 / 路由 / 状态 / 样式 | 所选 flavor 的专项 skill |
| 组件 / 方法封装 | `engineering-skill` |
| 接口 / 契约 | `api-skill`（+ `fullstack` 契约 skill） |
| 性能 / 稳定性 | `stability-skill` |
| 设计稿 / 视觉验收 | `design-skill`、`tooling-skill` |
| 存量 UI 审计 / 换肤 | `design-skill` |
| 高风险链路 | `stability-skill`、`review-skill`、`testing-skill` |

## 5. 高风险任务额外要求

涉及以下链路，必须额外读 `stability-skill` + `review-skill` + `testing-skill`，并在输出含 `Risk Level / Impact Scope / Platform Risks / Tests / Human Review Focus`：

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
- 只迁移方法论，归档到 `shared/skills/core/<entry>/references/<name>/<name>.md` 并补入口路由与 `metadata.applicable_flavors`。

## 7. 路径 → skill 映射（辅助触发）

| 编辑路径模式 | 建议必读 skill |
|:--|:--|
| 请求层 / API 模块 | `api-skill` |
| 状态 / store | 所选 flavor 的状态 skill |
| hooks / composables | 所选 flavor 的组合式 skill |
| 组件 | `engineering-skill` |
| 页面 / 视图 | 所选 flavor 的路由 skill、UI skill |
| 类型 / 生成物 | 不手改；改源头后重跑生成 |
| 构建 / lint / CI 配置 | `testing-skill` |
| `.agents/memory/**` | `governance-skill` |
| `.agents/agents/**` | `agent-orchestration-skill` |

命中多行取并集；涉及高风险链路强制追加 `stability-skill` + `review-skill` + `testing-skill`。
