# `.agents/changes/` — 轻量 Spec 变更目录

> 借鉴 OpenSpec / Spec Kit 轻量化实践：只对 **>3 文件 / 跨模块 / 高风险** 任务按需创建变更目录，小改动无需建单。

## 目录约定

```text
.agents/changes/
├── <slug>/                 # 进行中的变更（如 auth-token-rotation）
│   ├── proposal.md         # 背景、目标、Explicit No-Go、方案与风险
│   ├── tasks.md            # 可勾选微任务、验收标准与验证命令
│   ├── design.md           # 可选：技术方案、取舍与风险（--full 生成）
│   └── specs/              # 可选：ADDED / MODIFIED / REMOVED 需求增量（--full 生成）
└── archive/
    ├── INDEX.md            # 归档索引（由 archive 命令自动维护）
    └── YYYY-MM-DD_<slug>/  # 交付完成后归档，并将非平凡经验沉淀至 .agents/memory/
```

## 生命周期

1. **立项（`dev-discover` / `dev-development`）**：创建 `<slug>/proposal.md` 与 `tasks.md`，确认后再动代码。
2. **执行与交接**：每完成一项勾选 `tasks.md`；跨会话续做时直接以 `tasks.md` 为唯一进度事实源。
3. **收尾归档**：合入主干后移入 `archive/YYYY-MM-DD_<slug>/`，把可复用的根因与约束提炼进 `.agents/memory/MEMORY.md`。
4. **CI 门禁**：`npm run check:changes` 只校验进行中的变更目录，历史归档不参与校验；归档前确认任务全部勾选且 `validate <slug>` 通过。

## 命令行工具

```bash
npm run ai:change:new <slug>          # 生成 proposal.md + tasks.md 骨架
npm run ai:change:new <slug> -- --full  # 追加 design.md + specs/
npm run ai:change:validate --all      # 校验章节、Verify 命令与 TBD 残留
npm run ai:change:archive <slug>      # 任务全部勾选后归档并更新 archive/INDEX.md
npm run ai:change:list                # 查看进行中与已归档变更
```

校验规则：`proposal.md` 必须包含背景 / 目标 / 不做（No-Go）/ 风险；`tasks.md` 必须包含任务、验收与至少一条 `Verify:` 命令；`design.md` 若存在必须包含方案与风险；`specs/*.md` 若存在必须包含 ADDED / MODIFIED / REMOVED 与 `### Requirement:`；存在 `TBD` / `TODO` 或未完成任务时不能归档。
