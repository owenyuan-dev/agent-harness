# 14 · 环境配置与联调指南

> 优先级：P1  
> 目标：统一多环境/代理/静态服务/各端真机调试入口，让新人快速进入开发；校准 env 相关文档偏差。

---

## 1. 配置体系总览

本项目两套配置协作：

| 层 | 位置 | 作用 |
|----|------|------|
| 通用环境 | `env/.env` / `.env.development` / `.env.test` / `.env.production` | 所有项目共用的环境变量 |
| 项目配置 | `config/projects/*.ts`（<PROJECT_A>/<PROJECT_A>） | 按租户定制：API/主题/包名/微信 AppId 等 |
| 自动生成 | `env/.env.project` | 交互选择后缓存，**勿手改** |

优先级：`UNI_CUSTOM_SCRIPT` > `VITE_APP_THEME` > `.env.project` > 默认 saas（详见源项目「10 SaaS 配置」文档）。

> ⚠️ **文档校准**：`env/.env` 内注释「项目配置迁移至 `config/projects/*.json`」「使用 `pnpm project`」均为**过时注释**，实际为 `config/projects/*.ts`、命令 `pnpm dev:project`。根 `AGENTS.md` 引用的 `env/README.md` **实际不存在**，以本篇为准。

---

## 2. 多环境切换

三套环境：development（默认）/ test / production。

```bash
# H5
pnpm dev:saas           # saas 开发（默认 dev）
pnpm dev:h5:test        # 通用 H5 测试环境
pnpm build:saas         # saas 生产构建

# 微信小程序
pnpm dev:saas:mp        # 开发
pnpm dev:mp:test        # 通用微信小程序测试环境
pnpm build:saas:mp      # saas 生产构建

# App
pnpm dev:saas:app       # 开发
```

环境差异由 `--mode test|production` 控制，对应 `env/.env.test` / `.env.production` 覆盖 `.env`。

> 生产构建务必使用 `build:*` 或明确带 `--mode production` 的命令，不要用默认 dev 构建发版。当前租户快捷命令以 `dev:saas` / `build:saas`、`dev:<PROJECT_A>` / `build:<PROJECT_A>` 为准。

---

## 3. H5 本地代理

H5 开发联调后端跨域，用 Vite 代理：

| 变量 | 作用 | 默认 |
|------|------|------|
| `VITE_APP_PROXY_ENABLE` | 是否开启代理 | `false` |
| `VITE_APP_PROXY_PREFIX` | 代理前缀 | `/fg-api` |

开启后：H5 `baseURL` 置空，请求拦截器拼接前缀走 Vite devServer 代理（见 [06 §1.5](./06-http-and-store.md)）。代理目标在 `vite.config.ts` 配置。

> 仅 H5 开发用；小程序/App 不需要代理，走真实域名。

---

## 4. 本地静态资源服务

静态图片默认走远程前缀，本地开发可用 static-server 提供占位/本地资源：

```bash
pnpm serve:static   # 启动本地静态服务（端口见 config/projects）
pnpm kill:static    # 停止
```

> 对应 `scripts/static-server.ts`。资源路径前缀 `VITE_HTTP_URL_PREFIX` / `VITE_STATIC_IMAGE_V2_PREFIX`。

---

## 5. 各端真机调试

### 5.1 H5

```bash
pnpm dev:saas
```

浏览器访问 `http://localhost:9000`（`VITE_APP_PORT`）。用 Chrome DevTools 移动端模拟。

### 5.2 微信小程序

```bash
pnpm dev:saas:mp
```

产物在 `dist/dev/mp-weixin`，用**微信开发者工具**打开。真机预览需登录 + 扫码。

注意：

- 接口域名必须在微信公众平台配置 request 合法域名。
- 真机调试开启「不校验域名」仅限开发包。

### 5.3 支付宝/抖音

```bash
pnpm dev:mp-alipay
pnpm dev:mp-toutiao
```

分别用支付宝/抖音开发者工具打开产物。这两端覆盖薄弱，调试时重点排查适配（见 [11 §6.1](./11-multi-platform-diff-matrix.md)）。

### 5.4 App（Android/iOS）

```bash
pnpm dev:saas:app
```

- 标准 HBuilderX：连接真机/模拟器运行。
- CLI：产物在 `dist/dev/app`，配合 HBuilderX 离线打包或云打包。
- App 端会先执行 `generate:app-config`（Info.plist / androidPrivacy.json）。

### 5.5 鸿蒙

```bash
pnpm dev:app-harmony
```

产物配合 DevEco Studio 打包。租户化鸿蒙构建当前有 `build:saas:harmony` 配置生成命令，完整发版流程需按项目脚本和 HBuilderX/DevEco Studio 配合执行。鸿蒙配置由 HBuilderX 维护，`manifest.config.ts` 有 `readExistingHarmonyConfig()` 防 CLI 覆盖（见源项目「10 SaaS 配置」）。

---

## 6. 接口联调要点

| 项 | 说明 |
|----|------|
| 域名 | `VITE_SERVER_BASEURL`；小程序需后台配合法域名 |
| Token | 单 token，实时判断过期（见 [06 §1.3](./06-http-and-store.md)） |
| 鉴权调试 | 公开接口用 `meta: { ignoreAuth: true }` |
| 错误 | `meta: { toast: false }` 自行处理；默认自动 toast |
| App 请求头 | 自动注入 platform/version |

---

## 7. 常见问题

| 问题 | 排查 |
|------|------|
| H5 接口跨域 | 开启 `VITE_APP_PROXY_ENABLE`，检查代理前缀 |
| 小程序真机接口失败 | 检查合法域名配置、是否用 https |
| 切换项目不生效 | 删除 `env/.env.project` 重新 `dev:project` |
| App 端白屏 | 检查 `generate:app-config` 是否执行、原生插件资源 |
| 鸿蒙配置丢失 | 勿用 CLI 直接覆盖，用 HBuilderX 维护 |

---

## 8. 红线

- 不手改 `env/.env.project`、`src/pages.json`、`src/manifest.json`。
- 不用默认 dev 构建发生产（必须 `:prod`）。
- 不在小程序真机调试遗留「不校验域名」到提审包。
- 不在 H5 代理配置里硬编码后端地址，走环境变量。
- 不忽视 `env/.env` 过时注释，以本篇与代码为准。
