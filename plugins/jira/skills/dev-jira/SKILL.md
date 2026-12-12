---
name: dev-jira
description: "Jira 操作统一入口：task 模式做 WIP 检查、领取任务、工时记录与阻塞暂停；submit 模式做自测报告与提测状态流转。查询走 MCP，状态流转走 CLI，dry-run 先行。触发词：领取任务、我的任务、记工时、任务暂停、转提测、一键提测、提测说明、自测报告。"
metadata:
  applicable_flavors: "all"
---

# Jira（命令入口 · 引用 `.agents/workflows/jira-ops.md`）

> 薄入口：正文真源为 `.agents/workflows/jira-ops.md`，按模式读取对应章节。

## 模式选择

| 模式 | 使用场景 | 读取 |
| --- | --- | --- |
| `task` | 领取任务、WIP 检查、记工时、阻塞暂停 | jira-ops §1 通道约定、§2 命令速查、§3.2 日常操作 |
| `submit` | 自测报告、提测流转、转回测试 | jira-ops §3.1 提测四步链 |

## task 流程

1. `wip_check`（MCP）确认 WIP ≤ 2。
2. `start TASK-XXXX-NN`（CLI，用户确认后执行），主/子任务一起切「处理中」。
3. 工时：`worklog_suggest`（只读建议）→ 用户逐条确认 → `worklog`（CLI）。
4. 阻塞：`transition --to 暂停 --comment 原因`，并提醒相关人。

## submit 流程

1. 前置不可跳：`dev-pre-test-check` 判 Go，且 `git-test-reset` 已完成。
2. `selftest-report TASK-XXXX --run-checks` → 用户补人工判定后发布。
3. `submit-test TASK-XXXX --dry-run` 预演 → 确认 → 正式流转 → 群通知文案交用户发送。

## 强制约束

- 状态写入必须用户明确确认；工时建议只建议不写入。
- 未改 Jira 状态 = 未提测；dry-run 必先行。
- 质量判定归 `dev-pre-test-check`，Git 操作归 `git-skill`，本入口不越界代做。
- MCP 未注册 / CLI 未安装时按 jira-ops §5 降级，不臆造状态。
