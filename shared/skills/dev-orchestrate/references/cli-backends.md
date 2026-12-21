# 无头 CLI 跨 Agent 兜底指南（无 Orca 环境 / CI / 脚本化）

> 当未运行在 Orca 环境中（如纯终端、非 Orca IDE、CI 流水线），需要执行 **Tier 2 单任务跨模型盲审、只读调研或隔离切片执行** 时，使用本指南的通用无头 CLI 契约。

## 1. 通用纪律（所有无头 CLI 必守）

1. **沙箱最小权限**：只读调研与代码审查必须开启只读沙箱或只读提示约束；写代码必须在提前建好的独立 `git worktree` 中执行（`git worktree add ../wt-<slug> -b feat/<slug>`）。
2. **严格盲审输入**：传入审查命令的上下文仅限「Spec/AC + `git diff` + `.agents/project/conventions.md`」，绝不传入主会话对话历史。
3. **硬设超时与退出码核验**：每个无头命令统一套超时上限（默认 `300s`，按 `.agents/project/agent-routing.md` 调整），必须校验进程退出码与输出文件非空，禁止凭空宣称通过。
4. **禁止递归派发**：在提示词末尾固定追加一句“直接完成任务并退出，禁止再调用其他子代理或外部编排命令”。

## 2. Codex CLI（主力跨模型盲审 / 边界逻辑核查）

项目运行 `npm run ai:setup-adapters` 后，`.codex/agents/*.toml` 会自动就位（只读角色已带 `sandbox_mode = "read-only"`）。

```bash
# 1) 本地改动一键只读盲审（最常用）
codex review --uncommitted

# 2) 基于分支 diff + 明确 Spec 做结构化无头审查（产物落盘便于核验）
codex exec --sandbox read-only \
  "按 .agents/skills/dev-review/SKILL.md 与 .agents/agents/diff-reviewer.md 盲审 git diff main...HEAD。\
对照 .agents/changes/<slug>/proposal.md 输出 [CRITICAL]/[MAJOR]/[MINOR] 发现（文件:行号 + 根因 + 建议）与 Approve/Request Changes 结论。禁止修改文件，禁止派生其他代理。" \
  > .agents/changes/<slug>/reports/review-codex.md

# 3) 独立 worktree 内按清晰任务说明执行单个切片（需先切入独立 worktree）
codex exec --sandbox workspace-write \
  "阅读 .agents/changes/<slug>/task-specs/T2.md 并仅在允许修改路径内实现，跑完验收命令后按汇报模板输出。禁止派生其他代理。"
```

> 实际 CLI 参数以本机 `codex --help`、`codex review --help`、`codex exec --help` 为准。

## 3. DSH（DeepSeek Harness，高性价比调研 / 常规切片 / 低成本初审）

DSH 原生读取 `AGENTS.md` 与 `.agents/skills/`，无头单次执行使用 `--profile headless`（完成后自动退出）：

```bash
# 1) 只读大范围代码调研或初审（可叠加自定义 --profile / --patch）
dsh --profile headless \
  "遵循 .agents/agents/code-researcher.md 只读调研 <目标模块> 的调用链与边界，输出结论与 文件:行号 证据，绝不修改任何文件，禁止再派生子代理。" \
  > .agents/changes/<slug>/reports/research-dsh.md

# 2) 低成本初审 git diff（在进入主力高成本审查前先扫低级问题）
dsh --profile headless \
  "按 .agents/skills/dev-review/SKILL.md 只读盲审当前 git diff，输出 [CRITICAL]/[MAJOR] 问题清单与 文件:行号，绝不修改文件，禁止再派生子代理。" \
  > .agents/changes/<slug>/reports/review-dsh.md

# 3) 独立 worktree 内执行清晰 Spec 常规切片
(cd ../wt-<slug> && dsh --profile headless \
  "严格按 .agents/changes/<slug>/task-specs/T3.md 执行并实跑验收命令，输出改动清单与命令摘要。禁止修改禁止区，禁止再派生子代理。")
```

> 实际 CLI 参数以本机 `dsh --help` 为准；如需多角色协作也可结合 `dsh-crew` 插件，但仍须遵守本仓“星型主控 + 读写分离”纪律。

## 4. 其他支持无头模式的 CLI（通用模板）

对于 Claude Code（`claude -p`）或其他支持非交互单次执行的 Agent CLI，统一遵循同一结构：

```bash
<agent-cli> <headless-flag> "<角色与目标> + <Spec/Diff 输入> + <只读/允许修改边界> + <固定输出格式> + 禁止派生下级代理" \
  > .agents/changes/<slug>/reports/<task>-<agent>.md
```

## 5. 失败与降级

- 外部 CLI 返回非 0 退出码、超时或输出为空：标记该任务为 `FAILED`，把 stderr 摘要写入报告并由主控决定重试、切换备选后端或交人工处理，**严禁静默跳过审查或测试**。
