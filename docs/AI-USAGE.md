# AI 使用指南（AI Usage）

> 面向已接入 `agent-harness` 的目标仓库研发成员：如何发起任务、选择工作流、控制上下文，并用证据验收 AI 的交付。

## 核心原则

1. **让事实源说话**：先读根 `AGENTS.md`、`.agents/project/` 与 `.agents/memory/MEMORY.md`，不要靠猜测补全项目背景。
2. **最小上下文**：只加载当前任务需要的 Skill 与 `references/`，不要把整仓文档或长日志一次性塞进对话。
3. **验收先于实现**：任务输入里写清目标、边界、验收标准与风险标记；没有证据的“已完成”不算完成。
4. **确定性规则交给脚本**：密钥、生成物、破坏性 DDL、契约漂移由 Hooks 与 `ai:verify` 拦截，不靠口头提醒。

## 工作流选择

| 场景 | 工作流 | 典型模式 |
| :--- | :--- | :--- |
| 需求不清、立项、方案分歧 | `dev-discover` | `product` / `grill` / `breakdown` |
| 新功能、页面、接口、全栈切片 | `dev-development` | 契约先行 → 实现 → 自审 |
| 缺陷复现与最小修复 | `dev-bugfix` | 先写失败测试，再修根因 |
| 行为不变重构、性能优化 | `dev-refactor` | 锁定基线 → 小步演进 |
| 提交前自审、PR 独立审查 | `dev-review` | `self` / `pr` |
| 影响面分析、运行态验收 | `dev-test` | `impact` / `verify` |
| 开发前、提测前、上线前、复盘 | `dev-gate` | `dor` / `dod` / `release` / `retro` |
| 发版、合并、回滚预案 | `dev-release` | 门禁 → 构建验证 → 发布 |
| 任务系统查看与流转 | `dev-task` | 按项目 Provider 路由 |
| 多 Agent 盲审、并行开发 | `dev-orchestrate` | Tier 2 / Tier 3 |

## 任务输入模板

```text
请使用 <dev-workflow> 处理：<一句话目标>

- 背景与现状：
- 影响范围（模块 / 接口 / 数据 / 页面）：
- 约束与禁止事项：
- 验收标准（可验证）：
- 是否涉及高风险链路（认证 / 权限 / 支付 / 配额 / 迁移 / 外部调用）：
- 需要的证据（测试命令 / 截图 / 日志 / 对比数据）：
```

模糊任务示例：`帮我优化一下这个模块`。

可执行任务示例：`请使用 dev-refactor 重构订单状态计算模块；保持外部行为不变，先锁定现有测试基线，禁止夹带新需求，完成后对比关键路径耗时并补充回归测试。`

## 小改动与变更单

| 改动规模 | 建议 |
| :--- | :--- |
| ≤3 文件、非高风险、边界清晰 | 直接使用 `dev-development` / `dev-bugfix` / `dev-refactor` |
| 跨模块、超过 3 文件、契约变更 | 在 `.agents/changes/<slug>/` 落盘 `proposal.md` 与 `tasks.md`，确认后再实现 |
| 高风险链路、长期迁移 | 使用完整变更单与分阶段验证，必要时运行 `npm run ai:change:new <slug> -- --full` |

变更单状态可通过 `npm run ai:change:status`、`npm run ai:change:advance` 与 `npm run ai:change:archive <slug>` 管理。

## 上下文预算

- 根 `AGENTS.md` 保持精简；技术栈细节放在 `.agents/stack-skills.md` 与 Flavor Skill 中。
- 领域工作流按需加载；长清单拆入单层 `references/<topic>.md`，不要把所有分支规则常驻在 `SKILL.md`。
- 任务输入优先给文件路径、验收标准和关键 diff，不粘贴整份日志或无关历史。
- pnpm 运行时项目可运行 `ai-harness context` 检查 Skill / Agent 描述、活跃 changes 与 MCP 暴露面是否超预算。

## 交付验收

每次任务结束至少核对：

- 是否输出 `Summary` / `Changed Files` / `Risks & Compatibility` / `Tests & Validation` / `Human Review Focus` 五项。
- `Tests & Validation` 是否包含实际运行的命令与结果，而不是“应该通过”。
- `[CRITICAL]` 问题是否清零；未解决风险是否明确写入 `Risks & Compatibility`。
- 是否遵守 `.agents/project/conventions.md` 与生成物禁手改清单。
- 非平凡踩坑是否沉淀到 `.agents/memory/MEMORY.md`。

## 常见反模式

- **任务过大**：把“重构 + 新功能 + 升级依赖”塞进一次对话，导致审查与回滚边界不清。
- **没有基线**：重构或性能优化前不锁定测试/指标，无法证明行为不变。
- **绕过门禁**：遇到 Hook 阻断就删除 Hook、加 `--no-verify` 或改生成物，而不是修复根因。
- **自评替代独立审查**：同一上下文写完又审，容易放过权限、并发与测试缺口。
- **无边界委派**：把整段聊天记录交给多个 Agent，导致结论互相污染且无法追溯证据。

## 相关

- [QUICKSTART.zh-CN.md](../QUICKSTART.zh-CN.md) — 快速开始
- [PLAYBOOK.md](./PLAYBOOK.md) — 6 个端到端实战剧本
- [AGENT-DELEGATION.md](./AGENT-DELEGATION.md) — 多 Agent 委派与跨引擎调用
- [SKILL-AUTHORING.md](./SKILL-AUTHORING.md) — Skill 编写与优化
- [CHECKLIST.md](./CHECKLIST.md) — 接入与验收清单
