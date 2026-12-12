# SaaS Config Skill

## 1. Skill 目标

本 Skill 用于规范 AI 处理多项目 / 多租户配置、主题、API、包名、AppID、构建命令和新增租户流程。

关联文档：

- 本包 README.md（模式选型 A/B）
- `.agents/docs-guide/14-env-and-debug.md`（uni flavor 安装时）
- `.agents/skills/core/tooling-skill/references/env-debug-skill/env-debug-skill.md`
- `.agents/skills/core/release-skill/SKILL.md`

## 2. 适用场景

- 新增租户 / 项目。
- 修改 `config/projects/*.ts`。
- 修改主题色、API 地址、静态资源前缀。
- 修改微信 AppID、uni AppID、包名。
- 增加 dev/build 快捷命令。
- 排查租户配置不生效。
- 多项目发布检查。

### 不适用

- API 域名封装与请求层 → `api-skill/SKILL.md`
- 环境联调与启动失败排查 → `tooling-skill/references/env-debug-skill/env-debug-skill.md`
- 发布流程与发布检查 → `release-skill/SKILL.md`

## 3. 实施模式选型

| 模式 | 适用 | 机制 |
|------|------|------|
| A. env 双维度矩阵 | Web 后台 / 同构产物多品牌 | `env/` 目录多 env 文件 + vite `loadEnv`；构建命令矩阵 `{dev|build}[:<project>][:<env>][:<platform>]` |
| B. config/projects 目录化 | 多端 App / 差异重 | `config/projects/<name>/` 目录化 + configCache 编译期守卫 + 命令 codegen |

### 模式 A：env 双维度矩阵（admin 后台典型）

以「平台维度 × 项目维度」双变量为例（如 `VITE_PLATFORM_TYPE=admin|tenant` × `VITE_PROJECT=saas|brandA`）：

1. **env 目录**：`env/.env`（公共）+ `.env.<project>`（项目差异：API 域名 / 显示名 / 主题）+ `.env.<project>.<env>`（环境差异）。
2. **vite 读取**：`envDir: 'env'` + `loadEnv(mode, 'env')`；`VITE_PROJECT` 决定加载哪组文件。
3. **命令矩阵**（scripts 直排，组合多时脚本生成）：
   ```jsonc
   // 维度全组合：dev / dev:<env> / dev:<project> / build:<platform>[:<env>][:<project>]
   "dev": "vite --mode test",                       // 平台默认（admin）
   "dev:tenant": "vite --mode test -- --platform tenant",
   "dev:<project>": "vite --mode <project>",
   "build:tenant:test": "vue-tsc --noEmit && vite build --mode <project> -- --platform tenant"
   ```
   > 命令行参数注入平台维度（`process.argv` / `--` 透传），env 文件承载项目维度，避免 env 文件组合爆炸。
4. **运行时分叉**：平台维度用工具函数（示例 `isTenantMode()`）分叉登录入口 / 权限接口 / 路由地图；数据隔离靠业务 ID 贯穿 DTO（示例 `tenantId`），非请求头注入。
5. **事实沉淀**：命令矩阵（平台 × 项目 × 环境）写入 `.agents/project/release-standard.md`，作为发布检查依据。

模式 A 红线：平台 / 项目差异只在 env 文件与工具函数层分叉，**业务代码不写项目 / 平台 if 分支**。

## 4. 当前机制（模式 B，多端 App 典型）

本项目是：

```text
单仓库 + 多项目构建
```

不是：

```text
运行时动态租户
```

配置链路：

```text
UNI_CUSTOM_SCRIPT
  → resolveCurrentProject()
  → loadProjectConfig()
  → config/projects/{name}/index.ts   # 目录化（index.ts 聚合 + app.ts App 原生 + assets/ 图标 + schemas/ 页面 schema）
  → vite 注入
  → manifest.config.ts / pages.config.ts
```

优先级：

```text
UNI_CUSTOM_SCRIPT > VITE_APP_THEME > env/.env.project > 默认 saas
```

## 5. 可定制内容

- 项目标识和显示名。
- API 地址。
- 静态资源前缀。
- 微信 AppID。
- uni AppID。
- 主题色和首页配色。
- 支付通道配置（`<PAYMENT_PROVIDER>`，若有）。
- 埋点 endpoint。
- Android 包名。
- iOS Bundle / 权限。
- 鸿蒙签名。
- App 版本。
- 本地静态服务端口。

## 6. 新增项目步骤（模式 B，7 步）

1. 复制 `config/projects/<PROJECT_A>/` 目录到 `config/projects/{name}/`（目录化：`index.ts` 聚合 + `app.ts` App 原生 + `assets/` 图标 + `schemas/` 页面 schema）。
2. 修改 `index.ts` 的 `ProjectConfig` 字段（环境/主题/静态服务器/分包）与 `app.ts`（SDK/图标/权限）。
3. 在 `config/index.ts` 的 `configCache: Record<ProjectName, ProjectConfig>` 注册（编译期守卫，缺/多 key 编译报错）+ `types.ts` 的 `ProjectName` 联合加新名。
4. 在 `package.json` 增加 `dev:{name}`、`dev:{name}:mp`、`dev:{name}:app`。
5. 增加 `build:{name}`、`build:{name}:mp`、`build:{name}:app`。
6. App 准备图标和平台配置。
7. 分别验证 H5、小程序、App。

## 7. 能力边界

当前不支持：

- 运行时切租户。
- 运行时换主题。
- 动态注册页面 / 分包。
- 完整功能开关。
- 统一 RBAC 权限组件。

AI 不应设计依赖这些能力的方案，除非明确作为未来演进。

## 8. 输出格式

```md
## SaaS Scope

## Config Files

## Project Name

## Environment Impact

## Build Commands

## Platform Validation

## Risks

## Human Review Focus
```

## 9. Review Checklist

```text
[ ] 是否修改 config/projects/*.ts
[ ] 是否同步 config/index.ts
[ ] 是否同步 package.json 命令
[ ] 是否误改 env/.env.project
[ ] 是否硬编码租户名
[ ] 是否影响 AppID / 包名 / 支付 / 埋点
[ ] 是否验证 H5 / 小程序 / App
```

## 10. 禁止事项

- 禁止在业务代码里写租户 if 分支。
- 禁止手改 `env/.env.project`。
- 禁止假设可运行时切租户。
- 禁止新增租户只改配置文件但不注册命令。
- 禁止生产配置无人工 Review。

