# Flavor: admin-naive（Vue3 管理后台 · Naive UI）

> Vue3 + TypeScript + Naive UI + vue-router + Pinia 的中后台 Web 应用。
> 本 flavor 在 [shared/](../../shared/) 公共层之上，补充管理后台专属约束。
> 从源项目实战沉淀：5 个 skill 基础规则完整可直接参考，**§3 项目占位**（分页契约 / 权限码模型 / 路由模式锁定等）由接入者按实际回填。

## 一、适用场景

- ✅ 浏览器 SPA 管理后台 / 中后台系统 / Dashboard / 数据可视化
- ✅ Vue3 + Naive UI（`N*` 前缀组件）+ vue-router
- ✅ Pinia 状态管理（含持久化）

## 二、技术栈（接入者按实际确认）

| 维度 | 本 flavor 典型 |
|------|--------------|
| 框架 | Vue3 + TypeScript |
| 多端 | 仅浏览器 SPA（可扩展 SSR） |
| UI 库 | Naive UI（`N*` 前缀） |
| CSS | SCSS / CSS Module（按项目定） |
| 路由 | vue-router（routes 模块化 + guards） |
| 请求层 | axios 或 alova（[决策树](#五请求层决策树)） |
| 状态 | Pinia + 持久化（pinia-plugin-persistedstate / localStorage） |
| 列表 | NDataTable + 搜索表单 + 分页 |
| 布局 | 全局 Layout（菜单 / 标签页 / 面包屑） |
| 权限 | 路由守卫 + 动态路由 + 按钮级指令 |

## 三、必读 skill 路由（本 flavor）

| 场景 | skill |
|------|-------|
| 组件用法 / 主题 / 消息 API | [naive-ui-skill](./skills/naive-ui-skill/SKILL.md) |
| 路由 / 守卫 / 懒加载 | [vue-router-skill](./skills/vue-router-skill/SKILL.md) |
| 布局 / 菜单 / 标签页 | [admin-layout-skill](./skills/admin-layout-skill/SKILL.md) |
| 列表 CRUD（表格 + 搜索 + 分页） | [admin-table-skill](./skills/admin-table-skill/SKILL.md) |
| 权限 / 菜单 / 按钮级 | [admin-permission-skill](./skills/admin-permission-skill/SKILL.md) |
| Web 平台约束 | [rules/web-platform-rules](./rules/web-platform-rules.md) |
| 多后台维度（admin/tenant 类，若适用） | [rules/platform-rules-admin](./rules/platform-rules-admin.md) |
| 生成文件（adapter / d.ts / 类型） | [rules/generated-files-rules-admin](./rules/generated-files-rules-admin.md) |

+ shared 必读：vue3-typescript / api / pinia / component / review / testing。
+ 工程指南（骨架搭建 / onboarding）：[docs-guide 4 篇](./docs-guide/README.md)（naive-ui 接入 / 路由与布局 / 认证与权限 / CRUD 范式）。

## 四、样式决策树

```
[ ] 全局样式 → SCSS（variables / mixins / reset）
[ ] 组件级样式 → SCSS scoped 或 CSS Module（<style module>）
[ ] 主题色 → Naive UI NConfigProvider overrides（或装 theme-color-system 增强）
[ ] 暗黑模式 → NConfigProvider + darkTheme + <html data-theme> 切换
```

## 五、请求层决策树

```
你的后台请求层选哪个？
├── axios（最主流，生态成熟）
│     → <HTTP_LIB> = axios，<HTTP_LAYER> = src/api/request.ts
├── alova（与移动端统一心智，复用缓存/拦截模型）
│     → <HTTP_LIB> = alova，<HTTP_LAYER> = src/http/alova.ts
└── 还没定 → 参考 shared/skills/core/api-skill（token 拦截 / 401 / 错误处理）做选型
```

填 [CHECKLIST](../../docs/CHECKLIST.md) 的 `<HTTP_LIB>` / `<HTTP_LAYER>` 后，shared 的 api-skill 自动适配。

## 六、快速接入 checklist

1. 装依赖（naive-ui / vue-router / pinia / pinia-plugin-persistedstate / unplugin-*，见 [package.json.snippet](./package.json.snippet)）。
2. 填 [CHECKLIST](../../docs/CHECKLIST.md)（请求层 / 样式方案 / 路由 meta / 权限模型 / 菜单来源）。
3. 回填 5 个 skill 的 §3 项目占位（naive-ui 自动导入与消息封装 / vue-router 模式与路由地图 / admin-layout 布局清单 / admin-table 分页契约 / admin-permission 权限码模型）。
4. 参 [project/](./project/) 的 router-example / layout-example / api-example 搭骨架，配 [docs-guide](./docs-guide/README.md) 4 篇指南。
5. 跑 `node scripts/ai-hooks/setup-adapters.mjs` + `sync-adapters.mjs`。

## 七、项目结构建议

```
src/
├── api/              # 接口定义（按业务域分文件）
├── <HTTP_LAYER>      # 请求层（request.ts 或 http/alova.ts）
├── components/       # 全局组件（N* 二次封装 / 通用）
├── layouts/          # 全局 Layout（BasicLayout / BlankLayout）
├── router/           # routes（模块化）+ guards
├── store/            # Pinia（user / permission / app-setting）
├── utils/            # 工具（web/ 封装浏览器 API）
├── views/            # 页面（按业务模块）
├── typings/ 或 types/  # 类型（手写 / 生成）
└── enums/ constants/ directives/ hooks/   # 按需
```
