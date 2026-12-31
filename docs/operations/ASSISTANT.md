# 可选：AskSlot 文档站 AI 问答与知识库同步

> 维护者运维文档，不进入公开文档站导航。`site/` VitePress 文档站默认不硬编码线上部署地址或密钥；按需通过构建期环境变量加载 **AskSlot Widget JS SDK**（`AskSlotWidget.mount()`）浮窗，并由脚本将公开文档与 28 个 Skill 增量同步至 AskSlot 知识库。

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

## 2. 生成公开文档知识库清单

清单只包含 `site/scripts/docs-routes.mjs` 中的公开路由与 28 个 Skill；`docs/operations/`、`docs/archive/`、`CHANGELOG`、`ROADMAP`、`GOOD-FIRST-ISSUES` 不进入知识库。

```bash
node shared/scripts/gen-docs-manifest.mjs \
  --site-base https://harness.owenyuan.dev \
  --out /tmp/ai-template-kb-manifest.json
```

预期输出：27 篇公开文档 + 28 个 Skill，共 55 项。

## 3. 校验清单并执行增量同步

先用 `--dry-run` 核对目标、KB ID、条目数量与 canonical URL，再执行同步。认证优先使用环境变量 `ASKSLOT_ADMIN_TOKEN`，或 `ASKSLOT_ADMIN_EMAIL` + `ASKSLOT_ADMIN_PASSWORD`，不要把密码写进命令历史。

```bash
# 1) 只校验，不调用写接口
node /path/to/askslot/scripts/sync-kb.mjs \
  --base-url https://askslot.owenyuan.dev \
  --kb-id <KB_ID> \
  --manifest /tmp/ai-template-kb-manifest.json \
  --prune --dry-run

# 2) 确认 KB 为 Agent Harness Docs 后执行增量 Upsert + 清理废弃文档
ASKSLOT_ADMIN_TOKEN=<ADMIN_TOKEN> \
node /path/to/askslot/scripts/sync-kb.mjs \
  --base-url https://askslot.owenyuan.dev \
  --kb-id <KB_ID> \
  --manifest /tmp/ai-template-kb-manifest.json \
  --prune
```

`--prune` 会删除该 KB 中不在本次 manifest 内的旧文档；执行前必须确认 KB ID 与 dry-run 清单。

## 4. 同步后验证

- 在 AskSlot Admin 中确认 `Agent Harness Docs` 文档数量与 manifest 一致。
- 抽查 `AI-SETUP`、`QUICKSTART`、`PLAYBOOK`、`examples`、`starter` 与 Skill 卡片检索结果。
- 确认回答引用能直达 `https://harness.owenyuan.dev/...` 对应页面锚点。
