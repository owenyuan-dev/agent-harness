# Theme Color Skill

## 1. Skill 目标

规范项目主题色体系的维护：预设库管理、项目引用、字段对齐设计规范、三层注入链路、存量颜色迁移、暗黑模式规划。

## 2. 适用场景

- 新增 / 修改主题色方案（新品牌、新预设）。
- 新项目接入主题（`config/projects/*.ts`）。
- 调整主题字段（新增语义色、废弃旧字段）。
- 存量硬编码颜色 → 语义 token 迁移。
- 暗黑模式规划与实现。
- 涉及 `config/theme-presets.ts` / `_theme.scss` / `uno.config.ts` / `vite.config.ts` 主题注入链路的改动。

### 不适用

- 通用 UI / 样式 / <UI_LIB> 用法 → `ui-style-skill/SKILL.md`
- 设计稿拆解 → `design-skill/references/design-analysis-skill/design-analysis-skill.md`
- 像素级视觉验收 → `design-skill/references/ui-verification-skill/ui-verification-skill.md`

## 3. 架构总览（三层链路）

```text
config/theme-presets.ts            预设库（7 亮色：green/blue/orange/red/cyan/purple/yellow + dark 中性色板，共 8 套；dark 不可作 preset，见 §9）
  ↓ resolveTheme(preset + overrides)
config/projects/*.ts                项目引用：theme: { imageBase, preset, overrides? }
  ↓ vite.config.ts generateScssVariables 遍历 ThemePreset
$theme-* SCSS 变量（additionalData 注入）
  ↓
src/style/_theme.scss              :root 定义 --color-* CSS 变量
  ↓
uno.config.ts                      text-primary / bg-page / text-accent 工具类
  + 页面 var(--color-*) / src/config/theme.ts 的 theme 对象（JS 读取）
src/style/_tokens.scss             $ui-* SCSS 别名层（→ var(--color-*)/var(--up-*)，业务 SCSS 便利，dark 跟随）
                                   命名空间 $ui-* 避开 <LIVE_MODULE> $color-* 与 <UI_LIB> $u-*；禁用于 darken()/rgba() 颜色函数（值是 var() 非 hex）
```

同时 vite.config.ts 把解析后的扁平 `ThemePreset` 注入 `__RUNTIME_CONFIG__.theme`，供 `src/config/theme.ts` 的 `theme` 对象消费。

**状态色（error/warning/success/info）特殊路径**：不经过 `$theme-*` SCSS 注入到 `_theme.scss`（虽然 vite 会生成 `$theme-error-color` 等，但 `_theme.scss` 不消费），而是走运行时：
`ThemePreset.errorColor 等 → runtimeConfig.theme → src/config/theme.ts getUviewPlusColors() → main.ts setConfig({color}) → <UI_LIB> applyTheme → --up-error 等 CSS 变量`。
状态色 base 经此路径注入，dark/light/disabled 派生由 <UI_LIB> 默认算法承担。

**关键约束**：`preset` + `overrides` 是**构建期**概念（决定亮色品牌色）；light/dark 运行时切换由 <UI_LIB> 主题系统承担（见 §9），不在预设层。

## 4. 字段规范（ThemePreset）

当前字段（对齐设计稿「主题色配置.html」）：

| 字段 | 语义 | 示例（green） |
|------|------|--------------|
| `primaryColor` | 主色调（100%） | `<BRAND_COLOR>` |
| `primaryColorRgb` | 主色 RGB 通道串（"r, g, b"，供运行时 `rgba(var(--color-primary-rgb), a)` 派生） | `37, 199, 165` |
| `primaryColorAlpha10` | 主色 10% alpha 派生（primaryLight 浅色背景） | `rgba(37,199,165,0.1)` |
| `accentColor` | 强调色（价格/重点，跨主题统一 <BRAND_COLOR>） | `<BRAND_COLOR>` |
| `errorColor` | 错误色 base（`--up-error`；dark/light/disabled 派生走 <UI_LIB> 默认算法） | `#f56c6c` |
| `warningColor` | 警告色 base（`--up-warning`） | `#f9ae3d` |
| `successColor` | 成功色 base（`--up-success`） | `#5ac725` |
| `infoColor` | 信息色 base（`--up-info`） | `#909399` |
| `textLevel1/2/3/4` | 文字层级（标题/副标题/辅助/最浅） | `#333/#666/#999/#ccc` |
| `pageBg` | 页面底色 | `#f8f8f8` |
| `cardBg` | 卡片背景 | `#ffffff` |
| `maskColor` | 遮罩蒙版 | `rgba(0,0,0,0.4)` |
| `placeholderTextColor` | 表单占位文字色（JS 消费） | `#999999` |
| `borderLightColor` | 边框色 - 最浅（分隔线，→ `--up-border-light`） | `#f5f5f5` |
| `borderBaseColor` | 边框色 - 常规（→ `--up-border-color`） | `#eeeeee` |
| `borderStrongColor` | 边框色 - 深（→ `--up-border-strong`） | `#dcdfe6` |
| `borderDarkerColor` | 边框色 - 最深（→ `--up-border-darker`） | `#c0c4cc` |

