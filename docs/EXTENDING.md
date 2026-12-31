# 二次定制与扩展指南（Extending `agent-harness`）

> 分为两部分：**① 在你自己的业务项目里无冲突定制**（不影响未来 `--upgrade`）；**② 向 `agent-harness` 母仓新增 Flavor / Skill / Plugin**。

---

## 一、在业务项目内无冲突定制（推荐做法）

### 0. 扩展清单（extensions.json）

母仓根目录的 `extensions.json` 由 `node shared/scripts/gen-extension-manifest.mjs` 从 `flavors/`、`enhancements/`、`plugins/` 自动生成，列出每个扩展的路径、Skills、references、规则文件与关联 preset。第三方工具或文档站可据此发现扩展，不要手改。

```bash
node shared/scripts/gen-extension-manifest.mjs          # 重新生成
npm run check:extensions                                 # 校验漂移
```

### 0.1 第三方扩展安装

本地第三方扩展遵循 `extension.json` 契约，只安装 Skills 与规则，不执行扩展脚本：

```text
my-extension/
├── extension.json       # { "name", "version", "description", "skills?", "rules?" }
├── skills/<name>/SKILL.md
└── rules/*.md | *.mdc
```

```bash
npm run ai:extension:validate -- ./my-extension
npm run ai:extension:add -- ./my-extension        # 安装到 .agents/extensions/ 与 .agents/skills/
npm run ai:extension:list
npm run ai:extension:remove -- my-extension
```

安装后运行 `npm run ai:setup-adapters`，把新 Skill 同步到各工具目录。扩展不得包含符号链接；安装记录在 `.agents/extensions/installed.json`。

### 1. 项目专属约束放哪最安全？
- **常规约定、命令与生成物清单** → 写进 `.agents/project/overview.md` 和 `.agents/project/conventions.md`（升级永不覆盖）。
- **踩坑教训与“为什么这么写”** → 写进 `.agents/memory/MEMORY.md` 与主题记忆文件（升级永不覆盖）。
- **为托管 Skill 追加项目专属红线（零 `.template-new` 冲突）** → 新建 `.agents/overrides/<skill-name>.md`，执行 `npm run ai:setup-adapters` 自动合并到各镜像工具的 `SKILL.md` 并通过 `check:adapters` 校验；原托管 Skill 保持干净，升级永不冲突。
- **模块级专属约束（Monorepo 子应用差异）** → 在子目录建嵌套 `AGENTS.md`（如 `apps/admin/AGENTS.md`），遵循就近覆盖原则，不污染根目录。

### 2. 新增业务私有 Skill（不改模板托管 Skill）
直接在 `.agents/skills/<your-domain-skill>/SKILL.md` 新建一级目录即可，不要直接修改模板自带的托管文件：

```yaml
---
name: billing-domain-skill
description: "计费域业务规则、账单状态机与对账红线。触发词：账单、发票、结算、对账。"
metadata:
  applicable_flavors: "all"
---

# 计费域业务规范（控制在 150 行以内）
...
```

新建后运行 `npm run ai:setup-adapters`（或 `node scripts/ai-hooks/setup-adapters.mjs`），新 Skill 会自动同步到 `.claude/skills/` 并通过 `sync-adapters` 校验；未来 `--upgrade` 也不会删除或覆盖你的私有 Skill。

### 3. 自定义项目专属 Hooks
直接在 `.claude/settings.json` 中追加你自己的 Hook 命令，未来执行 `init-template --upgrade` 会无损保留你原有的配置与自定义 Hook。

### 4. 为项目补充自定义 Hook 检测模式
在 `.agents/stack-profile.json` 中增加 `stackPatterns` 字段，即可在不改脚本源码的前提下追加生成物拦截或迁移目录：

```json
{
  "stackPatterns": {
    "generatedFiles": ["src/generated/openapi.ts"],
    "migrationDirs": ["migrations/", "db/migrations/"]
  }
}
```

### 5. Profile / bundle 与 pnpm 运行时

- `.agents/stack-profile.json` 的 `profile`、`bundles`、`skills`、`excludeSkills`、`agents` 控制项目装配；`profiles/` 定义三档预设、bundle 与上下文预算。
- `init-template` 默认生成自包含脚本模式；已迁移的 pnpm 项目通过依赖 `agent-harness` 使用 `ai-harness`（`setup-adapters` / `doctor` / `context` / `materialize` / `migrate-runtime`），不再复制通用脚本。
- `ai-harness materialize --prune` 只物化项目选中的 Skill/Agent，保留项目私有 Skill；更新/裁剪的旧版本进入 `.agents/.materialize-backups/`（建议加入 `.gitignore`）。
- `ai-harness context` 报告 Skill/Agent 描述、活跃 changes 与 MCP 暴露面，用于持续控制上下文预算。

### 6. Enhancement 与项目级视觉定制

