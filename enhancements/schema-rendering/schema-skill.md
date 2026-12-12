# Schema Skill

> 适用：`src/schema/**` 配置驱动渲染体系开发（新增 block / 改 registry / codegen / 资产化）。
> 关联：[docs/guide/25](../../../docs/guide/25-schema-overview.md)（**体系总览·导航入口**）、[src/schema/CLAUDE.md](../../../src/schema/CLAUDE.md)（模块文档）、[docs/guide/30](../../../docs/guide/30-schema-page-shell-codegen.md)（页面壳 codegen·当前态权威）、[docs/guide/28](../../../docs/guide/28-schema-unified-params-system.md)（统一参数体系·权威源）、[docs/guide/31](../../../docs/guide/31-schema-datatype-datasource-system.md)（dataType/dataSource）、[docs/guide/27](../../../docs/guide/27-schema-lowcode-reference-analysis.md)（设计源）。
>
> ⚠️ 本包为**历史参考**（见 [enhancements/README.md](../README.md)）：文中 `docs/guide/NN-*`、`src/schema/` 等相对链接指向**源项目内部文档，未随模板分发**，在本仓库内为断链；仅在把本包复制回具备该体系的源项目时生效。

---

## 1. 体系定位（必读）

schema 是全新独立的**全线配置驱动渲染体系**：

- 页面结构在 `config/projects/<project>/schemas/<page>.ts` 描述（block 列表 = 单一事实源）
- 构建期由 codegen（`scripts/gen-schema-page.ts`）按 schema 生成覆盖页（`src/pages/<page>/index.<project>.vue`），运行时由 hooks 提供数据、覆盖页 v-for 渲染各 block
- block 通过 `blockRegistry` 自描述三层字段

> **演进说明**：早期为「运行时 `SchemaRenderer` 组件中介渲染」，已演进为「codegen 直接生成覆盖页」（方案 B）。`SchemaRenderer.vue` 与 `gen-schema-renderer.ts` 已删除，不再使用。当前态详见 [25 总览](../../../docs/guide/25-schema-overview.md) / [30 页面壳 codegen](../../../docs/guide/30-schema-page-shell-codegen.md)。

### 架构边界（关键约束）

- `src/schema/components/` 是**公共可复用**的 schema 组件目录
- schema 组件**可复用业务层组件**（如 `SchemaShopList` 复用 `MultiShopList`/`ShopContent`/`EmptyBindState`）
- 业务组件**保持原位置不动**，schema 不影响原有业务组件内容
- **禁止建议**「业务强耦合 / 上升 Biz* / 降低归属 / 组件治理」—— 这是正常 schema→业务复用，不是问题（详见 [27 号 §4.4](../../../docs/guide/27-schema-lowcode-reference-analysis.md)）

---

## 2. 核心概念

### blockRegistry 三层字段（`src/schema/types.ts`）

| 层 | 字段 | 用途 |
|----|------|------|
| 核心运行时（必填） | `type` / `componentName` / `componentPath` / `emits` | 渲染 + codegen |
| 机器消费 | `contextKey` / `propsSchema`（含 setter/group/defaultValue）/ `sizes` / `variants` / `validate` | codegen + dev 校验 |
| 资产描述（全 optional） | `title` / `description` / `category` / `docUrl` / `thumbnail` / `tags` / `since` | 文档/面板/物化 |

### emits 协议（`SchemaBlockEmit` 对象数组）

```ts
emits: [
  { name: 'more-live' },
  { name: 'live-click', payload: { type: 'LiveSquareItemVO', from: '@/typings/home' } },
]
```

codegen 据此生成强类型 `defineEmits` + relay 方法 + payload import 块（**禁 `unknown` 降级**）。

### codegen 机制

| 脚本 | 输出 | 触发 |
|------|------|------|
| `scripts/gen-schema-page.ts` | `src/pages/<page>/index.<project>.vue`（覆盖页，**禁手改**） | `pnpm gen:schema-page`（改 schema 后必跑） |
| `scripts/gen-schema-catalog.ts` | `docs/schema-catalog.md`（物料目录） | `pnpm gen:schema-catalog` |

codegen 读 schema 配置（definePage/hook/blocks/pagination/actions）+ blockRegistry → 生成覆盖页（definePage + useXxxSchema + useSchemaPage + useSchemaData + useZPaging + v-for visibleBlocks + 各 block v-if + Action 中心 + ScanInputDialog）。详见 [30 号](../../../docs/guide/30-schema-page-shell-codegen.md)。

---

## 3. 新增 block 流程（4 处改动）

1. **实现 `src/schema/components/SchemaXxx.vue`**：`defineProps<{ schema: SchemaBlock; context: XxxDataShape }>()` + `defineEmits`，按 variant 用 v-if 分支（default 复用业务组件 / 新 variant 实现变种），CSS 消费 `_size.scss` 的 token（让 size 切换有可视效果，避免 dead class）
2. **`src/schema/blocks.ts` 注册一次**（唯一注册入口，含 per-block 收窄）：
   ```ts
   blockRegistry.register({
     type: 'xxx',
     dataType: 'xxx',                       // 数据契约锚点（与 block.type 正交，详见 31 号）
     dataSource: { mode: 'inject' },         // 默认 inject；fetch 模式见 31 号
     contextKey: 'xxx',                     // 对应 SchemaRendererContext.xxx（按 dataType 聚合）
     componentName: 'SchemaXxx',
     componentPath: '@/schema/components/SchemaXxx.vue',
     emits: [{ name: 'xxx-event' }],        // payload: { type, from }
     sizes: ['small', 'medium', 'large'],   // ★per-block 收窄（dev 校验 + catalog）
     variants: ['default', 'brand'],        // ★per-block 收窄
     title: 'XXX',
     description: '...',
     category: 'content',                   // layout/content/commerce/media/utility/misc
     since: '1.0.0',
     propsSchema: {                         // ★SchemaPropSpec（含 setter/group/defaultValue）
       title: { type: 'string', group: 'basic', defaultValue: 'XXX', description: '...' },
     },
   });
   ```
