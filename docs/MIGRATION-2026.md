# 迁移到 2026 AAIF 正交架构（v0.3.0）

> 适用：从旧版四层结构（`CLAUDE.md`、`rules/` + `workflows/` + `core/` + 16 个 `dev-*`、`docs/archive/`）升级，或需要从历史归档找回旧技术栈（`uni-app` / `admin-naive` / `vue-base`）。

## 一、核心架构变化

| 旧版（v0.2 及以前） | 新版（v0.3 · 2026 AAIF 架构） |
| :--- | :--- |
| 四层套娃：`rules/` + `workflows/` + `core/` + `dev-*` | **双层正交**：精简 `AGENTS.md`（动态渲染实装栈路径）+ 一级平铺 `.agents/skills/<name>/SKILL.md` |
| 13 个 `core/` 藏在二级目录 + 4 层嵌套 `references/` | 6 个一级领域 Skill（`engineering-craft` / `stability-security` / `testing-qa` / `design-craft` / `git-delivery` / `memory-governance`）+ 单层扁平 `references/` |
| 16 个 `dev-*` 命令（多阶段门禁分散） | **9 个正交 `dev-*` 命令**（4 个阶段门禁合并为 `dev-gate`；评审合并为 `dev-review`；调研与拆解合并为 `dev-discover`） |
| 11 份 `project/` + 18 份 `templates/` + 4 空 `plans/` | 4 份高维护率 `project/` + 精简 `templates/` + 轻量 `.agents/changes/` |
| 无条件铺满 `.claude/` + `.codebuddy/` + `.trae/` | 按需装配 `--profile=minimal|standard|full` 与 `--tools=claude,codex,cursor,copilot,codebuddy,trae,opencode,gemini,cline`（默认仅 `claude`） |
| Hooks 全员 `exit 0` 且需手工接线 | `post-edit-check` / `scan-sensitive` 分级硬阻断（`exit 2`）+ 默认无损合并 `.claude/settings.json` |
| `docs/archive/` 滞留主分支（138 文件） | 打标保留在 Git 标签 `archive/v1-legacy`，`main` 分支保持轻盈 |

## 二、已有项目升级步骤

### 1. 备份并切升级分支

```bash
git switch -c chore/harness-2026-aaif
git status --short
```

### 2. 运行无损升级

```bash
# 从旧版四层结构升级并自动清理废弃目录/旧 dev-* 命令（保留 project / memory / changes / 插件）
node /path/to/ai-template/init-template.mjs /path/to/your-project --upgrade --prune-legacy --yes --setup
```

升级脚本行为：
- 按 `.agents/.template-manifest.json` 保护自定义文件：被改过的托管文件生成 `<file>.template-new` 供人工合并，不直接覆盖。
- **保留** `.agents/project/`、`.agents/memory/`、`.agents/changes/` 与已装 `profile` / `tools` / `plugins`。
- 无损合并 `.claude/settings.json` 的 Hooks（保留你原有的 `model` / `permissions` 与自定义 Hook）。
- 动态渲染根 `AGENTS.md` 的已装 Flavor Skill 精确路径。

### 3. 清理旧目录残留（按需）

升级写入新一级结构后，可将旧版废弃目录整理迁移并删除：
- 将旧 `.agents/project/` 中仍有效的项目事实合并到新的 4 份文件（`overview.md`、`conventions.md`、`testing-env.md`、`task-system.md`）。
- 若未装 Jira 插件，删除不再使用的旧 `.agents/workflows/`、`.agents/rules/`、`.agents/hooks/`、`.agents/skills/core/`。
- 重新运行 `npm run ai:setup-adapters`（会自动清理 `.claude/skills/` 等派生目录中已下线的旧命令）与 `npm run check`。

## 三、从 `archive/v1-legacy` 找回旧技术栈与归档文档

历史归档（`uni-app`、`admin-naive`、`vue-base`、`enhancements/` 旧增强包、旧 Jira 团队手册与 2026 早期审计稿）已完整保存在母仓 Git 标签 **`archive/v1-legacy`** 中，零丢失：

```bash
# 查看归档标签内容
git ls-tree -r --name-only archive/v1-legacy docs/archive/

# 检出指定旧 flavor（示例：uni-app）
git checkout archive/v1-legacy -- docs/archive/flavors/uni-app docs/archive/flavors/vue-base

# 检出旧版 Jira 完整团队手册
git checkout archive/v1-legacy -- docs/archive/jira/team-usage-jira.md
```

## 四、常见问题

- **Q：为什么默认只生成 `.claude/` 而不生成 `.codebuddy/` / `.trae/`？**
  减少无关目录污染。需要多工具协作时按需传 `--tools=...`，工具清单会持久化在 `.agents/stack-profile.json` 中供 `ai:setup-adapters` 复用。
- **Q：`post-edit-check` 突然 `exit 2` 阻断怎么处理？**
  仅在命中 4 类确定性红线（明文密钥、手改生成物、未豁免破坏性 DDL、严格契约漂移）时硬阻断。确认安全的破坏性 SQL 可在该行或前一行加 `-- allow-destructive` 豁免；排障阶段可加 `--warn-only`。
- **Q：`check:rules` 报项目路径不存在？**
  新项目保留 `.agents/.scaffold` 期间仅告警不阻断；填完 `.agents/project/` 后删除 `.agents/.scaffold` 即转硬门禁。
