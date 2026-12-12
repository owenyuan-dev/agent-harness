# `.spec-workflow/` — 轻量 SDD 模板资产

本目录提供 6 份规范驱动开发（SDD）模板，**作为 `dev-*` 主线的补充资产**，不定义独立命令、不替代 `AGENTS.md` + `.agents/` 这一唯一权威源。

## 与 dev-* 工作流的映射

| 模板 | 用途 | 对应主线 |
| :--- | :--- | :--- |
| `product-template.md` | 产品背景与目标 | `dev-requirement-breakdown` 输入 |
| `tech-template.md` | 技术约束与选型 | `dev-requirement-breakdown` / `dev-refactor` 输入 |
| `structure-template.md` | 目录与模块结构 | `dev-requirement-breakdown` 输入 |
| `requirements-template.md` | 需求规格 | `dev-development` 的 DoR 输入 |
| `design-template.md` | 设计说明 | `dev-development` 的 DoR 输入 |
| `tasks-template.md` | 任务拆解 | `dev-development` / `dev-jira-task` |

> 模板中的技术栈名称均为**示例**，接入时按所选 flavor 替换；主线执行仍以各 `dev-*` adapter 与 workflow 为准。

## 自定义模板

在 `user-templates/` 下放同名文件即可覆盖默认模板（同名优先）。详见 [user-templates/README.md](./user-templates/README.md)。
