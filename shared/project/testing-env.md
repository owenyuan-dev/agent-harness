# Testing Environment（本地测试地图 · 入 Git）

> 仅记录端口、健康检查、造数命令与固定本地测试角色，**严禁在此文件写入真实密码、Token 或 API Key**（凭证仅放 `.gitignore` 忽略的 `.env.test`）。

## 1. 本地服务与健康检查

| 服务 | 本地地址 | 健康检查接口 | 启动命令 |
| :--- | :--- | :--- | :--- |
| Web / 前端 | `http://localhost:3000` | `/` | `npm run dev` |
| API / 服务端 | `http://localhost:4000` | `/health` | `npm run dev:api` |

## 2. 幂等测试数据与角色

- **造数命令**：（如 `npm run db:seed` — 必须可重复执行且幂等）
- **固定本地测试角色**（密码从 `.env.test` 读取）：
  - `STANDARD_USER`：普通用户主路径验证
  - `PRO_USER`：付费/配额与高级能力验证
  - `ADMIN_USER`：后台与权限隔离验证

## 3. 自动化测试命令

- **L1/L2 单测与集成测试**：`npm test`
- **L3 核心 E2E**：`npm run test:e2e`（登录态缓存放 `.gitignore` 忽略目录）
