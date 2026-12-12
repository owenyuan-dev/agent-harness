# Changelog

本文件记录 `ai-template` 母仓自身的版本变化。格式参考 [Keep a Changelog](https://keepachangelog.com/)，版本遵循 [SemVer](https://semver.org/)。

## [Unreleased]

### Added
- `shared/presets/project-types.json`：项目类型 × 客户端形态 → 技术栈 preset 决策矩阵（13 个 preset，标注 verified / reference / planned）
- `init-template.mjs`：两步向导 + `--preset` / `--list-presets` / `--list-flavors`；`stack-profile.json` 增 `projectType` / `clientForm` / `preset` / `maturity`
- `check-skill-spec.mjs`：frontmatter 三件套硬校验 + 行数软提醒，接入 `npm run check` 与 CI
- 真 skill（core + flavor，共 63 个）补齐 `name` / `description` / `applicable_flavors`

### Changed
- `post-edit-check.mjs`：`.vue` script-setup 检查改为仅 Vue 系 flavor 启用，消除 React Web / 后端项目误报
- 文档接入 preset 用法（README / QUICKSTART）

## [0.2.0] - 2026-12-12

### Added
- `LICENSE`（MIT）、`CONTRIBUTING.md`、`SECURITY.md`、`CODE_OF_CONDUCT.md`、`CHANGELOG.md`
- `check-open-source-hygiene.mjs` 开源脱敏硬门禁，配套的 `npm run check:hygiene` / `npm run check`
- GitHub Actions CI：adapter 一致性 + 多栈 smoke init + 脱敏门禁

### Changed
- 对外工具清单统一为 **Claude Code / Codex / CodeBuddy / Trae**，取消 Cursor 入口分发
- 叙事改为 **Multi-Stack Harness Generator**，明确 `AGENTS.md` 为唯一权威入口
- 全仓脱敏：清理本地绝对路径、内部仓库/产品名、内部 Jira 前缀与业务字段，统一为 `<UPPER_SNAKE_CASE>` 占位符
- `shared/.codebuddy-cursor-shared/` 重命名为 `shared/.codebuddy-shared/`
- `enhancements/multi-project-config/` 下带内部项目名的 skill 文件重命名为通用名 `multi-project-config-skill.md`

### Notes
- 发布渠道：GitHub 优先；`package.json` 保留 `private: true` 以防误发 npm。
- 首版内置 flavor：`react-nextjs`、`backend-node`、`database`、`fullstack`。

## [0.1.0] - 2026-12-01

- 初始公开快照：`shared/` 中性内核 + `flavors/` 多栈模块 + `enhancements/` 可选能力 + `init-template.mjs` 一键初始化。
