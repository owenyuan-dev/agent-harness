# ai-profiles —— codex / dsh / zcode / claude 统一配置（副本，不含密钥）

本目录是本机 `~/.config/ai-profiles/` 的**可入库源**，与 `ai-template` 的 Harness Library 同仓维护；
`~/.config/ai-profiles/` 由仓库部署命令生成/更新，完整说明见本文件。

## 从仓库部署

```bash
# 在 ai-template 仓库根执行
npm run profiles:deploy -- --dry-run   # 预览白名单同步，不写文件
npm run profiles:deploy                # 同步到 ~/.config/ai-profiles（保留 keys.env / 备份 / 生成物）
npm run profiles:deploy -- --with-tests
npm run profiles:deploy -- --template-root=$HOME/projects/ai-template  # 跨路径部署时写入 templateRoot
npm run profiles:test                  # python3 ai-profiles/test_sync.py
```

部署只同步白名单文件；覆盖前把有差异的文件备份到 `~/.config/ai-profiles/backup-deploy-<stamp>/`，不会触碰 `keys.env`、`aliases.zsh`、`claude/`、`backups/`。

## 新电脑首次初始化

1. 安装 Node 20+、Python 3.12+、git；按需安装 `codex` / `claude` / `dsh` / `zcode`。
2. clone 母仓到 `~/projects/ai-template`，在仓库根执行 `npm run profiles:deploy -- --template-root=$HOME/projects/ai-template`。
3. 通过安全通道导入 `~/.config/ai-profiles/keys.env` 并执行 `chmod 600`（不要提交到 Git）；macOS 可用 `ai-sync keys push/restore`。
4. 执行 `python3 ~/.config/ai-profiles/sync.py`，再用 `python3 ~/.config/ai-profiles/sync.py --check` 确认无漂移。
5. 全局共享 skills 位于 `~/.agents/skills/`（Codex 会自动作为 Skill root 发现）。从旧机器安全同步该目录与 `~/.agents/.skill-lock.json`，或按 `global-skills.json` 执行 `ai-sync skills apply`；不要全局安装同名 `dev-*`。
6. 业务项目按顺序执行：clone → `pnpm install` → `pnpm run ai:materialize` → `pnpm run ai:setup-adapters` → `pnpm run ai:mcp` → `pnpm run ai:doctor` → `pnpm run check`。非 pnpm 项目使用自包含脚本或直接调用母仓脚本。
7. 验证 Codex：在项目目录执行 `codex debug prompt-input | rg 'Skill roots|dev-development'` 与 `codex mcp list`；首次打开项目按提示 Trust，或写入 `[projects."<path>"] trust_level = "trusted"`。

| 文件 | 说明 |
| :--- | :--- |
| `providers.json` | provider / 模型 / 默认模型 / `anthropic` 端点 / `cliAlias` 唯一数据源（4 个渠道，默认 `opencode-go` + `deepseek-v4.1-flash`） |
| `mcp.json` | MCP 服务器与 pack 唯一数据源（目录 6 个，默认 `core` 3 个；`ui` / `spec` / `code` 按需启用；npx 版本全部固定） |
| `AGENTS.md` | 全局指令唯一来源（`~/.codex/AGENTS.md`、`~/.zcode/AGENTS.md`、`~/.dsh/AGENTS.md`、`~/.claude/CLAUDE.md` 软链到这里） |
| `global-skills.json` | 全局 Skill 清单（`templateRoot` / `strategy` / `targets` / `externalPolicy` / `skills`）；支持本地 `ai-template` 字符串条目与外部来源对象条目，不复制 Skill 正文 |
| `sync.py` | 同步 provider / MCP / AGENTS 软链 / 别名到四端；`plan` 看 diff、`verify` 逐渠道探活、`keys` 管 macOS 钥匙串、`--check` 查漂移、`--default <id>` 切默认渠道、`--mcp-packs` 选择 MCP packs |
| `keys.env.example` | 密钥模板（复制成 `~/.config/ai-profiles/keys.env` 后填真实 Key，chmod 600） |
| `install-macos.sh` | macOS 一键安装（幂等，覆盖本地改动前自动备份，缺 dsh/zcode/claude 自动跳过） |
| `model-catalog.json` | codex 用的 DeepSeek 模型元数据（安装脚本会与内置目录合并） |
| `test_sync.py` | 零依赖 unittest：校验 providers/MCP schema、四端渲染、managed 段幂等、AGENTS 软链备份（不会写真实用户配置） |

`sync.py` 运行时还会在 `~/.config/ai-profiles/` 生成两份派生产物（不入库）：

| 产物 | 内容 |
| :--- | :--- |
| `aliases.zsh` | `ai-sync`、`codex-<别名>`、`claude-<别名>`；`~/.zshrc` 只 source 这一份，新增渠道无需改 shell 配置 |
| `claude/<provider>.json` | 每个渠道一份 Claude Code settings（600，含 Key），供 `claude --settings` 切换 |
| `backups/<run>/` | `apply` 写入前自动备份受管文件（目录 700；可能含 Key，不入库、不随意跨设备复制） |

