# Platform Differences

> 目标项目的平台差异事实源：只记录「哪个平台、有什么差异、要验证什么」。
> 禁止事项与红线统一放在 `.agents/rules/platform-rules.md`，本文件不重复维护。
> 最后校准：YYYY-MM-DD

## 1. 平台清单

| 平台 | 标识 / 条件 | 关键差异 | 验证方式 |
| --- | --- | --- | --- |
| `<PLATFORM_A>` | `<PLATFORM_FLAG_A>` | `<DIFF_A>` | `<VERIFY_A>` |
| `<PLATFORM_B>` | `<PLATFORM_FLAG_B>` | `<DIFF_B>` | `<VERIFY_B>` |

> 按目标项目实际启用的平台增删行；未启用平台不要保留空行。

## 2. 平台能力收敛

平台专属能力禁止散落在页面、组件、hooks、store 与 API 中，统一走：

```text
page → hooks → services → <PLATFORM_ADAPTER>
```

优先收敛目录：`<ADAPTER_DIR>` / `<SERVICE_DIR>` / `<PERMISSION_LAYER>`。

## 3. 回归矩阵

| 能力 | 必验平台 |
| --- | --- |
| 登录 / 登出 | `<PLATFORMS_LOGIN>` |
| 支付 | `<PLATFORMS_PAY>` |
| 分享 | `<PLATFORMS_SHARE>` |
| 上传 / 相册 | `<PLATFORMS_UPLOAD>` |

## 4. 引用

- 平台 API、条件编译、平台分支红线：`.agents/rules/platform-rules.md`
- 支付、上传、推送等高风险能力：`.agents/rules/high-risk-rules.md`
