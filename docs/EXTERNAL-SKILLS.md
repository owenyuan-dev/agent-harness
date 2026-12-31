# 全局复用与分发指南（EXTERNAL-SKILLS）

> 母仓 Skill 有三种对外复用方式：本机全局软链、项目内安装、独立分发。按「是否随仓库版本化」「是否跨机器」选择。

> 机器级 provider / MCP / 全局 AGENTS / 全局 Skill 清单源在本仓 `ai-profiles/`，用 `npm run profiles:deploy` 白名单同步到 `~/.config/ai-profiles/`（保留密钥与备份）；本页主要说明 Skill 复用。

---

## 三种复用路径

| 路径 | 适用场景 | 命令 | 更新方式 |
| :--- | :--- | :--- | :--- |
| 全局软链 | 本机所有项目，仓库不想改动 | `npm run ai:install-global-skills` | 跟随母仓即时生效 |
| 项目内安装 | 需要随仓库版本化 | `node init-template.mjs <repo> --profile=minimal --yes` | `--upgrade` |
| 独立分发 | 跨机器 / 对外 | `cp -r shared/skills/dev-orchestrate ~/.agents/skills/` | 手动同步 |

---

## 前置说明

全局软链脚本默认安装 `dev-orchestrate`，以软链指向母仓源目录，落位到三个全局目录：

> 注意：Claude Code 同名优先级是 Personal > Project。若业务项目本身也提供 `dev-*`，请改用独立命名或项目内 `ai-harness materialize` 物化，避免全局同名覆盖项目版本。

- `~/.agents/skills/`
- `~/.claude/skills/`
- `~/.codebuddy/skills/`

因为是软链而非复制，**母仓一改，全局立即生效**。

> 该脚本**仅母仓可用**：找不到 `shared/skills` 时会报“仅母仓可用，可用 `--source` 指定源目录”并退出 1。`init-template.mjs` 不再把该脚本复制进生成项目，生成项目请走「项目内安装」路径。

## 常用命令

以下统一用 npm 入口；`node shared/scripts/install-global-skills.mjs` 与 npm 形式等价。

| 命令 | 说明 |
| :--- | :--- |
| `npm run ai:install-global-skills` | 安装默认 Skill 到三个默认目标 |
| `npm run ai:install-global-skills -- --dry-run` | 只打印将执行的动作，不落盘 |
| `npm run ai:install-global-skills -- --copy` | 复制目录而非软链；目标为真实目录时备份后刷新（动作 `updated`），无需 `--force` |
| `npm run ai:install-global-skills -- --force` | 冲突时先备份再替换，备份到 `<home>/.<target>-skill-backups/<skill>.bak-<时间戳>` |
| `npm run ai:install-global-skills -- --uninstall` | 仅删除“指向该 Skill 在本仓库源目录”的软链 |
| `npm run ai:install-global-skills -- --targets=agents,claude` | 仅安装到指定目标（支持 `agents` / `claude` / `codebuddy` / `dsh` / `antigravity`） |
| `npm run ai:install-global-skills -- --home=/custom/home` | 指定家目录（测试或多用户机器） |
| `npm run ai:install-global-skills -- --source=<dir> --skills=<name>` | 指定单个 Skill 源目录（仅能与单个 `--skills` 搭配） |
| `npm run ai:install-global-skills -- --list` | 只读查看三个目标的安装状态，不创建目录、不写文件 |
| `npm run ai:install-global-skills -- --list --json` | 只读状态以 JSON 输出 `{ ok, entries }` |
| `npm run ai:install-global-skills -- --json` | 以 JSON 输出 `{ ok, actions }` |

> 带值参数（`--targets`、`--home`、`--skills`、`--source`）的 `--key=value` 与 `--key value` 两种写法均可。

## 只读状态查看（--list）

`--list` 只做检查，**不创建目录、不写文件、不备份**，退出码恒为 0（参数用法错误除外）。每个 Skill 在三个目标各输出一行文本：

```text
<state> <target> <skill> <path>
```

