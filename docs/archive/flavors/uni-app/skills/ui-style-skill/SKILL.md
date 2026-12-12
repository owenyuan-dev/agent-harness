---
name: ui-style-skill
description: "UI Style Skill — 本 Skill 用于规范 UniApp 页面和组件的 UI、样式、组件库使用、多端视觉兼容和可维护性。"
metadata:
  applicable_flavors: "uni-app"
---
# UI Style Skill

## 1. Skill 目标

本 Skill 用于规范 UniApp 页面和组件的 UI、样式、组件库使用、多端视觉兼容和可维护性。

## 2. 适用场景

- 新页面 UI。
- 新组件样式。
- uview-plus 组件使用。
- UnoCSS 原子类。
- 移动端安全区。
- 小程序 / App 样式兼容。
- UI Review。

### 不适用

- 设计稿拆解与还原清单 → `design-skill/references/design-analysis-skill/design-analysis-skill.md`
- 像素级视觉验收与问题清单 → `design-skill/references/ui-verification-skill/ui-verification-skill.md`
- 组件归属与公共组件风险 → `engineering-skill/references/component-skill/component-skill.md`
- 平台条件编译样式差异 → `uniapp-skill/SKILL.md`

## 3. 基础规则

- 优先使用 uview-plus 现有组件。
- 导航栏优先使用 `up-navbar`。
- 图标优先使用 uview-plus 图标、iconfont 或项目既有组件。
- CSS 优先使用 UnoCSS 原子类和项目主题变量。
- 尺寸优先使用 rpx 或项目约定单位。
- 页面必须考虑安全区。
- 样式不污染全局。
- 不随意使用 `!important`。
- 不使用无规范 inline style。

## 4. 主题和变量

主题链路（统一到 uview-plus `--up-*` 运行时体系）：

```text
config/theme-presets.ts        预设库（单一事实源，7 亮色 + dark，共 8 套）
  ↓ resolveTheme(preset + overrides)
config/projects/*.ts            项目引用
  ↓ vite.config.ts
   ├─ generateScssVariables → $theme-* SCSS 变量 → src/style/_theme.scss 定义 --up-* / --color-*
   └─ __RUNTIME_CONFIG__.theme → src/config/theme.ts
        ↓ getUviewPlusColors()
        main.ts setConfig({color}) → uview-plus applyTheme → --up-* 运行时 CSS 变量
  ↓
uno.config.ts 工具类 / Vue 组件 var(--up-*) / SCSS var(--color-*)
```

封闭色板（32 token，6 组）单一事实源 = `src/style/_theme.scss` 顶部注释。常用变量（优先用 `--up-*`）：

```text
A. type 色（uview-plus 运行时承担，setConfig + App.vue 桥接注入）
   --up-primary / --up-primary-dark / --up-primary-disabled / --up-primary-light
   --up-error / --up-warning / --up-success / --up-info（+ 各自 dark/light/disabled 派生）

B-D. 中性色（_theme.scss 覆盖 uview-plus 默认）
   --up-main-color / --up-content-color / --up-tips-color / --up-light-color   字体 4 级
   --up-border-light/color/strong/darker                                       边框 4 级
   --up-bg-color / --up-card-bg-color                                          背景 2 级

E. 项目独有
   --color-accent（价格/重点）  --color-bg-mask（遮罩）  --color-text-inverse（反色）
   --color-text-form-placeholder  --color-fill-disabled

F. --image-base（图片基础路径）

过渡别名（业务迁移完后删除）：--color-primary = var(--up-primary) 等
```

> 主题色体系（封闭总览、8 套预设、字段维护、暗黑运行时切换、为何不用 `$u-type-*` SCSS 覆盖）详见 `theme-color-skill.md` §4；字段单一事实源为 `config/theme-presets.ts`。

使用优先级：

```text
1. UnoCSS 主题类：text-primary / bg-primary / text-text-primary 等
2. SCSS 别名 $ui-*（IDE 可补全，编译成 var()，dark 跟随）：$ui-color-primary / $ui-color-text-primary 等
3. CSS 变量：var(--color-primary) / var(--color-text-primary) 等
4. $theme-* SCSS 注入变量：仅构建期样式或 SCSS 颜色函数（darken/mix/rgba）使用
```

示例：

```html
<view class="text-primary">主题色文字</view>
<view class="bg-primary">主题色背景</view>
```

```scss
// CSS 变量（运行时，dark 跟随）
.custom-element { color: var(--color-primary); }

// SCSS 别名 $ui-*（等价，IDE 可补全；禁 darken()/rgba() 颜色函数，值是 var() 非 hex）
.title { color: $ui-color-text-primary; }
.card  { background: $ui-color-bg-card; border: 1rpx solid $ui-color-border-base; }
```

约束：

- 不硬编码项目主题色，除非是设计稿明确的一次性视觉元素，并在输出中说明原因。
- **禁硬编码中性色**：不得写 `#fff`/`#333`/`#666`/`#999`/`#f8f8f8`，必须用 `--color-*` token 或 `$ui-*` 别名（存量迁移见 `theme-color-skill.md` §8）。
- 租户 / 项目主题差异必须进入 `config/projects/*.ts`，不要在页面或组件中写租户判断。
- 主色（primary/accent/中性色）构建期注入，当前不支持运行时切租户（远程动态主题预留见 `src/services/themeService.ts`，接口就绪后落地）；light/dark 已支持运行时切换（uview-plus 主题系统 + `src/store/theme.ts`，详见 `theme-color-skill.md` §9）。
- 修改 `config/projects/*`、`src/style/_theme.scss`、`uno.config.ts` 或主题注入链路时，标记 High Risk + 人工复核。

## 5. 多端样式注意

- `<image>` 不使用 SVG。
- 小程序注意样式隔离和原生组件层级。
- App 注意安全区、沉浸式导航、原生插件覆盖。
- H5 注意浏览器环境，但不得把 H5 API 写进公共样式逻辑。
- 鸿蒙注意 `APP-HARMONY` 与插件兼容。

## 6. 状态设计

页面和组件需要按场景覆盖：

- loading。
- skeleton。
- empty。
- error。
- disabled。
- success / fail。
- no more。
- permission denied。

## 7. 输出格式

```md
## UI Scope

## Components Used

## Theme Variables

## Layout

## States

## Platform Risks

## Validation
```

## 8. Review Checklist

```text
[ ] 是否优先使用 uview-plus
[ ] 导航栏是否使用 up-navbar
[ ] 是否硬编码主题色
[ ] 是否优先使用 text-primary / bg-primary 或 var(--color-*)
[ ] 是否误假设运行时换主题
[ ] 是否考虑安全区
[ ] 是否存在 SVG image
[ ] 是否污染全局样式
[ ] 是否滥用 !important
[ ] 是否有 loading / empty / error
[ ] 是否有小程序 / App 样式风险
```

## 9. 禁止事项

- 禁止随意引入新的 UI 库。
- 禁止在普通业务页面自造导航栏替代 `up-navbar`。
- 禁止使用 SVG 作为 `<image>` 资源。
- 禁止为了局部效果污染全局样式。
- 禁止忽略多端安全区和原生组件层级。
