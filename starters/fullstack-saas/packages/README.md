# packages/ 约定

放置跨应用共享包：

| 目录 | 职责 |
| --- | --- |
| `contract/` | Zod 契约、错误码、分页与健康检查 schema，唯一真源 |
| `api-client/` | HTTP/SSE SDK：双 Token、单飞 401 刷新、跨 chunk 帧解析 |
| `ui/` | Web + Admin 共享组件与设计 token |
| `i18n/` | 类型化词典 |

红线：

- 共享包不依赖具体 app；不引入业务表结构。
- contract 变更先改 schema，再生成/更新客户端类型，最后改消费方。
- api-client 不读取全局可变状态；配置由创建时注入。
