---
name: dev-app-review
description: "本项目 App 提审合规检查命令入口。路由到 skills/app-review-skill/SKILL.md 知识库（iOS/微信小程序/鸿蒙/Android 四平台资质清单 + 拒审规避策略 + 法规审查框架 PIPL/GB35273/164号文）。适用于提审前资质核验、拒审风险排查、上架合规检查。触发词：提审、上架、拒审、拒审风险、资质合规、应用商店审核、app review、苹果审核、微信小程序审核、鸿蒙审核、双清单、164号文。"
metadata:
  applicable_flavors: "uni-app"
---

# App Review（命令入口 · 引用 skills/app-review-skill）

> 薄入口：提审知识库正文统一在 `.agents/skills/app-review-skill/SKILL.md`。本 adapter 提供 `/dev-app-review` 命令入口与触发词路由，不重复维护资质清单与法规正文。
>
> 与其他 `dev-*` adapter 路由到 `.agents/workflows/*` 不同，本 adapter 路由到 `skills/app-review-skill/SKILL.md`——因为提审合规是知识库/检查类能力（非项目工作流），归 core 层。形态对标 `dev-code-review`（路由 core 方法论）。

## 执行流程

1. 读知识库真源：`.agents/skills/app-review-skill/SKILL.md`（资质清单 + 双清单制度 + 164号文 6 类违规）。
2. 按涉及平台**只补读对应 references**（不全量）：
   - iOS：`app-review-skill/references/platform-ios.md`
   - 微信小程序：`app-review-skill/references/platform-mp-weixin.md`
   - 鸿蒙：`app-review-skill/references/platform-harmony.md`
   - Android：`app-review-skill/references/platform-android.md`
3. 对照资质清单逐项核验（主体/软著/ICP备案/协议页/类目资质/图标截图）+ 法规审查框架（references/compliance-basis.md）。
4. 产出提审检查报告，含 `Summary / 平台资质核验 / 拒审风险点 / 法规合规（双清单+164号文） / Human Review Focus`。
5. 隐私文档产物校验：若同时生成/更新了隐私政策，跑 `pnpm check:privacy`（占位残留 / URL 格式 / 法务字段检测，静态不发网络请求）。

## 定位

- **知识库/检查层**：四平台资质清单 + 拒审高发项 + 法规审查框架，跨项目通用。
- **与 `dev-release` 互补**：`dev-release` 是发布流程（构建/配置/版本/回滚），`dev-app-review` 是提审合规专项（资质/拒审/法规）。发布到 App/小程序商店时两者配合——`dev-release` 做发布前检查，`dev-app-review` 做上架合规审查。
- **与 `dev-pre-release-review` 互补**：`dev-pre-release-review` 是上线前 DoD gate（分端 Go/Hold/Kill 综合判定），`dev-app-review` 是其中「资质合规」维度的深度展开。
- **不替代人工决策**：AI 辅助生成检查报告，不替代法务/合规负责人做最终提审决策，不代填需营业执照/ICP 等真实资质字段。

## 关联

- 知识库真源：`.agents/skills/app-review-skill/SKILL.md`（+ references/ 四平台细则 + compliance-basis 法规）
- 隐私文档生成（本 Skill 审查的对象）：`skills/privacy-doc-skill/SKILL.md`（无 dev-* 命令入口，走 skills/README.md 路由表触发）
- 发布流程：`dev-release` → `.agents/workflows/release.md`
- 上线前 gate：`dev-pre-release-review` → `core/delivery-gate/release-skill/references/pre-release-review-skill/pre-release-review-skill.md`
- 任务路由：`skills/README.md` 路由表（提审分析 / 隐私文档生成）
- 产物校验：`pnpm check:privacy`
