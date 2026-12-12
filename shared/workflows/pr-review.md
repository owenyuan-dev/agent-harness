# `.agents/workflows/pr-review.md`

# PR Review Workflow（技术栈中性）

> AI 只做第一轮结构化审查，不替代人工最终决策。技术栈专项规则由已装 flavor skills 提供。

## 1. 目标

在 PR 阶段提前发现明显问题，输出统一格式的 Review 结果，明确阻断项、建议项与人工复核重点，提升协作效率。

## 2. 适用场景

```text
新功能 PR
BugFix PR
重构 PR
组件 PR
接口 / 契约 PR
发布前 PR
公共模块变更 PR
```

## 3. 输入材料

```text
1. PR 标题 / 描述
2. 需求背景 / 验收标准
3. 变更文件列表与 Diff
4. 测试结果 / 验证证据
5. 影响范围（模块 / 客户端形态）
6. 相关 Issue / 需求链接
```

PR 描述不完整时，AI 必须先提示缺少哪些信息，再继续能做的部分。

## 4. 标准流程

```text
读取 PR 背景
↓
识别变更类型与风险等级
↓
识别影响范围
↓
按文件类别检查（UI / API / 状态 / 可观测性 / 配置与生成物 / 测试）
↓
检查安全、性能、正确性、可维护性
↓
输出 Review 与人工复核重点
```

## 5. 识别 PR 类型与风险

类型：

```text
feature / fix / refactor / style / test / docs / chore / release
```

风险等级：

```text
Low    ：纯样式、文档、小组件
Medium ：普通页面、普通接口、局部逻辑
High   ：登录、支付、订单、权限、全局请求层、全局状态、公共组件、迁移、构建配置
```

## 6. 影响范围输出

```text
## 影响范围

模块 / 页面：
组件：
接口 / 契约：
状态 / 缓存：
客户端形态（按 stack-profile.json）：
高风险链路：登录 / 支付 / 订单 / 权限 / 迁移 / 无
```

## 7. 按文件类别 Review

### 7.1 UI / 组件

```text
框架与项目规范
类型完整
生命周期 / 事件清理
组件职责与复用边界
loading / empty / error 状态
样式污染与可访问性
```

### 7.2 接口 / 请求层 / 契约

```text
是否走统一请求层与 API 模块
入参 / 出参是否有类型
错误与超时是否处理
是否影响登录态 / 权限
契约变更是否同步生成类型与调用方
是否处理幂等与重试
```

### 7.3 状态 / 缓存

```text
状态是否合理、是否滥用全局
是否有类型与重置逻辑
缓存失效 / 并发 / 一致性
租户或用户边界是否隔离
```

### 7.4 可观测性 / 埋点

```text
日志是否结构化、是否脱敏
指标 / Trace 是否覆盖关键路径
埋点事件名、触发时机、字段是否明确
上报失败是否静默降级且不阻塞业务
是否重复上报
```

### 7.5 配置 / 生成物

```text
环境配置、构建配置、权限配置是否变化
生成文件是否被手改（应改源头并重跑生成）
路由 / 类型 / Client 等生成物是否同步
发布配置与回滚方案
```

### 7.6 测试

```text
新增逻辑是否有对应测试
是否覆盖正常 / 边界 / 异常 / 越权
测试是否确定性、无外部依赖
Bug 修复是否包含回归测试
```

## 8. 平台 / 兼容性风险

按 `.agents/stack-profile.json` 中已装客户端形态输出；未涉及形态写「不涉及」并说明原因：

```text
## Platform Risks

形态 A：
- 专属 API / 权限 / 审核 / 兼容风险

形态 B：
- 平台差异 / 真机验证需求

未涉及：
- 当前 diff 未发现该形态风险
```

## 9. 测试缺失判断

```text
## Missing Tests

建议补充：
- 单元测试：
- 集成 / 契约测试：
- 组件 / 页面测试：
- 端到端 / 回归：
```

High Risk PR 必须要求人工补充测试说明。

## 10. Review 输出模板

```text
# PR Review Result

## Review Summary
本 PR 主要变更：
风险等级：
总体结论：

## Blocking Issues
- [P0/P1] 问题描述
  - 文件：
  - 原因：
  - 建议：

## Important Suggestions
- [P2] 建议描述

## Minor Suggestions
- [P3] 建议描述

## Platform Risks

## Missing Tests

## Suggested Patch（可选）

## Human Review Focus
请人工重点复核：

## Merge Suggestion
Approve / Comment / Request Changes
```

## 11. 合并建议口径

```text
Approve：无 Blocking 问题、风险低、测试说明完整
Comment：无严重问题，但存在可优化点
Request Changes：存在 P0/P1、核心链路缺测试、平台风险未验证
```

AI 不给最终合并决定，只给建议。

## 12. 高风险 PR

```text
修改统一请求层 / 登录 / token / 权限
修改支付 / 订单状态 / 钱包 / 优惠券
修改多租户隔离 / 数据边界
修改公共组件 / 全局状态 / 路由拦截
修改数据库迁移 / 构建配置 / 发布配置
```

High Risk PR 必须：完整描述、明确测试说明、人工 Review、回滚方案，不能仅凭 AI Review 合并。

## 13. Definition of Review Done

```text
[ ] Review Summary 与风险等级
[ ] 影响范围
[ ] Blocking Issues
[ ] Important / Minor Suggestions
[ ] Platform Risks
[ ] Missing Tests
[ ] Human Review Focus
[ ] 合并建议
```

## 14. 禁止事项

```text
1. 未看 diff 就总结
2. 无依据要求大重构
3. 忽略生成文件与源头同步关系
4. 忽略客户端形态差异
5. 忽略测试缺失
6. 直接说“可以合并”而不说明风险
7. 替代人工最终决策
8. 对不确定内容给出确定判断
```
