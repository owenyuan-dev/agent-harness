# 模板反哺清单（以战养模板）

> 从真实产品实践中提炼**领域无关**能力回流模板。先验证、再剥离、最后沉淀；业务字段与算法不进入母版。

## 1. 基线

- 当前模板版本：`<TEMPLATE_VERSION>`
- 已验证能力：`<CAPABILITY_1>` / `<CAPABILITY_2>`
- 下一目标：`<NEXT_MILESTONE>`

## 2. 剥离红线

- 不吸收：特定行业表结构、业务算法、真实密钥 / 域名 / 用户数据、品牌与租户名。
- 不吸收：只在单一项目成立的临时补丁；必须能解释“其他项目为什么也需要”。
- 吸收前必须：去掉项目前缀与路径 → 跑模板门禁 → 在至少一个第二场景 dry-run 验证。

## 3. 分批反哺表

| 批次 | ID | 状态 | 来源模块 | 反哺内容（领域无关） | 验收标准 |
| :---: | :---: | :---: | :--- | :--- | :--- |
| B1 | `B1.1` | `[ ]` | `<SOURCE>` | `<CAPABILITY>` | `<TEST_OR_COMMAND>` |
| B1 | `B1.2` | `[ ]` | `<SOURCE>` | `<CAPABILITY>` | `<TEST_OR_COMMAND>` |
| B2 | `B2.1` | `[ ]` | `<SOURCE>` | `<CAPABILITY>` | `<TEST_OR_COMMAND>` |

## 4. 每个能力的沉淀位置

| 类型 | 落点 |
| --- | --- |
| 可复用代码模式 | 对应 flavor skill 的 `references/` |
| 通用流程 / 门禁 | `shared/skills/` 或 `shared/scripts/ai-hooks/` |
| 可选重型能力 | `plugins/` 或 `enhancements/` |
| 项目事实 | `.agents/project/`（不回流模板） |

## 5. 完成定义

- [ ] 门禁全绿（adapters / skills / links / hygiene）
- [ ] 至少一个真实项目或 smoke 场景验证
- [ ] 文档写清适用与不适用边界
- [ ] 未引入品牌、业务字段或密钥
