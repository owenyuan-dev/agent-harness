# GitHub Issues 插件（可选）

> 任务系统 provider 之一。默认不安装；通用契约见 `shared/skills/dev-task/SKILL.md`。

## 安装

```bash
node init-template.mjs /path/to/project --preset=frontend-web --plugin=github-issues --yes --setup
```

前置：本机已安装并登录 GitHub CLI（`gh auth login`），且对目标仓库有写权限。

## 配置

目标项目 `.agents/project/task-system.md`：

```yaml
provider: github-issues
repo: <OWNER>/<REPO>
```

状态映射建议用标签表达（按团队实际调整）：

| 通用阶段 | GitHub 标签 |
| --- | --- |
| 待处理 | `status:todo` |
| 进行中 | `status:doing` |
| 阻塞 | `status:blocked` |
| 提测 | `status:test` |
| 完成 | closed |

## 能力边界

| 能力 | 支持 | 说明 |
| --- | --- | --- |
| 查询 / 详情 | ✅ | `gh issue list/view` |
| 领取 | ✅ | 加 assignee + `status:doing` |
| 状态流转 | ✅ | 标签切换；完成用 close |
| 评论 | ✅ | `gh issue comment` |
| 工时 | ❌ | GitHub Issues 无原生工时；不提供假数据 |
| 提测 | ✅ | 评论 + `status:test` |

## 纪律

- 所有写操作先展示命令，用户确认后执行。
- 标签变更前先查询当前标签，避免重复添加。
- 无权限、repo 未配置、`gh` 未登录时输出人工清单，不臆造状态。
