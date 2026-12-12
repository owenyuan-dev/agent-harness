# apps/ 约定

放置可独立部署的应用包，每个目录自带 `package.json`：

| 目录 | 角色 | 备注 |
| --- | --- | --- |
| `api/` | Fastify/NestJS 服务端 | 端口 `<API_PORT>`，提供 `/docs` |
| `web/` | Next.js App Router | PC + H5 响应式，standalone 输出 |
| `admin/` | Vite React SPA | 独立运营后台 |
| `mobile/` | 可选 | 共享 contract / api-client |

要求：业务代码只在 apps 内；跨应用复用放 `packages/`；每个 app 的 `dev/build/test/typecheck` 脚本可被 turbo 调用。
