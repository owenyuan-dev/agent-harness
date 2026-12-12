# 测试环境、接口调试与测试账号地图（Testing Environment & Accounts）

> 本文件入 Git，作为 AI 与开发者跨会话测试的**唯一非敏感事实源**。
> **安全红线**：本文件**严禁**写入真实生产密码、真实 API Key 或线上用户数据；本地开发测试密码统一通过被 `.gitignore` 忽略的 `.env.test` 注入。

---

## 1. 本地服务与调试入口

| 服务 | 本地地址 | 端口 | 健康检查 / 文档入口 | 启动命令 |
| :--- | :--- | :---: | :--- | :--- |
| **API 后端** | `http://127.0.0.1:<API_PORT>` | `<API_PORT>` | `GET /api/v1/health` · `/docs` | `pnpm dev:api` |
| **Web 用户端 (PC+H5)** | `http://localhost:<WEB_PORT>` | `<WEB_PORT>` | `/` | `pnpm dev:web` |
| **Admin 管理后台** | `http://localhost:<ADMIN_PORT>` | `<ADMIN_PORT>` | `/` | `pnpm dev:admin` |

---

## 2. 幂等测试数据准备（Seed & Reset）

```bash
# 1. 启动本地隔离数据库与缓存容器
pnpm infra:up

# 2. 推送 Schema 并幂等灌入 3 个标准本地测试角色与示例数据（可重复执行）
pnpm db:push
pnpm db:seed
```

---

## 3. 本地固定测试角色矩阵（Dev / Test Only）

> 真实密码值维护在本地 `.env.test`（参考 `.env.test.example`），本表只登记角色语义、固定邮箱与环境变量名。

| 角色标识 | 固定测试邮箱 | 权限 / 套餐等级 | 密码环境变量 | 典型测试场景 |
| :--- | :--- | :--- | :--- | :--- |
| `FREE_USER` | `free@example.local` | `USER` / `FREE` | `TEST_FREE_PASSWORD` | 注册登录、普通 CRUD、免费配额超限 `429`、水平越权拦截 |
| `PRO_USER` | `pro@example.local` | `USER` / `PRO` | `TEST_PRO_PASSWORD` | 付费免限流验证、高级功能与跨用户数据隔离对比 |
| `ADMIN_USER` | `admin@example.local` | `ADMIN` / `PRO` | `TEST_ADMIN_PASSWORD` | 独立管理后台登录、运营审计、队列监控与权限拦截 |

---

## 4. 登录态缓存与接口冒烟规范

1. **E2E 登录态复用**：登录态快照统一保存在 `e2e/.auth/{free,pro,admin}.json`（已加入 `.gitignore`），避免每条用例重复登录。
2. **常用测试命令**：
   - L1/L2 单测与接口集成：`pnpm test`
   - L3 确定性 E2E：`pnpm test:e2e`
   - L4 交互式浏览器验收：触发 `/dev-test verify` 或委派 `qa-verifier`
3. **测试专用辅助接口红线**：如项目提供重置配额/清理测试数据的内部辅助端点，必须强校验 `NODE_ENV !== "production"`，生产环境严禁注册。
