# 可选：文档站 AI 助手接入

文档站默认不加载任何外部助手。需要启用时，填写 `docs/assets/docs-assistant.config.js` 并在页面中引入两个脚本（已预置在 HTML 中）：

```js
window.DOCS_ASSISTANT_CONFIG = {
  widgetSrc: 'https://<your-host>/widget/huida-chat-widget.js',
  globalName: 'HuidaAiWidget',
  apiBase: 'https://<your-host>/rag-api/api/v1',
  widgetKey: '<PUBLIC_WIDGET_KEY>',
  widgetKeyHeader: 'X-Widget-Key',
  contactForm: true
};
```

- `widgetKey` 只能是公开 Widget Key，禁止使用管理员密钥。
- `globalName` 是挂件脚本暴露的全局对象名；不同实现可替换。
- 未填写时 `docs-assistant.js` 与 `docs-ai-search.js` 会直接跳过，静态搜索不受影响。
- 确保服务端 CORS 允许 `https://harness.owenyuan.dev`。

`search.html` / `search.zh-CN.html` 会自动出现 “Ask AI / AI 问答” 按钮；结果附带来源链接。
