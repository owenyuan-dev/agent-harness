# flavors/database — 关系型数据库（PostgreSQL/MySQL + pgvector）与 Redis 工程层

> 跨语言通用（Node / Python / Java 全适用）的数据库建模、零停机迁移、慢查询调优、并发锁、向量检索与 Redis Lua/队列规范。

## 包含资产
- `skills/database-skill/SKILL.md`：数据库与缓存唯一常驻入口；按任务读取 `references/` 下的关系型迁移与 Redis 细则。
- `skills/database-skill/references/relational-sql-migration.md`：表结构建模、联合索引与 `EXPLAIN ANALYZE`、Expand-Contract 不停机迁移、悲观/乐观锁与幂等键、`pgvector` HNSW 检索。
- `skills/database-skill/references/redis-cache-queue.md`：Key 命名与穿透/击穿/雪崩防护、**Redis Lua 原子脚本**、分布式幂等锁、异步任务队列（BullMQ/ARQ/Celery）重试与死信。
- `rules/database-patterns.mdc`：SQL / Prisma / Alembic / Flyway 变更自动触发索引。
