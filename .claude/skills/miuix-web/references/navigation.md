# 页面与导航

`.mx-scaffold` 的三个直接子项依次承载顶栏、正文和底栏。折叠标题使用 `.mx-top-bar` 内的 `.mx-compact-title` 和紧随顶栏的 `.mx-large-title`，两者放在同一个实际滚动容器里。重复的紧凑标题可设 `aria-hidden="true"`。

## 同级切换

加载 `miuix-controls.js`。一个导航组使用同一个 radio `name`，初始只选中一项。`aria-controls` 指向分页的直接子元素 **id**，不带 `#`。库在选中时切页，在滚动结束后同步单选状态，不要再绑定一套双向监听。

```html
<div class="mx-tabs mx-scroll mx-contour" role="radiogroup" aria-label="消息分类">
  <label><input type="radio" name="inboxTab" aria-controls="allMessages" checked>全部</label>
  <label><input type="radio" name="inboxTab" aria-controls="unreadMessages">未读</label>
</div>
<mx-pager aria-label="消息列表">
  <section id="allMessages">全部消息</section>
  <section id="unreadMessages">未读消息</section>
</mx-pager>
```

按用途替换选择器，不要混用两套指示器：

| 需求 | 容器与子项 |
| --- | --- |
| 玻璃分段选择 | `.mx-tabs`，保留 label 和 radio，库管理共享滑块 |
| 可滚动玻璃标签 | `.mx-tabs.mx-scroll`，给各 label 加 `.mx-glass` |
| 轮廓选中块 | `.mx-tabs.mx-scroll.mx-contour`，不要给各 label 加玻璃 |
| 普通底栏 / 悬浮图标底栏 | `nav.mx-navigation` / 加 `.mx-floating`；label 内放 radio、图标和 `.mx-label` |
| OS4 玻璃导航 / 侧栏 | `.mx-nav` / `.mx-rail`，保留 radio 语义 |
| 分享、删除等一次性操作 | `.mx-action-bar.mx-glass` 放原生按钮，不保留选中状态 |

`.mx-navigation` 默认每项同时显示图标和文字；`data-display="icons"` 仅显示图标，`data-display="selected"` 仅显示选中项文字。即便文字不可见，也保留 `.mx-label` 作为名称。

## 逐级进入与返回

```html
<mx-stack fullscreen>
  <div class="mx-scroll" data-page="home">
    <button type="button" class="mx-row mx-arrow" data-go="settings">设置</button>
  </div>
  <div class="mx-scroll" data-page="settings" hidden>
    <button type="button" class="mx-btn" data-back>返回</button>
    <h1 class="mx-title1">设置</h1>
  </div>
</mx-stack>
```

`data-go` 对应 **data-page** 而非 ID。若用导航单选项控制页面栈，目标页同时提供 `id` 和 `data-page`。加载交互扩展。应用已有路由时不要再启用 `browser-history`；仅在明确由页面栈接管浏览器返回时添加该属性。

路径导航用 `nav.mx-crumbs`，每一段是按钮或链接。应用切换路径成功后把唯一的 `aria-current="location"` 移到当前段，核心负责条内定位，不需要整页 `scrollIntoView()`。
