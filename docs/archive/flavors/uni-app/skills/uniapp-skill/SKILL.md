---
name: uniapp-skill
description: "UniApp Skill — 本 Skill 用于规范 AI 在本项目中处理 UniApp 页面、分包、生命周期、路由、跨端适配、平台能力和生成配置相关任务。"
metadata:
  applicable_flavors: "uni-app"
---
# UniApp Skill

## 1. Skill 目标

本 Skill 用于规范 AI 在本项目中处理 UniApp 页面、分包、生命周期、路由、跨端适配、平台能力和生成配置相关任务。

本项目不是普通 Vue Web 项目，而是基于 Vue3 + TypeScript + UniApp 的多端应用，目标平台包括：

- H5
- 微信小程序 `MP-WEIXIN`
- App Android / iOS `APP-PLUS`
- 鸿蒙 App `APP-HARMONY`
- 支付宝小程序 `MP-ALIPAY`
- 抖音小程序 `MP-TOUTIAO`

相关 Skill：

- Vue / TypeScript 基础：`.agents/../../../vue-base/skills/vue3-typescript-skill/SKILL.md`
- 组件：`.agents/skills/core/engineering-skill/references/component-skill/component-skill.md`
- Hooks：`.agents/../../../vue-base/skills/composables-skill/SKILL.md`
- API：`.agents/skills/core/api-skill/SKILL.md`
- UI 样式：`.agents/skills/ui-style-skill/SKILL.md`
- 测试：`.agents/skills/core/testing-skill/SKILL.md`

## 2. 适用场景

- 新增或迁移页面。
- 修改页面生命周期。
- 页面跳转和参数传递。
- 主包 / 分包归属判断。
- 下拉刷新、上拉加载、分页。
- 登录、支付、分享、扫码、上传、剪贴板、定位、推送。
- 条件编译和多端兼容。
- `pages.config.ts`、`manifest.config.ts`、生成配置影响。
- App / 小程序 / H5 / 鸿蒙专项问题。

### 不适用

- 通用 Vue3 / TypeScript 语法与类型安全 → `vue3-typescript-skill/SKILL.md`
- 原生平台能力调用（支付、分享、扫码、推送等）→ `nativebridge-skill/SKILL.md`
- 组件归属与 Props / Emits / Slots → `engineering-skill/references/component-skill/component-skill.md`
- 请求与接口类型 → `api-skill/SKILL.md`

## 3. 项目真实结构

页面归属：

```text
src/pages/                         主包页面（含 WebView 协议页等公共页）
src/subPackages/Mall/pages/        商城分包
src/subPackages/<LIVE_MODULE>/pages/      直播分包（含直播广场/直播数据/我的直播，原 LiveBroadcast 已并入）
src/subPackages/Life/              生活分包（短视频/文章）
src/subPackages/Mine/              我的分包（个人中心）
src/subPackages/Store/             门店分包（直播运营/核销/客户/员工/营销）
src/subPackages/Message/           IM 通讯分包（好友/群聊/通讯录/素材库/通知）
```

配置来源：

```text
pages.config.ts          页面和分包配置源
manifest.config.ts       应用 manifest 配置源
src/pages.json           生成文件，不手改
src/manifest.json        生成文件，不手改
env/.env.project         项目选择脚本生成，不手改
```

平台适配层：

```text
src/utils/nativeBridge/
src/services/
src/hooks/
```

## 4. 基础原则

AI 必须遵守：

1. 不手改 `src/pages.json`、`src/manifest.json`、`src/types/`、`env/.env.project`。
2. 新增页面先判断主包 / 分包归属，再检查 `pages.config.ts`。
3. 页面只负责参数、生命周期、组合 hooks 和组件。
4. 复杂状态进入页面 hook 或分包 hook。
5. 复杂业务流程进入 `src/services/`。
6. 平台能力优先收敛到 `src/utils/nativeBridge/` 或 adapter。
7. 页面、通用 hooks、通用组件、store、API 不直接写未隔离的 `wx.*`、`my.*`、`tt.*`、`plus.*`、`window.*`、`document.*`。
8. 跨端能力优先使用 `uni.*`。
9. 涉及登录、支付、订单、钱包、权限、上传、定位、推送必须标记 High Risk。
10. 涉及平台差异必须输出验证端。
11. 小程序模板中直接使用的 Vue 组件，优先从组件 `.vue` 文件直接 import；不要只依赖 barrel export（如 `@/schema`、`@/components/index`）让编译器推导，否则可能漏生成页面 `usingComponents`。

---

> **详细规范**：完整章节（实现细节 / 示例 / 边界）见 [references/uniapp-skill-core.md](references/uniapp-skill-core.md)，按需读取，不要整篇加载。
