# 示例与 30 秒 Demo

`demo.mjs` 是一个零依赖（仅 Node 内置模块）的演示脚本：生成一个最小目标工程，接入 harness，跑通自检，产出**可直接复制为真实项目起点**的目录。

## 用法

```bash
# 默认：/tmp/ai-template-demo + fullstack-react-node preset
node examples/demo.mjs

# 指定目录 / preset；目标已存在时需 --force
node examples/demo.mjs ./my-app frontend-web --force

node init-template.mjs --list-presets   # 查看可用 preset 与成熟度
```

## 它做了什么

1. 在目标目录写最小 `package.json` + `README.md`（接入者填入真实信息即可开始）。
2. 调用 `init-template.mjs --preset=<name> --yes --setup`：
   - 写入根 `AGENTS.md`（唯一权威入口）+ `.agents/` 单一事实源
   - 派生 **Claude Code / Codex / CodeBuddy / Trae** 四工具入口
   - 合并目标项目 `package.json` 的 AI 治理脚本
3. 在目标目录运行：
   - `scripts/ai-hooks/sync-adapters.mjs` — adapter 一致性
   - `scripts/contract-check.mjs` — 契约门禁（默认空配置，显式跳过）
4. 打印生成结果与 30 秒检查清单。

## 预期输出（节选）

```
✓ 全部 dev-* adapter 与单一事实源一致。
[contract-check] 未配置契约 manifest，跳过。这是 opt-in 门禁，非失败。

=== 生成结果（顶层）===
.agents  .claude  .codebuddy  .codex  .trae
AGENTS.md  README.md  package.json  scripts
```

## 生成后怎么用

- 把目标目录复制为新项目起点，删除 demo 的 `README.md` 并填入真实项目信息。
- 按所选 flavor 安装业务依赖；AI 治理脚本本身**零运行时依赖**。
- 契约门禁默认 opt-in：在 `scripts/contract-check.manifest.json` 登记对比项后才生效（见 `contract-sync-skill`）。
- 需要换栈时重跑 `node init-template.mjs <target> --preset=<其他>`，增量合并不覆盖已有文件。

## 排错

- **目标已存在**：加 `--force`，或换一个目录。
- **未知 preset**：先跑 `node init-template.mjs --list-presets`；标为「未实现·不可安装」的 preset 会明确报错。
- **adapter 校验失败**：通常是手改了生成物；改 `.agents/` 真源后重跑 `pnpm ai:setup-adapters`。
