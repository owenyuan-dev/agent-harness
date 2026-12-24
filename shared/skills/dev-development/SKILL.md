---
name: dev-development
description: "多技术栈通用主开发工作流，覆盖新功能、PRD、页面、接口与全栈切片开发。严格执行先读后写、契约先行、分层验证与自审闭环。触发词：新功能、PRD、新需求、新页面、新接口、开发实现。"
metadata:
  applicable_flavors: "all"
---

# Development（主开发工作流）

> 拒绝盲写。按「读事实 → 对齐方案 → 垂直切片实现 → 实跑验证 → 独立自审」推进。

## 必读基础

- 项目事实源：`.agents/project/overview.md`、`.agents/project/conventions.md`
- 领域基线：`.agents/skills/engineering-craft/SKILL.md`
- 技术栈规范：按 `AGENTS.md` 动态栈区与 `.agents/stack-profile.json` 按需读取已装 Flavor Skill（**不要加载未安装的栈文档**）
- 命中高风险链路（认证/权限/支付/配额/多租户/迁移/全局配置）必读：`.agents/skills/stability-security/SKILL.md`
- 命中运营后台（权限模型 / 后台列表 / 后台首屏与分包）必读：`.agents/skills/admin-console-craft/SKILL.md`

## 编排与子代理委派边界（四级执行梯度）

- **Tier 0（主会话直做）**：≤3 文件、单模块、强串行或无法用一份 spec 说清边界的任务，留在本 Skill 内完成。
- **Tier 1（同引擎子代理）**：跨模块只读探查委派 `code-researcher`，常规自审委派 `diff-reviewer`，补测试委派 `test-writer`（详见 `.agents/skills/memory-governance/SKILL.md`）。
- **Tier 2（跨 Agent 单任务委派）**：高风险/复杂改动建议按 `.agents/project/agent-routing.md` 走 `dev-orchestrate`（Tier 2）派异构 Agent 盲审 diff 或独立 worktree 隔离实现。
- **Tier 3（多 Agent DAG 编排）**：命中「可拆 ≥3 个文件互斥独立切片 / 跨 ≥2 模块并行 / 需多 worktree 隔离与主控验收」时移交 `.agents/skills/dev-orchestrate/SKILL.md`；此时本 Skill 作为各开发 Worker 的单切片执行规范被引用。
- 降级：若当前处于 `minimal` 档或宿主无子代理，则退回主会话按本五阶段顺序执行。

## 五阶段执行流

1. **Research（理解与探查）**
   - 核查 `.agents/memory/MEMORY.md` 相关历史踩坑与既有可复用模块。
   - 范围不明或存在多解时，切入 `dev-discover`（grill 模式）对齐关键决策；跨模块探查可委派 `code-researcher` 隔离上下文。
2. **Design & Plan（方案与切片）**
   - 明确改动文件列表、契约变更与验证层级。
   - **>3 文件 / 跨模块 / 高风险任务**必须先在 `.agents/changes/<slug>/` 落盘 `proposal.md` + `tasks.md`（推荐 `npm run ai:change:new <slug>`；高风险加 `-- --full` 生成 design 与 specs），确认后再写代码。
3. **Implement（契约先行垂直切片）**
   - 全栈改动严守顺序：`Schema 迁移 → 共享契约 → 服务端实现与集成测试 → 客户端接入 → 回归`。
   - 遵守 `engineering-craft`：显式优于隐式、三次法则防过度抽象、禁止手改生成物（见 `.agents/project/conventions.md`）。
   - 界面改动同步遵守 `design-craft`（视觉品味 + 异步四态 + 防御布局）。
4. **Verify（真实命令验证）**
   - 按 `testing-qa` 分层实跑对应测试、类型检查与 lint；交互类改动执行 `dev-test`（verify 模式）。
   - 同改文档/演示站时，运行项目文档一致性门禁（链接、命令、脚本存在性），避免文档与实现二次漂移。
   - 禁止虚报未运行的命令结果。
5. **Self-Review & Handoff（自审与交付）**
   - 编码完成后执行 `dev-review`（self 模式，高危/复杂改动委派 `diff-reviewer` 独立上下文审查），`[CRITICAL]` 必须清零。
   - 沉淀非平凡踩坑到 `.agents/memory/MEMORY.md`。

## Docker 构建约束（防缓存膨胀）

- **依赖安装层必须挂 BuildKit cache mount**：pnpm `RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile --store-dir=/pnpm/store ...`；uv `RUN --mount=type=cache,target=/root/.cache/uv uv sync ...`；maven `RUN --mount=type=cache,target=/root/.m2 mvn ...`。
- **不在 worktree 里全量构建**：worktree 内验证优先本地 `pnpm dev` / `pnpm test`（`pnpm infra:up` 只起数据库与缓存依赖）；全栈镜像验证回主仓或单个验收 worktree 执行。
- **编排 project name 必须固定**：开发/测试编排文件显式写 `name: <app>-dev`，禁止沿用默认目录名（多仓同名目录会撞容器与卷，`down` 会误删别的仓库栈）。
- **必须构建时只 build 改动服务**：`docker compose --env-file .env -f infra/docker-compose.yml up -d --build --no-deps <service>`，不要 `up -d --build` 全量重建。
- **本地不做多架构构建**：`--platform linux/amd64,linux/arm64` 仅用于 CI（GitHub Actions）。

## 标准交付五项（缺一不可）

1. **Summary**：变更目的与核心方案。
2. **Changed Files**：新增/修改/删除文件清单。
3. **Risks & Compatibility**：破坏性变更、回滚方式；命中高风险链路显式标注 **High Risk**。
4. **Tests & Validation**：实跑命令、测试层级（L1/L2/L3/L4）与真实结果。
5. **Human Review Focus**：需要人工重点核对的 1–3 个风险点。
