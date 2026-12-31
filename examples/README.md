# 示例与 30 秒 Demo

[English](./README.en.md) | 简体中文

`demo.mjs` 是一个零依赖（仅 Node 内置模块）的演示脚本：生成一个最小目标工程，接入 harness，运行体检，并产出一个可直接复制为真实项目起点的目录。

## 快速开始

```bash
# 默认：/tmp/agent-harness-demo + fullstack-react-node preset + standard 档 + claude
node examples/demo.mjs

# 指定目录与 preset；目标已存在时需 --force
node examples/demo.mjs ./my-app frontend-web --force

# 指定工具与 profile
node examples/demo.mjs ./my-app fullstack-react-node \
  --tools=claude,cursor,copilot --profile=full --force

node init-template.mjs --list-presets   # 查看可用 preset 与成熟度
```

## 场景示例

| 场景 | 命令 | 验证重点 |
| :--- | :--- | :--- |
| 前端 Web | `node examples/demo.mjs /tmp/demo-frontend frontend-web --force` | 前端 Flavor、Claude Hooks、adapter 一致性 |
| Python 后端 | `node examples/demo.mjs /tmp/demo-python backend-python --force` | 后端 Flavor、无根 `package.json` 时的脚本路径 |
| 全栈多工具 | `node examples/demo.mjs /tmp/demo-fullstack fullstack-react-node --tools=claude,cursor,copilot --force` | 多工具入口、Skills 镜像、体检结果 |

## 它做了什么

1. 在目标目录写入最小 `package.json` 与 `README.md`。
2. 调用 `init-template.mjs --preset=<name> --tools=<tools> --yes --setup`；传入 `--profile` 时一并透传：
   - 动态生成根 `AGENTS.md` 与一级平铺 `.agents/skills/`；
   - 默认无损接线 `.claude/settings.json` 的确定性 Hooks；
   - 按 `--tools` 派生工具入口，并合并目标项目 `package.json` 的治理脚本。
3. 运行生成项目的 `scripts/ai-hooks/doctor.mjs` 做一键体检。
4. 若启用了 `claude`，检查 `.claude/settings.json` 是否存在。
5. 打印生成结果顶层目录与 30 秒检查清单。

> 注意：`demo.mjs` 不会执行 `sync-adapters`、`check-ai-rules` 或 `contract-sync`；这些由生成项目的 `npm run check`、`npm run ai:verify` 或 `doctor` 内部按需覆盖。

## 预期输出（节选）

以默认 `standard` + `claude` 为例，实际数字会随 profile 与 tools 变化：

```text
▶ 初始化 harness
✓ 初始化完成（主入口：AGENTS.md，命令族：dev-*）

▶ 一键体检（ai:doctor）
汇总：pass=11，warn=1，fail=0
✓ AI Harness 体检通过。

=== 生成结果（顶层）===
  .agents
  .claude
  AGENTS.md
  README.md
  package.json
  scripts

✓ Demo 完成。目录 /tmp/agent-harness-demo 可直接复制为真实项目起点。
```

## 生成后怎么用

- 把目标目录复制为新项目起点，按 [docs/CHECKLIST.md](../docs/CHECKLIST.md) 改写 `.agents/project/`。
- 删除 `.agents/.scaffold` 转硬门禁，然后运行 `npm run check` 与 `npm run ai:verify`。
- 按所选 Flavor 安装业务依赖；AI 治理脚本本身保持零运行时依赖。
- 需要更多工具入口时重跑 `node init-template.mjs <target> --tools=claude,codex,codebuddy,trae --upgrade --yes --setup`。

## 排错

- **目标已存在**：加 `--force`，或换一个目录。
- **未知 preset**：先跑 `node init-template.mjs --list-presets`；归档或未实现的 preset 会给出替代建议。
- **体检出现 warning**：脚手架模式下项目事实尚未填写属于正常提示；按 checklist 补齐后删除 `.agents/.scaffold` 再复跑。
- **adapter 校验失败**：通常是手改了派生目录；修改 `.agents/skills/` 真源后重跑 `npm run ai:setup-adapters`。

## 相关

- [AI-SETUP.zh-CN.md](../AI-SETUP.zh-CN.md) — 完整安装提示词
- [docs/CHECKLIST.md](../docs/CHECKLIST.md) — 接入检查清单
- [docs/PLAYBOOK.md](../docs/PLAYBOOK.md) — 6 个日常实战剧本
- [Full-Stack SaaS Starter](../starters/fullstack-saas/README.md) — 可选 Monorepo 蓝图
