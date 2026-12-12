# `ai-template` 核心工程思维与产品调研体系深度审计与升级报告（2026）

> **审计视角**：剥离具体语言与框架语法，纯粹从 **全栈系统思维、高级/资深工程师思维、测试思维、可维护性、可读性、高性能、高交互工艺、高 UI 品味、高稳定性与产品调研分析** 十大维度，对标 2025–2026 业界标杆开源项目与一线工程博客。

---

## 一、 业界标杆对标地图（值得持续吸收的开源与工程源）

| 领域 | 标杆开源 / 方法论 / 博客 | 核心精髓（已提炼吸收点） |
| :--- | :--- | :--- |
| **AI 工程底座（Harness Engineering）** | Martin Fowler Harness Engineering、`AGENTS.md` 标准、**Superpowers** | `Agent = Model + Harness`（Guides 前馈约束 + Sensors 确定性反馈 + Isolation 隔离）；AI 反复犯错时**绝不拉长 Prompt**，而是沉淀成 Lint 规则、结构测试或门禁脚本 |
| **规格驱动与前期规划（SDD）** | **BMAD-Method**、**GitHub Spec Kit**、Matt Pocock `grilling` | 复杂项目先走 Brief → PR/FAQ → Spec → Plan → Tasks → Implement，严防“代码变成意外规格”；先逐题盘问消除歧义再动键盘 |
| **产品分析与商业调研** | **Amazon PR/FAQ**、**Teresa Torres OST（机会解决方案树）**、**Basecamp Shape Up**、**JTBD**、**AI SaaS Unit Economics** | 独立/全栈工程师最大风险不是做不出来，而是做出没人付钱的东西：先写新闻稿与 1–2 星竞品差评矿场，再用“固定时间预算（Appetite）砍范围”与 Token 单位毛利测算守住商业闭环 |
| **高级工程师可读与可维护性** | Staff Engineer 工程清单、Google Engineering Practices | 认知负荷管理（圈复杂度 ≤ 4、卫语句早返回、按特性目录内聚 Colocation、注释只写 Why 不写 What、纯领域逻辑与 IO 副作用隔离、Expand-Contract 不停机演进） |
| **系统高稳定与可观测性** | Stripe / AWS Builders' Library / Google SRE 容错实践 | 超时预算、指数退避+抖动（Jitter）、熔断降级、写接口与 Webhook 强制幂等键、优雅停机、结构化日志+TraceID+指标三支柱、背压与有界并发 |
| **交互工艺与 UI 品味** | **Vercel Web Design Guidelines**、**Emil Kowalski Skills**、**Rauno Freiberg Craft**、Linear Design、`taste-skill` + `impeccable` | 静态防“模板脸”（三拨盘/四模式）+ 动态微交互工艺（同心圆角、≥44px 有效热区、异步四态状态机、动效目的四问与 Ease-Out/Ease-In-Out 曲线、键盘可达性与超长文本防御布局） |
| **自动化测试思维** | Google Testing Blog、Contract-First + Testing Trophy | 快慢分层（L1 单元 / L2 进程内 API 集成 / L3 少量关键链路 E2E / L4 浏览器 MCP 交互验收）、四象限覆盖（正常/边界/越权异常/幂等）、三层凭证与测试记忆分离 |

---

## 二、 `ai-template` 十大核心思维逐项体检（升级前后对比）

| # | 思维维度 | 原有覆盖评估 | 暴露的核心短板 | 本次补齐动作 |
| :-: | :--- | :---: | :--- | :--- |
| 1 | **产品分析与市场调研** | ⭐⭐ (1/5) | 仅从“已有 PRD”开始（偏大厂接单执行），**完全缺乏** 0→1 需求验证、竞品拆解、商业定价与 AI 成本毛利测算 | ✅ 新增 `product-skill/references/product-discovery-skill/product-discovery-skill.md` + `/dev-product-discovery` + `product-researcher` 子代理 |
| 2 | **系统高稳定与可观测** | ⭐⭐ (2/5) | 分散在安全/发布文档里，缺跨语言的超时预算、退避抖动、熔断降级、幂等键、优雅停机、背压与可观测三支柱真源 | ✅ 新增 `stability-skill/references/resilience-observability-skill/resilience-observability-skill.md` |
| 3 | **全栈高性能思维** | ⭐⭐ (2/5) | 原 `stability-skill/references/performance-skill/performance-skill.md` 严重停留在旧前端/小程序语境（残留主包瘦身/旧库名），缺后端慢 SQL/N+1/多级缓存/深分页/AI 首字延迟 TTFT | ✅ 重写升级 `stability-skill/references/performance-skill/performance-skill.md` 为全栈性能工程真源 |
| 4 | **好交互（Interaction Craft）** | ⭐⭐⭐ (3/5) | `design-skill/references/design-taste-skill/design-taste-skill.md` 解决了视觉不丑，但缺同心圆角、大热区、异步四态机、乐观更新、动效曲线与无障碍键盘流 | ✅ 新增 `design-skill/references/interaction-craft-skill/interaction-craft-skill.md` 与 `design-taste` 互补 |
| 5 | **好 UI 品味（Visual Taste）** | ⭐⭐⭐⭐⭐ (4.5/5) | 已有 `design-taste` + `design-analysis` + `ui-redesign` + `ui-verification`，体系成熟 | 保持优势，与 `design-skill` 联动 |
| 6 | **好阅读、好维护与封装复用** | ⭐⭐⭐⭐ (4/5) | `engineering-philosophy` 缺量化认知负荷红线；`engineering-skill` 偏旧版 Vue 模板，缺跨前后端组件组合、深模块方法封装与业务反哺模板剥离红线 | ✅ 升级 `engineering-skill/references/engineering-philosophy-skill/engineering-philosophy-skill.md` + `engineering-skill/references/codebase-design-skill/codebase-design-skill.md`（`all`），新增 `engineering-skill/references/reusable-abstraction-skill/reusable-abstraction-skill.md` |
| 7 | **全栈系统与契约思维** | ⭐⭐⭐⭐ (4/5) | 垂直切片、契约优先、架构体检、领域建模已齐备 | 与 `resilience` + `performance` + `product-discovery` 闭环贯通 |
| 8 | **测试与质量验证思维** | ⭐⭐⭐⭐⭐ (4.5/5) | 上一轮已升级 L1–L4 测试金字塔、`testing-skill`、`/dev-qa-verify`、`qa-verifier` 与三层测试账号记忆 | 持续配合 `Superpowers` 式 Red-Green-Refactor 纪律执行 |

---

## 三、 本次沉淀的核心原则（跨语言永恒受用）

1. **先验证“该不该做”，再设计“怎么做”，最后才写代码**：产品发现（PR/FAQ + 竞品差评 + Appetite + AI 单位毛利）前置在 `dev-development` 之前，防止高效写出没人要的功能。
2. **用确定性门禁替代口头嘱咐**：把“好阅读、好维护、好稳定、好测试”拆成可检查的红线清单与自动传感器（Lint / Typecheck / Contract / In-Process API Tests / Console & Network QA Gate）。
3. **前端工艺与后端韧性同等重要**：用户第一眼看到的是 UI 品味与微交互流畅度，留下来靠的是不丢数据、不卡死、不断链、可预测的系统稳定性。
