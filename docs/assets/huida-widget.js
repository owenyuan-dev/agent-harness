/**
 * Huida 文档助手加载器。
 * 使用方式：<script src="./assets/huida-widget.js" data-widget-key="<公开 Widget Key>" defer></script>
 * Widget Key 是公开标识，不是管理员密钥；未替换时不会加载远端脚本。
 */
(function () {
  if (window.__HUIDA_WIDGET_LOADED__) return;
  window.__HUIDA_WIDGET_LOADED__ = true;

  var current = document.currentScript;
  var key = current ? current.getAttribute('data-widget-key') || '' : '';
  var base = (current && current.getAttribute('data-api-base')) || 'https://kb.owenyuan.dev/rag-api/api/v1';
  if (!key || key.indexOf('REPLACE_') === 0) {
    console.warn('[Huida] 请先在 script 标签中配置 data-widget-key');
    return;
  }

  var isZh = (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
  var remote = document.createElement('script');
  remote.src = 'https://kb.owenyuan.dev/widget/huida-chat-widget.js';
  remote.async = true;
  remote.onload = function () {
    if (!window.HuidaAiWidget) return;
    window.HuidaAiWidget.init({
      apiEndpoint: base,
      widgetKey: key,
      title: isZh ? 'AI 文档助手' : 'AI Docs Assistant',
      language: isZh ? 'zh' : 'en',
      theme: 'auto',
      contactSupport: {
        enabled: true,
        type: 'form',
        label: isZh ? '联系我们' : 'Contact us',
        title: isZh ? '留下联系方式' : 'Leave a message',
        hint: isZh
          ? '我们会附上最近的对话记录，尽快回复您。'
          : 'The recent chat will be attached so we can reply faster.'
      }
    });
  };
  remote.onerror = function () {
    console.warn('[Huida] 挂件脚本加载失败');
  };
  document.head.appendChild(remote);
})();