**已废弃并删除的旧字段**（2026-07 重构，零页面消费）：
`primaryColor8/5`、`primaryGradientColor`、`homeNavText`、`homeTabsBg`、`homeTabsText`、`homeCourseItemStatusInProgressBg`、`homeCourseItemStatusNotStartedBg`、`homeCourseItemStatusEndedBg`、`messageNavBarText`。删除依据见 git 历史 / `_theme.scss` 注释。

**Q1 已解决（2026-07）**：`primaryColor1` → `primaryColorAlpha10`（名实一致，10% alpha，值不变零视觉变化）。业务页 `getPrimaryColor1()` 保留为 deprecated 别名返回新字段，其迁移属 §8 专项。

### 4.1 封闭色板总览（32 token，6 组）

项目颜色体系封闭为 6 组共 32 token，单一事实源 = `src/style/_theme.scss` 顶部注释。任何颜色都必须落到本表，禁止在页面/组件硬编码新色值：

| 组 | Token | 数量 | 来源 |
|----|-------|------|------|
| A | 5 type 色 × 4 档（primary + error/warning/success/info） | 20 | <UI_LIB> `--up-*` 运行时 + App.vue primary 桥接 + setConfig 状态色注入 |
| B | 4 字体色（main/content/tips/light） | 4 | `$theme-text-level1~4` 覆盖 <UI_LIB> 默认 |
| C | 4 边框色（light/color/strong/darker） | 4 | `$theme-border-*-color`（预设 lightBase，可 overrides 覆盖；dark 边框走 `_theme.scss` mixin 硬编码，不纳入预设） |
| D | 2 背景色（page/card） | 2 | `$theme-page-bg` / `card-bg` |
| E | 项目独有（accent/mask/inverse/placeholder/fill-disabled） | 5 | `$theme-*` 或硬编码 |
| F | 路径（image-base） | 1 | `$theme-image-base` |

### 4.2 反例：为何不用 `$u-type-*` SCSS 覆盖

<UI_LIB> 在线主题生成器（jiangruyi.com）产出 `$u-type-primary` 等 SCSS 变量，本项目**不采用**。源码调研结论（2026-07-03）：

1. **命名不匹配**：<UI_LIB> 实际 SCSS 变量是 `$u-primary`（无 `-type-`，`node_modules/<UI_LIB>/theme.scss:49`），无任何组件消费 `$u-type-*`，直接 `@import` 完全无效。
2. **hex 覆盖破坏 dark**：`$u-primary` 默认值是 `var(--up-primary, ...)`；覆盖为 hex 会让组件 CSS 编译成 hex 字面量，旁路 `--up-*` 运行时变量，dark 切换失效。
3. **hex 无法多项目**：构建期单值，<PROJECT_A>/<PROJECT_B>/<PROJECT_C> 主色不同，必须运行时注入。

正确路径：`setConfig({color}) + --up-* 运行时体系`（当前架构）。

### 4.3 primary 派生 vs 状态色派生

| 色 | base 来源 | dark/light/disabled 派生 |
|----|----------|-------------------------|
| primary | App.vue 桥接 `--up-light-primary` = `$theme-primary-color` | SCSS `mix()` 从主色派生（App.vue，TODO 设计确认比例） |
| error/warning/success/info | main.ts `setConfig({color})` 注入 | <UI_LIB> 默认算法（不覆盖） |

