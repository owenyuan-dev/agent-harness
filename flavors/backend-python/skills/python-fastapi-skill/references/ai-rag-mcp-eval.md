# Hybrid RAG、FastMCP Server、LangGraph HITL 与评测驱动规范

> 适用于 Python AI 引擎（FastAPI + pgvector/BM25 + LangGraph + MCP + Langfuse）。目标：召回隔离不越权、工具调用可控、改动效果可量化。

## 1. Hybrid RAG（向量 + BM25 融合）红线

1. **多租户/知识库权限前置过滤**：向量检索（pgvector HNSW）与全文检索（BM25）必须在同一 SQL 查询的 `WHERE tenant_id = :tid AND kb_id = ANY(:allowed_kbs)` 中过滤，**严禁先全局 Top-K 再在内存过滤**（会导致跨租户泄露或后置过滤空召回）。
2. **RRF 融合与引用溯源**：向量与 BM25 分数尺度不同，统一用 Reciprocal Rank Fusion（RRF）融合后再重排；每条最终上下文块保留 `doc_id` / `chunk_id` / `page` 元数据供前端引用溯源。
3. **文档切块幂等与防阻塞**：PDF / DOCX / 表格解析在独立线程池或后台 Worker 执行；文档重索引采用“版本化写入 + 原子切换 + 清理旧块”，防止更新中途检索返回残缺片段。

## 2. FastMCP / 业务 MCP Server 规范

- **读写分离与最小权限**：每个 Tool 显式声明只读查询还是有副作用写操作；写操作 Tool 必须幂等（带 `idempotency_key`）并在客户端触发人工确认或审批流。
- **强 Schema 契约**：所有 Tool 入参/出参用 Pydantic v2 模型定义清晰字段描述与边界约束（如 `limit <= 50`），拒绝无界全表扫描。
- **上下文鉴权透传**：从请求头提取并校验调用方 `tenant_id` / `user_id`，**绝不相信大模型在 Tool 参数里自己填的 `tenant_id`**。

## 3. LangGraph HITL 与可观测性

- **持久化 Checkpointer**：需要人工审批（`interrupt()`）或多轮续跑的图状态必须落库（如 `PostgresSaver`），并用 `(tenant_id, thread_id)` 双键隔离防串会话。
- **硬预算防死循环**：所有 Graph 执行必配 `recursion_limit` 与单节点 `asyncio.wait_for` 超时；工具异常返回结构化错误供节点优雅降级，不把未捕获栈直接中断整图。
- **Trace 可观测（Langfuse / OpenTelemetry）**：每次请求绑定 `trace_id` / `session_id`，记录各节点耗时、召回命中数、Token 消耗与降级原因；Trace 元数据同样遵守密钥与隐私脱敏红线。

## 4. 评测驱动开发（Eval-Driven Development）

- **禁止凭“人工问两句感觉变好了”合入核心 AI 改动**：修改切块策略、检索权重、Rerank、Prompt 或 Agent 路由后，必须运行黄金评测集（如 `eval/` 下的检索召回率 / MRR / 忠实度 / Agent 路由准确率）并对比改动前基线。
- **Badcase 固化**：线上或联调发现的典型错答、越权 SQL 或路由失误，脱敏后追加为回归用例进入黄金集，防止后续迭代回退。
