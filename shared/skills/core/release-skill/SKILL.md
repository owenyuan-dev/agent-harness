---
metadata:
  applicable_flavors: "all"
name: release-skill
description: "Release Skill — 规范 AI 辅助发布检查、发布说明、Changelog、回滚方案和发布后验证。AI 不能替代发布负责人做最终发布决策。"
---

# Release Skill（技术栈中性）

## 1. Skill 目标

规范 AI 辅助发布检查、发布说明、Changelog、回滚方案和发布后验证。AI 不能替代发布负责人做最终发布决策。

## 2. 适用场景

- 任意客户端形态的版本发布（以 `.agents/stack-profile.json` 为准）。
- 多项目 / 多环境构建。
- 热修复、灰度、回滚。
- 发布前 PR Review。

### 不适用

- 日常 diff Review → `review-skill`
- 环境联调与启动失败排查 → `env-debug-skill`
- 多项目配置变更 → `multi-project-config` enhancement

## 3. 发布关注点

配置来源（按项目实际情况）：

```text
环境配置 / 多项目配置 / 路由与应用配置源
生成产物目录（禁止手改）
构建与发布脚本
```

规则：

1. 不直接手改生成文件。
2. 生产发布优先使用 CLI 构建，保留命令与版本记录。
3. 多项目配置必须确认项目名、环境、客户端形态。
4. 原生容器构建前确认预处理脚本产物。
5. 需提审的形态确认合法域名、应用标识、包体与审核风险。

## 4. 发布检查

### 通用

- 分支和 commit 范围。
- 版本号与构建号。
- 环境变量与 API 地址。
- 静态资源路径与缓存策略。
- 可观测性 / 埋点环境。
- 已知问题。
- 回滚方案。

### 按客户端形态

按 `.agents/stack-profile.json` 中已装形态逐项检查；未涉及写「不涉及」：

| 形态类别 | 检查重点 |
|:--|:--|
| Web | 静态资源路径、登录回跳、支付回跳、浏览器兼容 |
| 轻应用 | 应用标识、合法域名、包体、权限说明、审核风险、真机预览 |
| 原生容器 | 包名 / Bundle ID、版本号、权限与隐私协议、支付/分享/上传/推送、真机验证 |
| 其他形态 | 平台分支标识、插件兼容、权限配置、模拟器或真机验证 |

## 5. 输出格式

```md
## Release Scope
## Build Command
## Config Checks
## Generated Files Sync
## Platform Checks
## Changelog
## Release Note
## Rollback Plan
## Post-release Verification
## Human Approval Required
```

## 6. 高风险规则

以下发布必须人工确认：

- 支付、订单、钱包、优惠券。
- 登录、权限、隐私协议。
- 平台权限变化。
- 应用标识 / 域名变化。
- 生产环境配置变化。
- 构建脚本变化。

## 7. Definition of Done

```text
[ ] 发布范围、版本、提交范围明确
[ ] 构建命令与产物明确
[ ] 环境与配置检查完整
[ ] 生成物已从源头重新生成
[ ] 高风险链路有人工确认
[ ] 回滚方案存在且可执行
[ ] 发布后验证清单已准备
```

## 8. 禁止事项

- 禁止 AI 单独决定发布。
- 禁止未确认环境就生成上线结论。
- 禁止无回滚方案发布高风险功能。
- 禁止自动修改生产配置并发布。
- 禁止忽略发布后验证。
