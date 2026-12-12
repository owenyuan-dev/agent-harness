---
name: dev-task
description: "任务系统操作统一入口：查看、领取、流转、评论、提测与工时。按项目 task-system 配置选择 provider；已装 Jira 插件时路由到 dev-jira；未配置 provider 时只输出人工操作清单，不臆造状态。触发词：领取任务、我的任务、任务状态、提测流转、记工时、任务暂停。"
---

# 任务系统（命令入口 · 引用 `.agents/workflows/task-ops.md`）

## 1. 解析 provider

1. 读 `.agents/project/task-system.md` 的 `provider` 与状态映射。
2. `provider = jira` 且 `.agents/skills/dev-jira/SKILL.md` 存在 → 转 `dev-jira`。
3. `provider = github-issues` 且 `.agents/skills/dev-github/SKILL.md` 存在 → 转 `dev-github`。
4. 其他 provider → 读 `.agents/plugins/<provider>/README.md` 或项目适配说明。
5. 未配置 provider → **人工模式**：输出待办与需要人工执行的动作，不写任何系统状态。

## 2. 操作模式

| 模式 | 用途 | 最低要求 |
| --- | --- | --- |
| `list` / `info` | 查看我的任务、任务详情与子任务 | 只读通道 |
| `claim` | 领取任务并切到进行中 | 用户确认 + 幂等 |
| `transition` | 开始、暂停、提测、完成 | 状态映射 + dry-run |
| `comment` | 自测报告、提测说明、阻塞原因 | 用户确认 |
| `worklog` | 工时记录或补记建议 | 建议只读，写入需确认 |
| `submitTest` | 提测：备注 + 转状态 | 质量 gate 已判 Go |

## 3. 执行纪律

- 先读 `.agents/workflows/task-ops.md` 的通道与幂等要求，再调用 provider。
- 所有写操作：先展示将要改变的字段与状态，用户确认后执行；批量操作先 dry-run。
- 质量判定归 `dev-pre-test-check`，Git 操作归 `git-skill`，任务状态只由本入口处理。
- provider 不可用、权限不足或状态未知时，报告阻塞并给出人工操作清单，禁止编造状态。
