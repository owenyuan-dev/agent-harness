# 日常实战剧本（Playbook / Cookbook）

> 6 个可直接照抄的端到端工作流剧本，覆盖从立项开发、线上排错、高风险迁移、提测发版、无损升级到多 Agent 并行编排。

---

## 剧本 1：中大型新功能（契约先行 → 实现 → 独立审查 → 沉淀）

适用：改动超过 3 个文件、跨前后端或涉及核心业务逻辑。

1. **澄清与拆解（可选）**
   ```text
   请使用 dev-discover（grill 模式），盘问并对齐“订阅套餐升级与配额切换”的边界与验收标准，澄清后在 .agents/changes/plan-upgrade/ 落盘 proposal.md 和 tasks.md。
   ```
2. **垂直切片实现**
   ```text
   已确认 .agents/changes/plan-upgrade/proposal.md，请使用 dev-development 按 tasks.md 推进实现，严格遵守契约先行并补充自动化测试。
   ```
3. **独立上下文审查（反自评偏差）**
   ```text
   请使用 dev-review（self 模式），委派 diff-reviewer 独立审查当前工作区改动，重点核查权限越权、并发幂等与测试缺口。
   ```
4. **运行态交互验收（含前端页面时）**
   ```text
   请使用 dev-test（verify 模式），核验主路径、错误态、Console/Network 零报错以及桌面/移动双视口布局。
   ```
5. **收尾复利**：确认 AI 输出完整交付五项，把非平凡踩坑记录追加到 `.agents/memory/MEMORY.md`。

---

## 剧本 2：Bug 定位与最小安全修复（先复现、禁猜修）

适用：接口报错、页面异常、数据不一致或线上回归。

```text
请使用 dev-bugfix 修复以下问题：
- 现象：用户并发点击“领取优惠券”时偶发重复入账。
- 复现路径：同一账号 50ms 内并发两次 POST /api/v1/coupons/claim。
- 要求：
  1. 先写出能稳定复现并发重复领取的失败测试；
  2. 定位根因后做最小安全修复（禁止顺手重构无关代码）；
  3. 跑通回归测试并把并发踩坑记入 .agents/memory/MEMORY.md。
```

**预期节奏**：写红测 → 定位无锁先查后改根因 → 加唯一约束/原子更新 → 复现测试转绿 → 跑受影响模块全量测试。

---

## 剧本 3：高风险数据库迁移与破坏性 DDL 豁免

适用：需要修改线上大表结构、删除废弃列或调整索引。

1. **遵循 Expand-Contract 零停机三步法**：先新增列与双写 → 回填迁移 → 下一版本再删旧列。
2. **遇到 `post-edit-check` 硬阻断（`exit 2`）时**：
   - 脚本检测到迁移 SQL 含 `DROP TABLE` / `DROP COLUMN` / `TRUNCATE TABLE` 且无豁免注释时，会自动阻断。
   - **禁止**随手删掉 Hook 或加 `--no-verify`！
   - 经人工评审确认旧实例已全部下线、回滚预案就绪后，在该 SQL 语句同行的末尾或前一行显式添加豁免注释：
     ```sql
     -- allow-destructive (经人工评审：v2.4 已下线旧列读取，备份已验证)
     ALTER TABLE legacy_orders DROP COLUMN deprecated_memo;
     ```
   - 交付报告中必须显式标注 **`High Risk`** 并附回滚 SQL。

---

## 剧本 4：提测、发版与迭代复盘闭环

1. **提测前准入（DoD）**：
   ```text
   请使用 dev-gate（dod 模式）+ dev-test（impact 模式），基于当前分支 diff 输出提测准入判定（Go / Hold）与分层回归重点清单。
   ```
2. **发版上线**：
   ```text
   请使用 dev-release 执行发版检查（含 dev-gate release 门禁、生产构建验证、Release Notes 与回滚预案）。
   ```
3. **月度复盘与 ROI 评估**：
   ```bash
   npm run ai:roi   # 汇总一次通过率、交付周期与 Hook 硬拦截率
   ```
   将高频触发的告警下沉为静态 Lint 或 Hook 规则，再配合 `dev-gate retro` 完成无指责复盘。

---

## 剧本 5：已有项目无损升级与处理冲突

当 `agent-harness` 母仓发布新版本（如新增 Hook、优化 Skill）时：

```bash
# 常规无损升级（保留 project / memory / changes / plugins / 自定义 .claude/settings.json）
node /path/to/agent-harness/init-template.mjs /path/to/your-project --upgrade --yes --setup

# 从旧版四层架构升级并自动清理废弃目录与旧扁平 Skill
node /path/to/agent-harness/init-template.mjs /path/to/your-project --upgrade --prune-legacy --yes --setup
```

- 如果你曾修改过某个托管 Skill，升级不会覆盖它，而是生成同目录的 `<file>.template-new`；比对合并后删除 `.template-new` 即可。
- 升级后运行：
  - Node 根仓：`npm run check`
  - 非 Node 根仓（Python / Java）：`node scripts/ai-hooks/sync-adapters.mjs && node scripts/check-ai-rules.mjs`；pnpm 运行时项目用 `ai-harness sync-adapters && ai-harness check-rules`

---

## 剧本 6：多 Agent 委派与并行编排（Tier 2 盲审 / Tier 3 DAG）

### 场景 A（Tier 2 轻量跨模型盲审，高频推荐）

在主会话（如 Antigravity）完成开发与单测后，将 `Spec + git diff` 派发给异构 Agent（如 Codex / DSH）做只读盲审，绝不传入开发过程对话：

```text
请使用 dev-orchestrate（Tier 2 单任务委派）与 dev-review（pr 盲审模式）：
按 .agents/project/agent-routing.md 派发异构审查员只读盲审当前分支 diff，
输出分级缺陷清单，[CRITICAL] 必须清零。
```

### 场景 B（Tier 3 完整任务 DAG 并行开发）

1. 主控用 `npm run ai:change:new <slug> -- --full` + `dev-discover`（`breakdown`）把需求拆成 `.agents/changes/<slug>/tasks.md` 与 `task-specs/`。
2. 过 `dev-gate`（`dor`）后按 `.agents/project/agent-routing.md` 分批派发 worker（同批 ≤4）：调研只读共享，开发各开独立 worktree，测试与盲审用独立会话或异构模型。
3. worker 回报后主控核对真实证据；缺证据即返工，`[CRITICAL]` 未清零不合入。
4. 全部通过后由 `dev-gate`（`dod`）出具 `acceptance.md` 并执行 `npm run ai:change:archive <slug>`，再进入 `dev-release`。

```text
请使用 dev-orchestrate：按 .agents/changes/<slug>/tasks.md 派发任务，改代码的 worker 使用独立 worktree，
完成后逐条核对 AC 证据并输出 acceptance.md。
```
