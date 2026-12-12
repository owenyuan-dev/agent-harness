# 06 · HTTP 请求与状态管理指南

> 优先级：P1
> 目标：统一数据层约定。Alova 请求实例、Token 链路、错误处理；Pinia Store 与按租户隔离的持久化。

---

## 1. HTTP 层（Alova）

### 1.1 实例与缓存

请求统一走 `src/http/alova.ts` 导出的 `http` 实例：

```ts
import { http } from '@/http/alova';

// 查询
http.Get<UserInfo>('/user/info');
// 提交
http.Post<LoginResult>('/auth/login', { username, password });
// 带查询参数
http.Get<GoodsListResult>('/goods/list', { params: { page: 1 } });
```

缓存策略：

- 全局已设 `cacheFor: 0`，**默认禁用 GET 缓存**，避免列表/详情读到脏数据。
- 仅强一致要求低、调用频繁的配置类接口按需单独开启：

```ts
http.Get('/app/config', { cacheFor: 60 * 1000 }); // 1 分钟
```

> 不要为新接口默认加缓存；确需缓存时注释说明有效期。

### 1.2 请求 meta 配置项

业务通过 `config.meta` 控制请求行为，**不要在调用方手写 token、域名、拦截逻辑**。新增或调整字段时，必须同步 `src/http/alova.ts` 的拦截器逻辑与相关类型，避免文档和实现漂移：

| meta 字段 | 类型 | 作用 |
|----------|------|------|
| `ignoreAuth` | `boolean` | 公开接口，跳过 token 注入与登录失效链路 |
| `toast` | `boolean` | 错误是否自动 toast，默认 `true`，需自行处理错误时设 `false` |
| `domain` | `string` | 动态域名（指向 `API_DOMAINS`） |
| `withToken` | `boolean` | 是否注入 token，默认 `true` |
| `extendHeaders` | `object` | 追加自定义请求头 |
| `extendResHeaders` | `string[]` | 把响应头字段回填进 `data` |
| `isReturnRawResponse` | `boolean` | 返回原始业务体（含 code/message），不做拆包 |
| `rawResponse` | `boolean` | 返回原始 `response`（上传/下载/COS 直传） |

特殊请求类型用 `requestType`：

```ts
// 上传
http.Post('/upload', formData, { requestType: 'upload' });
// 下载
http.Get('/file/xxx', { requestType: 'download' });
```

### 1.3 Token 机制（单 Token + 每日续期）

- 单 token 模式：仅维护 `accessToken`，过期用**实时时间**判断（不缓存 `nowTime`），见 `useTokenStore().validToken`。
- **每日自动续期一次**：请求前 `ensureTokenRenewal` 检查距上次续期 ≥24h 则触发，带并发锁防重入；续期失败静默忽略，不影响原请求。
- 过期失效链路（401 / 业务码 401 / 业务码 2002 令牌过期）：`uni.showToast` → `handleAuthExpired({ redirectMode: 'reLaunch' })` → 抛 `AuthExpiredError`。
- 公开接口（`ignoreAuth`）与白名单接口（`WHITE_LIST`）的 401 **不清理会话**，仅按业务错误上抛，避免登录页等场景被误登出。

### 1.4 错误处理

| 来源 | 处理 |
|------|------|
| HTTP 非 200 | 按 `ShowMessage(statusCode)` 文案 toast 并抛错 |
| 业务码 `0` / `200` | 成功，拆包返回 `data` |
| 业务码 `401` | 登录失效链路（公开接口除外） |
| 业务码 `2002`（含"令牌过期"） | 登录失效链路 |
| 业务码 `20001/20003/20004` | 微信授权登录场景错误，**不 toast**，原样抛出交页面处理 |
| 其他业务码 | toast `msg/message` 并抛错 |
| 网络/超时/DNS | 统一替换为"网络连接异常，请检查网络设置" toast |

需要自行处理错误（如静默重试、自定义文案）时设 `meta: { toast: false }`，在 `catch` 内处置。

### 1.5 跨端注意

- App 端（`APP-PLUS`/`APP`/`APP-HARMONY`）自动注入 `platform`、`version` 请求头（取自 `systemInfo`/`appInfo` 缓存）。
- H5 代理模式下 `baseURL` 置空，由请求拦截器拼接，便于本地联调（`VITE_APP_PROXY_ENABLE`）。
- 小程序：所有接口域名必须在微信后台配置 request 合法域名，否则真机不可用。

---

## 2. API 层约定

```ts
// src/api/goods.ts
import { http } from '@/http/alova';

/** 获取商品详情 */
export function getGoodsDetail(id: string) {
  return http.Get<GoodsDetailVO>(`/goods/${id}`);
}
```

- 函数返回类型用泛型 `http.Get<T>` / `http.Post<T>`，**禁止返回 `any`**。
- 接口类型统一放 `src/typings/`（按域拆分：auth/mall/live/home/marketing/liveExtend 等），不要散落在页面。
- 分页统一用 `PageParams` / `PageResult<T>` 结构。
- 一个业务域一个文件，文件名 `camelCase`，不跨域合并。

---

## 3. Store 层（Pinia）

### 3.1 持久化机制（按租户隔离）

持久化由 `src/store/uniStorage.ts` 统一插件管理，**核心是多项目数据隔离**：

- 存储 key = `${__RUNTIME_CONFIG__.project}_${storeId}`，前缀为当前项目标识（<PROJECT_A>/<PROJECT_A>）。
- **同一设备切换租户/项目不会串数据**，这是 SaaS 多端共存的基础，不要绕过插件自行 `uni.setStorageSync` 写业务状态。
- `token`、`user` 两个 store 由其**自行管理持久化**（`SELF_MANAGED_STORE_IDS`），插件跳过，避免与其他状态耦合。

### 3.2 persist 选项

```ts
export const useFooStore = defineStore('foo', () => {
  // ...
}, {
  persist: true,            // 持久化整个 state
});
// 或指定独立 key（仍带项目前缀）
// persist: { key: 'foo-cache' }
```

- 默认持久化整个 `$state`；无需持久化的运行时状态不要进 store，或单独拆 store。
- 敏感数据（token 除外）评估是否真的需要落盘，能不持久化就不持久化。

### 3.3 Store 规范

- Store 名称统一在 `src/enum/stores.ts` 定义，避免硬编码字符串与拼写漂移。
- 使用 composition API（`defineStore(id, setup)`），与项目现有风格一致。
- 只放**跨页面/跨分包共享**的状态；页面私有状态用 `ref` 留在页面或页面 hooks。
- 通过方法修改状态，组件内用 `storeToRefs` 解构保持响应式。

### 3.4 新增 Store 步骤

1. `src/enum/stores.ts` 加名称枚举。
2. `src/store/{name}.ts` 用 composition API 定义。
3. 按需配 `persist`（默认 `false`，明确需要才开）。
4. `src/store/index.ts` 统一导出。

---

## 4. 红线

- 不在调用方手写 token 注入、域名拼接、401 跳登录；统一走 `http` 实例与 meta。
- 不为新接口默认加缓存（`cacheFor`），确需缓存须注释有效期。
- 不绕过 `uniStorage` 插件自行持久化业务状态（会破坏多租户隔离）。
- 不让 API 函数返回 `any`；类型统一进 `src/typings/`。
- 不把页面私有状态塞进全局 store。
- 不持久化可重新拉取的派生数据，避免落盘膨胀。
