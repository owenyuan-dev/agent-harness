# `.agents/changes/` — 轻量 Spec 变更状态机

> 借鉴 OpenSpec / Spec Kit 轻量化实践：只对 **>3 文件 / 跨模块 / 高风险** 任务按需创建变更目录，小改动无需建单。

## 目录约定

```text
.agents/changes/
├── <slug>/                 # 进行中的变更（如 auth-token-rotation）
│   ├── proposal.md         # 背景、目标、Explicit No-Go、方案与风险
│   ├── tasks.md            # 可勾选微任务、验收标准与验证命令
│   ├── state.json          # 阶段状态机与门禁证据（discover → dor → implement → verify → review → dod → archived）
│   ├── design.md           # 可选：技术方案、取舍与风险（--full 生成）
│   └── specs/              # 可选：ADDED / MODIFIED / REMOVED 需求增量（--full 生成）
└── archive/
    ├── INDEX.md            # 归档索引（由 archive 命令自动维护）
    └── YYYY-MM-DD_<slug>/  # 交付完成后归档，并将非平凡经验沉淀至 .agents/memory/
```

## 状态机生命周期

1. **立项（`discover` → `dor`）**：`ai:change:new <slug>` 落盘 `proposal.md` + `tasks.md` + `state.json`，补齐后经 `dev-gate`（`dor`）确认并推进 `--to=dor`。
2. **实现与验证（`implement` → `verify` → `review`）**：推进 `--to=implement` 后按 `tasks.md` 切片交付；实跑测试后推进 `--to=verify`，独立盲审清零 `[CRITICAL]` 后推进 `--to=review`。
3. **准入与归档（`dod` → `archived`）**：勾选全部 `tasks.md`，推进 `--to=dod`（High Risk 变更要求先记录 `review` 门禁或附 `--evidence`），合入后 `ai:change:archive <slug>` 归档并把非平凡经验沉淀至 `.agents/memory/MEMORY.md`。
4. **CI 与 ROI 联动**：`npm run check:changes` 校验所有进行中变更单；`ai:roi` 自动统计归档变更单 `state.json` 的 `createdAt → archivedAt` 周期。

## 命令行工具

```bash
npm run ai:change:new <slug>                      # 生成 proposal.md + tasks.md + state.json（支持 -- --full / --risk=high / --tier=3）
npm run ai:change:status                          # 查看进行中变更单的当前阶段、任务进度与下一步建议
npm run ai:change:advance <slug> -- --to=verify   # 校验前置门禁并推进阶段（支持 --note=... / --evidence=...）
npm run ai:change:validate --all                  # 校验章节、state.json、Verify 命令与 TBD 残留
npm run ai:change:archive <slug>                  # 任务全部勾选后归档并更新 archive/INDEX.md
npm run ai:change:list                            # 查看进行中与已归档变更
```

校验规则：`proposal.md` 必须包含背景 / 目标 / 不做（No-Go）/ 风险；`tasks.md` 必须包含任务、验收与至少一条 `Verify:` 命令；`design.md` 若存在必须包含方案与风险；`specs/*.md` 若存在必须包含 ADDED / MODIFIED / REMOVED 与 `### Requirement:`；存在 `TBD` / `TODO` 或未完成任务时不能归档。
