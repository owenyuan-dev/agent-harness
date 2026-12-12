---
name: dev-github
description: "GitHub Issues 任务操作入口：查看、领取、标签流转、评论与提测。依赖已登录的 gh CLI；工时能力不支持。触发词：GitHub issue、领取 issue、issue 状态、issue 评论、提测 issue。"
metadata:
  applicable_flavors: "all"
---

# GitHub Issues（命令入口 · provider = github-issues）

> 前置：`.agents/project/task-system.md` 中 `provider: github-issues` 且配置 `repo: <OWNER>/<REPO>`。
> 契约与降级规则见 `.agents/skills/dev-task/SKILL.md`。

## 模式

| 模式 | 操作 |
| --- | --- |
| `list` / `info` | `gh issue list --assignee @me --state open`；`gh issue view <N> --json number,title,state,labels,assignees,body` |
| `claim` | 先查 assignee/labels → `gh issue edit <N> --add-assignee @me --add-label status:doing` |
| `transition` | 先移除旧 `status:*` 标签，再加目标标签；完成用 `gh issue close <N>` |
| `comment` | `gh issue comment <N> --body-file <FILE>` |
| `submitTest` | 评论自测/提测说明 → 加 `status:test` |
| `worklog` | **不支持**，明确告知并给出人工记录建议 |

## 执行纪律

1. 写操作先展示将要执行的命令与字段变化，用户确认后执行。
2. 标签幂等：先 `gh issue view` 查当前标签，避免重复添加/残留旧状态。
3. 提测前确认 `dev-gate`（`dod` 模式）已判 Go；质量判定不由本入口代做。
4. `gh` 未登录、repo 无权限或网络失败时停止，输出人工操作清单，禁止编造状态。
