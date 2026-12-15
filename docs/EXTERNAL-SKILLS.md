# 全局复用与分发指南（EXTERNAL-SKILLS）

> 母仓 Skill 有三种对外复用方式：本机全局软链、项目内安装、独立分发。按「是否随仓库版本化」「是否跨机器」选择。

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
| `npm run ai:install-global-skills -- --targets=agents,claude` | 仅安装到指定目标（`agents` / `claude` / `codebuddy`） |
| `npm run ai:install-global-skills -- --home=/custom/home` | 指定家目录（测试或多用户机器） |
| `npm run ai:install-global-skills -- --source=<dir> --skills=<name>` | 指定单个 Skill 源目录（仅能与单个 `--skills` 搭配） |
| `npm run ai:install-global-skills -- --json` | 以 JSON 输出 `{ ok, actions }` |

> 带值参数（`--targets`、`--home`、`--skills`、`--source`）的 `--key=value` 与 `--key value` 两种写法均可。

## 全局路由（关键）

三个 CLI 的全局指令文件**互不读取**，装完软链还需**各自写一行自然语言路由**，按 Skill 名触发：

| CLI | 全局指令文件 | 路由示例 |
| :--- | :--- | :--- |
| Codex | `~/.codex/AGENTS.md` | 遇到多 Agent 并行编排任务时调用 dev-orchestrate skill |
| Claude Code | `~/.claude/CLAUDE.md` | 遇到多 Agent 并行编排任务时调用 dev-orchestrate skill |
| CodeBuddy | `~/.codebuddy/CODEBUDDY.md` | 遇到多 Agent 并行编排任务时调用 dev-orchestrate skill |

- 只写**自然语言触发句**，不要写项目相对路径（全局文件要跨项目复用，路径会失效）。
- **不要用 `@` 导入前缀**引用 SKILL.md——它会把整份 SKILL.md 内联进指令文件，破坏按需加载的渐进披露。

## 冲突与优先级

- 同名优先级因 CLI 而异：**Claude Code 全局同名会覆盖项目内 Skill**；**CodeBuddy 与 Codex 则是项目级优先 / 与全局并存**（具体以各 CLI 文档为准）。
- 因此**全局只放通用稳定版**；项目需要定制就**另起新名**，不要与全局同名。
- 冲突（目标已存在且不是指向源的软链）时，默认**只输出 `planned` 动作并退出 1**，不会出现 `installed`；加 `--force` 才会备份并落盘。

## 动作、JSON 与退出码

- 动作语义：`installed`（新装）、`updated`（`--copy` 刷新真实目录）、`skipped`（已就绪或无需处理）、`removed`（`--uninstall` 删除软链）、`backed-up`（冲突 / 刷新前备份）、`planned`（仅计划、未落盘，冲突或错误时输出）。
- `--json` 输出结构：`{ ok, actions: [{ target, skill, action, path, source }] }`（有告警 / 错误时附带 `warnings` / `errors`）。
- 退出码：`0` 成功；`1` 校验失败 / 冲突 / 部分失败；`2` 用法错误（未知参数、缺值等）。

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
