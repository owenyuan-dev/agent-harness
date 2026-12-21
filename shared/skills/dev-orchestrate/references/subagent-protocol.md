# 原生子代理调用协议与降级指南

> 适用于 **Tier 1（同引擎上下文隔离）**，以及无外部编排器时的统一委派规范。具体角色定义统一以 `.agents/agents/*.md` 为单一事实源。

## 1. 主流宿主调用方式速查

| 宿主工具 | 角色定义来源 | 调用机制 | 隔离能力 |
| :--- | :--- | :--- | :--- |
| **Antigravity** | 原生读取 `AGENTS.md` + `.agents/skills/`；派发时读 `.agents/agents/<role>.md` 作为角色指令 | 内置 `research` / `self` 或 `define_subagent` + `invoke_subagent`（大批量扇出可用 `run_workflow`） | `inherit`（只读共享）/ `share` / `branch`（独立工作区） |
| **Codex** | `.codex/agents/*.toml`（由 `npm run ai:setup-adapters` 自动编译自 `.agents/agents/*.md`） | 提示显式派发对应角色名，或在 TUI 用 `/subagents` 查看切换 | 继承会话边界，按 TOML `sandbox_mode` 强制 `read-only` / `workspace-write` |
| **DSH（DeepSeek Harness）** | 原生读取 `AGENTS.md` + `.agents/skills/`；子代理通过 `@deepseek-ai/dsh-subagent` 或 `dsh-crew` 编排 | 内置子代理 Provider 委派，或外部无头调用（见 `references/cli-backends.md`） | 独立子会话上下文 |
| **Claude Code / Cursor / Copilot / OpenCode / CodeBuddy / Trae** | 镜像到各自 `.tool/agents/*.md` | 宿主原生 subagent 路由或 `@agent` 委派 | 独立上下文窗口（Claude 写任务可配 `isolation: worktree`） |
| **Gemini CLI / Cline / Windsurf / Zed** | 无文件级 subagent | 走 §3 降级方案 | 需切新会话或走无头 CLI |

## 2. 承包商式委派简报（Contractor Brief）

派发任何子代理都把对方当作**从未看过当前聊天记录的外部承包商**，必须显式写全：

1. **单一目标**：一句话说明只回答哪一个问题或只交付哪一个切片。
2. **精确输入范围**：列出要读的 Spec/AC、文件路径或 `git diff` 命令；**盲审严禁附带开发过程对话**。
3. **权限与禁止区**：写明只读或允许修改目录，显式声明**禁止修改共享契约/生成物、禁止再派生下级子代理**。
4. **固定返回契约**：限定返回段落与篇幅（如「结论摘要 / `文件:行号` 证据 / `[CRITICAL]/[MAJOR]` 发现 / 未决项」），拒绝粘贴大段原始日志。
5. **熔断预算**：给清最大轮次或止损条件（找不到证据即报告 `BLOCKED`，不盲猜）。

## 3. 无原生子代理宿主的降级方案

当宿主不支持文件级子代理，或项目使用 `minimal` profile（未安装 `.agents/agents/`）时：

- **只读调研（原 `code-researcher` / `product-researcher`）**：先在主会话只读检索并把精简结论落盘到 `.agents/changes/<slug>/research.md`，再开始修改代码。
- **独立审查（原 `diff-reviewer`）**：优先按 `references/cli-backends.md` 调用异构无头 CLI（如 `codex review` / `dsh --profile headless`）；若机器无外部 CLI，则输出完整 `git diff` 摘要并明确提醒用户新开一个干净会话执行 `dev-review`。
- **写测试 / 跑验收（原 `test-writer` / `qa-verifier`）**：先锁定 Spec/AC 清单，再在主会话严格分离“写业务代码”与“按 AC 补测试/走查”两步，绝不删弱断言迁就实现。

## 4. 高频反模式（严禁）

- **过度委派**：为改 1 行代码、查 1 个函数而起子代理（协调开销远大于收益）。
- **宽泛指令**：“帮我看看这个模块有没有问题”（无返回契约必然回传海量噪音）。
- **并发写同目录**：同时派两个写子代理改同一组文件而不开独立 worktree。
- **递归扇出**：允许被委派的子代理继续派发子代理，造成配额失控。
