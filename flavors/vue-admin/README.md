# Flavor: `vue-admin`（Vue 3 + TypeScript + Naive UI 中后台与可嵌入挂件）

> 面向 Vue 3.5+、Vite、TypeScript、Pinia、Vue Router、Naive UI 管理后台与可嵌入 Shadow DOM Web 挂件的轻量高密度工程规范。

## 包含 Skills

| Skill | 覆盖重点 |
| :--- | :--- |
| `vue3-typescript-skill` | `<script setup lang="ts">`、响应式陷阱、Pinia 状态分层、Shadow DOM 样式隔离挂件 |
| `naive-ui-admin-skill` | Naive UI 表格/弹窗/表单契约、权限指令/路由守卫、Alova/Axios 请求收敛层 |

## 安装

```bash
# 单独安装 Vue 中后台
node init-template.mjs /path/to/app --preset=frontend-admin-vue --yes --setup

# 组合全栈（Vue 3 + Python + Java + Database + Fullstack）
node init-template.mjs /path/to/app --flavor=vue-admin,backend-python,backend-java,database,fullstack --yes --setup
```
