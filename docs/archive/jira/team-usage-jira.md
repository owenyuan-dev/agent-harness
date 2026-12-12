# TEAM_USAGE — Jira 协作完整手册（归档）

> 从 2026 版 TEAM_USAGE 移出，保留完整通道、MCP/CLI 命令与生命周期细节。

## 三、Jira 怎么用（对齐 <JIRA_TOOLKIT> 工具仓库）

Jira 操作能力由独立工具仓库 **<JIRA_TOOLKIT>**（Python，零第三方依赖）提供，CLI 与 MCP 两条通道。操作层手册真源：`.agents/workflows/jira-ops.md`；工具侧安装与日常实战见工具仓库 `<JIRA_TOOLKIT>/docs/team-setup.md` 与 `USAGE_GUIDE.md`。

### 3.1 通道约定：MCP 读、CLI 写

| 通道 | 工具 / 命令 | 用途 | 权限 |
| ---- | ---- | ---- | ---- |
| MCP（个人全局注册 `<JIRA_TOOLKIT>` server） | `my_tasks` / `search` / `issue_info` / `wip_check` / `worklog_suggest` | 查任务、查详情、WIP 检查、工时补记建议 | 只读 / 建议 |
| MCP | `log_worklog` / `add_comment` | 记工时、加评论（最小写单元） | 写，确认后调用 |
| CLI | `start` / `submit-test` / `transition` / `create` 等 | 复合状态流转（MCP **有意不暴露**） | 写，人工确认后执行 |

`start` / `submit-test` 等复合流转保持「CLI + 人工确认」路径，AI 不得代点；查询类任务 AI 可直接走 MCP。

### 3.2 MCP 工具速查（7 个，前缀 `mcp__<JIRA_TOOLKIT>__`）

| 工具 | 用途 | 关键参数 |
| ---- | ---- | ---- |
| `my_tasks` | 我的未关闭任务（按需求分组） | `work_dir` 可选 |
| `search` | JQL 自定义搜索 | `jql`（必填） |
| `issue_info` | 任务详情 + 子任务 + 工时 | `key`（必填） |
| `wip_check` | 进行中任务是否超上限（≤2，修复中 Bug 不计） | — |
| `worklog_suggest` | 工时补记建议（缺口=目标 8h−已记合计，按当天 Git 提交占比分配；**只建议不写入**） | `date` 可选 |
| `log_worklog` | 记工时（写，确认后调用） | `key`、`time` 必填 |
| `add_comment` | 加评论（写，确认后调用） | `key`、`text` 必填 |

> MCP 调用传 `work_dir` = 项目根绝对路径（客户端 cwd 不在项目时切换工作根）。

### 3.3 CLI 命令速查（按流程阶段）

```bash
# 已 pip install --user -e <工具仓库> 的成员：
python -m jira_workflow <command> [args]
# 未安装的成员：
python "$JIRA_WORKFLOW/run.py" <command> [args]
```

| 流程阶段 | 敲 | 产出 |
| ---- | ---- | ---- |
| ① 拆分补建 | `create --project <KEY> --parent <KEY> --summary "【前端】... 模块" --estimate 4h`（强制校验标题前缀 + 0.5~8h + 必填预估；批量拆分走 `dev-requirement-breakdown`） | 开发/自测子任务 |
| ② 领取任务 | `wip`（WIP 检查，处理中 ≤2）→ `start TASK-XXXX-NN`（未指派自动指派本人；子任务+主任务一起切「处理中」） | 状态就位 + WIP 无告警 |
| ③ 开发每日 | `worklog TASK-XXXX-NN --time 2h --comment "..."`；忘了记？`worklog-suggest`（只建议不写入，确认后逐条执行） | 工时真实反映进度 |
| ③ 阻塞 | `transition TASK-XXXX-NN --to 暂停 --comment "阻塞原因，@xxx"` + 同步发布负责人 | 状态暂停 + 备注 |
| ④ 提测前置 | `selftest-report TASK-XXXX --run-checks`（Jira 子任务完成度 + Git 提交 + lint/type-check/test 实测；人工补判定后 `--comment` 发布 Jira 评论） | 自测报告 |
| ④ 提测流转 | `submit-test TASK-XXXX --dry-run` 预演 → 确认无误去 `--dry-run` 正式执行（子任务关单 + Checklist 评论 + 主任务提测说明 + 转「提测」+ 群通知文案，四步自动完成） | Jira「提测」+ 群通知文案 |
| ④ 仅说明 | `submit-note TASK-XXXX --comment`（不动状态） | 提测说明评论 |
| ⑥ 修 Bug | `transition <BUG-KEY> --to 修复中` → 修复自测 → `submit-test <BUG-KEY>` 转回「提测」 | 状态流转 + 修复说明 |
| ⑦ 验收关单 | `close-task <KEY>`（验收记录评论 + 转完成态；未完成子任务不代关） | 验收记录 |
| 每日例程 | `morning-brief` + `team-report`（晨会）；`daily-report` + `worklog-suggest` + `nightly-review`（收尾） | 晨报 / 团队日报 / 夜间归档（个人全局需求，无 dev-* 入口，CLI 直用） |

全部 23 个命令见工具仓库 `README.md`；查询命令均支持 `--json` 供脚本消费。