差异原因：primary 是项目品牌色（每项目不同，需派生保持品牌一致）；状态色跨项目一致（用 <UI_LIB> 默认派生即可，YAGNI）。

## 5. 维护红线

- **新增颜色**：先在 `ThemePreset`（config/theme-presets.ts）定义字段 → 8 套预设补值 → `_theme.scss` 映射 `--color-*`（必要时 uno.config.ts 加工具类）。不在页面直接写新色值。
- **删除字段**：先 grep 确认 SCSS 变量（`--color-*`）与 JS getter 零引用，再删；删后跑 `pnpm type-check` 验证联动（参考 development.md §9.5）。
- **新预设**：在 `themePresets` 加键（如 `brown`），亮色主题用 `{ ...lightBase, ...buildPrimary('#xxx') }` 复用中性色；命名用语义色名（非项目名）。
- **项目主色微调**：优先在 `config/projects/*.ts` 用 `overrides` 覆盖，而非新建预设（YAGNI，单项目差异不值得新增预设）。
- **修改主题链路**（presets / vite 注入 / _theme.scss / uno）：标记 **High Risk** + 人工复核 + saas 视觉对比验收（见 §7）。

## 6. 项目接入示例

```ts
// config/projects/newproject.ts
theme: {
  imageBase: '',            // 运行时由 vite 拼接
  preset: 'blue',           // 引用蓝色预设
  // 需要时覆盖个别字段：
  // overrides: { primaryColor: '#0050D0' },
  // 首次启动初始主题偏好（缺省 light；用户手动切换后以其选择持久化为准）：
  // initialPreference: 'light',  // 强制初始亮色（如暂不支持 dark）
},
```

**initialPreference 时机**：仅首次启动（`u-theme-mode` 无值）生效，之后尊重用户手动选择（持久化）。运行时切换入口见 §9（`useTheme` hook）。

## 7. 改动验收（必做）

1. `pnpm type-check` —— 字段重构全链路类型对齐
2. `pnpm dev:saas`（H5）—— 视觉对比首页/登录/商品/商家，**主色与改动前像素级一致**（除非刻意调整）
3. `pnpm dev:saas:mp` —— 微信小程序启动无 SCSS 变量缺失报错
4. 控制台检查 `__RUNTIME_CONFIG__.theme` 含新字段、无废弃字段

## 8. 存量颜色迁移（专项推进中）

页面层硬编码**语义色**约 2500+ 处（主包+分包，实测），未走 token。**前置条件已满足**：dart-sass `#{}` 修复后 CSS 变量真正生效（见 §10）。

**执行流程**：走 `refactor.md` workflow（结构优化性质），本 skill 仅提供领域知识（映射表 / 红线）。
**专项路线图与批次**：见 `.agents/plans/active/shared/color-token-migration/plan.md`。

### 迁移映射表

| 硬编码 | token | UnoCSS 工具类 |
|--------|-------|--------------|
| `#333` / `#333333` | `--color-text-primary` | `text-text-primary` |
| `#666` / `#666666` | `--color-text-secondary` | `text-text-secondary` |
| `#999` / `#999999` | `--color-text-tertiary` | `text-text-tertiary` |
| `#ccc` / `#cccccc` | `--color-text-placeholder` | `text-text-placeholder` |
| `#fff`（背景）/ `#ffffff` | `--color-bg-card` | `bg-card` |
| `#fff`（深色底文字） | `--color-text-inverse` | `text-text-inverse` |
| `#f8f8f8` | `--color-bg-page` | `bg-page` |
| `#f5f5f5` | `--color-fill-muted` / `--color-divider` | `bg-fill-muted` |
| `#f5f5f5`（分隔线语境） | `--color-border-light` | `border-light` |
| `#eeeeee` | `--color-border-base` | `border-border-base` |
| `#dcdfe6` | `--color-border-strong` | `border-strong` |
| `#c0c4cc` | `--color-border-darker` | `border-darker` |
| `<BRAND_COLOR>`（<PROJECT_A>/<PROJECT_B>） | `--color-primary` | `text-primary` / `bg-primary` |
| `<BRAND_COLOR>`（价格/强调） | `--color-accent` | `text-accent` / `bg-accent` |
| `rgba(0,0,0,0.4)`（蒙版） | `--color-bg-mask` | `bg-mask` |

