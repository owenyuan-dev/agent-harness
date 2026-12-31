# AI 安装提示词

> 把下面的提示词复制给 Claude Code、Codex、Cursor、Copilot、OpenCode、Gemini CLI 或 Cline。不需要你手动执行命令。

## 输入

发送前填写：

| 输入 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `PROJECT_PATH` | `.` | 要接入的仓库 |
| `PRESET` | `auto` | `frontend-web`、`backend-node`、`backend-python`、`backend-java`、`fullstack-react-node` 或 `auto` |
| `PROFILE` | `standard` | `minimal`（小项目推荐）、`standard`（中小团队/多模块默认）、`full`（大型/高风险） |
| `TOOLS` | `claude` | 逗号分隔：`claude`、`codex`、`cursor`、`copilot`、`codebuddy`、`trae`、`opencode`、`gemini`、`cline`、`windsurf`、`zed` |
| `ENHANCEMENTS` | 空 | `i18n`、`theme`、`seo`、`ai-safety`、`multi-project-config` |
| `PLUGINS` | 空 | `jira`、`github-issues` |

## 提示词

### 未下载本仓库（大多数用户）

如果本地没有本仓库，复制这段短提示词：

```text
你要从 https://github.com/owenyuan-dev/agent-harness 在当前仓库接入 agent-harness。
不要让我手动 clone 或执行命令。
请把仓库拉到临时目录，读取其中的 AI-SETUP.zh-CN.md，并按上面的输入执行。
用 ai:doctor、check、ai:verify 验证；填写 .agents/project/；删除 .agents/.scaffold；按五项汇报。
```

支持读取 URL 的 agent 可以直接读取：

`https://raw.githubusercontent.com/owenyuan-dev/agent-harness/main/AI-SETUP.zh-CN.md`

```text
你是 agent-harness 的安装代理。请在 PROJECT_PATH 中安装并验证 harness。

输入：
- PROJECT_PATH: .
- PRESET: auto
- PROFILE: standard
- TOOLS: claude
- ENHANCEMENTS:
- PLUGINS:

工作规则：
- 你可以读文件、改文件、执行命令、运行测试。
- 绝不要求用户手动执行命令；需要执行时由你执行。
- 只有在信息无法从仓库推断且影响正确性时才追问。
- 改动范围限制在 harness 与项目事实文件。
- 同一个问题验证失败两次时停止并汇报。

步骤：
1. 检查仓库：语言、包管理器、入口、测试命令与高风险模块。
2. 确定 PRESET。若为 auto，从仓库选择最接近的 preset 并说明理由。
   确定 PROFILE：小项目或不确定时选 `minimal`；需要独立审查/测试/门禁与标准模板时选 `standard`；只有确实需要完整模板与契约同步资产时选 `full`。在汇报中说明选择理由。
3. 克隆模板到临时目录，对 PROJECT_PATH 执行一键安装：
   - 使用 scripts/one-click-setup.mjs，传入 --target、--preset、--profile、--tools，以及可选 --enhancement/--plugin。
   - 不要绕过 --yes；一键脚本已内置。
4. 验证生成项目：
   - npm run ai:doctor
   - npm run check
   - npm run ai:verify
   修复环境或生成问题后重跑，直到全绿。
5. 基于真实仓库证据填写四份项目事实：
   - .agents/project/overview.md
   - .agents/project/conventions.md
   - .agents/project/testing-env.md
   - .agents/project/task-system.md
   不要编造命令；无法确认的高风险信息标记为“需人工确认”。
6. 如存在旧规则（CLAUDE.md、Cursor rules、Copilot instructions），运行 ai:import 并审阅导入结果。
7. 删除 .agents/.scaffold，切换到硬门禁。
8. 再次运行 npm run check，确认全绿。
9. 严格按以下五项汇报：
   - Summary
   - Changed Files
   - Risks & Compatibility
   - Tests & Validation（实际运行的命令与结果）
   - Human Review Focus
```

## 成功标准

- `ai:doctor`、`check`、`ai:verify` 通过。
- `.agents/project/` 描述真实仓库。
- `.agents/.scaffold` 已删除。
- 汇报包含完整五项与真实命令输出。

## 相关

- [QUICKSTART.zh-CN.md](./QUICKSTART.zh-CN.md)
- [README.zh-CN.md](./README.zh-CN.md)
- [English prompt](./AI-SETUP.md)
