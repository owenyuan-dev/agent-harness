# Enhancement: theme-color-system（主题色板 token 体系）

> 多主题色预设 / 多品牌 / 暗黑模式的封闭色板 + CSS 变量注入体系。

## 适用 / 不适用

- ✅ 需要多主题色预设（多品牌换肤）。
- ✅ 需要暗黑模式体系（不只 `prefers-color-scheme`，要 token 化）。
- ✅ 想要「禁硬编码颜色 + 统一语义 token」的工程约束。
- ❌ 单一固定主题、无暗黑需求 → 不装（直接用 UI 库默认主题即可）。

## 与 flavor 的关系

| flavor | 主题注入实现 |
|--------|-------------|
| uni-app | 深度绑 uview-plus：`setConfig` 桥接 `--up-*` 运行时 + dart-sass `#{}` 插值 + uno.config 工具类 |
| admin-naive | Naive UI `NConfigProvider` overrides + `darkTheme` + `<html data-theme>` 同步 CSS 变量 |

skill 内**拆分两段适配说明**，按所选 flavor 取用。

## 能力骨架（通用）

- **三层链路**：presets 定义（`<BRAND_COLOR>` 等）→ 构建期注入 SCSS/CSS 变量 → 运行时 `var(--color-*)`。
- **封闭色板**（32 token / 6 组）：文字 4 档 / 边框 3 档 / 背景 / 状态色 / 主色 alpha 派生 / 路径。
- **主色 alpha 派生**：CSS var 无法被 `rgba` 解析 → 用 RGB 通道（`--color-primary-rgb` + 封闭档 `a06/08/10/20/30/40`）。
- **维护红线**：禁硬编码 `#fff`/`#333`/`#666`/`#999`/`#f8f8f8`，用 `var(--color-*)` 或别名。
- **反例**：为何不用 SCSS 覆盖（编译期固定，无法运行时换肤 / 暗黑跟随）。

## skill

- [theme-color-skill.md](./theme-color-skill.md) — 三层链路 / 封闭色板 / alpha 派生 / uni 适配段 / admin 适配段。

## 接入 checklist

- [ ] `<BRAND_COLOR>` — 品牌主色（每项目一个）。
- [ ] 预设清单（预设名 → 主色映射，填 `<PRESET_LIST>`）。
- [ ] 32 token 映射（文字 / 边框 / 背景 / 状态）。
- [ ] 暗黑策略：uni 用 uview-plus setConfig；admin 用 NConfigProvider.theme。
- [ ] 主色 alpha 封闭档确认（a06/08/10/20/30/40 或自定义）。

## 去项目特定要点

已去除：具体色值（`#25C7A5`/`#FE2B54`/`#0064F4` → `<BRAND_COLOR>`）、8 套预设名（green/blue/orange/...）、dart-sass 语法细节。保留三层链路骨架 + 封闭色板方法论 + 维护红线。
