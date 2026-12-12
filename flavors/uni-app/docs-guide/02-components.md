# 02 · 组件归属与命名指南

> 优先级：P1  
> 目标：把组件放在正确层级，并用足够简单的命名规则降低维护成本。

---

## 1. 组件先定归属，再定名字

组件归属比命名更重要。先判断组件服务范围：

| 范围 | 目录 | 示例 |
|------|------|------|
| 单页面使用 | 页面 `components/` | 订单详情价格卡、页面专属弹窗 |
| 同一分包多页面使用 | `src/subPackages/Xxx/components/` | 商城地址卡、直播管理筛选器 |
| 跨分包、跨业务域使用 | `src/components/` | 图片组件、空状态、通用弹窗 |

只有确认跨分包复用，才放进 `src/components/`。

---

## 2. 全局组件命名规则

新增全局组件只使用两类前缀：

| 前缀 | 用途 | 示例 |
|------|------|------|
| `Ui*` | 基础 UI 组件，无具体业务语义 | `UiImage`、`UiModal`、`UiEmpty` |
| `Biz*` | 跨业务域复用的业务组件 | `BizUpdateModal`、`BizScanInputDialog` |

存量 `fg-*` 是历史约定，仅维护已有组件，不建议新增。

不再新增：

- 裸命名：`EmptyData`、`MessageDialog`。
- `M*` 前缀：`MSkeletons`、`MWaterfallSkeleton`。
- `Base*` 前缀：当前 easycom 规则未覆盖，容易依赖 autoscan 兜底。
- 过长组合名：能用业务语义表达即可，不把页面路径、状态、样式都塞进组件名。

---

## 3. 组件命名复杂度要求

命名目标是“看见名字知道职责”，不是把所有细节写进名字。

推荐：

| 场景 | 推荐 | 避免 |
|------|------|------|
| 基础能力 | `UiEmpty`、`UiSkeleton`、`UiRadio` | `CommonBusinessEmptyDataView` |
| 业务通用 | `BizUpdateModal`、`BizScanInputDialog` | `MineStoreScanInputVerifyDialog` |
| 页面私有 | `GoodsSection`、`PriceCard`、`StatusHeader` | `OrderDetailPageGoodsListSectionComponent` |
| 分包公共 | `StoreCard`、`CouponCard` | `MineStoreManagementCommonCard` |

约束：

- 全局组件名一般控制在 2-3 个语义词。
- 页面私有组件不必带页面名前缀，目录已经提供上下文。
- 分包公共组件可以带业务名，但不要带具体页面名。
- 布尔状态、样式变体不要写进组件名，通过 props 表达。

---

## 4. 当前全局组件梳理

| 组件 | 当前问题 | 建议 |
|------|----------|------|
| `UiImage` | 已合规 | 保留 |
| `UiModal` | 已合规 | 保留 |
| `BizUpdateModal` | 已合规 | 保留 |
| `BizScanNav` | 已合规 | 保留 |
| `EmptyData` | 裸命名 | 改为 `UiEmpty` |
| `MessageDialog` | 裸命名 | 改为 `UiMessageDialog` |
| `MSkeletons` | `M*` 前缀 | 改为 `UiSkeleton` |
| `MWaterfallSkeleton` | `M*` 前缀 | 改为 `UiWaterfallSkeleton` |
| `CityPicker` | 裸命名 | 改为 `UiCityPicker` |
| `CommonSwitch` | 裸命名 | 改为 `UiSwitch` |
| `CustomRadio` | 裸命名 | 改为 `UiRadio` |
| `CosImageUpload` | 全局价值待确认 | 跨分包则 `UiCosImageUpload`，仅 Mine 则下沉 |
| `ScanInputDialog` | 裸命名但有业务语义 | 改为 `BizScanInputDialog` |
| `SplashAd` | 仅应用级启动广告 | 保留全局时改 `BizSplashAd`，否则下沉到使用方 |
| `QuantityStepper` | 单分包/单页面倾向 | 下沉到 Mine 或页面目录 |
| `FileUpload` | 单页面倾向 | 下沉到 Mall 售后页面或 Mall 组件 |
| `PromoCodePopup` | Mine 内业务组件 | 下沉到 Mine |
| `QrCodePopup` | 使用范围小 | 下沉 Mine；跨域复用再改 `BizQrCodePopup` |
| `FgCouponReceive` | 历史 `fg-*` 大小写不一致 | 保留则改目录为 `fg-coupon-receive`，否则下沉 |
| `BackColorGrad` | 裸命名且职责偏样式 | 若全局复用则改 `UiBackColorGrad`，否则下沉 |
| `Coupon` | 裸命名且业务域不清 | 若跨域复用则改 `BizCoupon`，否则下沉到使用分包 |
| `Dropdown` | 裸命名基础组件 | 若保留全局则改 `UiDropdown` |
| `KtouchSwiper` | 第三方/业务封装边界不清 | 确认使用范围；跨域保留需纳入 `Ui*` 或明确 vendor 封装 |

### 4.1 当前组件重复/分散（技术债）

新增弹窗/上传组件前，先查现有实现，避免再造第 N 套（治理见源项目「17 技术债」文档）。本表只列主要重复项，不等于完整组件清单。

| 类别 | 现存实现 | 问题 |
|------|---------|------|
| 弹窗组件 ×7 | `BasePopup` / `BizUpdateModal` / `MessageDialog` / `PromoCodePopup` / `QrCodePopup` / `ScanInputDialog` / `UiModal` | 无统一基类，显隐/关闭/动画各自实现 |
| 上传链路 ×4 | `CosImageUpload`(全局) / `FileUpload`(全局) / `useUpload`(hook) / `uploadFile`(util) | COS 上传逻辑分散，未收敛到单一入口 |

---

## 5. easycom 约定

当前 `pages.config.ts` 的 easycom 规则包含：

```ts
custom: {
  '^fg-(.*)': '@/components/fg-$1/fg-$1.vue',
  '^Ui([A-Z]\\w*)': '@/components/Ui$1/index.vue',
  '^Biz([A-Z]\\w*)': '@/components/Biz$1/index.vue',
}
```

因此全局组件目录建议保持：

```text
src/components/UiEmpty/index.vue
src/components/BizScanInputDialog/index.vue
src/components/fg-coupon-receive/fg-coupon-receive.vue
```

`autoscan` 只能作为兼容兜底，不作为新增组件规范。

---

## 6. 组件接口要求

组件负责展示和局部交互，不直接承接业务流程。

```vue
<script setup lang="ts">
interface Props {
  visible: boolean;
  title?: string;
}

interface Emits {
  (event: 'update:visible', value: boolean): void;
  (event: 'confirm'): void;
}

defineProps<Props>();
defineEmits<Emits>();
</script>
```

要求：

- props / emits 显式类型。
- 事件表达用户意图，如 `confirm`、`select`、`close`。
- 平台 API 不写在组件里，交给 hooks/services/adapter。
- 组件不直接依赖页面路由，页面把数据传入组件。

---

## 7. 红线

- 不新增裸命名、`M*`、`Base*` 全局组件。
- 不把单页面或单分包组件长期放在 `src/components/`。
- 不为了名字“完整”制造很长的组件名。
- 不在通用组件里直接写 `wx.*`、`plus.*`、`window.*`、`document.*`。
- 不在组件 props / emits 中使用 `any`。
- `<image>` 不使用 SVG。
