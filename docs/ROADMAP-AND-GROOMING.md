# `ai-template` 整体演进规划、阶段性里程碑与开源梳理建议

> **版本**：v2.0 规划基线（2026-12-12）
> **仓库定位**：**个人开源名片“破圈奇兵” + 未来企业 AI 研发效能咨询/内训的标准化交付底座**（零第三方依赖、跨 5 大 AI 编码工具、`AGENTS.md` 为主 + `dev-*` 命令族 + 9 大可组合技术栈 Flavors）

---

## 一、 整体定位与价值主张

1. **为什么这个仓值得长期维护并作为公开名片**：
   - 2026–2027 年，中小团队 CTO 与技术总监最大的焦虑不是“没有大模型”，而是 **“买了 Claude Code / Cursor / Trae，团队写出一堆失控代码、不会沉淀经验、算不清 ROI”**。
   - 本仓基于 **Harness Engineering (`Agent = Model + Harness`)** 与 **`agentskills.io` 三层渐进式披露**思想，把规则、工作流、独立审查 Subagent、确定性 Hooks 门禁和跨会话复利记忆做成**开箱即用的零依赖模板**。
2. **用实战反哺模板（吃自己的狗粮）**：
   - `tutoro-ai-v2`（React + Node + DB + Fullstack）和 `AskNest`（Vue3 + Python + Java + DB + Fullstack）就是本模板最好的两个真实落地验证场——开发过程中发现的每一条误报或新红线，都会直接反哺沉淀回 `ai-template`。

---

## 二、 阶段性演进路线（Phase 1 – Phase 3）

### Phase 1（已完成基线｜2026.12）：多栈重构与去公司化
- ✅ 主入口从 `CLAUDE.md` 切换为 `AGENTS.md` + `.agents/` 单一事实源；
- ✅ 全部命令从公司缩写升级为通用 `dev-*`（16 个命令 + 6 个 Subagents）；
- ✅ 剥离 `shared/` 层 Vue/uni-app 硬编码，拆出 `vue-base` 并新增 `react-nextjs`、`backend-node`、`backend-python`、`backend-java`、`database`、`fullstack` 六大跨栈 Flavor；
- ✅ 升级 `init-template.mjs` 支持多选组合与 `--flavor=... --yes --setup` 非交互一键接入，写入 `.agents/stack-profile.json` 驱动栈感知 Hooks。

### Phase 2（2026.12 下旬 – 2027.01｜随双旗舰开发实战打磨）：确定性阻断与渐进式瘦身
- **Hooks 致命红线分级**：将风格建议保持 `warning (exit 0)` 不打断心流，把「明文密钥/Token 泄露、手改生成文件、未加豁免的破坏性 DDL（`DROP TABLE/COLUMN`）」升级为 `PreCommit / CI Hard Block (exit 1)`；
- **旧 `shared/skills/core/` 渐进式披露瘦身**：把超过 250 行的早期 core skill 拆为 `SKILL.md`（核心红线）+ `references/`（长示例），补全高辨识度英文/双语 `description`；
- **完善团队级 AI ROI 汇总报告**：联动 `ai-roi-report.mjs` 与 Git 历史（PR 返工率、门禁命中下降趋势），输出可直接放进简历/内训 PPT 的脱敏样例报表。

### Phase 3（2027.02 春招前开源发布）：门面包装与社区破圈
- **双语 README + 1 分钟终端演示 GIF**（展示 `init-template.mjs` 10 秒给新仓库装好全套多栈 `.agents` + 触发 `PostToolUse` 拦截演示）；
- **配套开源宣发长文**：《我是如何在 15 人团队落地 AI 编码五层质量门禁与多栈 Agent 协作底座的》（掘金 / 公众号 / V2EX / GitHub）；
- **长期副业转化**：衍生打包《中小企业 AI 研发提效 2 天工作坊 + 模板定制交付包》。

---

## 三、 项目梳理与卫生维护建议

1. **目录清理建议**：
   - 将 `.spec-workflow/` 加入 `.gitignore`（或确认是否属于本仓内部规划过程件，对外开源仓建议保持根目录极简：`AGENTS.md / README.md / init-template.mjs / shared / flavors / enhancements / docs`）；
   - `enhancements/` 里的 `schema-rendering / theme-color-system / monitoring` 仅作历史参考，后续若对外开源精简版可考虑单独归档，保持核心层清爽。
2. **禁止反向污染纪律**：
   - 任何业务项目（如 `tutoro-ai-v2` / `AskNest` / 公司项目）里的专属业务词、表名、域名**严禁**直接回拷进 `ai-template`；回流母仓前必须做「去业务泛化 + 跑 `npm run check:adapters` + 跑 `--dry-run` 冒烟测试」。
