---
name: git-skill
description: "提交、MR、提测分支重置、生产合并。触发：commit/MR/合并/提测分支/发布分支。"
metadata:
  applicable_flavors: "all"
---

# Git 操作（git-skill）

> 统一入口：先按任务读取对应 reference，再执行；不要一次加载全部。

| 任务 | 读取 |
|:--|:--|
| 提交信息与提交纪律 | `references/git-commit-skill/git-commit-skill.md` |
| MR 创建与描述 | `references/git-mr-skill/git-mr-skill.md` |
| 提测分支重置 | `references/git-test-reset-skill/git-test-reset-skill.md` |
| 生产合并与发布分支 | `references/git-release-merge-skill/git-release-merge-skill.md` |

## 通用约束

1. 先读对应 reference 与所选 flavor 的专项 skill，再动代码。
2. 高风险链路（认证、支付、数据迁移、全局请求层）必须叠加 `review-skill` 与 `testing-skill`。
3. 输出沿用 workflow 约定：Summary / Changed Files / Risks / Tests / Validation。
