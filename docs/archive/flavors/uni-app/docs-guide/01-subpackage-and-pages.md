# 01 · 分包与页面归属指南

> 优先级：P0  
> 目标：先把主包、分包、页面目录和页面私有资源边界定清楚，避免 Mine 继续膨胀和跨包私有引用。

---

## 1. 基本原则

分包不是单纯拆目录，而是同时解决加载边界、包体边界和协作边界。

| 归属 | 放什么 | 示例 |
|------|--------|------|
| `src/pages/` | 主包页面，只放启动必需和高频入口 | 首页、登录、通用入口 |
| `src/subPackages/*/pages/` | 业务分包页面 | 商城、直播、消息、个人中心 |
| 页面内 `components/` / `hooks/` | 只服务当前页面 | 订单详情区块、页面弹窗状态 |
| 分包 `components/` / `hooks/` / `utils/` | 同一分包多页面复用 | 商城价格组件、门店管理 hooks |
| `src/components/` / `src/hooks/` | 跨分包、跨业务域复用 | 基础弹窗、通用分页、上传 |

放置判断：

```text
只服务单个页面？ → 页面目录内
只服务同一分包多个页面？ → 分包公共目录
跨多个业务域稳定复用？ → src 全局公共目录
跨 1-2 个分包但业务耦合强？ → 先解耦，再决定是否提升全局
```

---

## 2. 当前分包状态

| 分包 | pages 一级目录 | vue 文件 | components | hooks | utils | 主要风险 |
|------|:---:|:---:|:---:|:---:|:---:|------|
| <LIVE_MODULE> | 4 | 130 | 54 | 17 | 4 | 最大分包，避免继续塞运营管理页 |
| Mine | 41 | 129 | 8 | 0 | 3 | 超级分包，混入门店/直播/营销后台能力，亟需拆 Store |
| Mall | 14 | 90 | 15 | 4 | 9 | 交易链路集中，可控 |
| Message | 0 | 32 | 8 | 1 | 1 | 页面平铺在分包根目录，不标准 |
| Life | 3 | 18 | 0 | 0 | 0 | 内容详情 |
| LiveBroadcast | 3 | 6 | 3 | 7 | 0 | 直播广场/数据/我的直播，规模可控 |
| WebView | 1 | 1 | 0 | 0 | 0 | 仅协议页，可评估是否保留独立分包 |
| Store | 规划新增 | - | - | - | - | 承接 Mine 拆出的后台能力 |

> <LIVE_MODULE> + Mine 合计占分包 vue 文件约 **65%**，是两个超级分包。Mine 拆 Store（见 §3）是控制包体与协作边界的前提。
>
> 统计口径：`src/subPackages/*` 下业务文件，未计入第三方 `uni_modules`；统计时点 2026-06-25。

配置不一致项：

| 问题 | 现状 | 建议 |
|------|------|------|
| `ShortVideoDetail` | 历史文档/路由命名曾出现，当前实际页面为 `Life/pages/short-video-detail` | 统一使用现有路径；如有旧枚举或外部入口指向旧名，迁移到现有路径 |
| `Home` | `src/routes/enums/routeNameEnum.ts` 声明 `/pages/Home/index`，但目录不存在 | 确认是否应指向 `pages/index/index`；不用则移除枚举 |
| `Message` | 无 `pages/` 目录，业务页平铺 | 后续新页面统一进入 `pages/`，存量择机规范 |
| `Mine` | 无 `hooks/` 目录 | 页面治理时同步抽分包 hooks |

---

## 3. Mine 拆分方向

Mine 应收敛为个人中心分包。门店、店员、核销、员工、财务、营销管理、直播管理、主播管理、直播数据不再继续放入 Mine，统一收敛到 Store。

| 类别 | 当前页面 | 目标归属 |
|------|----------|----------|
| 个人中心、认证、资产、渠道 | `my-setting`、`organization-identity`、`my-account`、`my-assets`、`my-channels` 等 | 留 Mine |
| 门店后台、核销、门店商品、门店报表 | `customer-management`、`self-pickup`、`write-off-coupon`、`store-details`、`store-product` 等 | Store |
| 员工、财务 | `employee-invite-detail`、`invite-member`、`set-member`、`refund-detail` | Store |
| 营销管理 | `marketing-manage`、`issue-coupon` | Store |
| 直播管理、主播管理、直播数据 | `live-management`、`live-extend`、`live-report`、`my-streamer` | Store |
| 用户侧优惠券、订阅、门店直播入口 | `my-coupon`、`my-subscribe`、`store-live` | 留 Mine |
| 用户侧订单、收藏、足迹、评价 | `my-order`、`my-collection`、`my-footprints`、`my-evaluate` | 留 Mine，订单复杂化时评估 Mall |
| 地址管理 | `shopping-address` | 迁 Mall；迁移前检查 Mall 是否已有重复地址页或地址组件 |

需确认事项：

| 页面 | 已定方向 | 迁移前确认 |
|------|------|----------|
| `my-release` | Mine 或 Life | 用户中心入口留 Mine；如果是内容发布/内容详情链路，评估放 Life |
| `shopping-address` | Mall | 迁移前先查 Mall 是否已有地址页、地址选择页、地址组件，避免重复实现 |

---

## 4. 新页面归属规则

| 新页面类型 | 必须放入 | 不应放入 |
|------------|----------|----------|
| 门店后台、核销、商品上架、员工、财务 | Store | Mine |
| 营销管理、直播管理、主播运营、直播数据 | Store | Mine、<LIVE_MODULE> |
| 个人资料、账号、资产、认证、收藏、足迹 | Mine | Store |
| 商品、订单、支付、售后、地址 | Mall | Mine |
| 直播间、回放、课程房间 | <LIVE_MODULE> | Store、Mine |
| 内容详情、短视频、图文 | Life | 主包 |
| 协议、H5 容器页 | WebView 或主包公共页面 | 业务分包私有目录 |

---

## 5. 页面目录模板

新页面优先使用以下结构，按需删减，不要空建目录：

```text
src/subPackages/Mall/pages/order-detail/
  index.vue
  types.ts
  hooks/
    useOrderDetail.ts
    useOrderActions.ts
  components/
    OrderStatusHeader.vue
    OrderGoodsSection.vue
    OrderPriceCard.vue
```

页面 `index.vue` 负责：

- 读取路由参数。
- 绑定 uni-app 生命周期。
- 调用 hooks。
- 组装页面组件。

页面 `index.vue` 不负责：

- 大段接口编排。
- 复杂状态机。
- 平台能力分支。
- 大块可复用 UI。

---

## 6. 迁移注意

迁移页面属于路由破坏性改动，必须同步检查：

- `pages.config.ts` 中分包声明和页面路径。
- 所有 `uni.navigateTo` / `redirectTo` / `switchTab` 跳转路径。
- 分享、推送、scheme、二维码等外部入口。
- 页面私有组件、hooks、types 是否随页面迁移。
- 是否引用了原分包私有资源；跨包复用需提升到全局或解耦。
- 微信小程序构建后的主包和单分包体积。

---

## 7. 红线

- 不把店长、店员、门店、核销、员工、财务、营销管理、直播管理类新页面继续放入 Mine。
- 不跨分包引用其他分包的私有 `components/`、`hooks/`、`utils/`。
- 不迁页面但遗漏跳转入口、分享入口、推送入口。
- 不手改生成的 `src/pages.json`。
- 不因为“暂时方便”把页面私有组件提升到 `src/components/`。
