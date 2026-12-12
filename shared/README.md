# shared/ — 公共层（flavor 无关）

> 任何 <UI_FRAMEWORK> 项目都通用的 AI 协作核心。技术栈相关位置用 `<PLACEHOLDER:>` 占位，由 [CHECKLIST](../CHECKLIST.md) 引导接入者填入。

## 定位

- **不绑定**任何具体 UI 库 / 请求库 / 路由方案 / 平台。
- **承载**与场景无关的「怎么做」：六阶段工作流、AI 编排骨架、<UI_FRAMEWORK> + TypeScript 基础、Review/Testing/门禁、输出模板、adapter 同步机制、hooks 五层模型。
- flavor（场景）与 enhancement（增强）在 shared 之上叠加专属内容。

## 包含

| 子目录 | 内容 | 来源处理 |
|--------|------|---------|
| `workflows/` | 7 workflow（development/bugfix/refactor/pr-review/release + jira-ops + frontend-delivery-flow） | bugfix/pr-review 直迁；development/refactor/release 泛化；jira-ops 为 Jira 操作层手册（依赖 <JIRA_TOOLKIT> 工具，未接入可删）；frontend-delivery-flow 为 7 步交付横向总览（非命令入口） |
| `skills/core/` | ~22 通用直迁 + 7 泛化（api/<STATE_LIB>/component/performance/env-debug/mcp-tools/+README） | 见下「通用 skill 清单」 |
| `skills/dev-*/` | 15 个 dev-* adapter（5 主工作流 + code-review/ponytail/delivery-lifecycle/requirement-breakdown + 4 交付 gate + 2 Jira 操作；<MULTI_PLATFORM_STACK> flavor 另有 dev-app-review，合计 16 命令） | 强制约束泛化（去 <HTTP_LIB>/uniStorage/config/projects）；触发词以 frontmatter 为单一来源 |
| `skills/README.md` | 双场景路由表（先选 flavor 再路由） | ★ 核心抓手 |
| `rules/` | git-commit（直迁）/ high-risk + platform（泛化） | |
| `templates/` | 13 输出模板（api/store/component/page/pr/hook/changelog/bug-report/release-note/test-plan/ai-review-report/monthly-retrospective/adapter-snippets） | 多数直迁，少数去业务示例 |
| `hooks/` | hook-policy / settings-examples（直迁）/ validation-checklist（泛化） | |
| `scripts/ai-hooks/` | 6 脚本 + lib（sync/setup/metrics/scan/post-edit/stop + lib/metrics） | ★ 纯 Node 内置零依赖，直迁 |
| `AGENTS.md` | AI 路由入口（技术栈占位符） | 泛化 |
| `.codex/hooks.json` | Codex hook 注册 | 直迁 |
| `.codebuddy-shared/` | CodeBuddy 共用 mdc（4 个） | ts-id/vue-ts 直迁；dev-workflow/project_rules 泛化（flavor 的 mdc 由 init 一并分发到 `.codebuddy/rules`） |

## 通用 skill 清单（core/）

**直迁（纯通用方法论）**：workflow-orchestration、context-economy、grilling、domain-modeling、codebase-design、architecture-audit、handoff、scheduled-audit、subagent-patterns、<FRAMEWORK>、review、testing、quality-gates、design-analysis、ui-verification、release、git-mr、<COMPOSABLES_LAYER>。

**泛化（去技术栈绑定）**：api、<STATE_LIB>、component、performance、env-debug、mcp-tools + README（路由表）。

**不在此层（移 flavor）**：<MULTI_PLATFORM_STACK>、nativebridge、ui-style（<UI_LIB> 版）→ 见 [flavors/<MULTI_PLATFORM_STACK>/skills/](../flavors/<MULTI_PLATFORM_STACK>/skills/)。

**不在此层（移 enhancement）**：<multi-project-config>、schema、theme-color、monitoring → 见 [../enhancements/](../enhancements/)。

## applicable_flavors frontmatter

每个 skill 文件头标注适用场景，路由表据此自动过滤：

```yaml
applicable_flavors: [<MULTI_PLATFORM_STACK>, admin-naive]  # 双场景（多数）
applicable_flavors: [<MULTI_PLATFORM_STACK>]               # 仅移动端（<MULTI_PLATFORM_STACK>/nativebridge/ui-style）
```

标注规则：
- `<MULTI_PLATFORM_STACK>` only：<MULTI_PLATFORM_STACK>-skill / nativebridge-skill / ui-style-skill（<UI_LIB> 版）
- 双场景：api / <STATE_LIB> / component / <COMPOSABLES_LAYER> / <FRAMEWORK> / review / testing / quality-gates / release / git-mr / env-debug / mcp-tools / 全部 AI 编排与治理类

## 占位符

shared 内出现的 `<PLACEHOLDER:>` 清单见 [../CHECKLIST.md](../CHECKLIST.md) §一。接入者填完后，shared 资产对所有场景生效。

## 与其他层的关系

```
shared（公共，必装）
  + flavors/<name>（场景专属，补技术栈约束 + 项目占位）
  + enhancements/<name>（可选增强，补重型能力）
= 完整的 .agents/ 工作区
```

init 脚本会按选择合并这三层到目标项目，最终产物是单一的 `.agents/`（与源项目结构一致），接入者无感知分层。
