/**
 * 通用文档站 AI 问答增强：在静态搜索之上增加 Ask AI。
 * 读取 docs-assistant.config.js，未配置时完全不渲染按钮。
 */
(function () {
  var cfg = window.DOCS_ASSISTANT_CONFIG || {};
  var input = document.getElementById('q');
  var controls = document.querySelector('.controls');
  if (!input || !controls || !cfg.apiBase || !cfg.widgetKey || document.getElementById('docs-ai-answer')) {
    return;
  }

  var isZh = (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
  var row = document.createElement('div');
  row.className = 'docs-ai-row';
  row.innerHTML = '<button type="button" id="docs-ai-ask" class="docs-ai-btn"></button>' +
    '<span class="docs-ai-hint"></span>';
  controls.parentNode.insertBefore(row, controls.nextSibling);

  var answer = document.createElement('div');
  answer.id = 'docs-ai-answer';
  answer.hidden = true;
  row.parentNode.insertBefore(answer, row.nextSibling);

  var button = row.querySelector('#docs-ai-ask');
  var hint = row.querySelector('.docs-ai-hint');
  button.textContent = isZh ? 'AI 问答' : 'Ask AI';
  hint.textContent = isZh ? '基于文档知识库生成答案，并附来源' : 'Answer from the docs knowledge base with sources';

  var style = document.createElement('style');
  style.textContent =
    '.docs-ai-row{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap}' +
    '.docs-ai-btn{border:1px solid var(--accent);background:var(--accent);color:#fff;border-radius:10px;padding:8px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}' +
    '.docs-ai-btn:disabled{opacity:.5;cursor:not-allowed}' +
    '.docs-ai-hint{color:var(--muted);font-size:13px}' +
    '#docs-ai-answer{margin-top:14px;border:1px solid var(--line);background:var(--card);border-radius:12px;padding:16px;font-size:14px;line-height:1.7}' +
    '#docs-ai-answer .docs-ai-text{white-space:pre-wrap}' +
    '#docs-ai-answer .docs-ai-sources{margin-top:12px;padding-top:10px;border-top:1px solid var(--line);font-size:13px}' +
    '#docs-ai-answer .docs-ai-sources a{display:block;margin:3px 0}' +
    '#docs-ai-answer .docs-ai-error{color:#b42318}';
  document.head.appendChild(style);

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function anchorFor(headingPath) {
    var last = String(headingPath || '').split('>').pop().trim().toLowerCase();
    return last
      .replace(/[`*_~[\](){}:：，。！？、；;,.!?'"“”‘’/\\|<>]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function sourceLink(citation) {
    if (!citation.source_url) return null;
    var href = citation.source_url;
    if (!/^https?:\/\//i.test(href)) return null;
    if (href.indexOf('#') === -1) {
      var anchor = anchorFor(citation.heading_path);
      if (anchor) href += '#' + anchor;
    }
    var a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = '[' + citation.ref_index + '] ' + citation.filename +
      (citation.heading_path ? ' · ' + citation.heading_path : '');
    return a;
  }

  function resetAnswer() {
    answer.hidden = false;
    answer.innerHTML = '<div class="docs-ai-text"></div><div class="docs-ai-sources"></div>';
    return {
      text: answer.querySelector('.docs-ai-text'),
      sources: answer.querySelector('.docs-ai-sources')
    };
  }

  async function ask() {
    var question = input.value.trim();
    if (!question) return;
    var ui = resetAnswer();
    ui.text.textContent = isZh ? '正在检索并生成答案…' : 'Retrieving and generating…';
    button.disabled = true;
    try {
      var headers = { 'Content-Type': 'application/json' };
      headers[cfg.widgetKeyHeader || 'X-Widget-Key'] = cfg.widgetKey;
      var response = await fetch(cfg.apiBase.replace(/\/+$/, '') + '/chat/stream', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          question: question,
          language: isZh ? 'zh' : 'en',
          use_rerank: true,
          use_parent_context: true,
          use_semantic_cache: true
        })
      });
      if (!response.ok || !response.body) throw new Error('HTTP ' + response.status);

      var reader = response.body.getReader();
      var decoder = new TextDecoder('utf-8');
      var buffer = '';
      var firstDelta = true;

      function handleBlock(block) {
        var eventName = 'message';
        var dataLines = [];
        block.split(/\r?\n/).forEach(function (line) {
          if (line.indexOf('event:') === 0) eventName = line.slice(6).trim();
          else if (line.indexOf('data:') === 0) dataLines.push(line.slice(5).trim());
        });
        if (!dataLines.length) return;
        var data;
        try {
          data = JSON.parse(dataLines.join('\n'));
        } catch (e) {
          return;
        }
        if (eventName === 'citations') {
          ui.sources.innerHTML = '';
          (data.citations || []).forEach(function (c) {
            var link = sourceLink(c);
            if (link) ui.sources.appendChild(link);
          });
        } else if (eventName === 'delta') {
          if (firstDelta) {
            ui.text.textContent = '';
            firstDelta = false;
          }
          ui.text.textContent += data.content || '';
        } else if (eventName === 'error') {
          ui.text.textContent = data.message || (isZh ? '生成失败' : 'Generation failed');
        }
      }

      while (true) {
        var chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        var blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() || '';
        blocks.forEach(function (block) {
          if (block.trim()) handleBlock(block);
        });
      }
      buffer += decoder.decode();
      if (buffer.trim()) handleBlock(buffer);
    } catch (error) {
      answer.hidden = false;
      answer.innerHTML = '<div class="docs-ai-error">' + esc((isZh ? 'AI 请求失败：' : 'AI request failed: ') + (error && error.message ? error.message : 'unknown')) + '</div>';
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener('click', ask);
  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      ask();
    }
  });
})();
