# 改造对照示例（DIFF-EXAMPLES）

> 5 个代表性「项目特定原文 → 通用模板」改造对照，帮助理解泛化思路。
> 左侧是源项目（<MULTI_PLATFORM_STACK> 直播电商）的实际写法，右侧是模板里的泛化后写法。

---

## 示例 1：api-skill 去 <HTTP_LIB> 强绑定

**项目特定原文**（绑定 <HTTP_LIB> + 具体业务域）：
```md
本项目请求层使用 <HTTP_LIB>，入口 `src/http/<HTTP_LIB>.ts`。
API 函数示例：
  export const getGoodsDetail = (id: string) => http.Get<T>('/goods/detail', { params: { id } });
业务域：login / live / im / goods / order / coupon / money
```

**泛化后**（技术栈无关骨架）：
```md
本项目请求层使用 <HTTP_LIB>，入口 <HTTP_LAYER>。
API 函数示例（<HTTP_CALLER> 形式）：
  export const getDetail = (id: string) => <HTTP_CALLER><T>('/<resource>/detail', { params: { id } });
业务域：<BUSINESS_DOMAINS>（接入者填入实际模块名清单）
```

**改造要点**：库/路径/调用形式 → 占位符；业务域清单 → 占位符；**保留**「统一请求层 + 不直调原生 + token 拦截器 + 401 处理 + 类型规范 + 字段全链路对齐」骨架。

---

## 示例 2：<STATE_LIB>-skill 去 uniStorage

**项目特定原文**（绑定 <MULTI_PLATFORM_STACK> 持久化）：
```md
持久化由 src/store/uniStorage.ts 统一管理，调用 useStorage('key', defaultValue)。
示例：token store / IM 用户凭证 / walletConfig / inviteCode
```

**泛化后**：
```md
持久化层为 <STORE_LAYER>（具体适配见所选 flavor）。
- <MULTI_PLATFORM_STACK> flavor：uniStorage（src/store/uniStorage.ts）
- admin-naive flavor：<STATE_LIB>-persistedstate 或 浏览器本地存储 封装

Store 设计原则（技术栈无关）：单一职责 / 不把页面临时状态提升全局 / reset 可测 / 跨模块引用走依赖注入。
```

**改造要点**：持久化具体实现 → 占位符 + 移到 flavor；**保留** Store 设计通用原则。

---

## 示例 3：development.md 去 <MULTI_PLATFORM_STACK> 锚定

**项目特定原文**（锚定 <MULTI_PLATFORM_STACK> + <HTTP_LIB> + 多项目）：
```md
技术栈对齐 <HTTP_LIB>(src/http) + src/api、src/hooks、src/store(uniStorage)、src/typings、主包+分包、config/projects、<UI_LIB>。
禁止：src/<COMPOSABLES_LAYER>、src/stores、自封装 request.ts、页面 <HTTP_CLIENT>。
```

**泛化后**：
```md
技术栈对齐 <HTTP_LIB>(<HTTP_LAYER>) + src/api、src/hooks、src/store(<STORE_LAYER>)、src/typings。
禁止：与项目分层冲突的目录残留（由所选 flavor 的 README 明确，如 <MULTI_PLATFORM_STACK> 禁 src/<COMPOSABLES_LAYER>）。
六阶段（研究→构思→计划→执行→优化→评审）+ 分级确认门禁 + UI 先行 Mock + 字段全链路更新（§9.5）。
```

**改造要点**：技术栈列表 → 占位符；场景特定禁令 → 移 flavor；**完整保留**六阶段流程与门禁（这是模板核心价值，与场景无关）。

---

## 示例 4：theme-color-skill 去具体色值

**项目特定原文**（绑死色值 + 8 套预设 + <UI_LIB>）：
```md
8 套预设：green(#25C7A5) / blue(#0064F4) / red(#FE2B54) / cyan / orange / purple / yellow / dark。
三层链路：config/theme-presets.ts → config/projects/*.ts → vite 注入 $theme-* → _theme.scss 输出 --color-* → uno.config.ts。
状态色走 <UI_LIB> setConfig（--up-*）。primary alpha 用 RGB 通道（--color-primary-rgb + a06/08/10/20/30/40 封闭档）。
```

**泛化后**（移到 enhancements/theme-color-system/）：
```md
三层链路骨架（通用）：presets 定义 → 构建期注入 → 运行时 CSS 变量。
封闭色板（32 token / 6 组）：文字 4 档 / 边框 3 档 / 背景 / 状态 / 主色 alpha 派生 / 路径。
预设清单：`<PRESET_LIST>`（接入者填，每预设名 → 主色映射，如 brandA → `<BRAND_COLOR_A>`）。

<MULTI_PLATFORM_STACK> 适配段：<UI_LIB> setConfig 桥接（--up-*），dart-sass #{} 插值。
admin-naive 适配段：NConfigProvider overrides + darkTheme，CSS 变量同步。
```

**改造要点**：色值/预设名 → 占位符；<UI_LIB> 特定推导 → 拆出「uni 适配段」单独保留；**保留**三层链路骨架 + 32 token 封闭色板方法论 + 维护红线。

---

## 示例 5：monitoring-skill 去 Aegis / 直播埋点

**项目特定原文**（绑死 Aegis + CLS + 直播业务）：
```md
错误监控用 Aegis（aegis-<MULTI_PLATFORM_STACK>-sdk），CLS 采集性能。
直播埋点：src/services/<biz-track>/ 的 <BIZ_TRACK_SERVICE>，<BIZ_SESSION_ID> / <BIZ_USER_ID> / 直播广场曝光批量上报。
重试退避 [2,4,8,16,32]s，TTL 24h，上限 200 条。
```

**泛化后**（移到 enhancements/monitoring/）：
```md
三通道架构（通用）：
  - 错误监控：<ERROR_SDK>（接入者填，<MULTI_PLATFORM_STACK> 多选 Aegis/Sentry-capacitor，admin 选 Sentry）
  - 性能监控：<WEB_VITALS_LIB>（admin 用 web-vitals，<MULTI_PLATFORM_STACK> 多端另选）
  - 业务埋点：<BIZ_TRACK_SCHEMA>（事件名 / 参数 / 触发时机，接入者填协议）

上报策略（通用）：采样率 / 节流 / 离线队列 / 重试退避 / TTL / 批量上限。
业务用户标识：<BIZ_USER_SCOPE>（如 <BIZ_USER_ID> 的语义，接入者填）。
```

**改造要点**：SDK 名/业务字段 → 占位符；直播特定埋点 → 占位符；**保留**三通道架构 + 上报策略方法论。

---

## 通用泛化规则总结

1. **库/路径/调用形式 → `<UPPER_SNAKE_CASE>` 占位符**：所有「绑定特定技术实现」的位置改占位符（如 `<HTTP_LIB>`），接入者按 CHECKLIST 填。
2. **业务域/分包名/项目名 → 占位符**：示例中的业务词改为占位 + 通用示例。
3. **场景特定约束 → 移 flavor**：<MULTI_PLATFORM_STACK> 的 `<CONDITIONAL_COMPILE>` / usingComponents / 分包等约束不进 shared，留 flavors/<MULTI_PLATFORM_STACK>/ 原文。
4. **重型自研能力 → 移 enhancement**：多项目/Schema/主题/监控等整篇项目特定的，整体迁入 enhancements/ 并标注「骨架 + 待补」。
5. **方法论骨架 → 保留**：六阶段流程、门禁、三通道监控、封闭色板设计原则等与场景无关的「怎么做」骨架，原样保留。
