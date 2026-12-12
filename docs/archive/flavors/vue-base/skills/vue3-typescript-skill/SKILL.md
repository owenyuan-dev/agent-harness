---
metadata:
  applicable_flavors: "<FRAMEWORK>,admin-naive"
name: vue3-typescript-skill
description: "Vue3 + TypeScript Skill — 本 Skill 是 Vue3 + TypeScript 的基础能力规范，用于约束 AI 在本项目中生成、修改、重构 Vue / TypeScript 代码时的基础语法、类型安全、响应式设计和可维护性。"
---

# Vue3 + TypeScript Skill

## 1. Skill 目标

本 Skill 是 Vue3 + TypeScript 的基础能力规范，用于约束 AI 在本项目中生成、修改、重构 Vue / TypeScript 代码时的基础语法、类型安全、响应式设计和可维护性。

本 Skill 只定义通用基础规则。更细的规则由专项 Skill 承担：

| 场景 | 使用 Skill |
| --- | --- |
| <FRAMEWORK> 页面、生命周期、导航、多端 | `.agents/skills/core/<FRAMEWORK>-skill.md` |
| 组件归属、Props / Emits / Slots、公共组件风险 | `.agents/skills/core/engineering-skill/references/component-skill/component-skill.md` |
| 组合式函数、分页、清理副作用 | `.agents/../composables-skill/SKILL.md` |
| API、接口类型、请求层、错误码 | `.agents/skills/core/api-skill/SKILL.md` |
| Pinia store、持久化、reset | `.agents/../pinia-skill/SKILL.md` |
| UI、<UI_LIB>、<CSS_SOLUTION>、安全区 | `.agents/skills/ui-style-skill/SKILL.md` |
| 测试计划和回归 | `.agents/skills/core/testing-skill/SKILL.md` |
| Code Review | `.agents/skills/core/review-skill/SKILL.md` |

## 2. 适用场景

- 修改 `.vue`、`.ts` 文件。
- 新增页面、组件、hook、store、service 的基础代码。
- 修复 TypeScript 类型问题。
- 重构响应式状态、computed、watch。
- Review Vue3 / TypeScript 基础规范。

### 不适用

- <FRAMEWORK> 页面生命周期、模块归属、多端平台分支 → `<FRAMEWORK>-skill.md`
- 请求层封装、接口类型、错误码 → `api-skill/SKILL.md`
- 组件归属、Props / Emits / Slots 约束 → `engineering-skill/references/component-skill/component-skill.md`
- 样式与主题 token → `ui-style-skill/SKILL.md`

## 3. 基础规则

AI 必须遵守：

1. 使用 Vue3 Composition API。
2. Vue SFC 使用 `<script setup lang="ts">`。
3. 新代码禁止使用 Options API。
4. 禁止无意义 `any` 和 `as any`。
5. Props、Emits、API 参数、API 响应、<BUSINESS_DOMAINS> state、表单状态必须有类型。
6. 复杂对象、列表项、接口数据必须抽明确 interface / type。
7. 派生状态使用 `computed`，不要在 `computed` 中产生副作用。
8. `watch` 只用于响应变化后的副作用，不滥用 deep watch。
9. 定时器、事件监听、订阅必须清理。
10. 代码必须可读、可 Review、可测试。

## 4. Vue SFC 基础结构

推荐结构：

```vue
<template>
  <view class="example-page">
    <!-- content -->
  </view>
</template>

<script setup lang="ts">
// imports

// types

// props / emits

// state

// computed

// watchers

// lifecycle

// methods
</script>

<style scoped lang="scss">
.example-page {
  // styles
}
</style>
```

规则：

- `<template>`、`<script setup lang="ts">`、`<style scoped>` 顺序保持稳定。
- import 放顶部，类型使用 `import type`。
- 业务方法按页面/组件阅读顺序组织，不把无关函数混在一起。
- 样式细节遵守 `.agents/skills/ui-style-skill/SKILL.md`。

## 5. TypeScript 类型规范

### 5.1 类型位置

本项目类型位置：

```text
src/typings/    手写业务类型
src/types/      自动生成类型，不手改
模块内 types.ts 局部类型
```

规则：

1. 手写业务类型优先放 `src/typings/` 或模块内 `types.ts`。
2. `src/types/` 为自动生成类型，优先通过 `pnpm openapi` 更新。
3. 页面临时类型只服务当前文件时可写在文件内。
4. 跨模块复用类型必须抽出，避免重复定义。

### 5.2 interface / type 使用

推荐：

- 对象结构使用 `interface`。
- 联合类型、字面量类型、工具类型组合使用 `type`。
- API 响应、表单状态、列表项必须明确字段是否可选或可空。

示例：

```ts
interface ProductItem {
  id: string
  name: string
  coverUrl?: string
  price: number
}

type LoadStatus = 'idle' | 'loading' | 'success' | 'error'
```

---

> **详细规范**：完整章节（实现细节 / 示例 / 边界）见 [references/vue3-typescript-skill-core.md](references/vue3-typescript-skill-core.md)，按需读取，不要整篇加载。
