---
name: enhancement-governance
description: "可选增强治理统一入口：仅在项目启用 i18n / theme / seo / ai-safety 时读取对应 references，覆盖多语言零硬编码与词典对称、语义主题 Token 与明暗模式、SEO 元数据与爬虫边界、AI Prompt 注入防护与 Token 成本预算。触发词：i18n、多语言、国际化、词典、硬编码文案、主题、暗黑模式、深色模式、Design Token、换肤、SEO、OpenGraph、sitemap、robots、AI 安全、Prompt 注入、RAG 安全、Token 预算、成本控制、结构化输出。"
metadata:
  applicable_flavors: "all"
---

# Enhancement Governance（可选增强治理统一入口）

> 仅当 `.agents/stack-profile.json` 的 `enhancements` 启用下列项时生效。**只加载已启用项对应的 `references/`，禁止全量读取。**

## 1. 按需路由

| 增强 | 启用条件 | 按需读取 | 核心约束 |
| :--- | :--- | :--- | :--- |
| `i18n` | `enhancements` 含 `i18n` 且 `i18n.enabled !== false` | `references/i18n.md` | 可见文案零硬编码、参数化插值、词典键对称、双语零溢出 |
| `theme` | `enhancements` 含 `theme` 且 `theme.enabled !== false` | `references/theme.md` | 语义 Token 单一真源、禁止散色、首屏防闪烁、明暗对比度验收 |
| `seo` | `enhancements` 含 `seo` | `references/seo.md` | 根 metadata、OG/Twitter、robots/sitemap、后台 noindex |
| `ai-safety` | `enhancements` 含 `ai-safety` | `references/ai-safety.md` | Prompt 边界隔离、结构化输出校验、Token 预算与断连止损、日志脱敏 |

未启用或显式 `enabled: false` 的增强：不加载对应 reference，也不套用其规则。

## 2. 跨增强叠加原则

1. **先读项目事实**：读取 `.agents/stack-profile.json` 与 `.agents/project/conventions.md`，确认实际启用项与项目既有约定。
2. **按任务取最小集**：一次只读任务涉及的 1–2 个 reference；不要因为启用多个增强就全量加载。
3. **组合场景同时验收**：
   - `i18n` + `theme`：文案与颜色都走语义层，窄屏双语与明暗双模式一起验证。
   - `seo` + `i18n`：同步 `<html lang>`、页面标题/描述与公开页 canonical。
   - `ai-safety` + 其他：AI 生成内容仍受 theme/i18n 约束，不可信内容不得进入系统指令，日志不得泄露 Prompt 或密钥。
4. **冲突优先级**：安全与权限红线 > 可访问性/对比度 > 布局稳定与零溢出 > 视觉装饰。

## 3. 交付门禁

- [ ] 是否只读取了当前项目已启用增强的 references？
- [ ] 是否在交付说明中列出实际启用的增强与已执行的验证？
- [ ] 是否避免把某个增强项目的规则扩散到未启用项目？
