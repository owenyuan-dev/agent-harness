---
name: react-nextjs-skill
description: "Use when building or reviewing React 19 + Next.js App Router apps: RSC/client boundaries, Route Handlers, Middleware, TanStack Query/Zustand/RHF+Zod state, hooks, derived state, and re-renders. Trigger words: Next.js App Router, Server Component, Route Handler, TanStack Query, Zustand, React Hook Form, React component, custom hook, derived state, re-render."
metadata:
  applicable_flavors: "react-nextjs,fullstack"
---

# React 19 + Next.js App Router 生产工程入口

> 一个技术栈只保留一个常驻入口；详细规则按任务读取 `references/`，不要一次全量加载。

## 路由

| 任务 | 读取 |
| :--- | :--- |
| App Router / RSC / Client 边界 / Route Handler / Server Action / SSE UI | `references/nextjs-app-router.md` |
| TanStack Query / Zustand / React Hook Form + Zod | `references/react-state-query.md` |
| React 组件、Hooks、派生状态、重渲染、错误边界 | `references/react-typescript.md` |

## 常驻铁律

1. 默认 Server Component；`'use client'` 只下沉到最小交互叶子，通过 `children` 插槽穿透保持 RSC。
2. 服务端密钥/数据库/模型调用严禁 `NEXT_PUBLIC_`；服务端专属模块加 `import 'server-only'`。
3. 服务端远程状态归 TanStack Query，跨组件 UI 瞬态归 Zustand，表单归 RHF + Zod；禁止用 `useEffect` 计算派生状态。
4. 订阅、定时器、流式连接与 `AbortController` 必须在卸载/断连时对称清理。
5. 类型契约先行，禁止 `any` / `as any`；长整数 ID 全链路字符串化。
