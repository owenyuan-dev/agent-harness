# 多 Agent 委派与跨引擎调用指南

> 说明什么时候使用多 Agent、如何配置路由、如何控制输入边界，以及如何用证据验收委派结果。

## 什么时候需要多 Agent

适合委派的场景：

- 需要独立上下文做只读盲审，降低自评偏差。
- 需要跨引擎调研或异构模型复核。
- 可拆成文件不重叠的并行实现切片。
- 需要隔离执行环境，避免污染主会话上下文。

不适合委派的场景：

- 单文件、小范围、边界清晰的修改。
- 需要强实时协作、共享同一工作树的改动。
- 没有明确验收标准，无法判断 worker 结果是否合格。

## Tier 2 与 Tier 3

| 模式 | 适用 | 主控职责 | Worker 职责 |
| :--- | :--- | :--- | :--- |
| **Tier 2** 单任务委派 | 盲审、调研、隔离 QA、单点实现 | 保留开发上下文、提供输入、验收结果 | 只完成一个边界清晰的任务，不扩散范围 |
| **Tier 3** 任务 DAG | 3+ 文件不重叠切片、并行开发 | 拆解任务、维护契约、整合与最终验收 | 在独立 worktree 或独立会话完成分配切片 |

高频场景优先 Tier 2；只有并行收益明显大于协调成本时再进入 Tier 3。

## 路由配置

委派前先确认 `.agents/project/agent-routing.md`：

- 列出可用角色：`code-researcher`、`diff-reviewer`、`test-writer`、`qa-verifier` 等。
- 标明每个角色对应的引擎或后端：Claude Code、Codex、DeepSeek Harness、Antigravity、Orca 或无头 CLI。
- 写明只读 / 可写边界、是否使用独立 worktree、失败时如何回报。

角色定义来自 `shared/agents/`。运行 `npm run ai:setup-adapters` 后，Claude 会派生 `.claude/agents/*.md`，Codex 会派生 `.codex/agents/*.toml`；其他原生工具直接读取 `.agents/agents/*.md`。运行 `npm run ai:doctor` 可检查派生结果。

## 委派输入边界

盲审与只读调研必须只传必要材料：

- 已确认的 Spec / `proposal.md` / `tasks.md`。
- 目标分支的 `git diff` 或明确文件清单。
- 验收标准与已知风险。

不要传入：

- 开发过程聊天记录与模型自我辩解。
- 明文密钥、生产凭证、真实用户数据。
- 与当前任务无关的历史变更单或整仓文档。

写代码的 worker 使用独立 worktree；同一批 worker 控制在 4 个以内，避免审查与合并成本失控。

## 委派提示词模板

```text
请使用 dev-orchestrate（Tier 2 单任务委派）：
- 目标：只读盲审当前分支 diff
- 路由：按 .agents/project/agent-routing.md 选择 diff-reviewer
- 输入：proposal.md + git diff（不提供开发过程对话）
- 输出：按严重级别列出缺陷、文件与行号、修复建议、缺失测试
- 验收：所有 [CRITICAL] 必须给出证据或修复方案
```

跨引擎调用时，由 `agent-routing.md` 决定具体后端；不要把某个 CLI 命令硬编码进 Skill 或项目事实，避免换工具后失效。

## 证据验收

主控不能只看 worker 的总结，必须核对：

- 每条验收标准是否有可复现证据（测试输出、命令结果、diff、日志或截图）。
- `[CRITICAL]` 是否清零；未清零不得合入。
- 变更是否越过分配边界；是否修改了共享契约却未通知主控。
- Tier 3 完成后是否产出 `acceptance.md`，并通过 `npm run ai:change:archive <slug>` 归档变更单。

## 常见失败模式

- **共享工作树**：多个写代码的 worker 改同一目录，冲突与覆盖难以追溯。
- **委派无边界**：没有明确输入、输出格式和完成判据。
- **把聊天记录当输入**：盲审被开发过程污染，失去独立性。
- **只收总结不收证据**：worker 声称完成，但无法复现或验证。
- **过度并行**：任务拆分过细或 worker 过多，协调成本高于收益。

## 相关

- [PLAYBOOK.md](./PLAYBOOK.md) — 多 Agent 编排剧本
- [AI-USAGE.md](./AI-USAGE.md) — AI 使用与任务输入
- [SKILL-AUTHORING.md](./SKILL-AUTHORING.md) — Skill 编写与优化
- [CHECKLIST.md](./CHECKLIST.md) — 项目事实与验收清单
