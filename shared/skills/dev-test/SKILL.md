---
name: dev-test
description: "测试与验收统一入口：impact 模式扫描 Git Diff 产出高风险测试重点与回归清单；verify 模式执行本地交互式浏览器验收（Console/Network/双视口）。触发词：测试重点、影响面分析、回归清单、浏览器验收、联调验收、页面走查。"
metadata:
  applicable_flavors: "all"
---

# Test（影响面分析与运行态验收）

> 分清确定性回归与交互式验收：写自动化测试委派 `test-writer`，运行态浏览器联调委派 `qa-verifier`。

## 模式路由

| 模式 | 场景 | 必读参考 | 推荐委派角色 |
| :--- | :--- | :--- | :--- |
| `impact` | 提测/发版前分析改动影响面与回归重点 | `.agents/skills/testing-qa/SKILL.md` | `code-researcher` / `test-writer`（Tier 1/2） |
| `verify` | 开发后真页面交互、Console/Network/双视口验收 | `.agents/skills/testing-qa/references/browser-qa.md` | `qa-verifier`（Tier 1/2 只读独立会话） |

### 测试委派边界

- **无偏测试生成**：写自动化测试委派 `test-writer`（仅允许修改测试目录，严禁篡改业务源码），输入仅给 Spec/AC 与待测接口契约。
- **独立运行态验收**：`qa-verifier` 全程只读、不改业务源码；长耗时回归或跨端验收可按 `.agents/project/agent-routing.md` 走 `dev-orchestrate`（Tier 2）隔离执行，并贴真实命令输出或截图证据。

## `impact` 模式流程

1. 获取 `git diff --stat <base>...HEAD`（或工作区改动）与受影响模块列表。
2. 识别高风险链路（认证、权限、支付、配额、迁移、共享契约、全局中间件）。
3. 输出分层回归清单：**P0 必测主链路 / P1 边界与异常路径 / P2 兼容性与回归项**，标明建议执行层级（L1/L2/L3/L4）。

## `verify` 模式流程

1. 读 `.agents/project/testing-env.md` 与 `.agents/memory/testing-memory.md`，先确认服务健康与测试数据就绪。
2. 走查主路径 + 至少 1 条异常/空态路径，核验 **Console 0 未捕获报错**、**Network 0 非预期 4xx/5xx**、桌面 `1440x900` + 移动 `390x844` 无布局溢出。
3. 遇真实验证码/2FA/风控立即暂停交人工；验收完成后输出通过项、阻断项与建议固化为 L3 自动化用例的路径。
4. 慢上游、多语言与偶发时序失败按 `.agents/skills/testing-qa/references/browser-qa.md` §3 处理（首败优先、顺序复跑、禁止固定等待抢跑）。
5. 需要把关键流程验证固化为可重跑资产时，参考 `.agents/templates/verification-plan-template.md`（full 档提供或手动复制）并写入变更单或 `.agents/project/testing-env.md`。
