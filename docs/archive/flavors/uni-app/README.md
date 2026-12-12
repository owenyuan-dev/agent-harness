# Flavor: uni-app（移动端多端）

> Vue3 + TypeScript + uni-app + uview-plus + UnoCSS + Alova + Pinia 的多端移动应用。
> 本 flavor 在 [shared/](../../shared/) 之上补充移动端专属约束。从源项目实战沉淀，**完整可用**（非骨架）。

## 一、适用场景

- ✅ H5 / 微信小程序 / 支付宝·抖音小程序 / App（Android·iOS）/ 鸿蒙
- ✅ uview-plus（`up-*` 组件）+ UnoCSS 原子类
- ❌ 纯浏览器管理后台 → 用 [admin-naive flavor](../admin-naive/)

## 二、技术栈（接入者按实际确认）

| 维度 | 本 flavor |
|------|----------|
| 框架 | uni-app (Vue3) |
| UI 库 | uview-plus（`up-*`），导航栏必须 `up-navbar` |
| CSS | UnoCSS 原子类 + SCSS |
| 请求层 | Alova（`<HTTP_LAYER>` = `src/http/alova.ts`） |
| 状态 | Pinia + uniStorage 持久化 |
| 列表 | z-paging / `useZPaging` |
| 路由 | `pages.json`（由 `pages.config.ts` 生成，禁手改）+ `uni.*` API |
| 平台能力 | nativeBridge（支付/扫码/分享/上传/推送） |

## 三、必读 skill（本 flavor）

| skill | 何时读 |
|------|-------|
| [uniapp-skill](./skills/uniapp-skill/SKILL.md) | 页面 / 分包 / 生命周期 / 多端（必读） |
| [nativebridge-skill](./skills/nativebridge-skill/SKILL.md) | 平台能力 adapter（支付/扫码/分享/上传） |
| [ui-style-skill](./skills/ui-style-skill/SKILL.md) | uview-plus + UnoCSS + 安全区 + 主题 token |

+ shared 必读：vue3-typescript / api / pinia / component / composables / review / testing。

### 覆盖 shared 中性 workflow

安装本 flavor 时，以下 4 份实战流程会覆盖 `shared/workflows/` 的同名中性版本（未安装本 flavor 的项目使用中性版）：

- [development.md](./workflows/development.md)
- [bugfix.md](./workflows/bugfix.md)
- [pr-review.md](./workflows/pr-review.md)
- [release.md](./workflows/release.md)

## 四、生成文件（uni-app 专属）

- `src/pages.json`（由 `pages.config.ts` 生成）
- `src/manifest.json`（由 `manifest.config.ts` 生成）
- `src/types/`（openapi 生成）
- `env/.env.project`（项目选择脚本生成）
- `src/Info.plist` / `src/androidPrivacy.json`（App 原生预处理）

详见 [rules/generated-files-rules.md](./rules/generated-files-rules.md)。

## 五、多端差异

条件编译标识与验证矩阵见 [docs-guide/11-multi-platform-diff-matrix.md](./docs-guide/11-multi-platform-diff-matrix.md) 与 [skills/uniapp-skill/SKILL.md](./skills/uniapp-skill/SKILL.md)。

## 六、docs-guide（8 篇工程指南）

从源项目 docs/guide 抽取的通用篇：[01 分包与页面](./docs-guide/01-subpackage-and-pages.md) / [02 组件](./docs-guide/02-components.md) / [03 hooks](./docs-guide/03-hooks.md) / [04 多端适配](./docs-guide/04-multi-platform-adapter.md) / [05 nvue 预备](./docs-guide/05-nvue-preparation.md) / [06 HTTP 与 Store](./docs-guide/06-http-and-store.md) / [11 差异矩阵](./docs-guide/11-multi-platform-diff-matrix.md) / [14 环境联调](./docs-guide/14-env-and-debug.md)。

> 注：这些 docs 含源项目示例词（Alova/uniStorage/uview-plus 等），与本 flavor 技术栈一致故保留；接入时若技术栈不同按实际替换。docs-guide 与部分 skill（如 nativebridge）中引用的 `docs/guide/04|12|13|17` 等编号指南未随模板迁移（源项目工程文档），相关链接为来源注记，接入时可替换为你项目的对应文档或删除。

## 七、快速接入

1. 装依赖（见 [package.json.snippet](./package.json.snippet)）。
2. 填 [CHECKLIST](../../docs/CHECKLIST.md) §二（uni-app 分组）：分包清单 / 多端验证矩阵 / 平台能力 adapter。
3. 参考 [project/](./project/) 的 pages.config.ts.example / manifest.config.ts.example / uno.config.ts.example 三个泛化配置示例（复制到项目根并替换占位）。
4. 跑 `pnpm ai:setup-adapters` + `pnpm check:adapters`。