## 日常命令

```bash
ai-sync              # apply：写四端配置 + 软链 + MCP + 别名
ai-sync plan         # 只看 diff（Key 自动打码），不写任何文件
ai-sync verify       # 逐渠道打一次最小请求，报告状态码/延迟/模型（失败 exit 1）
ai-sync --check      # 只查漂移，有差异 exit 1
ai-sync --default deepseek --model deepseek-v4-pro
ai-sync --mcp-packs=core,ui   # 机器级临时启用额外 MCP pack
ai-sync keys status   # Key 在钥匙串 / keys.env 的分布（值打码）
ai-sync keys push     # 把 keys.env 的 Key 写入 macOS 钥匙串
ai-sync keys restore  # 从钥匙串重建 keys.env（先自动备份）

# 全局 Skill 清单（调用 ai-template/shared/scripts/install-global-skills.mjs）
ai-sync skills plan   # 查看目标目录状态（只读）
ai-sync skills check  # 有缺失/漂移/stale/foreign/dangling 时 exit 1（copied 会比对源内容）
ai-sync skills apply  # 按 global-skills.json 安装/刷新（默认 --copy）
ai-sync skills audit  # 审计外部 Skill 的 commit/hash/年龄/签名与安装状态

# 写前备份（每次 apply 自动生成 backup run）
ai-sync backups             # 列出备份 run 与文件数
ai-sync backups <run-id>    # 恢复指定 run（恢复前自动备份当前状态）
ai-sync backups prune       # 清理旧备份（默认保留最新 20 份）

# 源文件与渲染回归测试（纯标准库，不读写真实用户配置）
python3 test_sync.py
```

Key 读取优先级：**macOS 钥匙串（service `ai-profiles`，account = 环境变量名）> keys.env**。
所以 keys.env 为空时 `sync.py` 仍能生成配置；但 codex / dsh 的 shell 环境仍需 keys.env，
keys.env 请保持 600，钥匙串当权威备份与恢复源。

## MCP core / packs 分级

`mcp.json` 同时维护服务器目录、`defaultPacks` 与 `packs`，默认只向四端同步 `core`：

| pack | 默认 | 服务器 | 说明 |
| :--- | :--- | :--- | :--- |
| `core` | 是 | `context7` / `open-websearch` / `mcp-deepwiki` | 全局基线，四端默认启用 |
| `ui` | 否 | `Playwright` | 浏览器自动化 |
| `spec` | 否 | `spec-workflow` | 与 `.agents/changes` 二选一，避免双 Spec 事实源 |
| `code` | 否 | `serena` | 语义代码检索 / LSP |

- **机器级**：`AI_PROFILES_MCP_PACKS=core,ui ai-sync` 或 `ai-sync --mcp-packs=core,ui` 可临时切换四端启用的 pack；未选中的目录内 server 会从 Claude user scope 清理。
- **项目级**：在 `.agents/stack-profile.json` 写 `"mcpPacks": ["ui"]`，再在项目执行 `ai-harness mcp`（或 `pnpm run ai:mcp`）。生成器只写非 `defaultPacks` 的 server：Claude Code 写项目根 `.mcp.json`（例如仅 `Playwright`，首次打开需批准），Codex 写受管 `.codex/config.toml`（保留项目自定义 TOML 内容）；不会重复或覆盖全局 core。
- **备份**：生成器更新已有 `.mcp.json` 或 `.codex/config.toml` 前会备份到 `.agents/.mcp-backups/`，建议将该目录加入项目 `.gitignore`。
- **其他端**：DSH / ZCode 仍读取全局 pack 选择，需要机器级切换时使用 `ai-sync --mcp-packs=...`。

## 四端落点

| 端 | 读取的配置 | 切渠道方式 |
| :--- | :--- | :--- |
| codex | `~/.codex/config.toml` + `~/.codex/<id>.config.toml` | `codex` / `codex-bl` / `codex-hs` / `codex-ds` / `codex-go` |
| dsh | `~/.dsh/cordis.patch.yml` | 应用内选模型 |
| zcode | `~/.zcode/v2/provider_config.json` | 应用内选模型 |
| Claude Code | `~/.claude/settings.json`（默认）+ `claude/<id>.json` | `claude` / `claude-bl` / `claude-hs` / `claude-ds` / `claude-go` |

## 各渠道 Anthropic 兼容端点（Claude Code 用，2026-12-30 实测）

| provider | baseUrl | Anthropic 模型 | 认证 |
| :--- | :--- | :--- | :--- |
| `bailian` | `https://token-plan.cn-beijing.maas.aliyuncs.com/apps/anthropic` | `deepseek-v4.1-flash-1214` | `x-api-key` |
| `huosan` | `https://ark.cn-beijing.volces.com/api/plan` | `deepseek-v4.1-flash` | `x-api-key` |
| `deepseek` | `https://api.deepseek.com/anthropic` | `deepseek-v4-pro`（或 `deepseek-flash`） | `x-api-key` |
| `opencode-go` | `https://opencode.ai/inference/go/anthropic` | `deepseek-v4.1-flash` | Bearer + `x-opencode-session` |

