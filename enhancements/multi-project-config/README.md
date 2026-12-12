# Enhancement: multi-project-config（多项目/多租户构建）

> 单仓库多品牌 / 多租户 / 多项目**构建期切换**配置体系（非运行时动态租户）。
> 多项目内容统一收口在本增强包，flavor 层只保留接入占位（`<PROJECT_NAMES>`），不内置多项目机制。

## 适用 / 不适用

- ✅ 单仓库需产出多个品牌 App / 多租户构建（不同 AppID / 包名 / 主题 / 域名 / 显示名）。
- ✅ 与 uni-app flavor 典型配合（多端多项目）；admin 也可（多品牌后台）。
- ❌ **单项目不要装**（徒增 configCache / ProjectName 联合类型等复杂度）。

## 两种实施模式（按项目形态选一）

| 模式 | 适用 | 机制 | 参考源 |
|------|------|------|--------|
| **A. env 双维度矩阵** | Web 后台 / 同构产物多品牌 | `env/` 目录多 env 文件；vite `loadEnv` 按 `VITE_PROJECT`（+ 可叠加 `VITE_PLATFORM_TYPE` 等第二维度）读配置；构建命令矩阵 `{dev|build}[:<project>][:<env>][:<platform>]` 由 package.json scripts 直排或脚本生成 | 管理后台项目（admin/tenant 平台 × <PROJECT_A>/品牌 项目双维度） |
| **B. config/projects 目录化 + codegen** | 多端 App / 差异重的项目 | `config/projects/<name>/` 目录化配置（`index.ts` 聚合 + `app.ts` App 原生 + `assets/` 图标）；`configCache: Record<ProjectName, ProjectConfig>` 编译期守卫（缺/多 key 编译报错）；命令多时用 `gen:scripts` codegen 生成 `dev:{name}:{platform}` 全组合 | 多端移动项目（uni-app） |

两模式共同红线：**项目差异全部收敛到配置源，禁止业务代码写项目 if 分支**；构建产物正确性靠命令矩阵 + 编译期守卫，不靠人工记忆。

## 能力

- 构建期按 `UNI_CUSTOM_SCRIPT` / 环境变量解析当前项目 → 加载项目配置 → vite 注入 → 影响 manifest / pages / 主题 / API 域名。
- 项目配置目录化（模式 B）：每项目 `{ index.ts, app.ts, assets/ }`。
- 可定制项：项目标识 / 显示名 / API 地址 / 静态资源前缀 / 微信 AppID / uni AppID / 主题色 / Android 包名 / iOS Bundle / App 版本 / 本地静态服务端口。

## skill

- [<multi-project-config>-skill.md](./<multi-project-config>-skill.md) — 多项目配置机制 / 构建期切换 / configCache / 模式 A 实施步骤 / 新增项目步骤（模式 B）。

## 接入 checklist

- [ ] 选模式（A env 矩阵 / B config 目录化）。
- [ ] `<PROJECT_NAMES>` — 项目标识清单（如 `['brandA', 'brandB']`）。
- [ ] 每项目配置：显示名 / API 域名 / 静态资源前缀 / AppID / 包名 / 主题色映射。
- [ ] 构建命令命名规范（`{dev|build}:{project}:{platform}:{env}`），命令多时上 codegen。
- [ ] （模式 B）ProjectName 联合类型 + configCache 注册（见 skill「新增项目 7 步」）。
- [ ] admin 项目：把命令矩阵与双维度事实写入 `.agents/project/release-standard.md`。

## 去项目特定要点

本包从源项目 <multi-project-config> 抽取，已去除：具体项目名（<PROJECT_A>/<PROJECT_B> → `<PROJECT_NAMES>`）、<PAYMENT_PROVIDER>特定配置、具体 endpoint。保留「多项目配置机制 / 构建期切换 / 缓存骨架」通用方法论。

> 注：skill 内仍以 `saas` 作为示例项目标识（SaaS 是通用概念词），接入时替换为你的实际项目名。
