# Skill 编写与优化指南

> 说明如何设计、编写、拆分和验证一级平铺 AAIF Skill，避免上下文膨胀与触发冲突。

## 什么时候新增 Skill

适合新增：

- 跨项目复用、可被明确任务触发的工作流或领域能力。
- 已有重复做法需要固化为步骤、完成判据与反模式。
- 需要独立 `description` 参与自动路由的能力。

不建议新增：

- 只属于单个项目的约定：写入 `.agents/project/` 或 `.agents/overrides/<skill>.md`。
- 一次性任务说明：写入 `.agents/changes/<slug>/`。
- 与现有 Skill 高度重叠：优先合并、下沉 `references/` 或写 override。
- 仅作为知识散文、没有可执行步骤的内容。

## 目录与命名

所有 Skill 必须一级平铺，目录名与 frontmatter `name` 一致，使用小写 kebab-case：

```text
shared/skills/<name>/SKILL.md
flavors/<stack>/skills/<name>/SKILL.md
plugins/<plugin>/skills/<name>/SKILL.md
```

- 禁止二级分组目录（如 `core/<name>/`）。
- `references/` 只允许单层扁平文件：`references/<topic>.md`。
- Enhancement 通常通过 `enhancement-governance` + 按需 references 扩展，不再为每个增强新增独立 Skill。

## frontmatter 模板

```yaml
---
name: billing-domain-skill
description: "计费域业务规则、账单状态机与对账红线。触发词：账单、发票、结算、对账。"
metadata:
  applicable_flavors: "all"
---

# 计费域业务规范

...
```

- `name`：与目录名一致。
- `description`：说明能力、适用时机与可解析的「触发词：…」；长度控制在 1024 字符以内。
- `metadata.applicable_flavors`：`all` 或真实存在的 Flavor 列表。
- 正文控制在 200 行以内，长清单下沉到单层 `references/`。

## 写好触发词

触发词决定 Skill 是否能被正确路由：

- 使用任务中最可能出现的领域词与动作词，例如“并发幂等”“契约同步”“慢 SQL”。
- 避免过泛词（如“代码”“优化”“问题”）单独作为触发词。
- 避免与相邻 Skill 重复；`npm run check:skills` 会告警跨 Skill 重叠。
- 在 `shared/eval/skill-trigger-cases.json` 中为新增 Skill 补正向用例与 `unexpected` 负向覆盖。

## 渐进披露与 references

采用三层加载预算：

1. **常驻层**：`name` 与 `description`，只负责路由。
2. **触发层**：命中任务后才读 `SKILL.md`，写清步骤、边界与完成判据。
3. **深挖层**：分支专用清单拆入 `references/<topic>.md`，并在主文件写明何时读取。

优先把“所有分支共用”的规则留在 `SKILL.md`；只把长清单、模式分支与示例下沉到 references。

## 单源事实与项目 override

- 同一规则只保留一个权威位置，其他文档用指针链接。
- 不要直接修改派生目录（如 `.claude/skills/`）或复制一份托管 Skill。
- 项目专属补充写入 `.agents/overrides/<skill>.md`，再运行 `npm run ai:setup-adapters` 合并到各工具镜像。
- 项目事实与命令写入 `.agents/project/`，踩坑经验写入 `.agents/memory/MEMORY.md`。

## 校验与评测

新增或修改 Skill 后至少运行：

```bash
npm run check:skills       # AAIF 规范 + 离线触发用例
npm run check:links        # Markdown 路径与技能路由引用
npm run check:neutrality   # shared/ 与根文档禁止具体技术栈硬编码
npm run check:hygiene      # 内部信息与敏感内容脱敏
npm run check:catalog      # 重新生成或校验 Skill 目录
npm run check:search       # 校验文档搜索索引
```

提交前运行 `npm run check` 覆盖全部确定性门禁。离线触发用例位于 `shared/eval/skill-trigger-cases.json`。

## 优化清单

- [ ] `description` 是否说清“做什么 + 何时用 + 触发词”？
- [ ] 是否有与现有 Skill 重叠的职责或触发词？
- [ ] `SKILL.md` 是否 ≤200 行，分支细节是否下沉到单层 references？
- [ ] 每一步是否有完成判据与证据要求？
- [ ] 是否遵守单源事实，避免在多个文件重复规则？
- [ ] 是否补充正向与 `unexpected` 触发用例？
- [ ] 是否通过 `npm run check`？

## 相关

- [EXTENDING.md](./EXTENDING.md) — 项目内定制与母仓扩展
- [AI-USAGE.md](./AI-USAGE.md) — AI 使用与任务输入
- [AGENT-DELEGATION.md](./AGENT-DELEGATION.md) — 多 Agent 委派
- [CATALOG.md](./CATALOG.md) — 当前 Skill 目录
