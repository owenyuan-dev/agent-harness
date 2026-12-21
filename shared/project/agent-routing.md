# Agent 路由与编排映射（可选项目事实源）

> 本文件属于项目自有资产（`--upgrade` 永不覆盖）。不填写时默认按 Tier 0/1 执行；需要多 Agent 协同、跨模型盲审或 Orca 编排时按实际本机环境填写。

## 1. 首选执行后端

- **主用后端**：`auto`（可选：`orca` / `native` / `cli` / `auto`；`auto` 优先按当前会话能力选择：Tier 1 走宿主原生子代理，Tier 2/3 若在 Orca 环境走 Orca，否则降级无头 CLI）
- **最大并发写入 Worker**：`<= 4`（仅文件互斥切片允许并行，改代码一律独立 worktree）
- **单次无头 CLI 超时预算**：`300s`

## 2. 角色映射表（按实际已装工具替换）

| 抽象角色 | 默认承担方（示例） | 沙箱 / 隔离 | 适用级别 | 备注 |
| :--- | :--- | :--- | :--- | :--- |
| **主控（Lead）** | `antigravity`（主力强推理会话） | 当前目录 | Tier 0–3 | 持有需求、契约与最终验收 |
| **代码/文档调研（Research）** | `antigravity:research` / `dsh` | `read-only`，共享目录 | Tier 1 / 2 | 大范围扫描可交 `dsh --profile headless` |
| **独立盲审（Blind Review）** | `codex`（主力盲审）/ `dsh`（低成本初审） | `read-only`，**严格盲审** | Tier 2 | 必须与开发不同会话或不同厂商，只传 Spec + diff |
| **核心/疑难开发（Core Dev）** | `antigravity` / `codex` | `workspace-write`，独立 worktree | Tier 0 / 2 / 3 | 高复杂度或跨模块设计 |
| **常规切片开发（Standard Dev）** | `dsh` / `codex` | `workspace-write`，独立 worktree | Tier 2 / 3 | 仅限 Spec 与边界清晰的任务 |
| **测试与运行态验收（Test / QA）** | `codex` / `antigravity` / `dsh` | 测试限写测试目录；QA 只读 | Tier 1 / 2 | 独立会话执行并贴真实输出证据 |

## 3. 本机 Profile / 参数备注（可选）

- **Codex**：项目内 `.codex/agents/*.toml` 由 `npm run ai:setup-adapters` 自动派生；外部盲审默认走 Orca `--agent codex` 或 `codex review` / `codex exec`。
- **DSH（DeepSeek Harness）**：单次无头执行使用 `dsh --profile headless "<task>"`；如需自定义配置可追加 `--profile <name>` 或 `--patch <file>`。
- **Antigravity**：优先用内置子代理（`research` / `self` / 自定义角色，读 `.agents/agents/` 作为角色指令），跨模型任务经 Orca 派发。

## 4. 降级策略

- 当前宿主无文件级子代理且未处于 Orca 环境时：
  - **Tier 1 只读调研**：在主会话先完成只读检索并输出精简摘要后再改代码；
  - **Tier 2 独立盲审**：优先跑本地无头 CLI（如 `codex review` / `dsh --profile headless`），不可用时显式提示人工新开干净会话审查 diff。
