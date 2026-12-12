# enhancements/ — 可选增强层（跨场景）

> 在 shared + flavor 之上，按需叠加的重型能力包。**单项目建议都不装**，命中下表「适用」时才启用。
> 每包源自源项目的「重度项目特定 skill」，经去项目特定后保留方法论骨架 + 占位。

## 适用判断（共 4 包，仅 1 包可 init 一键装）

> ⚠ schema-rendering / theme-color-system / monitoring 三包为**历史参考**：源项目特有、通用化难度高，已从 init 选项移除。文件保留供高级用户手动 `cp -r` 复制，普通项目无需理会。

| 包 | init 支持 | 适用 | 不适用 |
|----|-----------|------|--------|
| [multi-project-config](./multi-project-config/) | ✅ 可一键装 | 单仓库多品牌/多租户/多项目构建 | 单项目（徒增复杂度） |
| [schema-rendering](./schema-rendering/) | ⛔ 历史参考 | 项目内有自研低代码/配置驱动渲染引擎 | 无低代码需求（此包较重） |
| [theme-color-system](./theme-color-system/) | ⛔ 历史参考 | 需要多主题色预设/多品牌/暗黑模式体系 | 单一固定主题 |
| [monitoring](./monitoring/) | ⛔ 历史参考 | 需要错误监控 + 性能监控 + 业务埋点 | 无监控需求 |

## 启用方式

```bash
# 方式 1：init 时安装（仅 multi-project-config 可选）
node packages/ai-template/init-template.mjs /path
# → 对「装 multi-project-config?」回 y

# 方式 2：手动复制（历史参考三包：schema-rendering / theme-color-system / monitoring）
cp -r packages/ai-template/enhancements/theme-color-system/* /path/.agents/skills/  # 按需合并
```

每包含：
- `README.md`：适用判断 / 不适用 / 依赖 / 接入 checklist
- 泛化后的 skill（`*-skill.md`，去项目特定，留骨架 + 占位）
- 各包仅含 README + skill（skill 内引用的源项目 docs/guide 编号指南未随迁，为来源注记）

## 各包去项目特定要点

### multi-project-config（原 saas-config）
- **去**：saas/qianyueji 等项目名 → `<PROJECT_NAMES>`；易宝支付特定配置；configCache 具体 key。
- **留**：多项目配置机制 / 构建期切换 / 缓存骨架 / 主题·域名·包名映射模板。

### schema-rendering（原 schema）⚠ 难度最高
- **去**：blockRegistry 三层字段的具体字段名；codegen 覆盖页页面名；dataType 枚举值；与 multi-project 的耦合。
- **留**：三层架构（blockRegistry / codegen / runtime）概念骨架 + 物料协议结构。
- **标注**：本包承认项目自研属性，大部分为「骨架 + 待补」，不强行造通用字段。

### theme-color-system（原 theme-color）
- **去**：#25C7A5 / #FE2B54 等具体色值；8 套预设名；$ui-* 的 uview 特定推导；dart-sass 语法细节。
- **留**：三层链路（presets → 注入 → CSS 变量）+ 32 token 6 组封闭色板 + 维护红线 + 反例。
- **拆适配段**：uni 段（--up-* 桥接）与 admin 段（NConfigProvider overrides）分开。

### monitoring（原 monitoring）
- **去**：Aegis SDK；CLS 采集；直播埋点 watchReportService/customerOwnerId；具体路径。
- **留**：三通道架构（错误 + 性能 + 业务埋点）+ 上报策略（采样/节流/离线/重试）+ 性能预算 + 埋点字段命名。
- **占位**：`<ERROR_SDK>` / `<WEB_VITALS_LIB>` / `<BIZ_TRACK_SCHEMA>` / `<BIZ_USER_SCOPE>`。

## enhancement 间引用约定

enhancement 之间可能互相引用（如 theme-color 引用 multi-project 的项目清单）。约定：
- 包内引用用相对路径（`../multi-project-config/`）。
- init 合并到目标项目后，统一变为目标项目 `.agents/` 内路径。
- 各包 README 的「依赖」字段声明强依赖，init 时提示一并装。

## 与 flavor 的关系

enhancement 是 flavor 无关的能力，但实现可能因 flavor 而异：
- theme-color-system：uni-app 段深度绑 uview-plus，admin 段用 NConfigProvider —— 两段都写在 skill 内，按 flavor 生效。
- monitoring：uni-app 多端的 SDK 选择与 admin 浏览器的 web-vitals 不同 —— 决策树写在 skill 内。

接入时填 CHECKLIST 的 enhancement 分组占位符即可对齐所选 flavor。