### 迁移红线

- **主色优先 `var(--color-primary)`**（CSS 变量，性能好、可在 scss 用）；仅需 JS 动态计算时用 `v-bind(theme.primaryColor)`。
- **功能性色保留**：设计稿特定渐变 / 装饰色（如 `linear-gradient(...,#ff6b81)`）不强迁，逐处判断。
- **`#fff` 二义性**：逐个判断背景（→ `bg-card`）还是反色文字（→ `text-inverse`）。
- **自动生成库禁改**：`src/subPackages/<LIVE_MODULE>/<LIVE_CORE>-core/`、`<LIVE_CORE>-ui/`（见 `generated-files-rules.md`）。
- **<UI_LIB> 组件 `:color` props 保持**：在 P1（`$u-primary` 主题变量覆盖）落地前，组件仍靠 props 传主题色。

### 主色 alpha 派生（`rgba(37,199,165,0.x)` 形式）

主色 alpha 派生（激活态浅底 / 边框 / box-shadow，全库约 34 处）**不能用** `var(--color-primary)` 或 `$ui-*`——CSS `var()` 是整个颜色值字符串（非 RGB 通道），`rgba()` 无法解析。

**已落地方案：RGB 通道 + 封闭档 token**（`_theme.scss` 已定义，运行时、dark 跟随、远程动态主题响应）：

```scss
// ✅ 推荐：封闭档（业务优先用，覆盖项目实测全部 alpha 档）
background: var(--color-primary-a08);
border: 2rpx solid var(--color-primary-a20);
box-shadow: 0 8rpx 24rpx var(--color-primary-a30);
// 非标准 alpha（如 0.15）：基于 RGB 通道派生
background: rgba(var(--color-primary-rgb), 0.15);

// ⚠️ 过渡期存量（构建期静态，远程主题不响应）——存量约 34 处逐步迁到封闭档
background: rgba($theme-primary-color, 0.1);
```

封闭档清单（`_theme.scss`）：`--color-primary-a06/08/10/20/30/40`，基于 `--color-primary-rgb`（= `$theme-primary-color-rgb`，由 `buildPrimary` 从 hex 派生）。`primaryColorRgb` 已纳入 `ThemePreset` + `RuntimeThemeConfig` + `theme` 对象全链路，`generateScssVariables` 自动注入 `$theme-primary-color-rgb`。

**三路径对比**：

| 写法 | 何时定型 | dark | 远程动态主题 | 状态 |
|------|---------|------|-------------|------|
| `var(--color-primary-aXX)` / `rgba(var(--color-primary-rgb), a)` | 运行时 | ✅ 跟随 | ✅ 响应 | 🆕 推荐新代码 |
| `rgba($theme-primary-color, 0.x)` | 构建期 | ✅ 跟随 | ❌ 不响应 | ⚠️ 存量过渡（34 处待迁） |
| `color-mix(in srgb, var(--color-primary) X%, transparent)` | 运行时 | ✅ | ✅ | ❌ 不采用（CSS L5，wxss/nvue 兼容未实测，RGB 通道方案已足够） |

- **dark 无影响**：<UI_LIB> dark 下 primary 保留品牌主色，RGB 通道不变，封闭档自动跟随。
- **overrides 已同步**：`resolveTheme` 在 overrides 改 `primaryColor` 时自动重算 `primaryColorRgb` + `primaryColorAlpha10`（修复历史不同步隐患，如 <PROJECT_NAMES> overrides 场景）。
- **兼容性**：`rgba(var(--rgb), a)` 是经典 CSS 写法（iOS 11+ / Android Chrome），H5 ✅；**wxss 已验证**（2026-07-03 mp PoC：`var(--color-primary-aXX)` + `rgba(var(--color-primary-rgb), a)` 全部正常渲染 → 方案 4 全端可用）。nvue 不读 CSS 变量，首条 nvue 页面落地时走 `setConfig`。

### 主色渐变（`linear-gradient` 主色端点派生）

业务里的主色渐变（品牌按钮 / 分享 / 支付栏 / 预约等）统一用封闭 token，避免每处分散派生（2026-07-03 落地，实测原 8 处分散写法 → 2 个 token）：

