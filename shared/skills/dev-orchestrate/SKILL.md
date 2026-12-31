---
name: dev-orchestrate
description: "多 Agent 编排与跨引擎委派协议（后端无关）：支持 Tier 2 单任务跨模型盲审/调研/隔离实现，以及 Tier 3 任务 DAG 并行开发与证据验收。适配原生子代理、Orca 与无头 CLI（Codex / DSH / Antigravity 等）。触发词：多 Agent、编排、并行开发、任务 DAG、派发 worker、交叉评审、盲审、主控验收、Orca orchestration。"
metadata:
  applicable_flavors: "all"
---

# Orchestrate（后端无关的多 Agent 委派与 DAG 编排）

> Worker 与子代理看不到主控上下文，任务说明必须自包含。本协议正文不绑定具体厂商或编排器，执行前先读 `.agents/project/agent-routing.md` 确定本机角色映射与执行后端。

## 1. 模式选择（何时使用 / 何时不用）

| 模式 | 适用场景 | 主控定位 | 隔离要求 |
| :--- | :--- | :--- | :--- |
| **Tier 2：单任务跨 Agent 委派** | 异构模型盲审 `git diff`、独立深度调研、独立 QA、单个大模块隔离开发 | 主控可继续自己开发，仅把专项任务外派 | 只读任务共享当前目录；改代码必须独立 worktree |
| **Tier 3：完整 DAG 并行编排** | ≥3 个文件互斥独立切片并行开发 + 独立测试 + 交叉评审 + 人工门禁 | **主控不写业务代码**：只出文档、派任务、核证据与验收 | 改代码一律独立 worktree，同批并发 ≤4 |

**不用（留 Tier 0/1）**：单文件小改、≤3 文件强串行依赖、契约未冻结或无法用一份 spec 说清边界的工作。

## 2. 抽象角色与选型原则

| 抽象角色 | 职责 | 上下文 / 能力要求 | 沙箱与 worktree |
| :--- | :--- | :--- | :--- |
| **主控（Lead）** | 需求澄清、方案、派发、核证据与验收 | 强推理 + 长上下文；全程持有需求 | 当前目录 |
| **调研（Research）** | 代码调用链核查、外部资料与竞品调研 | 检索/联网能力，或低成本快速扫描 | `read-only`，可共享 |
| **核心开发（Core Dev）** | 疑难改造、跨模块设计 | 强推理编码模型 | `workspace-write`，独立 worktree |
| **常规开发（Standard Dev）** | 按清晰 spec 执行常规切片 | 高性价比模型即可 | `workspace-write`，独立 worktree |
| **测试 / 验收（Test / QA）** | 按 AC 写自动化用例、跑回归、浏览器验收 | 能执行命令或浏览器自动化 | 测试限写测试目录；QA 只读 |
| **盲审（Blind Review）** | 只看 `Spec/AC + git diff` 六维审计 | **必须与开发不同会话或不同厂商** | `read-only`，可共享 |

选型四条原则：
1. **反自评偏差**：审查必须与开发隔离会话（优先异构模型），严禁把开发过程对话与自辩传给审查员。
2. **经济分层**：能用 Spec 写清的活优先高性价比执行器；架构与复杂根因才升级最强推理模型。
3. **禁止递归派生**：所有下派 Worker / 子代理严禁再次派生下级子代理或编排任务。
4. **读写分离**：只读调研与审查大胆并发；写代码必须先冻结共享契约且保证文件目录互斥。

## 3. 五条执行铁律

1. **禁止轮询**：支持事件驱动的后端（如 Orca）派发后立即结束本回合，等完成回执（如 `worker_done`）/追问/升级唤醒；禁止写睡眠轮询脚本或偷读终端。无头 CLI 后端则设单次超时并等待进程退出。
2. **回执即结算**：失败或证据不全的任务不得标完成；返工必须保留上一版报告，追加编号记录。
3. **只认真实证据**：测试命令输出、commit、接口示例、截图缺一不可；证据有缺口就发返工指令让 Worker 补齐，主控不代劳。
4. **星型拓扑禁群聊**：Worker 之间不自由通信，所有跨任务状态由主控核验并中转。
5. **门禁不妥协**：Tier 3 严格执行 **DoR 不过不派发，DoD 不过不合并**；架构选型、破坏性变更、合并前决策交人工拍板。

## 4. Tier 2 单任务快派流程（最常用）

1. 读 `.agents/project/agent-routing.md` 选定角色承担方与后端（Orca 快派 / 无头 CLI / 原生子代理）。
2. 按 `references/templates.md` 写自包含简报（盲审只传 Spec + diff + `conventions.md`）。
3. 执行派发 → 回收结构化报告 → 核验真凭实据（`[CRITICAL]` 必须清零）后并入主流程。

## 5. Tier 3 完整 DAG 七阶段 SOP

| 阶段 | 主控动作 | 产物（统一落 `.agents/changes/<slug>/`） | 联动 Skill |
| :--- | :--- | :--- | :--- |
| 1 分析 | 拆需求；外部/仓内调研交 Research | `research.md`（附来源） | `dev-discover`（`product` / `grill`） |
| 2 计划 | 定边界、AC、任务 DAG 与单任务说明 | `proposal.md` / `design.md` / `tasks.md` / `task-specs/` | `dev-discover`（`breakdown`） |
| 3 DoR 门禁 | 逐条自检后交用户确认 | 门禁判定（`Ready` / `Blocked`） | `dev-gate`（`dor`） |
| 4 派发开发 | 按 DAG 分批启动，同批 ≤4 | 独立分支 + `reports/<task>.md` | `dev-development` / `dev-bugfix` |
| 5 测试 | 独立测试与运行态验收回流证据 | 测试报告、命令摘要、截图 | `dev-test`（`impact` / `verify`） |
| 6 交叉盲审 | 异构或独立会话盲审 diff | `[CRITICAL]` 清零的审查意见 | `dev-review`（`pr`） |
| 7 验收 | 逐条 AC 对照证据并归档变更单 | `acceptance.md` + `ai:change:archive` | `dev-gate`（`dod`） |

## 6. 门禁联动

- **派发前**：按 `.agents/skills/dev-gate/SKILL.md` 的 `dor` 模式判定；编排侧只补充“任务简报必须自包含”的清单（目标 / 可点击输入引用 / 允许与禁止路径 / 完成标准与证据 / 交付物 / 歧义处理 / 禁递归声明），模板见 `references/templates.md` §1。
- **验收时**：按 `dev-gate` 的 `dod` 模式判定；`[CRITICAL]` 清零与证据化要求分别以 `dev-review` 与 `dev-gate` 为单一权威，本 Skill 不重复定义。

## 7. 执行后端与模板索引（按需读取）

- 原生子代理调用契约与无子代理降级：`references/subagent-protocol.md`
- Orca 编排（Tier 2 快派 + Tier 3 DAG）：`references/orca-commands.md`
- 无 Orca 时的无头 CLI 兜底（Codex / DSH / Claude）：`references/cli-backends.md`
- 目录约定、Contractor 简报、汇报与验收模板：`references/templates.md`
