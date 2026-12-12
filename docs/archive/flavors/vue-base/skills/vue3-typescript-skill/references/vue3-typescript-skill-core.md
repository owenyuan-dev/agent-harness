# vue3-typescript-skill — 详细规范

> 从主文件拆出的完整细节。主文件保留红线与路由，按需读取本文件。

## 6. 响应式状态

### 6.1 ref

简单值和数组优先使用 `ref`：

```ts
const loading = ref(false)
const keyword = ref('')
const list = ref<ProductItem[]>([])
```

规则：

- 数组必须指定元素类型。
- 不使用 `ref<any>()`。
- 不把不可控复杂实例放进响应式对象。

### 6.2 reactive

表单或稳定对象可使用 `reactive`：

```ts
interface FormState {
  username: string
  phone: string
}

const form = reactive<FormState>({
  username: '',
  phone: '',
})
```

规则：

- `reactive` 适合字段稳定的对象。
- 不把接口原始大对象无筛选地塞进 `reactive`。
- 需要整体替换的数据优先用 `ref`。

## 7. computed 规范

```ts
const hasData = computed(() => list.value.length > 0)
```

规则：

1. `computed` 只做派生状态。
2. 不在 `computed` 中请求接口。
3. 不在 `computed` 中修改 state。
4. 复杂 computed 拆成多个小 computed。
5. 大列表或重计算需要关注性能。

## 8. watch 规范

```ts
watch(
  () => keyword.value,
  (value) => {
    // side effect
  },
)
```

规则：

1. `watch` 只用于明确副作用。
2. 不滥用 `deep: true`。
3. watch 中请求接口必须防抖或防重复请求。
4. 监听页面参数、登录态、store 时必须说明原因。
5. 监听副作用需要在页面卸载或组件卸载时可停止。

## 9. 异步和错误处理

异步逻辑必须处理：

- loading。
- error。
- 空数据。
- 用户取消。
- 登录失效或权限不足，高风险时交给 API / service / guard 层处理。

示例：

```ts
const loading = ref(false)
const errorMessage = ref('')

async function loadData() {
  if (loading.value) return

  loading.value = true
  errorMessage.value = ''

  try {
    // call api / service
  } catch (error) {
    errorMessage.value = '加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
```

规则：

- 页面不重复处理全局错误码。
- API 规则遵守 `.agents/skills/core/api-skill/SKILL.md`。
- 用户可见错误提示必须可理解。
- 不把后端原始错误直接展示给用户。

## 10. 副作用清理

必须清理：

- `setTimeout`。
- `setInterval`。
- event bus 监听。
- IM / WebSocket 订阅。
- 页面滚动、曝光、resize 监听。

清理位置：

- <FRAMEWORK> 页面使用 `onUnload`。
- Vue 组件使用 `onUnmounted`。
- hook 需要暴露 `cleanup` 时遵守 `.agents/../../composables-skill/SKILL.md`。

## 11. 代码组织

推荐顺序：

```text
imports
types
props / emits
state
computed
watch
lifecycle
methods
```

拆分判断：

- 页面 template 过大，参考 `.agents/skills/core/engineering-skill/references/component-skill/component-skill.md`。
- 页面逻辑过重，参考 `.agents/../../composables-skill/SKILL.md`。
- 跨页面状态，参考 `.agents/../../pinia-skill/SKILL.md`。
- 接口和错误处理，参考 `.agents/skills/core/api-skill/SKILL.md`。

## 12. AI 输出格式

当任务主要涉及 Vue3 + TypeScript 基础代码时，输出：

```md
## Implementation Notes

## Type Design

## Reactivity Design

## Side Effects / Cleanup

## Related Skills

## Risks

## Tests / Validation
```

## 13. Review Checklist

```text
[ ] 是否使用 <script setup lang="ts">
[ ] 是否使用 Composition API
[ ] 是否存在 Options API 新代码
[ ] 是否存在 any / as any
[ ] 类型是否放在正确位置
[ ] ref / reactive 是否合理
[ ] computed 是否无副作用
[ ] watch 是否必要且可控
[ ] 异步逻辑是否处理 loading / error
[ ] 定时器和监听是否清理
[ ] 是否应该转交 component / composables / pinia / api skill
```

## 14. 禁止事项

- 禁止使用 Options API 写新代码。
- 禁止用 `any`、`as any`、`as unknown as` 绕过类型设计。
- 禁止在 `computed` 中发请求或修改 state。
- 禁止无理由 deep watch。
- 禁止不清理定时器、监听、订阅。
- 禁止把页面业务、组件规则、API 规则、<BUSINESS_DOMAINS> 规则全部塞进本 Skill，遇到专项场景必须引用对应 Skill。


