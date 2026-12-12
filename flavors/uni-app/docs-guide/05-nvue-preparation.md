# 05 · nvue 预备指南

> 优先级：P3  
> 目标：仅为未来 App 端原生渲染改造做准备。当前普通业务页面仍以 `.vue` 为默认方案。

---

## 1. 当前结论

当前业务代码没有 `.nvue` 页面，默认仍是 `.vue` + WebView 渲染。仓库内第三方 `uni_modules/tuikit-atomic-x` 自带 `.nvue` 文件，不计入本项目业务治理口径。nvue 不作为日常开发默认选项，只在 App 端沉浸式、高频交互或明显性能瓶颈页面中评估。

普通表单、详情、商城、个人中心、常规列表继续使用 `.vue`。

实测：排除第三方 `uni_modules` 后，当前业务 `.nvue` 文件 **0 个**、renderjs 使用 **0 处**，保持这一水位。

---

## 2. 什么时候才考虑 nvue

满足以下条件再评估：

- App 端长列表或复杂滚动明显卡顿。
- 直播、聊天、视频、地图等原生体验要求高。
- WebView 层级问题无法通过普通方式解决。
- 全屏沉浸式页面交互频繁，用户停留长。
- 业务逻辑已经抽到 hooks/services，视图可替换。

不建议：

- 为了“技术先进”引入 nvue。
- 主要问题是接口慢、图片大、组件重复渲染时直接改 nvue。
- 普通页面为了兼容未来而提前写双套视图。

---

## 3. 候选页面优先级

| 优先级 | 页面 | 理由 |
|--------|------|------|
| P0 | `<LIVE_MODULE>/pages/live-room` | 直播全屏、多视频、多浮层，nvue 收益最高 |
| P0 | `Life/pages/short-video-detail` | 垂直短视频流，已有硬件加速迹象 |
| P0 | `Life/pages/short-display-detail` | 与短视频页同构，沉浸式滚动 |
| P1 | `<LIVE_MODULE>/pages/playback-room` | 回放全屏，复杂度接近直播 |
| P1 | `<LIVE_MODULE>/pages/course-room` | 课程房间，随直播体系评估 |
| P1 | `<LIVE_MODULE>/pages/live-coupon` | 边看边操作，浮层交互较多 |
| P2 | `Mall/pages/goods-detail` | 电商长详情，先做 `.vue` 性能治理 |
| P2 | `pages/entertainment` | 普通 Tab + 列表，WebView 足够 |

---

## 4. 现在可以提前做什么

这些准备不会强迫引入 nvue，但能降低未来改造成本。

### 业务逻辑与视图解耦

- 页面核心请求、状态、动作放进 hooks。
- 播放器状态、评论数据、弹窗状态不要散在模板和 `<script setup>` 顶层。
- hooks 不依赖 DOM 或具体渲染细节。

达标结果：未来新增 `index.nvue` 时，可以复用同一套 hooks/services。

### 组件语义化

把高频交互区块抽成语义组件：

- `RoomPlayer`
- `CommentList`
- `InteractionBar`
- `RoomFooter`

当前写 `.vue` 版即可。未来需要 nvue 时，在同样 props/emits 契约下新增 `.nvue` 或 `components-nvue/`。

### 少用 WebView 专属写法

| 写法 | 建议 |
|------|------|
| `height: 100vh` 大量全屏叠层 | 优先 Flex 结构 |
| 大量 `absolute/fixed` | 能用 Flex 就用 Flex |
| `transform: translateZ(0)` | 不作为默认性能方案 |
| `position: sticky` | nvue 不支持，关键区域提前规避 |
| SVG `<image>` | 改 PNG/iconfont/组件库图标 |

### 保持 0 renderjs

不要新增 renderjs。renderjs 是 App WebView 专属通道，会增加未来 nvue 改造成本。

---

## 5. 未来共存目录

```text
src/subPackages/<LIVE_MODULE>/pages/live-room/
  index.vue
  index.nvue
  types.ts
  hooks/
    useLiveRoom.ts
    useLiveRoomActions.ts
  services/
    liveRoomService.ts
  components/
    RoomHeader.vue
    RoomFooter.vue
  components-nvue/
    RoomHeader.nvue
    RoomFooter.nvue
  adapter/
    playerAdapter.ts
```

复用：

- API
- types
- services
- store
- hooks
- 状态机
- 埋点参数

分开：

- 页面模板
- 样式
- 复杂界面组件
- 原生组件覆盖方式
- nvue 专属交互

---

## 6. 红线

- 不把 nvue 作为普通页面默认方案。
- 不为了复用界面牺牲 nvue 布局约束。
- 不把业务逻辑写死在 `.vue` 模板里，导致未来无法复用。
- nvue 专属 `weex.requireModule` 不外泄到页面业务逻辑。
- nvue 页面必须单独验证 Android 和 iOS；鸿蒙优先按 `.vue` 路径验证。
