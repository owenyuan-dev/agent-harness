# 可选：AskSlot 文档站 AI 问答与知识库同步

`site/` VitePress 文档站默认不硬编码任何线上部署地址或密钥；按需通过构建期环境变量挂载 **AskSlot `<askslot-widget>`** 浮窗，并由脚本将本仓 Markdown 文档与 38 个 Skill 增量同步至 AskSlot 知识库。

## 1. 构建期启用文档站挂件

在 `site/` 构建时注入以下环境变量（留空则静默不加载外部脚本）：

```bash
cd site
VITE_ASKSLOT_BASE_URL=https://askslot.owenyuan.dev \
VITE_ASKSLOT_APP=ai-template-docs \
VITE_ASKSLOT_WIDGET_KEY=<PUBLIC_WIDGET_KEY> \
npm run docs:build
```

- `VITE_ASKSLOT_WIDGET_KEY` 仅使用公开 Widget Key，禁止填入管理员密钥或私有 Token。
- AskSlot `ai-template-docs` 应用需将 `https://harness.owenyuan.dev` 加入 `allowedOrigins`，并开启 `uiConfig.showSources = true` 使引用角标直达站内 `#heading` 锚点。

## 2. 生成文档知识库清单并增量同步至 AskSlot

```bash
# 1) 生成高信噪比文档 + 38 Skill 摘要清单（排除历史 CHANGELOG / ROADMAP 噪音）
node shared/scripts/gen-docs-manifest.mjs \
  --site-base https://harness.owenyuan.dev \
  --out /tmp/ai-template-kb-manifest.json

# 2) 使用 AskSlot 通用同步 CLI 增量 Upsert 并清理废弃文档
node /path/to/askslot/scripts/sync-kb.mjs \
  --base-url https://askslot.owenyuan.dev \
  --kb-id <KB_ID> \
  --manifest /tmp/ai-template-kb-manifest.json \
  --email <ADMIN_EMAIL> --password <ADMIN_PASSWORD> \
  --prune
```
