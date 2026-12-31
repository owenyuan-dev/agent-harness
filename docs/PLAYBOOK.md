# 日常实战剧本（Playbook / Cookbook）

> 6 个可直接照抄的端到端工作流剧本，覆盖新功能、BugFix、重构、高风险数据库迁移、提测发版与多 Agent 编排。每个剧本都给出适用场景、输入、执行步骤与完成判据。

## 使用方式

1. 选择最接近的剧本。
2. 把“输入”与“执行”中的提示词交给 Agent。
3. 以“完成判据”验收，不只看 Agent 的总结。

## 剧本 1：中大型新功能（契约先行 → 实现 → 独立审查 → 沉淀）

**适用**：改动超过 3 个文件、跨前后端，或涉及核心业务逻辑。

**输入**：

```text
请使用 dev-discover（grill 模式），盘问并对齐“订阅套餐升级与配额切换”的边界与验收标准，澄清后在 .agents/changes/plan-upgrade/ 落盘 proposal.md 和 tasks.md。
```

**执行**：

1. 用 `dev-discover` 澄清目标、边界、验收标准与高风险点；中大改动先落 `.agents/changes/<slug>/`。
2. 用 `dev-development` 按 `tasks.md` 推进垂直切片，先写契约与测试，再实现后端、前端与集成。
3. 用 `dev-review`（self 模式）委派独立 `diff-reviewer` 审查，重点核查权限越权、并发幂等与测试缺口。
4. 涉及页面时用 `dev-test`（verify 模式）检查主路径、错误态、Console/Network 与双视口布局。
5. 把非平凡踩坑记录追加到 `.agents/memory/MEMORY.md`。

**完成判据**：`tasks.md` 验收项全部有证据；`[CRITICAL]` 清零；相关测试、Lint 与构建通过；交付五项完整。

## 剧本 2：Bug 定位与最小安全修复（先复现、禁猜修）

**适用**：接口报错、页面异常、数据不一致或线上回归。

**输入**：

```text
请使用 dev-bugfix 修复以下问题：
- 现象：用户并发点击“领取优惠券”时偶发重复入账。
- 复现路径：同一账号 50ms 内并发两次 POST /api/v1/coupons/claim。
- 要求：
  1. 先写出能稳定复现并发重复领取的失败测试；
  2. 定位根因后做最小安全修复（禁止顺手重构无关代码）；
  3. 跑通回归测试并把并发踩坑记入 .agents/memory/MEMORY.md。
```

**执行**：写红测 → 定位根因 → 最小修复 → 复现测试转绿 → 跑受影响模块回归。

**完成判据**：有稳定复现测试；修复针对根因；回归测试通过；未夹带无关重构。

## 剧本 3：行为不变重构与性能优化

**适用**：解耦、降复杂度、清理技术债、迁移改造或性能优化。

**输入**：

```text
请使用 dev-refactor 重构订单状态计算模块。先锁定现有测试与性能基线，小步演进，不改变外部行为，不夹带新需求；完成后用 dev-review 自审并对比前后指标。
```

**执行**：

1. 锁定基线：相关测试、类型检查、Lint 与可量化性能指标。
2. 用 `dev-refactor` 拆分小步；每步保持测试全绿。
3. 用 `dev-review` 检查行为漂移、隐藏耦合与过度设计。
4. 涉及性能时记录前后对比数据；涉及页面时追加 `dev-test` 验收。

**完成判据**：外部行为不变；基线测试全绿；性能或复杂度指标有前后对比；未混入新需求。

## 剧本 4：高风险数据库迁移与破坏性 DDL 豁免

**适用**：修改线上大表结构、删除废弃列或调整索引。

**执行**：

1. 采用 Expand-Contract 零停机三步法：先新增列与双写 → 回填迁移 → 下一版本再删旧列。
2. 遇到 `post-edit-check` 硬阻断（`exit 2`）时，**禁止**删除 Hook 或使用 `--no-verify`。
3. 经人工评审确认旧实例已下线、备份与回滚预案就绪后，在 SQL 同行末尾或前一行添加豁免注释：

```sql
-- allow-destructive (经人工评审：v2.4 已下线旧列读取，备份已验证)
ALTER TABLE legacy_orders DROP COLUMN deprecated_memo;
```

**完成判据**：迁移与回滚 SQL 均已评审；备份验证完成；交付报告显式标注 `High Risk`；相关门禁通过。

## 剧本 5：提测、发版与复盘闭环

**适用**：迭代提测、正式发版、月度复盘与常规无损升级。

**执行**：

1. 提测前用 `dev-gate`（dod 模式）+ `dev-test`（impact 模式）输出 Go / Hold 与分层回归重点。
2. 用 `dev-release` 串联发版门禁、生产构建验证、Release Notes 与回滚预案。
3. 用 `npm run ai:roi` 汇总一次通过率、交付周期与 Hook 硬拦截率，再用 `dev-gate retro` 做无指责复盘。
4. 常规无损升级执行：

```bash
node /path/to/agent-harness/init-template.mjs /path/to/your-project --upgrade --yes --setup
```

升级不会覆盖项目事实、记忆、变更单与自定义配置；若托管文件被本地修改，会生成 `<file>.template-new`，比对合并后删除即可。

**完成判据**：提测/发版门禁通过；回滚预案明确；升级后 `npm run check` 全绿；复盘行动项有负责人。

## 剧本 6：多 Agent 委派与并行编排（Tier 2 盲审 / Tier 3 DAG）

**适用**：需要异构模型盲审、跨引擎调研，或可拆分为多个文件不重叠的并行任务。

**Tier 2：单任务跨模型盲审（高频推荐）**

```text
请使用 dev-orchestrate（Tier 2 单任务委派）与 dev-review（pr 盲审模式）：
按 .agents/project/agent-routing.md 派发异构审查员只读盲审当前分支 diff，
输出分级缺陷清单，[CRITICAL] 必须清零。
```

**Tier 3：任务 DAG 并行开发**

1. 用 `npm run ai:change:new <slug> -- --full` + `dev-discover`（breakdown）拆出 `tasks.md` 与 `task-specs/`。
2. 过 `dev-gate`（dor）后按 `agent-routing.md` 分批派发 worker（同批 ≤4）：调研只读共享，开发各开独立 worktree，测试与盲审用独立会话或异构模型。
3. worker 回报后主控核对真实证据；缺证据即返工，`[CRITICAL]` 未清零不合入。
4. 全部通过后由 `dev-gate`（dod）出具 `acceptance.md`，执行 `npm run ai:change:archive <slug>`，再进入 `dev-release`。

**完成判据**：每条 AC 有可验证证据；`acceptance.md` 完整；变更单已归档；未通过独立复核的改动不合入。

## 相关

- [AI-USAGE.md](./AI-USAGE.md) — 任务输入、工作流选择与验收
- [AGENT-DELEGATION.md](./AGENT-DELEGATION.md) — 多 Agent 委派与跨引擎调用
- [CHECKLIST.md](./CHECKLIST.md) — 接入与验收清单
