# plugins/ — 可选任务系统插件

> 核心只定义 provider 契约（`shared/skills/dev-task/SKILL.md`）；插件实现具体任务系统通道。

| 插件 | 安装 | 能力 | 依赖 |
| --- | --- | --- | --- |
| [jira](./jira/) | `--plugin=jira` | 领取 / 工时 / 提测 / 状态流转 | Jira MCP/CLI（见插件 README） |
| [github-issues](./github-issues/) | `--plugin=github-issues` | 领取 / 标签流转 / 评论 / 提测 | 已登录 `gh` CLI |

安装后：

- 技能入口写入 `.agents/skills/dev-<provider>/`
- 参考流程（如有）写入 `.agents/skills/dev-<provider>/references/` 或 `.agents/plugins/<provider>/`
- 脚本（如有）写入 `scripts/plugins/<provider>/`
- 插件说明写入 `.agents/plugins/<provider>/README.md`
- `stack-profile.json` 记录 `plugins`

新增 provider 按 `dev-task` 契约五步接入：登记 `task-system.md`、最小适配器、dry-run、幂等、降级。
