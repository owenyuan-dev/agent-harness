# AGENTS.md — `agent-harness` 母仓维护导航

本仓库是跨技术栈 AAIF `.agents/` 工程底座的**唯一模板母仓**（无具体业务代码，纯 Node 20+ 内置零依赖脚本 + Markdown 规范资产）。

## 母仓结构与修改纪律

1. **`shared/`**：必须保持**语言与框架中性**！禁止往 `shared/` 塞入具体框架、库名或任何公司内部术语（由 `npm run check:neutrality` 与 `npm run check:hygiene` 硬门禁守护）。
2. **AAIF 一级平铺规范**：所有 Skill 必须直接位于 `shared/skills/<name>/SKILL.md`、`flavors/<stack>/skills/<name>/SKILL.md` 或 `plugins/<plugin>/skills/<name>/SKILL.md`，禁止二级目录分组嵌套（如旧版 `core/`），`references/` 严格单层扁平。每个 Skill 必须包含符合 `agentskills.io` 标准的 `name`、`description`、`metadata.applicable_flavors`，正文控制在 200 行以内。
3. **命令前缀约定**：工作流命令统一使用通用前缀 `dev-*`（10 个正交命令，严禁混入任何公司缩写）。
4. **确定性红线优先于文档说教**：能由 `post-edit-check.mjs` / `scan-sensitive.mjs` / `check-*.mjs` 机器拦截的规则，优先下沉为确定性校验并补齐 `tests/*.test.mjs` 单测。
5. **修改后必跑全量自检**：
   - `npm run check`（12 项确定性门禁：`check:adapters` / `check:hygiene` / `check:skills` / `check:neutrality` / `check:links` / `check:presets` / `check:starters` / `check:changes` / `check:tool-matrix` / `check:extensions` / `check:catalog` / `check:search`）
   - `npm test`（零依赖 `node:test` 单元测试套件，100+ 用例）
   - `node init-template.mjs /tmp/smoke-test --flavor=react-nextjs,backend-node,database,fullstack --dry-run --yes`（验证多栈合并无冲突）
