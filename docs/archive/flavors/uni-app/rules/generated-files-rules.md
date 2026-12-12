# Generated Files Rules（uni-app）

> uni-app 多端项目生成文件治理。本文件为 uni flavor 版，安装时替换 shared 通用骨架（同名覆盖；admin 场景见 `generated-files-rules-admin.md`）。
> 接入者：§「接入者补充」按项目实际填。

## 禁止手改

以下文件或目录含生成内容，优先通过源配置或脚本刷新：

- `src/pages.json` —— 源头 `pages.config.ts`（示例见 [project/pages.config.ts.example](../project/pages.config.ts.example)）
- `src/manifest.json` —— 源头 `manifest.config.ts`（示例见 [project/manifest.config.ts.example](../project/manifest.config.ts.example)）
- `src/types/` —— OpenAPI 等接口类型生成（改源后重跑生成命令）
- `env/.env.project` —— 项目选择脚本生成（多项目时，勿手改）
- `src/Info.plist` / `src/androidPrivacy.json` —— App 原生预处理脚本生成
- `src/uni_modules/` —— uni-app 插件（升级 / 回滚走插件机制，不手改内部实现）
- `.claude/` / `.codebuddy/` / `.trae/` 下的 dev-* adapter —— `pnpm ai:setup-adapters` 生成

## 正确入口

| 目标 | 应修改 | 不应修改 |
| --- | --- | --- |
| 页面路径、分包、tabBar | `pages.config.ts`、`src/tabbar/config.ts` | `src/pages.json` |
| manifest、App 权限、图标、平台配置 | `manifest.config.ts`（+ `config/projects/*/app.ts` 多项目时） | `src/manifest.json` |
| 接口生成类型 | OpenAPI 来源 + 生成命令 | `src/types/` |
| 当前项目环境 | 项目选择脚本 / `pnpm dev:<project>` | `env/.env.project` |
| App iOS / Android 原生预处理配置 | `config/projects/*`、`config/templates/*`、预处理脚本 | `src/Info.plist`、`src/androidPrivacy.json` |

## 新页面规则

- 先判断主包/分包归属（单一事实源 `config/sub-packages.ts` 或等价物）。
- 页面私有资源放页面目录内。
- 不跨分包引用其他分包私有 `components/`、`hooks/`、`utils/`。
- 新增或迁移页面必须检查跳转、分享、推送、二维码等外部入口。

## 接入者补充（常见模式清单，按实际填）

按需把以下模式加入上方「禁止手改」与「正确入口」表：

- [ ] **registry / schema codegen**：项目若有 `config/registry.autogen.ts`、schema 覆盖页 `src/pages/*/index.<project>.vue` 等 codegen 产物，逐条写明生成命令与单一事实源。
- [ ] **第三方 vendoring**：以源码形式内置的第三方 SDK / UI 库（如直播 SDK、IM UI 组件库），写明所在分包与「只升级不手改」边界。
- [ ] **配置包 assets 同步**：多项目静态资源同步产物（如 `src/static/<project>/`），写明同步命令。
- [ ] `<GEN_FILES>` — 其他项目特有生成物。

## AI 自检

涉及生成文件时，输出必须说明：

- 修改的是源配置还是生成产物。
- 是否需要重新运行开发或构建脚本刷新。
- 是否需要检查 `src/pages.json` / `src/manifest.json` 同步结果。
- App 构建时是否需要检查 `src/Info.plist` / `src/androidPrivacy.json` 同步结果。
