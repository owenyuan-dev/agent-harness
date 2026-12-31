---
name: vue-admin-skill
description: "Use when building or reviewing Vue 3.5 + Naive UI admin panels: TypeScript components, composables, Pinia, Router guards, Shadow DOM widgets, data tables, dynamic routes, permission guards, and Alova/Axios request layers. Trigger words: Vue 3, composable, Pinia, Vue Router guard, Naive UI, Vue admin, data table, permission guard, Shadow DOM widget."
metadata:
  applicable_flavors: "vue-admin,fullstack"
---

# Vue 3 + Naive UI 中后台生产工程入口

> 一个技术栈只保留一个常驻入口；详细规则按任务读取 `references/`。

## 路由

| 任务 | 读取 |
| :--- | :--- |
| Vue 3.5 / TS 组件 / composable / Pinia / Router guard / Shadow DOM | `references/vue3-typescript.md` |
| Naive UI 表格/弹窗/表单/权限守卫/动态路由/Alova/Axios | `references/naive-ui-admin.md` |

## 常驻铁律

1. 统一 `<script setup lang="ts">`；禁止 `any` / `as any`，长整数 ID 全链路字符串化。
2. 禁止直接解构 `reactive` / Pinia 状态；派生状态用 `computed`，禁止用 `watch` 手动同步。
3. 请求统一走项目请求层；401 刷新单飞；路由守卫与按钮权限双校验。
4. Shadow DOM 挂件隔离宿主 CSS；所有监听、定时器在卸载时清理。