```scss
// _theme.scss（构建期 mix 派生 → hex 字面量，跟随 preset，多端兼容）
--gradient-primary:   linear-gradient(135deg, #{$theme-primary-color} 0%, #{mix(#ffffff, $theme-primary-color, 12%)} 100%);
--gradient-primary-h: linear-gradient(270deg, #{$theme-primary-color} 0%, #{mix(#ffffff, $theme-primary-color, 12%)} 100%);

// 业务侧
background: var(--gradient-primary);   // 135deg（按钮 / 分享 / 海报）
background: var(--gradient-primary-h); // 270deg（支付栏 / 预约按钮）
```

**为何构建期 mix 而非 color-mix**：`color-mix` 在微信 Android **TBS X5 内核有兼容盲区**（旧机型可能不支持，需 `@supports` 降级，维护成本高）；构建期 `mix()` 编译为 hex 字面量，wxss/nvue/h5 全端兼容。复用项目既有模式（`App.vue` 已用 `mix(#ffffff, $theme-primary-color, 60%)` 派生 `--up-primary-disabled`）。

**端点派生算法**：`mix(#fff, primary, 12%)` = 主色微提亮 12%，对应设计稿绿色家族微渐变意图（原 `#1fcc92` 等）。视觉为"主色 → 略浅主色"的微渐变，与原设计方向一致，具体色值略偏（#1fcc92 偏黄绿，mix 偏青绿）。如需精确终点色，升级为 `ThemePreset.primaryGradientEndColor` 预设字段（8 套各配，需设计介入）。

**牺牲点**：构建期静态，**不响应远程动态主题**（YAGNI，远程未实现）。运行时方案见 §11 远程主题预留档位 2（届时需重新评估 color-mix 兼容性）。

**特例保留**：设计明确的深色端渐变（如 `Mine/customer-profile` `#1BA98B`，主色 → 更深绿，方向与提亮相反）不强统一，逐处判断，避免视觉意图被改变。

迁移完成后，暗黑模式切换（§9）才能真正全局生效。

## 9. 暗黑模式（已落地）

运行时 light/dark 切换基于 **<UI_LIB> 内置主题系统**（非自建），项目层只做集成 + 补缺。

### 链路

- **切换 API**：<UI_LIB> `setThemePreference('system' | 'light' | 'dark')`（挂载于 `uni.$u`），三态偏好 + `uni.storage` 持久化（key=`u-theme-mode`）+ `uni.onThemeChange` 系统跟随。
- **主色策略**：<UI_LIB> dark 自动复用 light primary（**保留品牌主色**），故 `dark` 预设的 `<BRAND_COLOR>` 主色已废弃；项目主色经 `main.ts` 的 `setConfig({color: getUviewPlusColors()})` 注入 `config.color`，确保 dark 下 `cachedLightThemeColors` 拿到品牌色（CSS 桥接 `--up-light-*` 在 dark 分支不读）。
- **CSS 变量**：`_theme.scss` 用 `[data-up-theme='dark']`（H5 手动切换）+ `@media (prefers-color-scheme: dark)`（小程序/App 系统跟随）双轨覆盖项目独有变量（边框 4 级 / mask / placeholder 等）；业务 `--color-*` 别名自动跟随（= `var(--up-*)`）。
- **Store/Hook**：`src/store/theme.ts`（响应式封装，不自行持久化，单一事实源 = <UI_LIB>）+ `src/hooks/useTheme.ts`（页面侧 toggle/set/followSystem）。
- **原生同步**：`main.ts` 配 `nativeThemeSync: true`，自动同步导航栏/tabBar/页面背景。

### 多端限制

- **小程序**：wxss 属性选择器支持有限，手动强制 dark 降级为**仅跟随系统**（已接受）。
- **App nvue**：不读 CSS 变量，需 `setConfig({color: getUviewPlusColors()})`（`src/config/theme.ts` 已预留，首个 nvue 页面落地时接入）。

### 完整暗黑前置条件

自定义组件硬编码语义色需先完成 §8 迁移到 `var(--color-*)`，dark 切换才能全局生效（已迁移部分自动跟随）。

