---
name: memory-governance
description: "跨会话复利记忆（.agents/memory）、上下文经济、Subagent 隔离委派、跨会话交接与仓库治理巡检规范。沉淀踩坑经验、拆分上下文、委派子代理或做架构巡检时必读。触发词：记忆沉淀、复利记忆、上下文控制、子代理、交接、架构体检。"
metadata:
  applicable_flavors: "all"
---

# Memory & Governance（复利记忆、上下文经济与子代理治理）

> Agent 的上下文窗口是稀缺注意力预算，不是垃圾桶。**Write / Select / Compress / Isolate** 四字贯穿全程。

## 1. 上下文经济红线（反 Context Bloat）

1. **按需加载**：先用精准目录/关键词搜索定位文件，再读目标片段；禁止一上来全仓盲读或把大日志整段贴进主对话。
2. **隔离探索噪音**：跨模块大范围检索、独立代码审查、端到端浏览器走查、专项产品调研优先委派只读/专项 Subagent（`.agents/agents/`），只向主上下文回收结构化结论。
3. **长任务文件交接**：跨会话或上下文逼近上限时，把「已完成项 / 当前阻塞 / 下一步精确文件与命令」落盘到 `.agents/changes/<slug>/tasks.md`，禁止靠口头摘要硬撑。

## 2. 执行梯度与 Subagent 委派（入口路由）

按任务复杂度选择最低足够级别，**拒绝为简单任务过度编排**；Tier 2/3 的编排协议（模式选择 / 抽象角色 / DAG SOP / DoR-DoD / 后端索引）统一以 `.agents/skills/dev-orchestrate/SKILL.md` 为准，本节只做入口路由。

| 级别 | 机制 | 适用场景 | 起步动作 |
| :--- | :--- | :--- | :--- |
| **Tier 0** | 主会话直做 | ≤3 文件、单模块、强串行、小修 | **默认首选**；能快速完成不派生 |
| **Tier 1** | 宿主原生 Subagent | 只读跨模块检索、文档审计、轻量规划、常规自审、补测试 | 选下方角色 + 按 `dev-orchestrate/references/subagent-protocol.md` §2 写自包含简报 |
| **Tier 2 / 3** | 跨进程/跨模型委派、多 Agent DAG | 高风险/PR 异构盲审、独立外部调研、独立 QA、≥3 文件互斥切片并行 | 转 `.agents/skills/dev-orchestrate/SKILL.md`（含并发 ≤4、独立 worktree、门禁要求） |

### Subagent 角色边界（`.agents/agents/`）

| 子代理 | 职责边界 | 默认沙箱 |
| :--- | :--- | :--- |
| `code-researcher` | 只读跨模块检索、调用链与依赖事实核查 | `read-only` |
| `diff-reviewer` | 独立上下文六维代码审计（反自评偏差；只报 diff 引入问题，历史遗留单独标注） | `read-only` |
| `test-writer` | 按四象限补齐单测、集成测试与核心 E2E | `workspace-write`（仅测试目录） |
| `qa-verifier` | 本地真浏览器 Console / Network / 双视口验收（含慢上游、多语言与首败优先排查） | `read-only` |
| `product-researcher` | 竞品差评、PR/FAQ 与单位经济调研 | `read-only` |
| `docs-sync-auditor` | 校验文档、路由、文档站/演示站与项目事实源一致性防漂移 | `read-only` |
| `planner` / `ui-ux-designer` | 复杂架构拆解 / 无设计稿界面方案（先给 2–3 个方向对比） | `read-only` |

> 委派简报五要素（单一目标 / 输入范围 / 权限与禁止区 / 返回契约 / 熔断预算）、读写分离、星型拓扑与盲审隔离、禁止递归派发、后端调用命令，统一见 `.agents/skills/dev-orchestrate/references/subagent-protocol.md` 与 `dev-orchestrate` §2–§3。

## 3. 跨会话复利记忆（`.agents/memory/`）

- **何时存**：非平凡根因踩坑、反直觉环境/工具约束、关键架构取舍、高频回归坑位（测试类放 `testing-memory.md`，通用类放 `MEMORY.md`）。
- **何时不存**：一次性临时任务进度、代码里一眼能看到的常识、**任何明文密码/Token/API Key/内部私有敏感数据**。
- **格式要求**：每条控制在 2–4 行——`[主题] 症状/场景 → 根因 → 铁律/防范动作`；历史已失效条目及时清理或标注 `[已完成 YYYY-MM-DD]`。
- **从记忆升级到门禁**：同一踩坑重复触发 ≥ 2 次时，优先下沉为 `post-edit-check` / Lint / 单元测试，而非继续加长文档。
- **从项目记忆回流上游**：同一类踩坑在 ≥2 个项目重复出现，或属于跨项目通用方法论时，回流到上游模板的 `shared/skills`、`shared/agents` 或 `shared/scripts`（只留项目 memory 会让下一个项目再踩一遍）。

## 4. 定期治理巡检

- 每次架构改动或周期维护运行 `npm run check`（`check:adapters` + `check:rules`），删除已失效路径与过期规范。
- 周期核对模板漂移报告：项目有意定制且具通用价值的，回流上游；仅本项目成立的在 memory 记录「已接受漂移」及理由，避免下次升级反复冲突。
- 定期核查依赖安全审计与 AI ROI 报告（一次通过率、交付周期、门禁拦截率），严禁以代码行数或 Token 消耗衡量效能。