### 3.4 Jira 状态流转速查

| 状态 | 含义 | 下一步 |
| ---- | ---- | ---- |
| 待处理 | 已拆分待领取 | → 处理中 |
| 处理中 | 开发中 | → 提测 |
| 暂停 | 阻塞（不计未完成工时） | → 处理中 |
| 提测 | 已交付测试 | 通过→已完成 / 有 Bug→修复中 |
| 修复中 | 修复 Bug | → 提测（回归） |
| 测试中 | 测试回归中 | → 已完成 |
| 重新打开 | 回归未通过 | → 修复中 |
| 已完成 / 关闭 | 验收通过上线 | —（归档） |

状态名不匹配（Jira 工作流调整）时先 `transition --list` 查可用流转，不臆造状态。

### 3.5 一次性配置（新成员 3 步 + MCP 注册）

```bash
# 1. 克隆工具仓库（团队共享；管理员维护 config.json）
git clone <团队仓库地址> ~/tools/<JIRA_TOOLKIT>

# 2. 个人凭据与配置放用户目录（对所有业务项目生效，不入库）
mkdir ~/.<JIRA_TOOLKIT>
cp ~/tools/<JIRA_TOOLKIT>/.env.example ~/.<JIRA_TOOLKIT>/.env            # 填 JIRA_TOKEN（PAT）
cp ~/tools/<JIRA_TOOLKIT>/personal.example.json ~/.<JIRA_TOOLKIT>/personal.json  # 填用户名/姓名/git.repos

# 3. 验证（在业务项目根执行，能看到任务列表即成功）
python ~/tools/<JIRA_TOOLKIT>/run.py my-tasks

# 可选：安装为全局命令
pip install --user -e ~/tools/<JIRA_TOOLKIT>
```

**Token 获取**：Jira 头像 → 个人资料 → Personal Access Tokens → Create token（建议设长或不过期），立即复制写入 `~/.<JIRA_TOOLKIT>/.env` 的 `JIRA_TOKEN=`。PAT 即你的身份与权限；泄露/离职在同一页面 Revoke。

**MCP 注册**（用户级注册一次，所有项目可用；AI 客户端的用户级 MCP 配置）：

```json
{
  "mcpServers": {
    "<JIRA_TOOLKIT>": {
      "command": "python",
      "args": ["<本机 <JIRA_TOOLKIT> 仓库路径>/run.py", "mcp-serve"]
    }
  }
}
```

CodeBuddy 一行命令（用户级，路径按本机实际）：

```bash
codebuddy mcp add --scope user <JIRA_TOOLKIT> -- python <JIRA_CLI_PATH> mcp-serve
```

### 3.6 运行位置拆分

| 命令类别 | 在哪运行 | 产出位置 |
| ---- | ---- | ---- |
| 查询 / 状态流转 / 提交归档 / 自测报告 | 工具仓库 ✅ 业务项目 ✅ | selftest 报告与归档产物落当前项目 |
| 报表 / 整体分析（晨报/团队日报/日报/夜间梳理/周报/月报） | **仅工具仓库**（业务项目内运行会被拒绝并提示） | 工具仓库（推荐 `report.output_dir` 配全局绝对目录，如 `~/jira-reports/daily-reports`） |

任务级命令（`start` / `worklog` / `submit-test` / `selftest-report`）在**项目根**执行（要读项目 Git 提交、跑 lint/type-check/test）。

### 3.7 一个任务的完整生命周期（实战，8 步）

以需求 `TASK-6497` 为例（真机走通记录，图文版见工具仓库 `USAGE_GUIDE.md`）：

```bash
# ① 建开发子任务 + 自测子任务（校验前缀/0.5~8h/经办人缺省=本人）
python -m jira_workflow create --project TASK --parent TASK-6497 \
    --summary "【前端】xxx开发 工作流模块" --estimate 4h
python -m jira_workflow create --project TASK --parent TASK-6497 --type 测试子任务 \
    --summary "【前端】xxx自测 工作流模块" --estimate 1h
# ② WIP 检查 + 领取（start 子任务会连同主任务一起切「处理中」）
python -m jira_workflow wip && python -m jira_workflow start TASK-XXXX-NN
# ③ 开发中：记工时 / 阻塞标记
python -m jira_workflow worklog TASK-XXXX-NN --time 3h --comment "..."
# ④ 提测前：自测报告（业务项目内先过 /dev-pre-test-check 判 Go + git-test-reset）
python -m jira_workflow selftest-report TASK-6497 --run-checks
# ⑤ 提测：dry-run 预演 → 正式执行
python -m jira_workflow submit-test TASK-6497 --dry-run
python -m jira_workflow submit-test TASK-6497 \
  --env "test 环境/分支" --account "test01/pwd/租户A" \
  --changes "本次改了什么" --impact "影响范围" --regression "重点回归点" --tester "测试同学姓名"
# ⑥ 修 Bug：transition --to 修复中 → 修复自测 → submit-test <BUG-KEY>
# ⑦ 验收关单：close-task TASK-6497
# ⑧ 仅发说明不动状态：submit-note TASK-6497 --comment
```

终态：主任务「提测」，开发/自测子任务「已完成」；群通知文案复制发群（@测试负责人，网页端评论补 @）。