`--list --json` 输出 `{ ok: true, entries: [{ target, skill, state, path }] }`，不追加其它字段。

| 状态 | 判定条件 |
| :--- | :--- |
| `installed` | 目标是指向当前判定基准源目录的软链，且该源 `SKILL.md` frontmatter 的 `name` 与 Skill 名一致 |
| `copied` | 目标是真实目录，且其 `SKILL.md` frontmatter 的 `name` 与 Skill 名一致（典型为 `--copy` 安装） |
| `missing` | 目标不存在 |
| `foreign` | 目标存在，但不是指向基准源的软链，或 `SKILL.md` 的 `name` 不匹配 |
| `dangling` | 目标是软链，但其指向的目标不存在（悬空软链） |

**判定基准**是脚本所在 checkout 的 `shared/skills`（用 `--source` 时改为该源目录），不是当前工作目录。因此在另一个 worktree、生成项目或其它机器上查看时，`foreign` 往往只说明基准不同：请用 `--source` 指向实际安装源，或回到安装源 checkout 执行。出现 `foreign` 时脚本会在 stderr 打一行提示，但不会改变退出码或 JSON 结构。

`--list` 为只读操作，与 `--uninstall`、`--force` 互斥，组合使用退出 2；`--uninstall` 与 `--force` 同样互斥。

## 全局路由（关键）

三个 CLI 的全局指令文件**互不读取**，装完软链还需**各自写一行自然语言路由**，按 Skill 名触发：

| CLI | 全局指令文件 | 路由示例 |
| :--- | :--- | :--- |
| Codex | `~/.codex/AGENTS.md` | 遇到多 Agent 并行编排任务时调用 dev-orchestrate skill |
| Claude Code | `~/.claude/CLAUDE.md` | 遇到多 Agent 并行编排任务时调用 dev-orchestrate skill |
| CodeBuddy | `~/.codebuddy/CODEBUDDY.md` | 遇到多 Agent 并行编排任务时调用 dev-orchestrate skill |
| DeepSeek Harness (`dsh`) | 原生读取 `~/.agents/skills/` 或 `--targets=dsh`（`~/.dsh/skills/`） | 在项目 `AGENTS.md` 或全局指令中提及按需调用 `dev-orchestrate` |
| Antigravity | 原生发现项目 `.agents/skills/` 或 `--targets=antigravity`（`~/.gemini/config/skills/`） | 遇到多 Agent 委派或编排任务时按需激活 `dev-orchestrate` |

- 只写**自然语言触发句**，不要写项目相对路径（全局文件要跨项目复用，路径会失效）。
- **不要用 `@` 导入前缀**引用 SKILL.md——它会把整份 SKILL.md 内联进指令文件，破坏按需加载的渐进披露。

## 冲突与优先级

- 同名优先级因 CLI 而异：**Claude Code 全局同名会覆盖项目内 Skill**；**CodeBuddy 与 Codex 则是项目级优先 / 与全局并存**（具体以各 CLI 文档为准）。
- 因此**全局只放通用稳定版**；项目需要定制就**另起新名**，不要与全局同名。
- 冲突（目标已存在且不是指向源的软链）时，默认**冲突项输出 `planned`、已就绪项输出 `skipped`，整体退出 1**，不会出现 `installed`；加 `--force` 才会备份并落盘。

## 动作、JSON 与退出码

- 动作语义：`installed`（新装）、`updated`（`--copy` 刷新真实目录）、`skipped`（已就绪或无需处理）、`removed`（`--uninstall` 删除软链）、`backed-up`（冲突 / 刷新前备份）、`planned`（仅计划、未落盘，仅冲突或错误项输出）。
- `--json` 输出结构：`{ ok, actions: [{ target, skill, action, path, source }] }`（有告警 / 错误时附带 `warnings` / `errors`）。
- 退出码：`0` 成功；`1` 校验失败 / 冲突 / 部分失败；`2` 用法错误（未知参数、缺值、`--list` 与 `--uninstall`/`--force` 互斥、`--uninstall` 与 `--force` 互斥、`--source` 指向安装目标等）。

