# enhancements/ — 可选增强层

> 在 shared + flavor 之上，按需叠加的重型能力包。**单项目建议不装**，命中「适用」时才启用。
> 增强包源自源项目的重度场景 skill，已去项目特定化，保留方法论骨架 + 占位。
> 4 个治理型增强共用常驻入口 `enhancement-governance`，启用时只把对应 `references/<topic>.md` 物化到项目，避免每个增强各占一个 Skill 描述。

## 可一键安装

| 包 | 适用 | 不适用 |
|----|------|--------|
| [multi-project-config](./multi-project-config/) | 单仓库多品牌 / 多租户 / 多项目构建 | 单项目（徒增复杂度） |
| [i18n](./i18n/) | 多语言 / 国际化产品（Web / Admin / 跨端文案治理 + Hook 检查） | 单语言内部系统 / 纯后端服务 |
| [theme](./theme/) | 浅色/深色双主题或多主题换肤产品（语义 Token + 防硬编码散色 Hook） | 固定单主题项目 / 纯后端服务 |
| [seo](./seo/) | 公网 Web / SaaS 落地页（metadataBase / OG / robots / sitemap / 后台 noindex） | 纯内网系统 / 纯后端服务 |
| [ai-safety](./ai-safety/) | 大模型 / RAG / Agent 应用（Prompt 防注入 / Token 预算 / 结构化校验 / 日志脱敏） | 不调用 LLM 的传统 CRUD 项目 |

```bash
node init-template.mjs /path/to/project --enhancement=multi-project-config --yes
node init-template.mjs /path/to/project --enhancement=i18n --yes
node init-template.mjs /path/to/project --enhancement=i18n,theme,seo,ai-safety --yes
```

## 历史参考（已归档）

`schema-rendering`、`theme-color-system`、`monitoring` 三包源项目特性强、通用化难度高，已移出 init，保留在 Git 标签 `archive/v1-legacy` 中供参考，不再随模板分发安装。
