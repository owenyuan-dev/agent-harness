---
metadata:
  applicable_flavors: "all"
name: env-debug-skill
description: "Env Debug Skill — 规范 AI 处理环境配置、项目切换、代理与跨域、客户端调试、本地静态资源和联调问题。"
---

# Env Debug Skill（技术栈中性）

## 1. Skill 目标

规范 AI 处理环境配置、项目切换、代理与跨域、客户端调试、本地静态资源和联调问题。

关联文档：

- 项目环境与调试指南（`.agents/docs-guide/` 或项目 docs）
- `api-skill`、`release-skill`

## 2. 适用场景

- 启动项目失败。
- 切换租户 / 项目不生效。
- Web 接口跨域。
- 客户端真机请求失败。
- 构建白屏或配置未生成。
- 本地静态资源服务。
- 环境变量或 API 地址排查。

### 不适用

- 代码正确性评审 → `review-skill`
- 多项目 / 租户配置变更 → `multi-project-config` enhancement
- 发布检查与回滚 → `release-skill`

## 3. 配置体系

```text
环境文件（.env / .env.development / .env.test / .env.production）
多项目 / 多租户配置文件
自动生成的环境缓存（不手改）
构建模式与 API 地址
```

规则：

- 不手改自动生成的环境文件。
- 租户差异走多项目配置文件。
- 不在业务代码硬编码环境地址。
- 生产构建必须使用 build 命令与 production mode。
- 配置优先级以项目文档为单一事实源，不靠记忆。

## 4. 排查顺序

```text
1. 确认启动命令与目标环境
2. 确认环境变量是否被正确加载
3. 确认 API 地址 / 代理 / 跨域配置
4. 确认生成物是否已重新生成
5. 确认客户端形态专属配置（域名白名单 / 权限 / 证书）
6. 确认缓存与旧产物是否干扰
7. 确认日志与网络请求实际走向
```

## 5. 常用命令

按项目 `package.json` 实际脚本执行，不硬编码命令名。先读脚本，再运行：

```bash
<dev 命令>
<build 命令>
<lint / type-check 命令>
<静态资源服务命令>
```

约束：

- 启动前检查端口占用，不重复起服务。
- 不修改生产配置做本地调试。
- 排查结论写入 plan 或交接说明，避免下次重复踩坑。

## 6. 输出格式

```md
## Environment
## Symptom
## Root Cause
## Fix
## Verification
## Prevention（如何避免再次发生）
```

## 7. 禁止事项

- 禁止凭记忆猜测环境变量名。
- 禁止把生产密钥 / 地址写入仓库。
- 禁止跳过实际请求验证就下结论。
- 禁止用修改生成物的方式“修复”环境问题。
