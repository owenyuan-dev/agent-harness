# 能力契约索引（Specs Index）

> 本文件是 `.spec-workflow/specs/` 下所有已生效能力 spec 的登记台账。change 归档时更新此表；spec 文件本身记录能力的完整行为契约。

## 登记规则

- change 完成归档时新增或更新一行。
- 状态：`⏳ 占位`（未产出真实 spec）/ `✅ 已生效` / `🗑️ 已废弃`。
- capability 用 kebab-case，与 spec 文件名一致。

## 能力清单

| Capability | Spec 文件 | 来源 Change | 状态 | 归档时间 |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## 如何登记

1. change 满足归档条件（tasks 全勾 + 验收通过 + 已合入）。
2. 把 spec-delta apply 到 `specs/<capability>.md`（新建或更新）。
3. 回到本文件新增或更新对应行：状态改 `✅ 已生效`，填归档时间。
