# Jira 插件（可选）

> 面向使用 Jira 的团队。默认不安装；任务系统的通用契约与流程在 `shared/skills/dev-task/SKILL.md`，Jira 只是其中一个 provider。

## 安装

```bash
node init-template.mjs /path/to/project --preset=fullstack-react-node --plugin=jira --yes --setup
```

安装后写入：

| 源 | 目标 |
| --- | --- |
| `plugins/jira/skills/dev-jira/` | `.agents/skills/dev-jira/` |
| `plugins/jira/workflows/jira-ops.md` | `.agents/workflows/jira-ops.md` |
| `plugins/jira/scripts/` | `scripts/plugins/jira/` |

## 配置

在目标项目 `.agents/project/task-system.md` 登记：

```yaml
provider: jira
project_key: <JIRA_PROJECT_KEY>
```

并按项目实际填写读写通道、状态映射与凭据位置。Jira 状态名与通用阶段不一致时，以映射表为准。

## 命令

- `dev-jira task`：WIP 检查、领取任务、工时建议与记录、阻塞暂停。
- `dev-jira submit`：自测报告、提测说明、提测状态流转，dry-run 先行。

通道纪律：查询走 MCP / API 只读；状态流转与评论走 CLI/API，用户确认后执行。完整命令与状态链见 `.agents/workflows/jira-ops.md`。

## 脚本

`scripts/plugins/jira/` 提供任务建单、原型解析、提交追踪与交付报告辅助脚本。它们只在该插件安装后存在；未安装 Jira 的项目不需要。

## 降级

- 未注册 MCP 或未安装 CLI 时，只输出人工操作清单，不写状态。
- 凭据缺失、权限不足、状态未知时停止并报告阻塞，不猜测。
- 完整团队旧版 Jira 手册保留在 Git 标签 `archive/v1-legacy`（运行 `git show archive/v1-legacy:docs/archive/jira/team-usage-jira.md` 查看，不随 init 复制）。

## 扩展其他任务系统

新增 provider 时按 `shared/skills/dev-task/SKILL.md` 的契约接入：登记 `task-system.md`、实现最小适配器、dry-run、幂等、降级。插件目录使用 `plugins/<provider>/`，不需要改核心流程。
