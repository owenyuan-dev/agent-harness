---
name: dev-release
description: "发版与上线检查工作流。串联发版门禁、合并策略、变更记录、健康验证与回滚预案，确保每次发布可预期、可观测、可回滚。触发词：发版、上线、发布检查、release、版本合并。"
metadata:
  applicable_flavors: "all"
---

# Release（发版与上线工作流）

> 发布不是“合完代码祈祷没事”，而是可重复的确定性检查闭环。

## 必读基础

- 领域基线：`.agents/skills/git-delivery/SKILL.md`、`.agents/skills/testing-qa/SKILL.md`
- 门禁联动：`.agents/skills/dev-gate/SKILL.md`（`release` 模式）

## 五步发版流

1. **版本范围冻结**：核对目标分支 diff、提交列表与关联任务，确认无未合入依赖或未关闭阻塞缺陷。
2. **上线门禁（`dev-gate release`）**：逐项核验迁移兼容性、环境与密钥、可观测性、回滚预案，必须拿到 **Go** 判定。
3. **构建与验证**：实跑生产构建、全量校验与核心冒烟测试；生成清晰的 Release Notes（变更摘要 / 破坏性说明 / 迁移步骤）。
4. **受控合并与打标**：按 `.agents/skills/git-delivery/SKILL.md` 执行合并与语义化 Tag，禁止对受保护主干强推（`--force`）。
5. **发布后观察与回滚守则**：核查健康检查接口、错误率与核心链路日志；出现 P0 异常优先执行回滚止血，再离线排查根因并补 `dev-gate retro`。

## 发布演练（可选，高风险版本建议做）

- **迁移演练**：用与生产同版本的数据库客户端（或直接进容器）在独立 scratch 库回放全部迁移并校验行数/约束；不要用本机版本不匹配的客户端直接连接。
- **备份恢复演练**：只还原到 scratch 库，绝不覆盖现有库；恢复后抽查关键表与关联约束，演练完清理 scratch 资源。
- **限流/降级演练**：用低阈值实例（环境变量覆盖）验证 429 与错误信封；演练前清理共享限流计数键，避免影响正常实例；注意环境变量文件通常不覆盖已存在的进程环境变量。
- **演练产物**：脚本或命令入口必须进仓库（如 `release:*` 脚本），并把演练结果与遗留风险写进 Release Notes。

## 强制约束

- 禁止手改生成物（见 `.agents/project/conventions.md`）。
- 包含数据库迁移、权限调整或计费/支付变动的版本必须标注 **High Risk** 并附人工验证清单。
- 收尾输出标准交付五项（Summary / Changed Files / Risks & Compatibility / Tests & Validation / Human Review Focus）。
