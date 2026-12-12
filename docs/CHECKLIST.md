# 接入清单（CHECKLIST）

> 接入模板后，按本文件逐条完成。顺序：**§零 梳理项目内容（首要）→ §一 通用占位符 → §二 flavor → §三 enhancement**。未选的层跳过。

---

## 零、梳理项目内容到 .agents/project/（★ 接入首要，让 AI 理解你的项目）

init 后 `.agents/project/` 是骨架占位（含源项目示例，已部分占位化）。dev-* 工作流读这些文件建立项目上下文，**必须按目标项目实际重写**——这比填占位符更重要，决定了 AI 能否真正理解你的项目。

### 方式 A：AI 自动分析（推荐，省时精准）

对 AI 工具说「**请执行 project-bootstrap-skill 分析本项目，生成 .agents/project/ 内容并填占位符**」。AI 会：
1. 跑 `node scripts/scan-project.mjs`（零依赖，秒级）→ 输出技术栈 / 目录 / 业务模块 / 占位符映射 JSON
2. 基于分析生成 project 文件草稿（project-overview / folder-structure / business-glossary / api-standard）
3. 批量替换 shared 占位符为实际值
4. 输出接入报告 + 待人工确认项

详见 [shared/skills/core/project-bootstrap-skill/SKILL.md](./shared/skills/core/project-bootstrap-skill/SKILL.md)。

### 方式 B：手动填

必填 4 个（详见 [shared/project/README.md](./shared/project/README.md)）：

- [ ] `project-overview.md` — 项目定位 / 技术栈 / 核心模块 / 核心业务链路
- [ ] `folder-structure.md` — 你的目录结构 / 模块或分包划分
- [ ] `business-glossary.md` — 业务术语词典（领域名词 / 高风险业务词）
- [ ] `api-standard.md` — 请求层实际方案（填 `<HTTP_LIB>` 为你的库）

按需填：
- [ ] `state-standard.md` — 状态层（`<STORE_LAYER>`）
- [ ] `ui-standard.md` — UI 库 / 样式约定（`<UI_LIB>`）
- [ ] `platform-differences.md` — 平台差异 / 条件编译（<MULTI_PLATFORM_STACK> 场景；admin 跳过）
- [ ] `release-standard.md` — 发布流程（多项目时配合 multi-project 增强）

> 💡 模板零运行时依赖（ai-hooks 纯 Node 内置，skills/workflows 是文档），**无需 `pnpm install` 模板本身**。各 flavor 的 `package.json.snippet` 是依赖建议清单，按需手动加到你项目的 `package.json`。

---

---

## 一、通用占位符（shared 层，所有项目必填）

填完后 shared/ 下的 skill / workflow / rules 即可正常工作。

### 技术栈核心

- [ ] `<HTTP_LIB>` — 请求库名（如 `<HTTP_LIB>` / `axios`）
- [ ] `<HTTP_LAYER>` — 请求层实例路径（如 `src/http/<HTTP_LIB>.ts` / `src/api/request.ts`）
- [ ] `<HTTP_CALLER>` — 业务调用形式（如 `http.Get<T>` / `request.get<T>`）
- [ ] `<UI_LIB>` — UI 组件库名（如 `<UI_LIB>` / `<UI_LIB>`）
- [ ] `<UI_LIB_PREFIX>` — 组件前缀（如 `up-` / `N`）
- [ ] `<STORE_LAYER>` — 持久化层方案（如 `uniStorage` / `<STATE_LIB>-persistedstate` / `浏览器本地存储`）
- [ ] `<FRAMEWORK>` — 框架名（如 `<MULTI_PLATFORM_STACK>`；admin Web 项目填 `vue-router SPA` 或删去相关句）
- [ ] `<CSS_SOLUTION>` — 样式方案（如 `UnoCSS 原子类` / `SCSS`）
- [ ] `<NAVBAR>` — <MULTI_PLATFORM_STACK> 导航栏组件名（如 `up-navbar`；admin 项目删去相关句）

### 项目事实

- [ ] `<PROJECT_NAME>` — 项目名（project-overview 项目定位）
- [ ] `<BUSINESS_DOMAINS>` — 你的业务模块/分包名清单（用于 api-skill 的 API 文件示例、git-mr 的 scope 白名单、subagent 委派示例）
- [ ] `<MODULES>` — 模块/分包目录名（如 `<SUBPACKAGE_DIR>`；folder-structure 与 rules 引用）
- [ ] `<GEN_FILES>` — 你的生成文件清单（除模板默认的，补充项目特有的）
- [ ] `<PLATFORMS>` — 目标平台清单（如 `H5/MP-WEIXIN/APP-PLUS` / `浏览器 SPA`）

### 高风险链路（high-risk-rules）

- [ ] 列出你的高风险业务链路（登录/支付/订单/钱包/优惠券/权限 等，按实际业务填）

---

## 二、flavor 专属（只填你选中的那个）

### (A) <MULTI_PLATFORM_STACK> flavor

- [ ] `<ROUTING>` = `pages.json + uni.*`
- [ ] 分包清单（主包 + N 个分包，对应 `config/sub-packages.ts` 或等价物）
- [ ] 多端验证矩阵（H5 / 微信小程序 / App / 鸿蒙 / 支付宝 / 抖音，按实际启用）
- [ ] 平台能力 adapter 清单（支付/分享/扫码/上传/推送，哪些已封装到 nativeBridge）
- [ ] 页面/应用配置源：参考 `flavors/<MULTI_PLATFORM_STACK>/project/` 的 <ROUTE_CONFIG_FILE>.example / <APP_MANIFEST_FILE>.example / uno.config.ts.example 复制到项目根并替换占位

