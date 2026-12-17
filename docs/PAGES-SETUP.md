# GitHub Pages 设置指南

> 仓库：`owenyuan-dev/agent-harness`。Pages 必须由仓库管理员启用；GitHub Actions 的 `GITHUB_TOKEN` 无权创建 Pages 站点。

**状态：已于 2026-12-17 启用并验证。**

## 1. 启用 Pages

1. 打开仓库 **Settings → Pages**。
2. 在 **Build and deployment → Source** 选择 **GitHub Actions**。
3. 不需要选择分支或目录；站点内容由 `.github/workflows/pages.yml` 上传 `docs/` 目录。

## 2. 设置部署开关

1. 打开 **Settings → Secrets and variables → Actions**。
2. 切换到 **Variables** 标签页。
3. 点击 **New repository variable**：
   - Name：`ENABLE_PAGES`
   - Value：`true`

`pages.yml` 使用该变量做保护：未启用 Pages 时 job 直接跳过，避免每次 push 产生失败构建。

## 3. 触发首次部署

两种方式任选：

- 推送任意 `docs/**` 改动到 `main`；
- 或在 **Actions → Pages → Run workflow** 手动运行。

## 4. 验证

部署完成后访问：

- 首页：`https://harness.owenyuan.dev/`
- 文档导航：`https://harness.owenyuan.dev/docs.html`
- Skill Catalog：`https://harness.owenyuan.dev/catalog.html`
- 搜索：`https://harness.owenyuan.dev/search.html`

首次部署通常需要 1–2 分钟；若刚启用 Pages，可等待几分钟再刷新。

## 5. 常见问题

| 现象 | 原因 | 处理 |
| :--- | :--- | :--- |
| `Resource not accessible by integration` | Pages 未启用，或 workflow 无管理员权限 | 按第 1 步手工启用 Pages |
| Pages job 一直 skipped | 没有设置 `ENABLE_PAGES=true` | 按第 2 步添加仓库变量 |
| 404 | 首次部署未完成，或 Source 不是 GitHub Actions | 检查 Actions 运行结果与 Pages Source |
| 旧页面未更新 | CDN 缓存 | 等待 1–2 分钟或强制刷新 |

## 6. 启用 AI 文档助手（可选）

`docs/*.html` 末尾已加载 `assets/huida-widget.js`。部署 Huida 后：

1. 将 `data-widget-key="REPLACE_WITH_WIDGET_KEY"` 替换为 Huida 的公开 Widget Key。
2. 确认 `data-api-base` 指向 `https://kb.owenyuan.dev/rag-api/api/v1`。
3. 在 Huida 仓库运行文档同步脚本完成入库，并把 KB ID 写入 `PUBLIC_WIDGET_KB_IDS`。
4. 确认 Huida 的 `CORS_ORIGINS` 包含 `https://harness.owenyuan.dev`。

挂件提供浮动客服入口、AI 问答引用与“联系我们”表单；未配置 Key 时脚本会跳过加载，不影响现有静态搜索。

## 可选：管理员用 CLI 配置

拥有仓库管理员权限且已登录 `gh` 时，可以：

```bash
gh api --method POST /repos/owenyuan-dev/agent-harness/pages -f build_type=workflow
gh variable set ENABLE_PAGES --body true -R owenyuan-dev/agent-harness
```

普通 `GITHUB_TOKEN` 不具备创建 Pages 站点的权限，因此不能只靠 workflow 自动完成这一步。
