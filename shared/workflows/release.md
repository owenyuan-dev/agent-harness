# `.agents/workflows/release.md`

# Release Workflow（技术栈中性）

> AI 只辅助检查与生成说明，不替代发布负责人决策，不替人按发布键。

## 1. 目标

覆盖发布前检查、版本说明、Changelog、回滚方案与多客户端形态风险确认，确保发布范围、配置、生成物、高风险链路、回滚预案均可追溯。

## 2. 适用场景

```text
常规版本发布
多项目 / 多环境构建发布
灰度发布
热修复
回滚
发布前门禁审查
```

具体客户端形态以 `.agents/stack-profile.json` 为准，不在本通用流程中硬编码平台。

## 3. 输入材料

```text
1. 版本号 / 发布范围
2. 目标项目与环境（以 stack-profile.json 为准）
3. 目标客户端形态
4. 合并 PR 或提交范围
5. 测试报告 / 回归结论
6. 已知问题与风险
7. 回滚方案
```

## 4. 标准流程

```text
确认发布范围
↓
检查分支与提交
↓
检查环境与项目配置
↓
检查生成物同步关系
↓
检查权限、域名、包体、平台差异
↓
生成 Changelog / Release Note
↓
生成回滚方案与发布后验证清单
↓
上线前审查 gate（Go / Hold / No-Go / Kill）
↓
gate 判 Go 后执行生产合并
```

## 5. 必须检查

### 5.1 范围与分支

- 发布范围与版本号一致，无计划外提交。
- 目标分支、Tag、提交范围清晰。
- 发布说明覆盖所有用户可见变更。

### 5.2 环境与配置

- 环境配置、构建配置、权限配置与目标环境一致。
- 密钥、域名、回调地址、第三方参数未硬编码在源码。
- 多项目 / 多环境构建产物与配置矩阵一致。

### 5.3 生成物同步

- 路由清单、OpenAPI 类型、ORM Client、配置注册表等生成物均由源头重新生成。
- 禁止手改生成物；生成命令与版本记录可追溯。
- 完整清单见 `.agents/rules/generated-files-rules.md`。

### 5.4 高风险链路

涉及以下链路必须标记 **High Risk** 并人工复核：

```text
登录 / 认证 / 权限
支付 / 订单 / 退款 / 钱包 / 优惠券
多租户隔离 / 数据边界
数据库迁移 / 破坏性 DDL
全局请求层 / token / 存储
全局状态 / 公共组件 / 路由拦截
环境配置 / 构建脚本 / 发布配置
```

### 5.5 上线前审查 gate（pre-release-review）

按 `pre-release-review` skill 执行：

```text
1. Bug 回归与已知问题确认
2. 发布就绪清单
3. 客户端形态就绪矩阵（按已装 flavor 逐项）
4. 版本与环境配置核查
5. 风险终评
6. 回滚预案
7. 分形态判定
```

结论口径：

- **Go / Conditional Go**：可发布。
- **Hold**：补齐条件后重新评审。
- **No-Go / Kill**：禁止发布；Kill 回炉。

### 5.6 发布后验证

```text
打开 / 启动
登录 / 鉴权
核心接口与契约
下单 / 支付 / 退款等核心链路（如涉及）
分享 / 推送 / 上传等能力（如涉及）
日志 / 指标 / Trace / 埋点
弱网 / 失败降级 / 重试
敏感信息脱敏
```

## 6. 输出格式

```md
## Release Scope
## Config Checks
## Generated Files Sync
## Platform Checks
## Changelog
## Release Note
## Rollback Plan
## Post-release Verification
## Human Approval Required
```

> Changelog 分类见 `.agents/templates/changelog-template.md`；Release Note 完整字段见 `.agents/templates/release-note-template.md`。

## 7. Definition of Done

```text
[ ] 发布范围、版本、提交范围明确
[ ] 构建命令与产物明确
[ ] 环境与配置检查完整
[ ] 生成物已从源头重新生成
[ ] 高风险链路有人工确认
[ ] 回滚方案存在且可执行
[ ] 发布后验证清单已准备
[ ] gate 结论为 Go / Conditional Go
```