## 升级与回滚

| 安装方式 | 升级 | 回滚 |
| :--- | :--- | :--- |
| 全局软链 | 跟随母仓，拉取即生效 | `--uninstall` 删除软链 |
| `--copy` | 母仓更新后重跑 `--copy`，真实目录备份后刷新（`updated`），可重复执行 | 从 `<home>/.<target>-skill-backups/` 取回备份 |
| 项目内安装 | `node init-template.mjs <repo> --upgrade --yes` | 从 `--upgrade` 生成的 `.template-new` 或版本库回滚 |

- 备份目录 `<home>/.<target>-skill-backups/`（如 `~/.claude-skill-backups/`）**不在 Skill 扫描根内**，不会被当成重复 Skill。
- `--uninstall` **不清理该备份目录**，需要回滚或清理时手动处理。
- `--uninstall` 只删除**指向该 Skill 在本仓库源目录**的软链；仓库内其它 Skill 的软链、真实目录、外部软链会跳过并告警。

## 风险

- 全局软链使**母仓更新即时影响所有项目**；多人共用机器请谨慎，必要时改用 `--copy` 锁定版本。
- Windows 创建目录软链受限：脚本会**自动从目录软链（dir symlink）降级到 junction**；若降级仍失败，会提示改用 `--copy`（复制安装）。

## 外部 Skill 来源治理（锁定与审计）

`install-global-skills.mjs` 只处理母仓本地 `shared/skills` 源。引入外部仓库或 `npx skills` 来源时，在 `~/.config/ai-profiles/global-skills.json` 中登记对象条目，由 `ai-sync skills plan/check/apply/audit` 统一治理：

```json
{
  "externalPolicy": { "minimumAgeDays": 7, "verifiedOnly": true },
  "skills": [
    {
      "name": "external-demo",
      "source": "github:owner/repo",
      "ref": "<40-char or 64-char commit SHA>",
      "path": "skills/external-demo",
      "cachePath": "~/.cache/ai-profiles/external-skills/external-demo",
      "commitDate": "2026-12-01T00:00:00Z",
      "computedHash": "<64-char sha256>",
      "verified": true,
      "signature": "gpg:<fingerprint> or sigstore/rekor proof"
    }
  ]
}
```

- **锁定**：`ref` 必须是完整 commit SHA；`computedHash` 对缓存目录按相对路径排序后逐文件哈希 `path + \0 + bytes + \0`（排除 `.git`，拒绝符号链接）。
- **策略**：`minimumAgeDays`（默认 7 天）限制 commit 年龄；`verifiedOnly`（默认 true）要求 `verified=true` 且 `signature` 非空。
- **安装**：外部目录先由人工或 `npx skills` 固定到 `cachePath`，`ai-sync skills apply` 再以 `--source=<cachePath>` 安装；`check` 对 `copied` 目标做 stale 比对。
- **审计**：`ai-sync skills audit` 输出 commit / hash / 年龄 / verified / signature / 安装状态，任一策略失败或安装漂移时 exit 1。
- **边界**：不自动信任 skills.sh 热榜、不自动更新外部 Skill；更新时先改 `ref` / `commitDate` / `computedHash` 并重新审计。

完整字段与示例见本仓 `ai-profiles/README.md`「外部 Skill 来源治理」。

## 验证

1. 检查软链指向是否正确：
   ```bash
   ls -l ~/.agents/skills/dev-orchestrate
   ```
2. 在一个**新项目**里触发一次编排任务，确认对应 CLI 能发现并使用该 Skill；若未被识别，检查该 CLI 的全局 Skill 目录与路由（以 CLI 文档为准）。

## 相关文档

- 项目内定制与母仓扩展：[EXTENDING.md](./EXTENDING.md)
- 旧版升级与归档找回：[MIGRATION-2026.md](./MIGRATION-2026.md)
- 3 步快速接入：[../QUICKSTART.md](../QUICKSTART.md)