### (B) admin-naive flavor

**通用**
- [ ] `<ROUTING>` = `vue-router`（确认 history / hash 模式；**选定后锁定**，见 vue-router-skill §3）
- [ ] 请求层决策：axios 还是 <HTTP_LIB>（填 `<HTTP_LIB>`）
- [ ] 样式方案决策：SCSS / CSS Module / 其他（本 flavor 不引入 UnoCSS）
- [ ] Layout 目录名：`src/layout/`（单数）还是 `src/layouts/`（admin-layout-skill §3）

**路由与权限**
- [ ] 路由组织：单套 routes 目录 vs 按维度分地图（`maps/<platform>/`，多后台项目选后者）
- [ ] 路由 meta 字段定义（title / auth / icon / keepAlive / hidden，填 vue-router skill 的 §3 占位）
- [ ] 权限模型（RBAC 权限码 / 角色枚举）+ 权限码集中声明位置（示例 `src/enums/authKeys.ts`，填 admin-permission skill §3）
- [ ] 按钮级指令名（`v-auth` 或沿用项目已有）
- [ ] 菜单来源（路由表生成 vs 后端下发，二选一）

**列表页契约**
- [ ] 分页接口契约（与后端对齐后填 admin-table skill §3；示例 `{ data, pageVO:{current,size} }` / `{ records, total }`）
- [ ] 列表页骨架组件（若封装了 FormLayout / LTable 类组件，填路径与 props / 插槽）

**多后台维度（可选）**
- [ ] 是否 admin/tenant 类多后台模式（编译期环境变量切换）：是 → 按 `rules/platform-rules-admin.md` 填 `platform-differences.md`；否 → 删对应章节
- [ ] 构建命令矩阵（平台 × 环境）写入 `.agents/project/release-standard.md`

---

## 三、enhancement 专属（只填你装了的）

> 仅 multi-project-config 可通过 init 一键装。schema-rendering / theme-color-system / monitoring 为**历史参考**（已移出 init），仅当你手动 `cp -r` 复制了对应包时才需填写下面对应分组。

### multi-project-config（多项目/多租户构建）

- [ ] `<PROJECT_NAMES>` — 项目标识清单（如 `['brandA', 'brandB']`）
- [ ] 每项目配置：显示名 / API 域名 / 静态资源前缀 / AppID / 包名 / 主题映射
- [ ] 构建命令命名规范（`{dev|build}:{project}:{platform}:{env}`）

### schema-rendering（配置驱动渲染）⛔ 历史参考

- [ ] blockRegistry 三层字段定义（核心运行时 / 机器消费 / 资产描述）
- [ ] codegen 模板与覆盖页机制（生成命令、输出路径）
- [ ] dataType 清单与 dataSource 协议（fetch / inject）
- [ ] ⚠ 此包通用化难度极高，大部分需接入者按项目自研体系回填

### theme-color-system（多主题色板）⛔ 历史参考

- [ ] `<BRAND_COLOR>` — 品牌主色（每项目一个，如 `#25C7A5`）
- [ ] 预设清单（预设名 → 主色映射）
- [ ] 32 token 封闭色板：文字 4 档 / 边框 3 档 / 背景 / 状态色（按项目确认）
- [ ] 暗黑策略（<MULTI_PLATFORM_STACK>：<UI_LIB> setConfig；admin：NConfigProvider.theme）
- [ ] <MULTI_PLATFORM_STACK> 适配段确认（--up-* 桥接）/ admin 适配段确认（NConfigProvider overrides）

### monitoring（错误监控 + 性能 + 埋点）⛔ 历史参考

- [ ] `<ERROR_SDK>` — 错误监控 SDK（<MULTI_PLATFORM_STACK>：Aegis / Sentry-capacitor；admin：Sentry）
- [ ] `<WEB_VITALS_LIB>` — 性能指标库（admin：web-vitals；<MULTI_PLATFORM_STACK> 多端需另选）
- [ ] `<BIZ_TRACK_SCHEMA>` — 业务埋点事件协议（事件名 / 参数 / 触发时机）
- [ ] `<BIZ_USER_SCOPE>` — 业务用户标识字段（如 <BIZ_USER_ID> 的语义）
- [ ] `<MONITOR_LAYER>` — 监控层路径（如 `src/utils/monitor/`）

---

## 四、工具入口同步

填完占位符后，运行以下命令生成各 AI 工具入口并校验一致性：

```bash
pnpm ai:setup-adapters    # 生成 .claude/skills + .codebuddy/skills 的 dev-*
pnpm check:adapters       # 校验 .agents / .claude / .codebuddy 三端 adapter 一致
```

若校验报漂移，修复指引见 `shared/templates/adapter-snippets.md`，必读 skills 权威映射见 `shared/skills/README.md`。

---

## 五、自检

- [ ] 占位符残留检查（占位符统一为 `<UPPER_SNAKE_CASE>` 裸 token）：
  ```bash
  grep -rnE '<[A-Z][A-Z_]{2,}>' --include='*.md' --include='*.mdc' --include='*.ts' .
  ```
  无未填占位（或残留项已确认可保留为「示例值」；`<风险或不涉及>` `<H5 / ...>` 等模板示例占位除外）
- [ ] `pnpm check:adapters` 全绿
- [ ] 随便跑一个 dev-* workflow（如 dev-development），确认 skill 路由正常、无引用断裂
