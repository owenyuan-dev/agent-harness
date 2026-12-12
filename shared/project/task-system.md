# Task System（任务系统事实源）

> 目标项目使用哪个任务系统、如何读写、状态如何映射。未接入任务系统时保持 `provider: none`，不要臆造状态。
> 最后校准：YYYY-MM-DD

## 1. Provider

```yaml
provider: none            # none | jira | github-issues | linear | tapd | zentao | custom
project_key: <PROJECT_KEY>
endpoint: <API_OR_CLI_ENTRY>
```

## 2. 通道

| 操作 | 通道 | 说明 |
| --- | --- | --- |
| 查询任务 / 详情 | `<READ_CHANNEL>` | 只读 |
| 状态流转 | `<WRITE_CHANNEL>` | 用户确认后执行 |
| 评论 / 工时 | `<WRITE_CHANNEL>` | 幂等，禁止重复写入 |

## 3. 状态映射

| 通用阶段 | Provider 状态 |
| --- | --- |
| 待处理 | `<TODO_STATUS>` |
| 进行中 | `<DOING_STATUS>` |
| 阻塞 | `<BLOCKED_STATUS>` |
| 提测 | `<TEST_STATUS>` |
| 完成 | `<DONE_STATUS>` |

## 4. 约束

- 写操作 dry-run 先行；批量操作必须可回滚或可重放。
- 凭据只放环境变量或本地凭据文件，不入库、不进日志。
- Provider 不可用时退回人工清单，开发主流程不被阻塞。
