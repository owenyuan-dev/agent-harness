# 迁移到 2026 版 Harness（AGENTS.md + 目录化 Skills）

> 适用：从 `CLAUDE.md` 主导、扁平 `skills/*.md`、8 flavor 全量内置的旧模板升级。
> 原则：先备份，再升级模板资产，最后按项目事实选择 flavor 与门禁强度。

## 一、变更总览

| 旧 | 新 |
|---|---|
| 根/模块 `CLAUDE.md` 维护第二套正文 | 根/模块 `AGENTS.md` 为唯一权威源 |
| `skills/core/<name>.md` 扁平文件 | `skills/core/<entry>/SKILL.md` + `references/<name>/<name>.md` |
| 8 个 flavor 全量内置 | 首版 4 个（`react-nextjs` / `backend-node` / `database` / `fullstack`），其余归档 |
| `setup-adapters` 自动镜像 memory | 默认只派生技能入口；需要时加 `--sync-memory` |
| `contract-sync --check` 无配置即失败 | 未启用时软跳过；`--strict` 显式失败 |
| 规则路径失效直接报错 | 新项目 `.agents/.scaffold` 期间降为 warning |

## 二、升级步骤

### 1. 备份与分支

```bash
git switch -c chore/harness-2026
git status --short          # 确认工作区干净或已提交
```

### 2. 升级模板资产

```bash
node /path/to/ai-template/init-template.mjs /path/to/your-project --upgrade --yes
```

- 覆盖 `.agents/skills|workflows|rules|templates|agents|hooks` 等模板资产；
- 通过 `.agents/.template-manifest.json` 检测自定义：被改过的文件不覆盖，生成 `<file>.template-new` 供人工合并；首次升级无 manifest 时会提示先备份；
- **保留** `.agents/project/` 与 `.agents/memory/`；
- 写入 `.agents/.template-version`，记录版本与 flavor 组合；
- 不会重新创建已被你删除的 `.agents/.scaffold`。

### 3. 合并 CLAUDE.md 到 AGENTS.md

1. 根目录：把 `CLAUDE.md` 中仍然有效的约束并入 `AGENTS.md`，删除重复段落。
2. 模块目录：`src/**/CLAUDE.md` 重命名为 `src/**/AGENTS.md`，只保留该模块特有约束。
3. 全文替换文档中的权威源表述：`CLAUDE.md` → `AGENTS.md`（根或模块级）。
4. 确认没有脚本或 CI 仍在读取 `CLAUDE.md` 后，删除旧文件。

### 4. 目录化 Skill 已自动完成

升级脚本会带来新的 `<name>/SKILL.md` 结构。你只需要：

- 若曾自定义过扁平 skill，把自定义内容合并到对应 `SKILL.md` 或 `references/`；
- 跑 `npm run check:skills` 与 `npm run check:links`，按报错修正引用；
- 路由文档中的 skill 名应与目录名一致（统一带 `-skill` 后缀）。

### 5. 处理 flavor 收敛

首版只保留 4 个已验证 flavor。若项目确实使用已归档栈：

```bash
mkdir -p flavors
cp -r /path/to/ai-template/docs/archive/flavors/uni-app flavors/
# 再按需重新执行 init-template 或手动合并 .agents 资产
```

`uni-app` / `admin-naive` / `vue-base` 的 preset 已标记 `archived + installable:false`，不会出现在可安装列表。

### 5.1 任务系统改为可选插件

Jira 已从核心移到 `plugins/jira/`。需要时加 `--plugin=jira`，并在目标项目 `.agents/project/task-system.md` 设置 `provider: jira`；不接入任务系统时保持 `provider: none`，使用 `dev-task` 的人工清单模式。

### 6. 调整门禁与记忆

```bash
# Jira 用户：安装可选插件（默认不装）
node /path/to/ai-template/init-template.mjs /path/to/your-project --plugin=jira --yes

npm run check                 # adapters + rules
npm run check:contract:sync   # 未启用契约同步时应 exit 0
node scripts/ai-hooks/setup-adapters.mjs --sync-memory   # 仅在需要镜像记忆时
```

### 7. 完成项目事实后转硬门禁

1. 按 `docs/CHECKLIST.md` 改写 `.agents/project/`；
2. 删除 `.agents/.scaffold`；
3. 再跑 `npm run check:rules`，此时路径缺失会阻断。

## 三、回滚

```bash
git switch main
git branch -D chore/harness-2026   # 确认未合入前
```

`--upgrade` 只改模板资产，不触碰 `.agents/project/` 与 `.agents/memory/`；回滚不会丢项目事实。

## 四、常见问题

**Q：为什么 `pnpm ai:setup-adapters` 不再同步 memory？**
默认 opt-in，避免每次派生入口都覆盖工具私有记忆；需要时显式加 `--sync-memory`。

**Q：`check:rules` 报大量路径不存在？**
新接入项目处于 `.agents/.scaffold` 模式，属于 warning；改写 `.agents/project/` 后删除标记即转硬门禁。

**Q：契约同步没配置却报错？**
旧版会硬失败；新版 `--check` 在未启用时 exit 0，只有 `--strict` 才视为失败。

**Q：还能用旧版扁平 skill 路径吗？**
不建议。`check:links` 会拦截悬空引用；按 `core/<entry>/SKILL.md` 或 `core/<entry>/references/<name>/<name>.md` 更新。