## 10. 历史问题：CSS 变量体系曾未生效（dart-sass 自定义属性，已于 2026-07 修复）

> **状态：已修复**。`_theme.scss` 所有 CSS 变量值已改用 `#{}` 插值（如 `--color-primary: #{$theme-primary-color}`），CSS 变量体系全端生效。下文保留历史排查记录。

**曾出现的现象**：`_theme.scss` 的 `:root { --color-primary: $theme-primary-color; }` 编译后，CSS 变量值是字面 `$theme-primary-color`（未替换为 `<BRAND_COLOR>`）。导致 `var(--color-primary)`、`text-primary` / `bg-page` 等所有 CSS 变量消费层失效（元素回退到 inherit 或 `var(--color-primary, #0957DE)` 的 fallback 蓝）。2026-07 主题重构时通过 Playwright 实测确认。

**根因**：dart-sass 对 CSS 自定义属性（`--x`）的值默认**不做 Sass 变量替换**（视为任意字符串），必须用 `#{}` 插值才会替换。

**当前为何主题色仍能显示**：项目主色通过组件内 `v-bind(getPrimaryColor())` / `theme.primaryColor`（JS 运行时值）生效，不依赖 CSS 变量体系。即真正的主题色链路是「预设 → runtimeConfig.theme → JS theme 对象 → 组件 v-bind」，CSS 变量层一直断裂。

**修复方案**：`_theme.scss` 所有 CSS 变量值改用 `#{}` 插值：

```scss
:root {
  --color-primary: #{$theme-primary-color};
  --color-primary-1: #{$theme-primary-color-alpha10};
  --color-accent: #{$theme-accent-color};
  --color-text-primary: #{$theme-text-level1};
  // ...其余同理
}
```

**修复影响**：`text-primary` / `bg-primary` / `bg-page` / `var(--color-*)` 等消费点将从「字面失效（fallback 蓝 / inherit）」变为「真实主题色」。对 saas（绿项目）意味着局部元素「蓝 → 绿」的视觉变化（修正为主题色，方向正确）。

**建议**：本修复是「让主题色 CSS 变量体系真正工作」的前置步骤，应作为存量颜色迁移（§8）的第一步先行修复，否则迁移到 `var(--color-*)` 的页面颜色同样不会生效。

## 11. 远程动态主题预留（档位 1 占位）

当前主题为**构建期注入**（preset + overrides → vite → SCSS / `__RUNTIME_CONFIG__`），运行时不可变。已预留「接口下发主题色 → 运行时覆盖」扩展点，**当前不实现**（YAGNI），仅保签名稳定：

- **占位实现**：`src/services/themeService.ts` 的 `applyRemoteTheme(override: RemoteThemeOverride)`（空实现）
- **运行时支持度**：
  - 5 type 色 + 派生 ✅ 已支持（`setConfig({color})` 多端统一）
  - 中性色/边框/accent ⚠️ 半支持（CSS 变量 JS 覆盖，多端差异）
  - JS `theme` 对象 ❌（编译期字面量，需改造为 reactive）
  - 主色 alpha 派生 `var(--color-primary-aXX)` / `rgba(var(--color-primary-rgb), a)` ✅ 已支持（运行时 RGB 通道，`setProperty('--color-primary-rgb')` 即响应；存量 `rgba($theme-primary-color, ...)` 逐步迁移中，详见 §8「主色 alpha 派生」）
- **多端策略**：H5/App `setProperty`；小程序根节点 `:style` 绑定；nvue 仅 `setConfig`
- **落地路径**（档位 2）：见 `themeService.ts` 顶部注释「推荐实现路径」
- **业务使用指南**：`docs/guide/20-theme-usage.md` 第七节

本次边框纳入预设 + `--color-*` 别名补齐，**不关闭**远程主题路径，反而因统一 `--color-*` 命名让未来覆盖更顺（遍历一套即可）。

## 12. 相关引用

- 开发主流程：`.agents/workflows/development.md` §6（UI 先行）、§9.5（字段变更联动）
- 字段映射红线：`.agents/rules/project-rules.md`
- 通用 UI 样式：`ui-style-skill/SKILL.md` §4（主题变量，需与本 skill 同步）
- 运行时配置：`src/config/AGENTS.md`
