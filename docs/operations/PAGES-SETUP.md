# 文档站部署指南（VitePress + 静态托管）

> 仓库：`owenyuan-dev/agent-harness`  
> 文档站入口：`site/`（独立 VitePress 双语静态站，不污染根仓零运行时依赖）  
> 线上地址：`https://harness.owenyuan.dev/`

> `site/src/` 与 `site/.vitepress/dist/` 均为生成目录（已 gitignore）；请修改根目录 Markdown 或 `site/scripts/sync-src.mjs`，不要直接编辑 `site/src/`。

## 1. 本地预览与构建

```bash
cd site
npm install
npm run docs:dev      # 本地实时预览
npm run docs:build    # 构建纯静态产物至 site/.vitepress/dist
```

## 2. 启用 AskSlot 文档问答挂件（可选）

文档站源码默认不硬编码任何线上密钥或部署地址；构建时通过环境变量按需启用：

```bash
VITE_ASKSLOT_BASE_URL=https://askslot.owenyuan.dev \
VITE_ASKSLOT_APP=ai-template-docs \
VITE_ASKSLOT_WIDGET_KEY=<PUBLIC_WIDGET_KEY> \
npm run docs:build
```

详情见 [ASSISTANT.md](./ASSISTANT.md)。

## 3. 部署方式

### 方式 A：自有服务器静态托管（推荐）

将 `site/.vitepress/dist/` 同步至服务器静态目录并由边缘反代（如 Caddy / Nginx）以 `file_server` 托管即可，零额外容器与运行时内存占用。

### 方式 B：GitHub Pages（Actions 构建）

1. 在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
2. 在 **Settings → Secrets and variables → Actions → Variables** 设置 `ENABLE_PAGES=true`（按需配置 `VITE_ASKSLOT_BASE_URL` / `VITE_ASKSLOT_APP` / `VITE_ASKSLOT_WIDGET_KEY`）。
3. 推送文档改动或手动触发 `.github/workflows/pages.yml`（构建 `site/.vitepress/dist` 并发布）。

拥有仓库管理员权限且已登录 `gh` 时，也可以通过 CLI 启用：

```bash
gh api --method POST /repos/owenyuan-dev/agent-harness/pages -f build_type=workflow
gh variable set ENABLE_PAGES --body true -R owenyuan-dev/agent-harness
```
