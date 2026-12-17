# 示例与 30 秒 Demo

[English](./README.en.md) | 简体中文

`demo.mjs` 是一个零依赖（仅 Node 内置模块）的演示脚本：生成一个最小目标工程，接入 harness，跑通全套自检，产出**可直接复制为真实项目起点**的目录。

## 用法

```bash
# 默认：/tmp/agent-harness-demo + fullstack-react-node preset
node examples/demo.mjs

# 指定目录 / preset；目标已存在时需 --force
node examples/demo.mjs ./my-app frontend-web --force

node init-template.mjs --list-presets   # 查看可用 preset 与成熟度
```

## 场景示例（Gallery）

| 场景 | 命令 | 验证重点 |
| :--- | :--- | :--- |
| 前端 Web | `node examples/demo.mjs /tmp/demo-frontend frontend-web --force` | React/Next.js Flavor、Claude Hooks、adapter 一致性 |
| Python 后端 | `node examples/demo.mjs /tmp/demo-python backend-python --force` | FastAPI / RAG / MCP Flavor、无根 package.json 的脚本路径 |
| 全栈多工具 | `node examples/demo.mjs /tmp/demo-fullstack fullstack-react-node --tools=claude,cursor,copilot --force` | 契约同步、Cursor/Copilot Skills 镜像、三工具 doctor |

## 它做了什么

1. 在目标目录写最小 `package.json` + `README.md`（接入者填入真实信息即可开始）。
2. 调用 `init-template.mjs --preset=<name> --yes --setup`：
   - 动态生成根 `AGENTS.md`（精确填入已装 Flavor Skill 路径）+ 一级平铺 `.agents/skills/`
   - 默认无损接线 `.claude/settings.json` 确定性硬门禁 Hooks，并按 `--tools` 派生工具入口（默认 `claude`）
   - 合并目标项目 `package.json` 的 AI 治理脚本
3. 在目标目录运行：
   - `scripts/ai-hooks/sync-adapters.mjs` — 一级 AAIF Skill 与派生端一致性
   - `scripts/check-ai-rules.mjs` — 规则防漂移巡检（脚手架模式 warning）
   - `scripts/contract-sync.mjs --check` — 契约同步门禁（未启用软跳过）
4. 打印生成结果与 30 秒检查清单。

## 预期输出（节选）

```text
✓ 全部 AAIF Skill 与单一事实源一致。
[check:rules] 扫描 12 个文件 / 220 处行内引用，errors=0 warnings=10（脚手架模式：删除 .agents/.scaffold 转硬门禁）
[contract-sync] 未启用契约同步（MANIFEST contracts/MANIFEST.json 不存在），跳过；--strict 可强制失败。

=== 生成结果（顶层）===
  .agents
  .claude
  AGENTS.md
  README.md
  package.json
  scripts
```

## 生成后怎么用

- 把目标目录复制为新项目起点，按 `docs/CHECKLIST.md` 改写 `.agents/project/` 后删除 `.agents/.scaffold` 转硬门禁。
- 按所选 flavor 安装业务依赖；AI 治理脚本本身**零运行时依赖**。
- 需要更多工具入口时重跑 `node init-template.mjs <target> --tools=claude,codex,codebuddy,trae --upgrade --yes --setup`。

## 排错

- **目标已存在**：加 `--force`，或换一个目录。
- **未知 preset**：先跑 `node init-template.mjs --list-presets`；已归档或未实现的 preset 会明确报错并给出替代建议。
- **adapter 校验失败**：通常是手改了派生目录；改 `.agents/skills/` 真源后重跑 `npm run ai:setup-adapters`。
