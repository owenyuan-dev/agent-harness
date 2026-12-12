# 快速接入（QUICKSTART）

> 在新项目使用本模板的完整操作手册。3 步接入 + 命令速查 + 各 AI 工具差异 + 验证排错。

---

## 前置条件

- 目标项目可以是**前端 / 后端 / 全栈**任意形态，技术栈由下方 preset 矩阵决定。
- 已装 **Node.js ≥ 20**（脚本仅用 Node 内置模块，无需第三方运行时依赖）。
- 本模板仓库可直接指向目标项目；也可把整个仓库拷到任意位置后按实际路径调用。

---

## 第 1 步：运行初始化（选 preset 或 flavor，自动合并）

```bash
# 交互式两步向导：先选项目类型，再选客户端形态
node init-template.mjs /path/to/your-project

# 直接指定 preset（推荐，可复现）
node init-template.mjs /path/to/your-project --preset=fullstack-react-node

# 高级：直接选 flavor（逗号分隔）
node init-template.mjs /path/to/your-project --flavor=react-nextjs,backend-node,database,fullstack

# 预览 / 列举
node init-template.mjs /path/to/your-project --dry-run
node init-template.mjs --list-presets
node init-template.mjs --list-flavors
node init-template.mjs --list-plugins

# 可选：安装 Jira 任务系统插件（默认不装）
node init-template.mjs /path/to/your-project --preset=fullstack-react-node --plugin=jira --yes --setup
```

`--preset` 的二维矩阵定义在 `.agents/presets/project-types.json`（项目类型 × 客户端形态），每项标注 `verified` / `reference` / `planned` 成熟度。首版推荐：
`fullstack-react-node`（`react-nextjs + backend-node + database + fullstack`，已验证无冲突）。

交互式选择：

| 提示 | 选项 | 怎么选 |
|------|------|--------|
| **1/2 项目类型** | 前端 / 后端 / 全栈 / 数据密集型 | 决定技术栈大类 |
| **2/2 客户端形态** | Web / SSR / 桌面（多端 / 小程序 / PC 中后台 preset 已随 flavor 归档） | 与项目类型交叉定位 preset；无匹配时回退手动选 flavor |
| **enhancement** | y/n | 仅 multi-project-config；单项目选 n |
| **plugin** | y/n | 仅 Jira 适配；不用 Jira 选 n |
| **确认** | y/n | y 开始拷贝 |
| **跑 setup-adapters** | y/n | y 立即生成工具入口（也可第 2 步手动跑） |

> `--yes` 且未指定 preset/flavor 时，默认采用 `fullstack-react-node`。

**init 自动做的事**：
1. 拷 `shared/`（总是）→ 目标项目 `AGENTS.md`（主入口）+ `.agents/` + `scripts/ai-hooks/` + `.codex/` + `.codebuddy/rules/`
2. 拷选中 flavor → 补场景专属 skill / rules / project 占位 / mdc（flavor 的 `rules/*.mdc` 分发到 `.codebuddy/rules`，作为 CodeBuddy 场景路由索引）
3. 拷选中 enhancement → 补可选能力
4. 合并各 `package.json.snippet` 到目标 `package.json`（scripts + devDependencies，默认不覆盖已有）
5. 参照 `docs/CHECKLIST.md` 填写占位符

---

## 第 2 步：梳理项目内容到 .agents/project/（★ 关键，让 AI 理解你的项目）

init 合并后，目标项目的 `.agents/project/` 是**骨架占位**。dev-* 工作流读这些文件建立上下文，**必须按目标项目实际重写**。两种方式：

### 方式 A：AI 自动分析（推荐，省时精准）

接入后对 AI 工具说：

```
请执行 tooling-skill 的项目接入流程分析本项目，生成 .agents/project/ 内容并填占位符。
```

AI 会：
1. 跑 `node scripts/scan-project.mjs` → 输出技术栈 / 目录 / 业务模块 JSON（零依赖，秒级）
2. 基于分析生成 `project-overview` / `folder-structure` / `business-glossary` / `api-standard` 等草稿
3. 批量替换占位符（`<HTTP_LIB>` → 实际库 等）
4. 输出接入报告 + 待人工确认项（业务术语 / 高风险链路需人工补）

