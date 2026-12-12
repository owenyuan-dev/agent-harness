# Project Overview（项目事实源）

> 接入模板后请按真实项目改写本文件（写模型猜不到的真实事实，保持在 80 行内），改完删除 `.agents/.scaffold` 即可将规则校验切换为硬门禁。

## 1. 项目定位与架构

- **项目名称**：（填写项目名）
- **核心目标**：（一句话描述解决什么问题）
- **仓库形态**：（单仓 / Monorepo，列核心应用与共享包目录）

## 2. 关键目录地图

| 路径 | 职责 |
| :--- | :--- |
| `src/`（或 `apps/`） | 核心业务源码 |
| `packages/` | 多端共享契约 / 工具包（如有） |
| `tests/` / `e2e/` | 自动化测试 |
| `scripts/` | 工程与 AI 门禁脚本 |

## 3. 高频开发与单文件验证命令（优先快反馈）

```bash
# 开发启动
npm run dev

# 类型检查 / Lint / 单测（请替换为项目真实单文件命令）
npm run typecheck
npm run lint
npm test

# AI Harness 治理自检
npm run check
```
