# Enhancement: schema-rendering（配置驱动渲染 / 低代码）

> 项目自研的「配置驱动渲染」体系：页面结构用 schema 描述 → 构建期 codegen 生成覆盖页 → 运行时 hooks 提供数据 + 渲染 block。

## 适用 / 不适用

- ✅ 项目内有自研低代码 / 配置驱动渲染引擎（blockRegistry / codegen / 物料协议）。
- ✅ 需要让非开发人员通过配置（而非改代码）调整页面结构。
- ❌ **无低代码需求不要装**（此包较重，且通用化难度极高）。

## ⚠ 风险：通用化难度最高

本能力是**源项目自研架构**，深度耦合 codegen + 类型生成 + 物料协议。模板里的 [schema-skill.md](./schema-skill.md) **保留三层架构骨架与协议结构**，但 blockRegistry 的具体字段、codegen 的具体模板、dataType 枚举值**均为骨架 + 待补**，不强行造通用字段。接入者必须按项目自研体系回填。

## 能力骨架（通用）

- **三层架构**：blockRegistry（block 自描述三层字段：核心运行时 / 机器消费 / 资产描述）→ codegen（schema → 生成覆盖页）→ runtime hooks（提供数据 + v-for 渲染）。
- **物料协议**：block 注册 / 类型收窄 / emit 强类型 / size+variant+props+order 统一参数。
- **mp 兼容硬约束**：独立 v-if + 静态 import + 真实根节点，禁 `<component :is>`。

## skill

- [schema-skill.md](./schema-skill.md) — 三层架构 / 物料协议 / codegen / mp 兼容（骨架 + 待补）。

## 接入 checklist（必须回填）

- [ ] blockRegistry 三层字段定义（你的 block 清单 + 每 block 的字段）。
- [ ] codegen 模板与覆盖页机制（生成命令、输出路径、触发时机）。
- [ ] dataType 清单与 dataSource 协议（fetch / inject）。
- [ ] block emit 类型定义（SchemaBlockEmit）。
- [ ] 与 multi-project-config 的耦合点（若多项目 + schema）。