- 治理型 Enhancement 共用 `enhancement-governance`，每个增强包把细则放在 `enhancements/<name>/references/<topic>.md`，并在 `shared/lib/enhancements.mjs` 登记映射；启用时只物化对应 reference。
- 项目专属的组件路径、设计系统文档、构建/检查命令写入 `.agents/overrides/admin-console-craft.md` 等项目 override，不要为此新增一个重复 Skill。

---

## 二、向 `agent-harness` 母仓贡献新能力

### 1. 新增一个技术栈 Flavor（以 `flavors/<stack>/` 为例）

1. 创建目录与一级 Skill：
   ```text
   flavors/<stack>/
     README.md
     rules/<stack>-patterns.mdc       # CodeBuddy 轻量索引（仅写路由，不写正文）
     skills/<stack>-skill/
       SKILL.md                       # 必填 name / description / metadata.applicable_flavors，≤200 行
       references/<topic>.md          # 可选，必须单层扁平
   ```
2. 在 [init-template.mjs](../init-template.mjs) 的 `FLAVOR_OPTIONS` 登记该 Flavor。
3. 在 [shared/presets/flavor-patterns.json](../shared/presets/flavor-patterns.json) 登记识别签名与确定性规则模式（如 `generatedFiles`、`migrationDirs`）。
4. 在 [shared/presets/project-types.json](../shared/presets/project-types.json) 登记对应 Preset（如适用），并更新 [flavors/README.md](../flavors/README.md)。
5. 运行全量自检与单测：
   ```bash
   npm run check:all
   node init-template.mjs /tmp/smoke-new --flavor=<stack> --dry-run --yes
   ```

### 2. 新增一个任务系统 Plugin（`plugins/<provider>/`）

参考 [plugins/github-issues/README.md](../plugins/github-issues/README.md) 与 [shared/skills/dev-task/SKILL.md](../shared/skills/dev-task/SKILL.md) 契约：
1. 在 `plugins/<provider>/skills/dev-<provider>/SKILL.md` 实现读写分离、确认门禁、dry-run 与降级清单；
2. 在 `init-template.mjs` 的 `PLUGIN_OPTIONS` 注册插件名；
3. 在 `tests/init-template.test.mjs` 补充安装与 `--upgrade` 保留测试。

### 3. 向 `shared/` 新增或修改规范的红线

- **绝对保持语言中立**：`shared/` 中禁止出现具体框架/库名（由 `npm run check:neutrality` 硬拦截）与公司内部信息（由 `npm run check:hygiene` 硬拦截）。
- **一级平铺 & 扁平 references**：禁止新建二级分组目录或 `references/<sub-dir>/`（由 `npm run check:skills` 硬拦截）。
- **确定性脚本必须带单测**：修改或新增 `shared/scripts/` 逻辑时，必须在 `tests/*.test.mjs` 使用 Node 20+ 原生 `node:test` 补齐自动化测试。

### 4. Skill 与 Agent 文档写作原则

新增或修改 `SKILL.md`、`AGENTS.md` 与 `references/` 时，遵循以下约束，避免常驻上下文膨胀与触发失效：

1. **上下文指针（context pointer）**：每一行常驻引用都写清“材料是什么 + 哪些分支需要读它”。一个分支只保留一个触发短语，同义改写应合并；正文已经表达的身份信息不要在指针里重复。
2. **两种负载**：常驻 `AGENTS.md` 与 Skill `description` 消耗 context load（每轮 token 与注意力）；`references/` 与深层文档消耗 cognitive load（人的索引成本）。常驻文件只留路由、铁律和完成判据，长参考一律按需披露。
3. **信息层级与渐进披露**：文件内步骤优先；所有分支共用的规则内联；只有部分分支需要的清单下沉到单层 `references/<topic>.md`，并在主文件写明触发条件。
4. **步骤必须有完成判据**：每个步骤写清“什么证据表示这一步完成”；不写无法检查的“确保质量”“适当优化”。
5. **单源事实（one home per fact）**：同一规则只保留一个权威位置，其他文档用指针链接；能由 `check` / Hook / 单测拦截的规则，不反复写在文档里。
6. **分支用表格或列表**：多选一、条件分支、模式路由用表格或列表呈现，避免埋在长段落里；段落只写“为什么”。
7. **规则单源**：同一规则只写在唯一权威 Skill 中（规则单源地图见 [shared/skills/README.md](../shared/skills/README.md) §6）；Agent 与次级 Skill 只写职责边界和指针，不复述阈值、清单与门禁。
8. **修改后自检**：至少运行 `npm run check:skills`、`npm run check:links` 与 `npm run check:neutrality`；新增或修改共享脚本时补齐 `tests/*.test.mjs`。

---

## 延伸阅读：跨项目全局复用

需要把母仓 Skill 装到本机全局目录、在多个项目间复用（全局软链 / 项目内安装 / 独立分发三种路径，含升级与回滚），见 [EXTERNAL-SKILLS.md](./EXTERNAL-SKILLS.md)。