详见 [shared/skills/core/tooling-skill/references/project-bootstrap-skill/project-bootstrap-skill.md](./shared/skills/core/tooling-skill/references/project-bootstrap-skill/project-bootstrap-skill.md)。

### 方式 B：手动填

```bash
cd /path/to/your-project
ls .agents/project/        # 9 个骨架文件
```

按 [shared/project/README.md](./shared/project/README.md) 逐个重写（参考下方表格）。

按重要性逐个填：

| 文件 | 填什么 | 优先级 |
|------|--------|--------|
| `project-overview.md` | 项目定位 / 技术栈 / 核心模块 / 核心业务链路 | ★★★ 必填 |
| `folder-structure.md` | 你的目录结构 / 模块或分包划分 | ★★★ 必填 |
| `business-glossary.md` | 业务术语词典（领域名词 / 高风险业务词） | ★★★ 必填 |
| `api-standard.md` | 请求层实际方案（填 `<HTTP_LIB>` = 你的库） | ★★★ 必填 |
| `state-standard.md` | 状态层方案（`<STORE_LAYER>`） | ★★ |
| `ui-standard.md` | UI 库 / 样式约定（`<UI_LIB>`） | ★★ |
| `platform-differences.md` | 平台差异 / 条件编译（<MULTI_PLATFORM_STACK> 用；admin 跳过） | ★ 按场景 |
| `release-standard.md` | 发布流程 / 多项目构建（若装 multi-project 增强） | ★ 按需 |

同时填 `docs/CHECKLIST.md` 的占位符（`<HTTP_LIB>` / `<UI_LIB>` / `<BUSINESS_DOMAINS>` 等），与 project 文件保持一致。

> 💡 **关于依赖**：模板**零运行时依赖**——ai-hooks 脚本纯 Node 内置，skills/workflows 是文档资产，**无需 `pnpm install` 模板本身**。各 flavor 的 `package.json.snippet` 只是依赖**建议清单**（<UI_LIB> / <UI_LIB> 等），按需手动加到你项目的 `package.json`，不是 init 后的必装步骤。

## 第 3 步：生成工具入口 + 校验

```bash
# 模板本身不需要安装；下面命令已由 init 合并进你项目的 package.json scripts
pnpm ai:setup-adapters     # 生成 .claude/skills/dev-*/ + .codebuddy/skills/dev-*/
pnpm check:adapters        # 校验三端 adapter 一致（必须全绿）
```

```bash
# 定位所有待填占位（占位符统一为 <UPPER_SNAKE_CASE> 裸 token）
grep -rnE '<[A-Z][A-Z_]{2,}>' --include='*.md' --include='*.mdc' --include='*.ts' .
# 或打开 docs/CHECKLIST.md 逐条填
```

最少要填（让模板生效）：

| 占位符 | 填什么 | 示例 |
|--------|--------|------|
| `<HTTP_LIB>` | 请求库 | `axios` / `<HTTP_LIB>` |
| `<HTTP_LAYER>` | 请求层路径 | `src/api/request.ts` / `src/http/<HTTP_LIB>.ts` |
| `<UI_LIB>` | UI 库 | `<UI_LIB>` / `<UI_LIB>` |
| `<STORE_LAYER>` | 持久化方案 | `<STATE_LIB>-plugin-persistedstate` / `uniStorage` |
| `<BUSINESS_DOMAINS>` | 业务模块名 | `system/order/user` / `Mall/Mine` |
| `<GEN_FILES>` | 生成文件清单 | 补充项目特有的（基础清单已含 `src/types/`） |

> 完整占位符表见 [docs/CHECKLIST.md](./docs/CHECKLIST.md)，按 flavor × enhancement 分组。

---

## 第 4 步：用 dev-* skills 触发 AI 工作流

接入后，AI 工具（Claude Code / Codex / Trae / CodeBuddy）通过 **dev-\* 入口**触发流程：

| 要做什么 | 入口 | 内部 workflow |
|---------|------|--------------|
| 新功能 / PRD / 新页面 / 新组件 / 接接口 / 需求分析 | `dev-development` | development.md |
| 修 Bug / 页面报错 / 兼容问题 | `dev-bugfix` | bugfix.md |
| 重构 / 性能优化 / 包体优化 / 拆分收敛 | `dev-refactor` | refactor.md |
| 代码审查 / 提交前审查 / PR Review | `dev-pr-review` | pr-review.md |
| 发布 / 上线 / 回滚 | `dev-release` | release.md |

