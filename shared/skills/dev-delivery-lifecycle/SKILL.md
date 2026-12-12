---
name: dev-delivery-lifecycle
metadata:
  freedom: "medium"
description: "需求交付全流程编排（需求→检查→拆分→编码→验证→交付 6 阶段）。通用版不绑定 Jira；Jira 一条龙已归档到 docs/archive/jira/。触发：需求交付、完整交付、需求到代码、原型转任务。"
---

# 交付生命周期（通用 6 阶段）

> 旧 Jira 专用版（含原型抓取、Jira 建单、工时与提测脚本）已归档到 `docs/archive/jira/delivery-lifecycle/`。
> 本入口保持技术栈与工具中性，只负责阶段编排与门禁衔接。

## 阶段与路由

| 阶段 | 目标 | 使用入口 | 产出 |
| --- | --- | --- | --- |
| 1 需求获取 | 明确问题、用户与边界 | `dev-product-discovery` / `dev-requirement-breakdown` | 需求摘要、范围与验收标准 |
| 2 需求检查 | 查漏、评估业务风险 | 人工 + `dev-pre-development-review` | 风险清单、待确认项 |
| 3 任务拆分 | 拆成可交付的小任务 | `dev-requirement-breakdown` | 任务列表、依赖、预估 |
| 4 编码实现 | 按任务落地 | `dev-development`（可叠加 `dev-ponytail`） | 代码、单测、自测记录 |
| 5 质量验证 | 证明可提测 | `dev-code-review` → `dev-pre-test-check` → `dev-test impact` / `dev-test verify` | CRITICAL 清零、Go/Hold 判定、回归清单 |
| 6 交付准备 | 可上线、可回滚 | `dev-release` → `dev-post-development-retrospective` | 发布说明、回滚方案、复盘 |

## 编排纪律

1. **阶段不可倒置**：没有验收标准不进拆分；没有自测不进提测；没有 Go 判定不发布。
2. **每阶段有显式产出**：口头确认不算，产出落入 `.agents/plans/active/` 或项目文档。
3. **高风险提前标记**：认证、支付、数据迁移、全局请求层在阶段 1 就标记，阶段 5 必须叠加安全与测试复核。
4. **工具可替换**：Jira、原型工具、任务系统都只是输入输出适配层，不进入通用流程正文。
