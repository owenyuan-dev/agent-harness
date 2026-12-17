# 贡献指南

感谢参与 `agent-harness`（Multi-Stack Harness Generator）。本项目是母仓/生成器：维护一份 `AGENTS.md` 单一事实源，派生四个 AI 工具的入口，并通过可叠加的 flavor 生成目标项目的 AI 工程底座。

## 1. 命令域（先分清再下手）

| 域 | 位置 | 命令示例 | 说明 |
| :--- | :--- | :--- | :--- |
| **母仓脚本** | 本仓库根目录 | `npm run check:adapters`、`npm run check:hygiene`、`node init-template.mjs ...` | 维护本模板时使用，随仓库分发 |
| **目标项目命令** | 由 `init-template.mjs` 合并进目标项目 `package.json` | `npm run ai:setup-adapters`、`npm run check`、`npm run ai:verify` 等 | 只在**接入后的业务项目**里可用；不在本母仓执行 |

文档中的目标项目命令若出现在 `shared/` 或 `flavors/` 的 skill 正文里，指的是**目标项目**合并 snippet 后的命令，不要在本母仓直接运行。

## 2. 修改纪律

1. **`shared/` 必须保持语言中立**：禁止把特定框架语法、公司内部术语或业务字段写进 `shared/`。框架专属内容放 `flavors/<stack>/`。
2. **AAIF 一级平铺规范**：所有 Skill 必须直接位于 `shared/skills/<name>/SKILL.md`、`flavors/<stack>/skills/<name>/SKILL.md` 或 `plugins/<plugin>/skills/<name>/SKILL.md`（禁止 `core/` 二级嵌套），`references/` 严格单层扁平。工作流命令统一前缀 `dev-*`，禁止加入公司缩写。
3. **Skill frontmatter 必填** `name`、`description`、`metadata.applicable_flavors`，正文控制在 200 行以内；长示例拆到扁平 `references/<topic>.md`。
4. **`.mdc` 路由规则只做入口索引**：标明 `AGENTS.md` + `.agents/` 是唯一维护源，不重复正文。
5. **不得引入内部信息**：本地绝对路径、内部仓库/产品名、内部 Jira 前缀、业务字段等。`check:hygiene` 会逐行扫描并在命中时 `exit 1`。

## 3. 提交前必跑

首次克隆后运行 `npm run hooks:install` 安装 `pre-push` 钩子：推送前会自动重建 `docs/search-index.json`，若索引未提交则阻断推送。

```bash
npm run check:all        # = 全部 7 项门禁 + node:test 零依赖单测
# 或逐项：
npm run check            # adapters + hygiene + skills + neutrality + links + presets + starters + changes
npm test                 # 零依赖 node:test 单元测试套件
node shared/scripts/ai-hooks/verify.mjs --all  # 提交前通用硬门禁
node init-template.mjs /tmp/smoke-test --preset=fullstack-react-node --dry-run --yes  # 多栈合并无冲突
```

上述任一失败都不要提交。新增/修改 flavor 时，记得同步更新 `shared/presets/project-types.json` 的对应 preset。`check:adapters` 的权威说明见 [AGENTS.md](./AGENTS.md)。

> `shared/scripts/check-ai-rules.mjs` 是**目标项目**脚本（检查 init 后 `.agents/` + `AGENTS.md` 的路径漂移），本母仓无 `.agents/` 目录，故不在上述清单内。

## 4. 提交与 PR

- 分支从 `main` 切出，命名 `feat/<topic>` / `fix/<topic>` / `docs/<topic>`。
- 一个 PR 只做一件事；标题用祈使句，正文说明动机、改动、验证结果。
- 新增 flavor 时同步更新 `flavors/README.md` 矩阵与 `.mdc` 规则。
- 新增/修改 adapter 时更新 `shared/scripts/ai-hooks/lib/adapter-registry.mjs` 与 `tests/adapters.test.mjs`，再运行 `node shared/scripts/gen-tool-matrix.mjs` 重新生成中英文工具矩阵。
- 涉及对外可见行为的改动，同步更新 [CHANGELOG.md](./CHANGELOG.md)。
- PR 使用 `.github/pull_request_template.md`，必须附实际运行过的命令与结果。

## 5. 新手任务

从 [docs/GOOD-FIRST-ISSUES.md](./docs/GOOD-FIRST-ISSUES.md) 选择带 `GFI-*` 编号的小任务；在 Issue 中说明计划和验证方式后再开 PR。

## 6. 报告问题

Bug、文档错误、flavor 建议直接用 GitHub Issues。安全相关请勿公开 Issue，按 [SECURITY.md](./SECURITY.md) 走私有渠道。