### 各 AI 工具怎么调

| 工具 | 调用方式 | 是否需额外初始化 |
|------|---------|----------------|
| **Claude Code** | `/dev-development` 或 prompt 写 `dev-development` | 需跑过 `pnpm ai:setup-adapters`（生成本地 `.claude/skills/`） |
| **Codex** | prompt 写「请使用 dev-development 工作流...」 | 不需要（Codex 读 `AGENTS.md` + `.agents/skills/dev-*/`） |
| **Trae** | prompt 写「请使用 dev-development 工作流...」 | 不需要（读 `.trae/rules/project_rules.md` 路由） |
| **CodeBuddy** | prompt 写「请使用 dev-development 工作流...」 | 不需要（读 `.codebuddy/rules/` + `.codebuddy/skills/dev-*/`） |

示例 prompt：
```
请使用 dev-development 工作流，处理：新增一个订单列表页。
```

AI 会自动读 workflow + 对应 skill + 识别高风险链路，结束输出 Summary / Changed Files / Platform Risks / Tests / Human Review Focus。

团队成员的日常使用手册（七阶段流程 × 工作流选择 × Jira 操作 × Prompt 模板）见 [TEAM_USAGE.md](./TEAM_USAGE.md)，接入后建议拷贝到目标项目并按文末「接入者：如何复用本手册」裁剪。

---

## 命令速查

| 场景 | 命令 |
|------|------|
| 初始化模板到目标项目 | `node init-template.mjs /path/to/project` |
| 预览（不写盘） | 加 `--dry-run` |
| 强制覆盖已存在文件 | 加 `--force` |
| 生成 dev-* 工具入口 | `pnpm ai:setup-adapters` |
| 校验 adapter 一致 | `pnpm check:adapters` |
| AI 度量月报 | `pnpm ai:metrics` |
| 同步记忆到 adapters | `pnpm ai:memory-pull` |
| 校验记忆一致性 | `pnpm ai:memory-check` |
| 扫描项目技术栈 | `pnpm scan:project` |

---

## 验证与排错

### 验证接入成功
```bash
pnpm check:adapters       # 应输出「全部 adapter 与单一事实源一致」
ls .claude/skills/dev-*/   # 16 个 dev-* adapter 全部派生（含 gate / Jira 入口，属正常）
```

随便跑一个 workflow（如 `dev-development`），确认 AI 能读到 skill 路由、无引用断裂。

### 常见问题

| 问题 | 原因 / 解决 |
|------|------------|
| `check:adapters` 报必读 skills 漂移 | 改了 dev-* SKILL.md 的「必读 skills」但没同步 `sync-adapters.mjs` SKILL_MAP。两者必须一致，见 `shared/templates/adapter-snippets.md` |
| Claude Code 找不到 `/dev-development` | 没跑 `pnpm ai:setup-adapters` 生成本地 `.claude/skills/` |
| AI 引用了不存在的 skill | 占位符没填（如 `<HTTP_LAYER>` 还在）→ AI 无法定位请求层。填 CHECKLIST |
| admin 场景 AI 误读 <MULTI_PLATFORM_STACK>-skill | 该 skill 有 `applicable_flavors: [<MULTI_PLATFORM_STACK>]`，路由表自动过滤；确认 AI 读的是 `skills/README.md` 双场景路由表 |
| init 报「目标已有 .agents」| 默认不覆盖，加 `--force` 或手动清理目标 `.agents/` |

---

## 各场景最小接入示例

### 全栈 React + Node（首版推荐）
```bash
node init-template.mjs ./my-app --preset=fullstack-react-node --yes --setup
cd my-app
# 按 docs/CHECKLIST.md 填项目事实与占位符
pnpm check
# 然后用 /dev-development 开发
```

### 纯后端服务
```bash
node init-template.mjs ./my-api --preset=backend-node --yes --setup
# 或 --preset=backend-python / backend-java
cd my-api && pnpm check
```

### 多品牌（需 multi-project 增强）
```bash
node init-template.mjs ./multi-brand-app --preset=fullstack-react-node \
  --enhancement=multi-project-config --yes --setup
```

