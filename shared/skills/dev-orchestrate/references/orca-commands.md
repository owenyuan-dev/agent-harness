# Orca 编排命令速查（Tier 2 快派 + Tier 3 DAG）

> 本文只服务 `dev-orchestrate` 的 Orca 执行后端。命令以当前运行的 Orca 版本为准，版本差异用 `<CLI> --help` 或 `<CLI> skills get orchestration` 校正。本机角色到 Agent 的具体映射请写在项目自有 `.agents/project/agent-routing.md`，不写死在共享模板。

## 1. 解析 CLI

- 会话内若已注入 `ORCA_CLI_COMMAND`，直接使用该值；
- Linux 上在 Orca 托管终端之外，使用 `orca-ide`；**禁止裸跑 `orca`**（会触发 GNOME 读屏器）；
- 每次会话只解析一次，后续所有命令复用同一可执行文件。

## 2. 命令速查

| 需求 | 命令 | 关键点 |
| :--- | :--- | :--- |
| 建协作 | `<CLI> orchestration run-create --environment local --objective "<目标>"` | 一个功能或专项委派对应一个 Run |
| 建任务 | `<CLI> orchestration task-create --environment local --task-title "<标题>" --spec-file <f> [--deps '["<id>"]']` | 多行说明必须用 `--spec-file`，不用 heredoc |
| 查可执行 | `<CLI> orchestration task-list --environment local --ready --brief` | 每次被唤醒先跑一次 |
| 启 worker | `<CLI> orchestration worker-start --environment local --task <id> --agent <a> --worktree current\|new-child [--name <短名>]` | 只读用 `current`；改代码必须 `new-child` |
| 发消息/返工 | `<CLI> orchestration send --to dispatch:<id> --subject ".." --body ".."` | 证据不足或返工时使用 |
| 回提问 | `<CLI> orchestration reply --id <msg>` | 能从任务说明推出答案就直接回 |
| 人工门禁 | `<CLI> orchestration gate-create --task <id> --question .. --options '[..]'` | 架构选型、破坏性变更、合并前 |
| 读回执 | `<CLI> orchestration worker-read --dispatch <id>` | 不要直接读 worker 终端 |
| 看板/历史 | `<CLI> worktree ps` / `<CLI> worktree set --comment "…"` / `<CLI> search` | 状态栏标注与历史复盘 |

## 3. Tier 2 单任务快派示例（主会话照常开发，外派盲审或调研）

### 场景 A：主会话（如 Antigravity）改完代码，派 Codex 盲审 diff

```bash
<CLI> orchestration run-create --environment local --objective "盲审 <slug> 改动"
<CLI> orchestration task-create --environment local --task-title "Blind Review" \
  --spec-file .agents/changes/<slug>/task-specs/T-review.md
<CLI> orchestration worker-start --environment local --task <T-review> \
  --agent codex --worktree current --name review-<slug>
# → 立即结束本回合，等待完成回执唤醒（禁止轮询）
```

### 场景 B：派 DSH 做只读大范围代码调研

```bash
<CLI> orchestration task-create --environment local --task-title "Research" \
  --spec-file .agents/changes/<slug>/task-specs/T-research.md
# 若 Orca 已配置 dsh agent 直接用 --agent dsh；否则用 §5 低阶终端绑定启动 dsh
<CLI> orchestration worker-start --environment local --task <T-research> \
  --agent dsh --worktree current --name research-<slug>
```

## 4. Tier 3 完整 DAG 编排示例（产物统一落 `.agents/changes/<slug>/`）

```bash
<CLI> orchestration run-create --environment local --objective "订单查询功能"

# 1. 调研（只读，共享当前目录）
<CLI> orchestration task-create --environment local --task-title "调研" \
  --spec-file .agents/changes/order-query/task-specs/T1-research.md

# 2. 并行开发（依赖调研；允许修改路径严格互斥）
<CLI> orchestration task-create --environment local --task-title "API 切片" \
  --spec-file .agents/changes/order-query/task-specs/T2-api.md --deps '["<T1>"]'
<CLI> orchestration task-create --environment local --task-title "前端切片" \
  --spec-file .agents/changes/order-query/task-specs/T3-web.md --deps '["<T1>"]'

# 3. 独立测试与异构盲审（依赖两个开发任务）
<CLI> orchestration task-create --environment local --task-title "回归测试" \
  --spec-file .agents/changes/order-query/task-specs/T4-test.md --deps '["<T2>","<T3>"]'
<CLI> orchestration task-create --environment local --task-title "交叉盲审" \
  --spec-file .agents/changes/order-query/task-specs/T5-review.md --deps '["<T2>","<T3>"]'

<CLI> orchestration task-list --environment local --ready --brief
<CLI> orchestration worker-start --environment local --task <T1> --agent <research-agent> --worktree current
# T1 完成后启动互斥开发切片（务必 new-child 独立 worktree）：
<CLI> orchestration worker-start --environment local --task <T2> --agent <core-dev-agent> --worktree new-child --name order-api
<CLI> orchestration worker-start --environment local --task <T3> --agent <std-dev-agent> --worktree new-child --name order-web
# → 结束本回合，等待事件唤醒
```

## 5. 低阶终端绑定（指定自定义 CLI / Profile 时，如自定义 DSH 或 Codex Profile）

```bash
<CLI> terminal create --worktree <wt> --title "<任务>" --command "<agent-cli> --profile <profile>" --json
<CLI> terminal wait --terminal <handle> --for tui-idle --timeout-ms 60000 --json
<CLI> orchestration worker-start --task <task_id> --terminal <handle> --json
```

## 6. 坑位与规避

| 坑 | 后果 | 规避 |
| :--- | :--- | :--- |
| 任务说明缺允许/禁止路径 | worker 越界改共享契约 | 明确目录范围，越界必须先追问 |
| 盲信完成回执 | 失败任务被误判通过 | 核对真实测试输出、diff 与 commit |
| 裸跑 `orca` | Linux 触发读屏器 | 固定使用 `ORCA_CLI_COMMAND` 或 `orca-ide` |
| 写 `sleep` 轮询或直接读终端 | 烧上下文且触发竞态 | 派发后结束回合，等唤醒再用 `worker-read` |
| 中途打断不支持打断的 agent | 消息排队到回合结束 | 把切片拆小或改用支持打断的 agent |
