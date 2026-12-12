# 接入清单（CHECKLIST）

> 接入模板后，按本文件逐条完成。顺序：**§零 梳理项目内容（首要）→ §一 通用占位符 → §二 flavor → §三 enhancement**。未选的层跳过。

---

## 零、梳理项目内容到 .agents/project/（★ 接入首要，让 AI 理解你的项目）

init 后 `.agents/project/` 是骨架占位（含源项目示例，已部分占位化）。dev-* 工作流读这些文件建立项目上下文，**必须按目标项目实际重写**——这比填占位符更重要，决定了 AI 能否真正理解你的项目。

### 方式 A：AI 自动分析（推荐，省时精准）

> 多里程碑项目先把 `.agents/templates/development-plan-template.md` 复制为项目总控计划。


对 AI 工具说「**请执行 tooling-skill 的项目接入流程分析本项目，生成 .agents/project/ 内容并填占位符**」。AI 会：
1. 跑 `node scripts/scan-project.mjs`（零依赖，秒级）→ 输出技术栈 / 目录 / 业务模块 / 占位符映射 JSON
2. 基于分析生成 project 文件草稿（project-overview / folder-structure / business-glossary / api-standard）
3. 批量替换 shared 占位符为实际值
4. 输出接入报告 + 待人工确认项

详见 [shared/skills/core/tooling-skill/references/project-bootstrap-skill/project-bootstrap-skill.md](../shared/skills/core/tooling-skill/references/project-bootstrap-skill/project-bootstrap-skill.md)。

### 方式 B：手动填

必填 4 个（详见 [shared/project/README.md](../shared/project/README.md)）：

- [ ] `project-overview.md` — 项目定位 / 技术栈 / 核心模块 / 核心业务链路
- [ ] `folder-structure.md` — 你的目录结构 / 模块或分包划分
- [ ] `business-glossary.md` — 业务术语词典（领域名词 / 高风险业务词）
- [ ] `api-standard.md` — 请求层实际方案（填 `<HTTP_LIB>` 为你的库）

按需填：
- [ ] `state-standard.md` — 状态层（`<STORE_LAYER>`）
- [ ] `ui-standard.md` — UI 库 / 样式约定（`<UI_LIB>`）
- [ ] `platform-differences.md` — 平台差异 / 条件编译（<MULTI_PLATFORM_STACK> 场景；admin 跳过）
- [ ] `release-standard.md` — 发布流程（多项目时配合 multi-project 增强）
- [ ] `task-system.md` — 任务系统 provider / 通道 / 状态映射（不接入可保持 `provider: none`）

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

### 已归档 flavor（uni-app / admin-naive / vue-base）

对应 flavor 已移入 `docs/archive/flavors/`，首版不随模板安装；如需手动接入，按其 README 与 skill 红线段落执行。

---

## 三、enhancement 专属（只填你装了的）

> 仅 multi-project-config 可通过 init 一键装。schema-rendering / theme-color-system / monitoring 已归档到 `docs/archive/enhancements/`，不再随模板安装。

### multi-project-config（多项目/多租户构建）

- [ ] `<PROJECT_NAMES>` — 项目标识清单（如 `['brandA', 'brandB']`）
- [ ] 每项目配置：显示名 / API 域名 / 静态资源前缀 / AppID / 包名 / 主题映射
- [ ] 构建命令命名规范（`{dev|build}:{project}:{platform}:{env}`）

> 已归档的 schema-rendering / theme-color-system / monitoring 接入清单，见 `docs/archive/enhancements/` 对应 README。

---

## 四、工具入口同步

填完占位符后，运行以下命令生成各 AI 工具入口并校验一致性：

```bash
pnpm ai:setup-adapters    # 生成 .claude/skills + .codebuddy/skills 的 dev-*
pnpm check:adapters       # 校验 .agents / .claude / .codebuddy 三端 adapter 一致
```

若校验报漂移，修复指引见 `shared/templates/adapter-snippets.md`，必读 skills 权威映射见 `shared/skills/README.md`。

> 任务系统：默认 `provider: none`；Jira 用户在 init 时加 `--plugin=jira`，再填 `.agents/project/task-system.md`。

---

## 五、自检

- [ ] 占位符残留检查（占位符统一为 `<UPPER_SNAKE_CASE>` 裸 token）：
  ```bash
  grep -rnE '<[A-Z][A-Z_]{2,}>' --include='*.md' --include='*.mdc' --include='*.ts' .
  ```
  无未填占位（或残留项已确认可保留为「示例值」；`<风险或不涉及>` `<H5 / ...>` 等模板示例占位除外）
- [ ] `pnpm check:adapters` 全绿
- [ ] 随便跑一个 dev-* workflow（如 dev-development），确认 skill 路由正常、无引用断裂
