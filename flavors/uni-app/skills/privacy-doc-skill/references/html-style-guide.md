# HTML 样式规范（Style Guide）

> 从千悦集隐私政策 HTML 提炼的样式规范。`privacy-doc-skill` 渲染 md→html 时按本规范映射元素，**保留蓝本 CSS 不改**（固定中性样式，不主题色化——法务文档视觉稳定优先）。

## 1. 蓝本位置

```
config/templates/privacy/html-blueprint/
├── privacy-policy.<PROJECT_A>.html   # 隐私政策样式蓝本
└── user-agreement.<PROJECT_A>.html   # 用户协议样式蓝本
```

两份蓝本已清洗掘金浏览器插件注入的垃圾 CSS（jj-flash-note / jjext-color），保留正文 + 干净样式。

## 2. 设计基调（固定，不改）

| 维度 | 取值 | 说明 |
|------|------|------|
| 字体族 | `-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", Arial, sans-serif` | 移动端原生字体栈 |
| 正文字色 | `#1e2a3a` | 深蓝灰，护眼 |
| 强调主色 | `#3b7cff`（引言左边框）/ `#0b1a2b`（标题） | 固定蓝色调，**不跟随项目主题色** |
| 警示色 | `#e74c3c`（highlight-box 左边框） | 红色，用于重要提示 |
| 背景 | `#f5f7fa`（页）/ `#ffffff`（卡片） | 浅灰 + 白卡 |
| 容器宽度 | `max-width: 600px` 居中 | 移动端阅读最佳宽度 |
| 圆角 | 卡片 20px / 内块 12px | 柔和现代 |
| 字号 | 正文 15px / h2 19px / h3 17px / h4 15px | 层级清晰 |
| 行高 | 1.7 | 长文阅读舒适 |

> ⚠️ **不主题色化**（修订决策 R3）：隐私政策托管独立 OSS 域名，与 App 主题体系无关。千悦集现有 HTML 用固定蓝色（非其橙色主题），法务文档视觉跨项目一致 > 跟随品牌色。生成时**直接套蓝本 CSS**，不引入 `--doc-accent` 变量。

## 3. md 元素 → html class 映射

渲染 md 内容到 html 时，按以下映射包裹元素（保留蓝本 CSS class 名）：

| md 元素 | html 结构 | 说明 |
|---------|-----------|------|
| 文档标题 + 元信息 | `<div class="doc-header"><h1>{{标题}}</h1><div class="meta">...</div></div>` | 顶部标题区 |
| 引言段（第一章前概述） | `<div class="intro-text">...</div>` | 蓝色左边框引言 |
| `## 一级标题` | `<h2>...</h2>` | 章节标题 |
| `### 二级标题` | `<h3>...</h3>` | 子章节 |
| `#### 三级标题` | `<h4>...</h4>` | 小节 |
| 普通段落 | `<p>...</p>` | — |
| 有序/无序列表 | `<ol>` / `<ul>` + `<li>` | — |
| 子列表 | `<ul class="sub-list">` | lower-alpha 样式 |
| 条款编号 | `<span class="clause-num">一、</span>` | 加粗编号 |
| 重点强调 | `<span class="strong">` / `<span class="underline">` | 加粗/下划线 |
| **SDK 清单** | `<div class="sdk-card"><div class="sdk-name">SDK名</div><div class="sdk-detail">用途/收集/链接</div></div>` | 每个 SDK 一卡片 |
| **联系方式** | `<div class="contact-card"><div class="item"><div class="label">邮箱</div><div class="value">...</div></div>...</div>` | 联系区块 |
| 重要提示/免责 | `<div class="highlight-box">...</div>` | 红色左边框高亮 |
| 行内代码/标识 | `<span class="inline-code">...</span>` | 灰底等宽 |
| 页脚 + 版本日期 | `<div class="footer-note">...<span class="version-date">{{versionDate}}</span></div>` | 底部版权 |
| **表格（附录双清单）** | `<div class="table-wrap"><table>...</table></div>` | 横向滚动容器（多列表格移动端可滑动查看） |

> **表格 CSS**（附录专用，蓝本默认无 table 样式，生成时补充）：`.table-wrap { overflow-x:auto; -webkit-overflow-scrolling:touch; margin:14px 0; border:1px solid #dce4ed; border-radius:8px }` + `table { width:100%; min-width:600px; border-collapse:collapse }`（min-width 保证列不压缩触发滚动）+ `th { white-space:nowrap }`（表头不换行）。移动端窄屏表格横向滑动，避免列压缩看不全。

## 4. 响应式与打印

蓝本已内置（生成时保留，不改）：
- `@media (max-width: 480px)`：移动端字号/间距收缩，contact-card 换行。
- `@media print`：打印模式去背景/阴影，适合用户打印留存。

## 5. 渲染规则

1. **保留蓝本 `<style>` 块原样**（千悦集 CSS 已清洗 + 验证）。
2. md 正文按 §3 映射包裹进 `<div class="container">`。
3. 不引入外部 CSS/JS 框架（纯内联样式，单文件可独立托管）。
4. `<title>` 改为 `{{appName}} 隐私政策` / `{{appName}} 用户注册和服务协议`。
5. `lang="zh-CN"` + UTF-8 meta 保留。

## 6. SDK 卡片渲染范例

```html
<div class="sdk-card">
  <div class="sdk-name">微信开放平台 SDK</div>
  <div class="sdk-detail">
    提供商：<strong>腾讯</strong>｜用途：账号登录、内容分享<br>
    收集信息：设备标识、网络信息<br>
    隐私政策：<a href="https://privacy.qq.com">https://privacy.qq.com</a>
  </div>
</div>
```

## 7. 联系卡片渲染范例

```html
<div class="contact-card">
  <div class="item"><div class="label">运营主体</div><div class="value">{{company}}</div></div>
  <div class="item"><div class="label">联系邮箱</div><div class="value">{{contactEmail}}</div></div>
  <div class="item"><div class="label">客服电话</div><div class="value">{{contactPhone}}</div></div>
</div>
```
