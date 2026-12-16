# 快速接入（QUICKSTART）

> 3 步完成目标项目接入：选择 Preset / Profile → 填写 4 份核心项目事实 → 启动确定性门禁与 `dev-*` 工作流。

---

## 前置条件

- 目标项目可为**前端 / 后端 / 全栈**任意形态。
- 已安装 **Node.js ≥ 20**（全部脚本仅依赖 Node 内置模块，零第三方运行时依赖）。

---

## 第 1 步：一键初始化（按需装配 Profile / Tools / Hooks）

```bash
# 交互式两步向导（项目类型 × 客户端形态）
node init-template.mjs /path/to/your-project

# 推荐：指定 preset 非交互初始化（默认 standard 档 + Claude Hooks 自动接线）
node init-template.mjs /path/to/your-project --preset=fullstack-react-node --yes --setup

# 极简轻量档（仅核心工作流 + 核心领域基线 + 所选栈 Skill + 硬门禁 Hooks）
node init-template.mjs /path/to/your-project --preset=fullstack-react-node --profile=minimal --yes --setup

# 完整治理档（追加 E2E 骨架、月度复盘模板与全套治理脚本）
node init-template.mjs /path/to/your-project --preset=fullstack-react-node --profile=full --yes --setup

# 按需启用多工具入口（默认仅 claude；可选 claude,codex,cursor,copilot,codebuddy,trae,opencode,gemini,cline,windsurf,zed）
node init-template.mjs /path/to/your-project --preset=fullstack-react-node --tools=claude,codex,cursor,copilot --yes --setup

# 免 clone 通过 npx 直跑
npx github:yosancheng/ai-template /path/to/your-project --preset=fullstack-react-node --yes --setup

# 可选：写入 Git pre-commit 钩子（配合 git config core.hooksPath .githooks 生效）
node init-template.mjs /path/to/your-project --preset=fullstack-react-node --git-hooks --yes --setup

# 可选：安装任务系统插件（默认不装，可选 jira / github-issues）
node init-template.mjs /path/to/your-project --preset=fullstack-react-node --plugin=jira --yes --setup

# 预览与列举
node init-template.mjs /path/to/your-project --dry-run --yes
node init-template.mjs --list-presets
node init-template.mjs --list-tools     # 查看全部工具 Adapter
node init-template.mjs --list-flavors
node init-template.mjs --list-plugins
```

### 初始化会自动完成的事

1. **动态生成根 `AGENTS.md`**：根据实际选中的 Flavors 与 Plugins，精确填入 `.agents/skills/<name>/SKILL.md` 路由路径，杜绝占位符断链。
2. **一级平铺 AAIF Skills**：将工作流 Skill（`dev-*`）、通用领域 Skill 与所选技术栈 Skill 统一落位到 `.agents/skills/<name>/SKILL.md`。
3. **自动无损接线 Hooks**：默认将 `scan-sensitive`、`post-edit-check`、`stop-validate` 无损合并进 `.claude/settings.json`（保留你已有配置，不重复追加；传 `--no-hooks` 可跳过）。
4. **按需派生工具入口**：仅针对 `--tools` 声明的工具生成目录；`codex` 原生直读 `AGENTS.md` + `.agents/skills/` 免复制。
5. **写入托管清单与脚手架标记**：生成 `.agents/stack-profile.json`、`.agents/.template-manifest.json` 与 `.agents/.scaffold`，为后续 `--upgrade` 无损升级打底。

---

## 第 2 步：填写 4 份核心项目事实（`.agents/project/`）

初始化后的 `.agents/project/` 是极简骨架，只需按目标项目实际填写 **4 份高维护率文件**（`minimal` 档仅需前 2 份）：

| 文件 | 填写内容 | 优先级 |
| :--- | :--- | :---: |
| `.agents/project/overview.md` | 项目定位、目录结构、核心业务链路与高风险模块 | ★★★ 必填 |
| `.agents/project/conventions.md` | 构建/检查/测试真实命令、生成物禁手改清单、核心编码约定 | ★★★ 必填 |
| `.agents/project/testing-env.md` | 本地启动端口、测试账号、环境变量与浏览器验收入口 | ★★ 推荐 |
| `.agents/project/task-system.md` | 任务系统 Provider（默认 `none`，装插件后改 `jira` 或 `github-issues`） | ★ 按需 |

> 填完后删除 `.agents/.scaffold`，再运行 `npm run check`，规则防漂移即从告警转为硬门禁。

---

## 第 3 步：验证门禁与开始使用 `dev-*` 工作流

```bash
cd /path/to/your-project
npm run ai:setup-adapters   # 按 stack-profile.json 的 tools 派生工具入口（加 -- --sync-memory 镜像记忆）
npm run ai:doctor           # 一键体检（Node / AGENTS.md / 四阶段 Hooks / Adapter / 规则防漂移）
npm run check               # 校验 Adapter 一致性与规则防漂移
npm run ai:verify           # 提交前通用硬门禁（非 Claude 工具与 CI 兜底）
npm run ai:change:new demo  # 新建轻量变更单；validate / archive 见 changes/README.md
```

