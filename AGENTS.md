# AGENTS.md — `ai-template` 母仓维护导航

本仓库是跨技术栈 `.agents/` 工程底座的**唯一模板母仓**（无具体业务代码，纯 Node 内置零依赖脚本 + Markdown 规范资产）。

## 母仓结构与修改纪律

1. **`shared/`**：必须保持**语言与框架中性**！禁止往 `shared/` 塞入特定前端框架（如 <UI_FRAMEWORK> `<COMPONENT_SCRIPT_STYLE>>` / `<HTTP_CLIENT>`）或特定公司内部术语。
2. **`flavors/<stack>/`**：技术栈专属的 `skills/*.md`、`rules/*.mdc` 与 `package.json.snippet`。所有新增 Skill 必须包含符合 `agentskills.io` 渐进式披露标准的 `name`、`description`、`applicable_flavors` frontmatter，正文控制在 80–200 行高密度红线。
3. **命令前缀约定**：统一使用通用前缀 `dev-*`（严禁混入任何公司缩写）。
4. **修改后必跑自检**：
   - `node shared/scripts/ai-hooks/sync-adapters.mjs`（校验 `dev-*` 核心 workflow adapters 一致性）
   - `node init-template.mjs /tmp/smoke-test --flavor=react-nextjs,backend-node,database,fullstack --dry-run --yes`（验证多栈合并无冲突）
