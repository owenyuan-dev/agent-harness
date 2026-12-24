---
name: dev-review
description: "统一代码审查工作流：self 模式用于编码完成后自审清零高危问题；pr 模式用于 PR/MR 独立审查与合并准入。覆盖安全、正确性、并发、性能、可维护性与测试六维。触发词：代码审查、自审、review、PR 审查、合并检查。"
metadata:
  applicable_flavors: "all"
---

# Review（代码自审与 PR 独立审查）

> 反自评偏差：重要改动或 PR 审查必须通过只读 `diff-reviewer` 子代理在独立上下文中审计，避免“自己夸自己写得好”。

## 模式路由

| 模式 | 使用场景 | 范围 | 推荐委派级别 |
| :--- | :--- | :--- | :--- |
| `self` | 编码收尾强制自审 | `git diff`（工作区 + 暂存区未提交改动） | Tier 1（`diff-reviewer`）；高风险升 Tier 2 |
| `pr` | 合并前 PR / 分支审查 | `git diff <base>...HEAD` + 提交历史 + 关联规格 | **Tier 2 跨模型/跨会话盲审** |

### 盲审与子代理委派契约

- **严格盲审**：委派审查员时**只提供**「变更目标与 Spec/AC + `git diff` 范围 + `.agents/project/conventions.md`」，**严禁传入开发过程聊天记录或实现者自辩**。
- **只读与后端选择**：审查员全程 `read-only`、禁止递归派发；跨模型盲审按 `.agents/project/agent-routing.md` 通过 `dev-orchestrate`（Tier 2，支持 Orca 或无头 CLI）执行；无外部 Agent 时降级为宿主原生 `diff-reviewer` 或提示人工新开干净会话审查。
- **结论纪律**：只把 **diff 引入的问题** 计入本次准入，历史遗留标 `[pre-existing]`；审查报告要声明覆盖范围与未审文件。

## 六维审计清单

1. **Security & High Risk**：鉴权与资源归属防越权（IDOR）、注入/SSRF、安全响应头与认证防爆破限流、生产关闭未鉴权 API 文档、密钥与日志脱敏、支付/配额/Webhook 幂等；涉及后台时加查权限配置是否 fail-closed、管理端身份是否与普通用户隔离、多应用命名空间（Cookie / 存储 / 缓存键前缀）是否隔离；若项目启用了 `ai-safety` 增强，加查 Prompt 边界隔离、Token 预算与结构化输出 Zod 校验。
2. **Correctness & Edge Cases**：空值、边界条件、并发竞态、错误分支是否静默吞错、状态机一致性。
3. **Contract & Compatibility**：前后端契约一致、数据库迁移向后兼容（Expand-Contract）、无手改生成物。
4. **Performance & Resilience**：N+1 查询、主线程阻塞、外部调用超时预算、有界队列与资源对称清理。
5. **Maintainability**：单函数复杂度与嵌套、命名清晰、无过度抽象或隐式全局污染；文档与命令 / 路径 / 基线数字是否随代码同步（生成物不得手改，改后需有文档一致性门禁证据）；若项目启用了 `i18n` / `theme` / `seo` 增强开关，分别核查 UI 可见文案是否外置至词典、色值是否全部消费语义 Token、公网页面元数据与 `robots`/`sitemap` 是否完备（违者记 `[MAJOR]`）。
6. **Tests & Verification**：四象限覆盖（正常/边界/越权异常/幂等）、无虚报结果、无删弱断言。

## 问题分级与准入标准

- **`[CRITICAL]`**：安全漏洞、数据损坏、严重功能错误、越权/丢账 → **阻断合并，必须清零**。
- **`[MAJOR]`**：明显性能瓶颈、缺关键边界测试、契约漂移、高维护风险 → **原则上修复后合并**。
- **`[MINOR]`**：可读性、局部命名或轻量优化建议 → 可记录后续跟进。

## 输出格式

- 每条问题必须包含：`[级别] 文件:行号 — 问题事实 → 根因/风险 → 具体修改建议`。
- 给出明确结论：**Approve / Request Changes**，并列出需要人工重点复核的 **High Risk** 项。
