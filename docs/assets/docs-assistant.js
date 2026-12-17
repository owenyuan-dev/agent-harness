/**
 * 通用文档助手加载器：仅在 docs-assistant.config.js 配置完整时加载远端挂件。
 * 不在仓库内硬编码任何部署地址或密钥。
 */
(function () {
  var cfg = window.DOCS_ASSISTANT_CONFIG || {};
  if (!cfg.widgetSrc || !cfg.globalName || !cfg.apiBase || !cfg.widgetKey) {
    return;
  }
  if (window.__DOCS_ASSISTANT_LOADED__) return;
  window.__DOCS_ASSISTANT_LOADED__ = true;

  var isZh = (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
  var script = document.createElement('script');
  script.src = cfg.widgetSrc;
  script.async = true;
  script.onload = function () {
    var api = window[cfg.globalName];
    if (!api || typeof api.init !== 'function') {
      console.warn('[docs-assistant] widget global not found: ' + cfg.globalName);
      return;
    }
    api.init({
      apiEndpoint: cfg.apiBase,
      widgetKey: cfg.widgetKey,
      title: isZh ? cfg.titleZh : cfg.titleEn,
      language: isZh ? 'zh' : 'en',
      theme: 'auto',
      contactSupport: cfg.contactForm
        ? {
            enabled: true,
            type: 'form',
            label: isZh ? '联系我们' : 'Contact us',
            title: isZh ? '留下联系方式' : 'Leave a message',
            hint: isZh
              ? '我们会附上最近的对话记录，尽快回复您。'
              : 'The recent chat will be attached so we can reply faster.'
          }
        : undefined
    });
  };
  script.onerror = function () {
    console.warn('[docs-assistant] failed to load widget script');
  };
  document.head.appendChild(script);
})();