3. **同步 `config/types.ts` 的 per-block union**（编译期强类型）：加 `ProjectSchemaBlock` 分支 + `XxxSize`/`XxxVariant`/`XxxProps` 类型（与 registry `sizes`/`variants` 双向对照）
4. **跑 `pnpm gen:schema-page`** 重建受影响的覆盖页（+ 按需 `pnpm gen:schema-catalog` 重建物料目录）

**禁止**：手改 `src/pages/*/index.<project>.vue`（codegen 产物，文件头标注自动生成）。

---

## 4. mp 兼容硬约束

- 覆盖页 block 分支用**独立 `v-if`**（非 v-else-if 链）+ 静态 import + 真实根节点（codegen 自动保证）
- **禁** `<component :is>`（mp 编译器无法静态分析）
- 覆盖页模板直接使用的 schema 组件必须**直接 import `.vue`**（确保 mp `usingComponents` 注册）
- 构建后核对页面 JSON `usingComponents` 含 `schema-header` 等（不再有 `schema-renderer`）

---

## 5. 验证命令

```bash
pnpm gen:schema-page        # 重建覆盖页（改 schema 后必跑）
pnpm gen:schema-catalog     # 重建物料目录 docs/schema-catalog.md
pnpm type-check             # emits payload 强类型（无 unknown）+ discriminated union 收窄
pnpm lint                   # 代码风格
pnpm build:<PROJECT_NAMES>:mp     # mp 构建 + wxml/usingComponents 核对（prebuild 自动跑 gen:schema）
```

---

## 6. 常见误判（避免重蹈）

| 误判 | 正确认知 |
|------|---------|
| schema 组件依赖业务组件 = 业务强耦合 | **正常 schema→业务复用**，业务组件不动（详见 27 §4） |
| MultiShopList 等跨页面组件应上升 Biz* | 业务组件保持原位置，**不迁移** |
| 手写覆盖页 `index.<project>.vue` 加 block 分支 | **codegen 产物，禁手改**；改 schema/blocks.ts 后跑 `gen:schema-page` |
| emits 用 `string[]` | **`SchemaBlockEmit` 对象数组**（含 payload 强类型） |
| 试图恢复运行时 SchemaRenderer 组件 | 已废弃删除；当前是 codegen 覆盖页方案（方案 B，见 30 号） |
| dataType 与 block.type 混用 | **三维正交**：dataType（契约）/ dataSource（获取）/ block.type（渲染），见 31 号 |

---

## 7. 统一组件参数体系（速查，详见 [docs/guide/28](../../../docs/guide/28-schema-unified-params-system.md)）

| 参数 | 协议层 | 配置层 | dev 校验 | CSS |
|------|--------|--------|----------|-----|
| **size** | `SchemaBlockDefinition.sizes` 声明子集 | `XxxSize` union 收窄 | `validateBlockSize` | `_size.scss` token + block scoped 消费 |
| **variant** | `SchemaBlockDefinition.variants` 声明子集 | `XxxVariant` union 收窄 | `validateBlockVariant` | block scoped `--${variant}` class |
| **props** | `SchemaPropSpec`（含 setter/group/defaultValue） | `XxxProps` interface 收窄 | `validateBlockProps` | — |
| **order** | `SchemaBlock.order?: number` | `ProjectSchemaBlockBase.order?` | 非数字 warn | — |

**关键约束**：
- size token 双层：通用（`--schema-size-gap/radius-*`）+ block 专属（`--schema-header/banner/product-*`）
- title 字号不 token 化（header 36 / section 34，不随 size 变）
- setter 协议 8 种（当前 4 + 远期 4），optional，catalog 自动推导
- order 缺省 = `MAX_SAFE_INTEGER`（排末尾，向下兼容）

---

## 8. 关联文档

- [src/schema/CLAUDE.md](../../../src/schema/CLAUDE.md)：模块文档（新增 block 步骤详解）
- [docs/guide/25](../../../docs/guide/25-schema-overview.md)：**Schema 体系总览（导航入口）** —— 架构图 + 专题导航 + 新增 block 流程
- [docs/guide/30](../../../docs/guide/30-schema-page-shell-codegen.md)：**页面壳 codegen（当前态权威）** —— 方案 B 覆盖页
- [docs/guide/28](../../../docs/guide/28-schema-unified-params-system.md)：**统一参数体系（权威源）** —— per-block 收窄 + setter + size token + order
- [docs/guide/31](../../../docs/guide/31-schema-datatype-datasource-system.md)：dataType + dataSource（数据组织层）
- [docs/guide/27](../../../docs/guide/27-schema-lowcode-reference-analysis.md)：设计源（LowCodeEngine 对标 + 资产描述层 + 架构澄清）
- [docs/archive/](../../../docs/archive/README.md)：历史演进文档（24 远期物化 / 26 通用化改造，已归档）
- [.agents/sdd/specs/schema-rendering.md](../../../.agents/sdd/specs/schema-rendering.md)：能力契约（SHALL）
