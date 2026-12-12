# 贡献指南

感谢参与 `ai-template`（Multi-Stack Harness Generator）。本项目是母仓/生成器：维护一份 `AGENTS.md` 单一事实源，派生四个 AI 工具的入口，并通过可叠加的 flavor 生成目标项目的 AI 工程底座。

## 1. 命令域（先分清再下手）

| 域 | 位置 | 命令示例 | 说明 |
| :--- | :--- | :--- | :--- |
| **母仓脚本** | 本仓库根目录 | `npm run check:adapters`、`npm run check:hygiene`、`node init-template.mjs ...` | 维护本模板时使用，随仓库分发 |
| **目标项目命令** | 由 `init-template.mjs` 合并进目标项目 `package.json` | `pnpm ai:setup-adapters`、`pnpm check:adapters`、`pnpm ai:metrics` 等 | 只在**接入后的业务项目**里可用；不在本母仓执行 |

文档中的 `pnpm ...` 若出现在 `shared/` 或 `flavors/` 的 skill 正文里，指的是**目标项目**合并 snippet 后的命令，不要在本母仓直接运行。

## 2. 修改纪律

1. **`shared/` 必须保持语言中立**：禁止把特定框架语法、公司内部术语或业务字段写进 `shared/`。框架专属内容放 `flavors/<stack>/`。
2. **命令前缀统一 `dev-*`**：新增工作流/skill 一律以 `dev-` 开头，禁止加入公司缩写。
3. **Skill frontmatter 必填** `name`、`description`、`applicable_flavors`（`applicable_flavors` 放进 `metadata`），正文控制在 80–200 行；长示例拆到 `references/`。
4. **`.mdc` 路由规则只做入口索引**：标明 `AGENTS.md` + `.agents/` 是唯一维护源，不重复正文。
5. **不得引入内部信息**：本地绝对路径、内部仓库/产品名、内部 Jira 前缀、业务字段等。`check:hygiene` 会逐行扫描并在命中时 `exit 1`。

## 3. 提交前必跑

```bash
npm run check            # = adapters + hygiene + skills
# 或逐项：
npm run check:adapters   # dev-* adapter 与单一事实源一致
npm run check:hygiene    # 开源脱敏硬门禁，命中内部信息即 exit 1
npm run check:skills     # frontmatter 三件套硬校验 + 行数软提醒
node init-template.mjs /tmp/smoke-test --preset=fullstack-react-node --dry-run --yes  # 多栈合并无冲突
```

四项任一失败都不要提交。新增/修改 flavor 时，记得同步更新 `shared/presets/project-types.json` 的对应 preset。`check:adapters` 的权威说明见 [AGENTS.md](./AGENTS.md)。

> `shared/scripts/check-ai-rules.mjs` 是**目标项目**脚本（检查 init 后 `.agents/` + `AGENTS.md` 的路径漂移），本母仓无 `.agents/` 目录，故不在上述清单内。

## 4. 提交与 PR

- 分支从 `main` 切出，命名 `feat/<topic>` / `fix/<topic>` / `docs/<topic>`。
- 一个 PR 只做一件事；标题用祈使句，正文说明动机、改动、验证结果。
- 新增 flavor 时同步更新 `flavors/README.md` 矩阵与 `.mdc` 规则。
- 涉及对外可见行为的改动，同步更新 [CHANGELOG.md](./CHANGELOG.md)。

## 5. 报告问题

Bug、文档错误、flavor 建议直接用 GitHub Issues。安全相关请勿公开 Issue，按 [SECURITY.md](./SECURITY.md) 走私有渠道。
