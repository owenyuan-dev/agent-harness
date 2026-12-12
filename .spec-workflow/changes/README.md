# SDD Changes

每个 change 一个目录，命名 `<change-id>`（kebab-case），内含：

| 文件 | 职责 |
| :--- | :--- |
| `proposal.md` | 为什么改、改什么、验收标准（用 `templates/proposal-template.md`） |
| `tasks.md` | 任务拆解与勾选 |
| `design.md` | 设计说明（可选，复杂变更才写） |
| `spec-delta.md` | 对能力契约的增量修改（用 `templates/spec-delta-template.md`） |

## 重要：SDD 是可选工具，不是强制流程

生产实践结论：日常迭代走 `.agents/plans/` + 交付生命周期，**仅当真正需要规格化契约的跨端 / 高风险大变更时**才创建 change。不要为满足规范而补建 change。适用边界见 `.agents/rules/planning-rules.md §4`。

## 归档

完成后：

1. 把 `spec-delta.md` 合并进 `../specs/<capability>.md`。
2. 更新 `../specs/INDEX.md` 的状态与归档时间。
3. 将 change 目录移入 `archive/`（若采用）。

Hook / checklist 只提示缺失，**不自动创建或归档** change。
