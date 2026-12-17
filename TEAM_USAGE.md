# 团队 AI 协作使用手册（模板版）

> 面向已接入 `agent-harness` 目标仓库的研发成员。日常无需记忆 `.agents/` 内部全部细节，只需用 **10 个正交 `dev-*` 工作流**发起任务，配合确定性硬门禁与复利记忆即可稳定交付。

---

## 一、一句话发起方式

```text
请使用 <dev-workflow> 工作流，处理：<目标、范围与验收标准>
```

示例：

```text
请使用 dev-development 工作流，实现订单列表分页筛选接口与页面，验收标准：支持状态筛选、空态/错态完整、补充单测。
```

AI 会自动读取根 `AGENTS.md`、`.agents/project/` 与 `.agents/memory/MEMORY.md`，按任务按需加载领域与技术栈 Skill，并在收尾输出标准交付五项（`Summary` / `Changed Files` / `Risks & Compatibility` / `Tests & Validation` / `Human Review Focus`）。

---

## 二、10 个正交 `dev-*` 工作流选择表

| 研发场景 | 团队入口 | 模式与职责 |
| :--- | :--- | :--- |
| 产品调研 / 方案盘问 / 需求拆解 | `dev-discover` | `product`（商业调研）/ `grill`（逐题澄清分歧）/ `breakdown`（拆微任务） |
| 新功能 / 页面 / 接口 / 全栈切片 | `dev-development` | 先读后写 → 契约先行垂直切片 → 实跑验证 → 独立自审 |
| Bug 定位与最小修复 | `dev-bugfix` | 先写复现 → 根因定位 → 最小修复 → 回归单测 |
| 行为不变重构 / 性能优化 | `dev-refactor` | 锁定基线 → 小步增量演进 → 前后对比验证 |
| 代码自审 / PR 独立审查 | `dev-review` | `self`（提交前自审）/ `pr`（合并前由只读 `diff-reviewer` 独立审计） |
| 影响面分析 / 浏览器运行态验收 | `dev-test` | `impact`（Diff 回归清单）/ `verify`（Console/Network/双视口交互验收） |
| 研发四阶段质量门禁 | `dev-gate` | `dor`（开发前评审）/ `dod`（提测准入）/ `release`（上线 Go/Hold/No-Go）/ `retro`（无指责复盘） |
| 发版与上线检查 | `dev-release` | 门禁 → 构建冒烟 → 合并打标 → 回滚预案 |
| 任务系统操作 | `dev-task` | Provider 契约入口（未装插件输出人工清单；装 `--plugin=jira` / `--plugin=github-issues` 后自动路由） |
| 多 Agent 编排 / 并行开发 | `dev-orchestrate` | 主控派发任务 DAG → 搜索 / 开发 / 测试 / 评审 worker → 证据验收 |

---

## 三、研发主线与轻量 Spec 规范

1. **小改动（≤3 文件、非高风险）**：直接走 `dev-development` / `dev-bugfix`，免写重型文档。
2. **中大 / 跨模块 / 高风险任务**：先在 `.agents/changes/<slug>/` 落盘 `proposal.md` + `tasks.md`（目标、边界、契约变更、验证层级），人工确认后再编码。
3. **强制收尾闭环**：编码完成 → 实跑对应测试与 Lint → 执行 `dev-review`（`[CRITICAL]` 必须清零）→ 将非平凡踩坑记入 `.agents/memory/MEMORY.md`。

---

## 四、高风险链路与确定性硬红线

### 自动硬阻断红线（`exit 2`，由 Hooks 确定性拦截）

- 严禁明文密钥 / 私钥 / API Key / 生产凭证进入 Prompt 或仓库代码（`scan-sensitive.mjs` + `post-edit-check.mjs`）。
- 严禁直接手改生成物文件（清单见 `.agents/project/conventions.md` 与 `stack-profile.json`）。
- 严禁在迁移或 SQL 中执行未带 `-- allow-destructive` 豁免注释的破坏性 DDL。

### 高风险链路强制复核

涉及以下任一链路时，在 Prompt 中显式标注高风险，AI 必须读取 `.agents/skills/stability-security/SKILL.md` 并委派 `diff-reviewer` 独立复核：

- 认证、授权、多租户隔离与权限边界
- 支付、订单、退款、配额、计费与 Webhook 幂等
- 数据库 Schema 迁移、共享契约与全局配置 / 路由拦截

---

## 五、常用 Prompt 模板

### 1. 新功能开发（`dev-development`）

```text
请使用 dev-development 工作流实现以下需求：
- 目标与用户价值：
- 影响范围（前端 / 后端 / 数据库）：
- 接口契约或参考模块：
- 验收标准：
- 是否涉及高风险链路（认证/权限/支付/迁移）：
```

### 2. Bug 修复（`dev-bugfix`）

```text
请使用 dev-bugfix 工作流排查并修复问题：
- 问题现象与报错栈：
- 复现步骤：
- 期望行为 vs 实际行为：
- 请先给出最小复现测试，再做最小安全修复并跑回归。
```

### 3. PR / 提交前独立审查（`dev-review`）

```text
请使用 dev-review（pr 模式），委派 diff-reviewer 独立审查当前分支改动，重点核查安全防越权、契约兼容性、并发边界与测试缺口。
```

---

## 六、多工具协作方式

| 工具 | 使用方式 | 备注 |
| :--- | :--- | :--- |
| **Claude Code** | `/dev-development` 等 Slash 命令 | 由 `npm run ai:setup-adapters` 派生 `.claude/skills/`，Hooks 默认接线至 `.claude/settings.json` |
| **Codex** | 直接提及 `dev-development` 等工作流 | 原生直读根 `AGENTS.md` + `.agents/skills/`，免复制 |
| **CodeBuddy / Trae** | 在对话中提及 `dev-*` 工作流 | 初始化传 `--tools=claude,codebuddy,trae` 后由 `ai:setup-adapters` 按需同步 |

---

## 七、任务系统插件（可选）

任务系统默认解耦（`.agents/project/task-system.md` 为 `provider: none`，仅输出人工待办清单）。
- 使用 Jira 的团队：初始化加 `--plugin=jira`，完整配置见 [plugins/jira/README.md](./plugins/jira/README.md)（历史旧版 Jira 团队细则保留在 Git 标签 `archive/v1-legacy`，可通过 `git show archive/v1-legacy:docs/archive/jira/team-usage-jira.md` 查看）。
- 使用 GitHub Issues 的团队：初始化加 `--plugin=github-issues`，见 [plugins/github-issues/README.md](./plugins/github-issues/README.md)。

---

## 八、团队日常维护命令

| 场景 | 命令 |
| :--- | :--- |
| 同步各端工具入口 | `npm run ai:setup-adapters` |
| 校验 Adapter 一致性与规则防漂移 | `npm run check` |
| 校验前后端契约副本漂移 | `npm run check:contract:sync` |
| 生成团队级 AI 效能 ROI 报告 | `npm run ai:roi` |
| 从母仓无损升级底座 | `node /path/to/agent-harness/init-template.mjs . --upgrade --yes --setup` |
