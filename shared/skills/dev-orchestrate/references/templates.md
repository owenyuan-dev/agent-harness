# 编排文档约定与模板（统一落 `.agents/changes/<slug>/`）

> 编排产物直接复用本仓标准变更目录 `.agents/changes/<slug>/`（通过 `npm run ai:change:new <slug> -- --full` 创建），与 `npm run ai:change:validate` / `ai:change:archive` 及 CI 门禁天然兼容。注意：生效中的变更文件内不得残留 `TBD` / `TODO` 占位符。

## 1. 派发简报自检清单（编排补充项）

派发前除 `dev-gate`（`dor`）外，主控逐项核对任务简报：

- [ ] 单一目标与背景，引用可直接点击的 Spec/AC/文件路径
- [ ] 明确允许修改路径与禁止修改路径（越界先追问）
- [ ] 可执行的完成标准与必须回传的证据（命令输出 / 截图 / commit）
- [ ] 交付物路径与汇报模板
- [ ] 歧义处理原则（“遇歧义先追问，不猜测”）
- [ ] 禁止递归派生声明与熔断预算

## 2. 目录约定

```text
.agents/changes/<slug>/
├── proposal.md        # 必填：背景、目标、不做（No-Go）、风险与方案（change validate 校验）
├── tasks.md           # 必填：可勾选任务清单、## 验收 与 Verify: 命令（change validate 校验）
├── design.md          # 可选（--full）：技术方案、取舍、模块边界与风险
├── specs/             # 可选（--full）：ADDED / MODIFIED / REMOVED 需求增量
├── research.md        # 编排扩展：调研 worker 产出（附来源链接或 文件:行号）
├── task-specs/        # 编排扩展：每个派发任务一份自包含简报（--spec-file 传入）
├── reports/           # 编排扩展：每次回执与返工报告留档（<task>.md / <task>-r<n>.md）
└── acceptance.md      # 编排扩展：主控验收结论（AC → 证据 → 结论）
```

## 3. `tasks.md` 任务清单（兼容 `ai:change:validate`）

```markdown
# <slug> — 任务清单

## 任务
- [ ] T1 [调研 | 只读] 核查现有模块调用链 → `reports/T1-research.md`
  Verify: `test -s .agents/changes/<slug>/research.md`
- [ ] T2 [核心开发 | 依赖 T1 | `apps/api/src/order/**`] 实现订单查询接口
  Verify: `pnpm test --filter api`
- [ ] T3 [常规开发 | 依赖 T1 | `apps/web/src/order/**`] 接入订单列表与四态
  Verify: `pnpm test --filter web`
- [ ] T4 [盲审 | 依赖 T2,T3 | 只读] 异构模型六维盲审，`[CRITICAL]` 清零
  Verify: `npm run ai:verify`

## 验收
- [ ] 全部 AC 均具备真实命令输出或截图证据，写入 `acceptance.md`
  Verify: `npm run ai:change:validate <slug>`
```

## 4. Tier 2 快速盲审简报模板（`task-specs/T-review.md`）

```markdown
# T-review 独立盲审 <slug>

角色：按 `.agents/agents/diff-reviewer.md` 与 `.agents/skills/dev-review/SKILL.md` 执行六维审查。
目标：仅基于 Spec 与真实 diff 找出阻塞合入的缺陷与隐性风险。

输入（严格盲审，不附带开发过程对话）：
- `.agents/changes/<slug>/proposal.md`
- `.agents/project/conventions.md`
- 审查范围：`git diff <base>...HEAD`（或当前工作区 `git diff`）

权限与红线：
- 只读（`read-only`），严禁修改任何文件；
- 严禁再派生下级子代理或外部编排。

输出契约（写入 `reports/T-review.md`）：
- 按 `[CRITICAL]` / `[MAJOR]` / `[MINOR]` 列出：`[级别] 文件:行号 — 事实 → 触发推演 → 修改建议`
- 结论：`Approve` 或 `Request Changes` + 需人工重点复核的 High Risk 项
```

## 5. Tier 3 开发任务简报模板（`task-specs/T2-api.md`）

```markdown
# T2 实现订单查询 API

目标：按 `.agents/changes/<slug>/proposal.md` 与 `design.md` 交付订单查询接口。

背景/输入：
- `.agents/changes/<slug>/proposal.md`
- `.agents/changes/<slug>/design.md`
- `.agents/skills/dev-development/SKILL.md`

允许修改：`apps/api/src/order/**`、`apps/api/test/order/**`
禁止修改：`packages/contracts/**`、生成物与全局配置（需变更先追问，不要猜）

完成标准（必须贴真实输出）：
- `pnpm test --filter api` 通过并附输出摘要
- 给出关键接口请求/响应示例与异常边界用例结果
- 变更文件清单 + commit hash

交付物：独立分支 + `.agents/changes/<slug>/reports/T2.md`（按汇报模板）
红线：禁止再派生下级子代理或外部编排；遇到歧义先追问，不要猜。
```

## 6. Worker 汇报模板（附在每个任务简报末尾）

```markdown
结果：成功 / 部分完成 / 失败
改动：文件列表、分支、commit（只读任务填“无文件改动”）
证据：实跑命令 + 输出摘要（测试、lint、构建或 文件:行号 证据）
未解决：阻塞点 / 风险 / 建议
```

要求：证据必须是真实执行记录；未运行的命令不得写“通过”。

## 7. `acceptance.md` 验收表与返工留档

| AC | 验收标准 | 证据 | 结论 |
| :--- | :--- | :--- | :--- |
| AC-1 | 订单可按 ID 查询 | `GET /orders/:id` 示例响应 + 单测输出 | 通过 |
| AC-2 | 无权限返回 403 | 集成测试输出 | 通过 |
| AC-3 | 审查 `[CRITICAL]` 清零 | `reports/T-review.md` 结论 `Approve` | 通过 |

结论区固定四项：`通过项 / 不通过项 / 返工任务 / 合并建议`。每次返工追加到 `reports/<task>-r<n>.md`，保留上一版报告用于复盘“任务说明哪里没写清”。
