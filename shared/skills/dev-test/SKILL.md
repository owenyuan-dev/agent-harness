---
name: dev-test
description: "测试统一入口：impact 模式扫描 git diff 生成提测影响面与回归清单；verify 模式用浏览器 MCP 核验页面交互、Console 与 Network、双视口。触发词：测试重点、提测清单、影响范围、回归重点、浏览器验收、页面自测、联调验收、QA 验收。"
---

# 测试（命令入口 · 引用 `core/testing-skill`）

## 模式选择

| 模式 | 使用场景 | 读取 |
| --- | --- | --- |
| `impact` | 提测前影响面与回归重点 | `.agents/skills/core/testing-skill/references/test-impact-skill/test-impact-skill.md` |
| `verify` | 本地/提测前浏览器 + 接口验收 | `.agents/skills/core/testing-skill/references/browser-qa-skill/browser-qa-skill.md` 与 `core/testing-skill/SKILL.md` |

## impact 流程

1. 建议在 `dev-pre-test-check` 判 Go 后执行。
2. 界定修改基线：按任务号聚合、分支 merge-base 或 Bug 增量。
3. 按前后端 / 数据库域分类，提取契约与迁移，推导引用链影响面。
4. 输出六段式回归清单，人工确认后归档或同步任务单。

## verify 流程

1. 读 `.agents/project/testing-env.md` 与 `.agents/memory/testing-memory.md`，确认端口、造数命令与测试角色。
2. 可委派 `qa-verifier` 子代理执行：服务存活 → 页面交互 → Console 零报错 → Network 状态码 → 桌面/移动双视口 → 输出 Pass / Conditional Pass / Blocked。
3. 可复用坑位按记忆规范沉淀到 `.agents/memory/testing-memory.md`（禁止写入真实密码或密钥）。
