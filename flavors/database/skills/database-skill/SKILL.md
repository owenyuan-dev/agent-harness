---
name: database-skill
description: "Use when designing or reviewing relational schemas/migrations (PostgreSQL/MySQL/pgvector), Redis caching, Lua rate limits, distributed locks, idempotency, and async job queues (BullMQ/ARQ/Celery). Trigger words: PostgreSQL, MySQL migration, Drizzle migration, Prisma migration, Alembic, Flyway, pgvector, slow SQL, 慢 SQL, Redis, 分布式锁, 幂等去重, 异步队列, BullMQ, ARQ, Celery."
metadata:
  applicable_flavors: "database,backend-node,backend-python,backend-java,fullstack"
---

# 数据库与缓存生产工程入口

> 一个技术栈只保留一个常驻入口；详细规则按任务读取 `references/`。

## 路由

| 任务 | 读取 |
| :--- | :--- |
| 关系型建模 / 迁移 / 索引 / 并发锁 / pgvector | `references/relational-sql-migration.md` |
| Redis Key / Lua 原子限流 / 分布式锁 / 异步队列 | `references/redis-cache-queue.md` |

## 常驻铁律

1. 迁移遵循 Expand-Contract；破坏性 DDL 必须人工豁免与回滚方案。
2. 金额禁用浮点；多租户表强制 `tenant_id` 且置于联合索引首列。
3. 缓存/锁/限流必须设 TTL；多步状态操作必须原子化（Lua / 事务 / 唯一索引）。
4. 严禁生产 `KEYS *`、BigKey、无界队列与无限重试；队列必须配置死信。