> OpenCode Go 的 Anthropic 端点必须带 `x-opencode-session` 头（缺失会返回 400 `MissingSessionID`），
> 由 `providers.json` 的 `anthropic.headers` 用 `{tool}` 占位自动渲染。
> `anthropic.contextTokens` 写入 `CLAUDE_CODE_MAX_CONTEXT_TOKENS`，避免 Claude Code 对未知模型按 1M 上下文估算。

共享 skills 不在本目录，统一放在 `~/.agents/skills/`；跨设备同步时请同时同步 `~/.config/ai-profiles/` 的密钥模板与 `~/.agents/skills/` 的受管 Skill。

Linux 上重建：在仓库根执行 `npm run profiles:deploy`，`keys.env` 填好后执行 `python3 ~/.config/ai-profiles/sync.py`。

`global-skills.json` 默认 `skills: []`，不会自动把 `ai-template` 的 `dev-*` 复制到全局：Claude Code 的
同名优先级是 personal > project，项目级 `dev-*` 与全局同名会互相覆盖。需要跨项目通用且稳定的 Skill 时
再显式加入清单，建议使用独立命名或确认所有项目使用同一版本；`templateRoot` 指向 `ai-template` 所在目录，
`strategy` 可设为 `copy`（跨设备稳定）或 `symlink`（跟随母仓即时生效），`targets` 默认 `agents,claude`。
2026-12-31 已将全局 `dev-orchestrate` 从 `~/.agents/skills` 与 `~/.claude/skills` 移出并备份，改由
`ai-template` 项目级 Skill 提供，避免 Claude personal > project 覆盖。
`skills check` 会对 `copied` 目录与 `templateRoot/shared/skills/<name>` 做内容比对，源已更新或本地被改动时
报告 `stale`；清单中出现 `dev-*` 时会提示可能与项目同名覆盖冲突。

`sync.py` 在 apply / plan / `--check` 前会校验 `providers.json` 与 `mcp.json`；结构不合法时直接输出
`INVALID providers.json` / `INVALID mcp.json` 并 exit 2，不写入任何配置。改动源文件后建议先跑
`python3 test_sync.py` 再执行 `ai-sync plan`。

`apply` 写入配置前会把现有文件复制到 `~/.config/ai-profiles/backups/<run>/`；`backups <run-id>` 恢复前会
再生成一份安全备份（输出 `SAFETY_BACKUP`）。备份目录权限为 700，可能包含 `zcode`/`claude` 配置中的密钥，
请勿提交到仓库或随意同步到不可信设备。

可选全局指令扩展：设置 `AI_PROFILES_EXTRA_AGENTS=opencode,gemini` 后，`sync.py` 会在对应父目录存在时额外维护
`~/.config/opencode/AGENTS.md` 与 `~/.gemini/GEMINI.md` 软链；默认不启用，避免意外影响其他工具。Gemini 的
`GEMINI.md` 与 Antigravity 共享，启用前请确认；`ai-sync --check` 会一并检查已启用的扩展目标。

### 外部 Skill 来源治理

`global-skills.json` 的 `skills` 同时支持本地字符串条目与外部来源对象条目，并可用 `externalPolicy` 统一收紧供应链策略：

```json
{
  "externalPolicy": { "minimumAgeDays": 7, "verifiedOnly": true },
  "skills": [
    "local-skill",
    {
      "name": "external-demo",
      "source": "github:owner/repo",
      "ref": "<40-char or 64-char commit SHA>",
      "path": "skills/external-demo",
      "cachePath": "~/.cache/ai-profiles/external-skills/external-demo",
      "commitDate": "2026-12-01T00:00:00Z",
      "computedHash": "<64-char sha256>",
      "verified": true,
      "signature": "gpg:<fingerprint> or sigstore/rekor proof"
    }
  ]
}
```

- **锁定规则**：`ref` 必须是完整 commit SHA（不接受分支/标签）；`computedHash` 必须匹配缓存目录内容——按相对路径排序（排除 `.git`、拒绝符号链接），对每个文件依次哈希 `path + \0 + bytes + \0` 后取 SHA-256。
- **安全策略**：`commitDate` 距当前必须不小于 `externalPolicy.minimumAgeDays`（默认 7 天）；`verifiedOnly=true`（默认）要求 `verified=true` 且 `signature`/来源证明非空；字段结构或策略不满足时 `global-skills.json` 直接判为无效并 exit 2。
- **安装前校验**：`skills plan/check/apply` 在调用安装器前校验缓存目录、Skill 名与内容 hash；外部 Skill 以 `--source=<cachePath>` 单独安装，`check` 对 `copied` 目标继续做 stale 比对。
- **审计**：`ai-sync skills audit` 逐项输出来源、commit、hash、年龄、verified/signature 与安装状态；任一策略失败或安装漂移时 exit 1。
- **缓存与更新**：外部目录由人工或 `npx skills` 拉取并固定到 `cachePath`；`ai-profiles` 不自动信任热榜、不自动更新外部 Skill。更新时先修改 `ref`/`commitDate`/`computedHash` 并重新审计。