> 可选全局复用：`npm run ai:install-global-skills` 把通用 Skill 软链到 `~/.agents/skills`、`~/.claude/skills`、`~/.codebuddy/skills`，详见 [docs/EXTERNAL-SKILLS.md](./docs/EXTERNAL-SKILLS.md)。

### 10 个正交 `dev-*` 工作流速查

| 任务场景 | 入口 Skill | 说明 |
| :--- | :--- | :--- |
| 产品调研 / 方案盘问 / 需求拆解 | `dev-discover` | `product` / `grill` / `breakdown` |
| 新功能 / 页面 / 接口 / 全栈开发 | `dev-development` | 契约先行垂直切片 + 实跑验证 + 自审 |
| Bug 定位与最小修复 | `dev-bugfix` | 先复现 → 根因 → 最小修复 → 回归单测 |
| 行为不变重构 / 性能优化 | `dev-refactor` | 锁基线 → 小步演进 → 前后对比 |
| 代码自审 / PR 独立审查 | `dev-review` | `self` / `pr` 六维审计（`[CRITICAL]` 清零） |
| 影响面分析 / 浏览器联调验收 | `dev-test` | `impact` / `verify`（Console/Network/双视口） |
| 研发四阶段质量门禁 | `dev-gate` | `dor` / `dod` / `release` / `retro` |
| 发版与上线检查 | `dev-release` | 门禁 → 构建冒烟 → 合并打标 → 回滚预案 |
| 任务系统操作 | `dev-task` | Provider 契约入口（默认人工清单，插件可扩展） |
| 多 Agent 编排 / 并行开发 | `dev-orchestrate` | 角色分工 / 任务 DAG / 交叉评审 / 证据验收 |

### 各 AI 工具调用方式

| 工具 | 调用方式 | 同步说明 |
| :--- | :--- | :--- |
| **Claude Code** | `/dev-development` 或自然语言提及 `dev-development` | `--setup` 或 `npm run ai:setup-adapters` 自动派生 `.claude/skills/` 与 `.claude/agents/` |
| **Codex** | 直接提及 `dev-development` 等工作流 | 原生直读根 `AGENTS.md` + `.agents/skills/`，免复制 |
| **Cursor** | 自动应用 `.cursor/rules/ai-harness.mdc` 路由 | `--tools` 包含 `cursor` 时生成薄路由入口与栈 `.mdc` |
| **GitHub Copilot** | 自动加载 `.github/copilot-instructions.md` | `--tools` 包含 `copilot` 时生成托管薄入口（不覆盖手写文件） |
| **CodeBuddy** | 在对话中触发 `dev-*` Skill | 需在 `--tools` 中包含 `codebuddy`，由 `ai:setup-adapters` 同步 |
| **Trae** | 在对话中触发 `dev-*` Skill | 需在 `--tools` 中包含 `trae`，由 `ai:setup-adapters` 同步 |

---

## 升级已有项目

```bash
node /path/to/ai-template/init-template.mjs /path/to/your-project --upgrade --yes
```

- 自动保留 `.agents/project/`、`.agents/memory/`、`.agents/changes/` 与已装 `profile` / `tools` / `plugins`。
- 若你曾自定义托管 Skill 文件，升级不会覆盖你的改动，而是生成 `<file>.template-new` 供人工合并。
- 无损保留 `.claude/settings.json` 中的已有设置与自定义 Hook。

---

## 常见排错

| 现象 | 原因与处理 |
| :--- | :--- |
| `post-edit-check` 返回 `exit 2` 阻断 | 命中确定性红线（明文密钥 / 手改生成物 / 未豁免破坏性 DDL）。按报错修复，或对人工确认过的破坏性 SQL 加 `-- allow-destructive` 注释；临时排障可加 `--warn-only` |
| Claude Code 找不到 `/dev-development` | 运行 `npm run ai:setup-adapters` 生成 `.claude/skills/` |
| `check:adapters` 报漂移 | 编辑 `.agents/skills/` 后未重新同步派生端，运行 `npm run ai:setup-adapters` 即可 |
| 升级或历史归档栈找回 | 旧版架构迁移与归档栈检出方法见 [docs/MIGRATION-2026.md](./docs/MIGRATION-2026.md) |

---

## 下一步学习与进阶文档

- 想理解设计原理与四阶段 Hooks 闭环 → [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- 想直接照抄日常开发 / 排错 / 迁移 / 升级剧本 → [docs/PLAYBOOK.md](./docs/PLAYBOOK.md)
- 想在项目内加私有 Skill 或给母仓扩展新 Flavor → [docs/EXTENDING.md](./docs/EXTENDING.md)
