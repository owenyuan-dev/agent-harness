# uni-app skills 路由

> 本 flavor 专属 skill。配合 [shared/skills/core/](../../../shared/skills/core/) 使用。

| skill | 何时读 |
|------|-------|
| [uniapp-skill](./uniapp-skill/SKILL.md) | 页面 / 分包 / 生命周期 / 多端 / `pages.json`（必读） |
| [nativebridge-skill](./nativebridge-skill/SKILL.md) | 平台能力 adapter（支付/扫码/分享/上传/推送） |
| [ui-style-skill](./ui-style-skill/SKILL.md) | uview-plus + UnoCSS + 安全区 + 主题 token（`up-navbar` 强制） |
| [app-review-skill](./app-review-skill/SKILL.md)（+ references/ 四平台细则 + 法规） | App 提审合规：iOS/微信小程序/鸿蒙/Android 资质清单 + 拒审规避 + PIPL/GB35273/164号文（发商店前必读） |
| [privacy-doc-skill](./privacy-doc-skill/SKILL.md)（+ references/） | 隐私政策/用户协议文档生成（产物 `local/privacy-docs/{project}/`，`pnpm check:privacy` 校验） |
| [dev-app-review](./dev-app-review/SKILL.md) | `/dev-app-review` 命令入口（路由 app-review-skill；发布到商店时配合 dev-release） |

通用任务路由（需求分析 / BugFix / Review / 发布等）见 [shared/skills/README.md](../../../shared/skills/README.md) §3。
