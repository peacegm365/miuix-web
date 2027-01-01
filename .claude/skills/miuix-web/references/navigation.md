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

## 用 NavDisplay 管理二级页

加载 `miuix-controls.js` 和 `miuix-compose.js`。下面的 `#app` 是 `.miuix` 内已挂载的空容器：

```js
const {mount, rememberNavController, NavDisplay, ArrowPreference, Button} = Miuix;
const nav = rememberNavController('home');
mount(document.querySelector('#app'), NavDisplay({
  navController: nav, fullscreen: true,
  content: {
    home: () => ArrowPreference({title: '设置', onClick: () => nav.push('settings')}),
    settings: () => Button({content: '返回', onClick: () => nav.pop()})
  }
}));
```

- 初始栈的每个字符串页名都要在 `content` 中注册。页面在构造时创建，返回后沿用原节点；不要把页面函数当作每次进入的回调。需要同一路由的多个实例时，把 key 写成 `{type: 'detail', id: 1}` 这类对象，并通过 `content: ({entry}) => entry('detail', {content: key => ..., contentKey: key => key.id})` 注册；每个 `contentKey` 必须唯一。需要响应切页时用 `onNavigate`。
- `push` 到栈中已有页会退回该页。替换栈顶用 `nav.replace(key)`，退回指定页用 `nav.popUntil(key => key === 'home')`。不要直接改 `nav.backStack`。
- 只有接管浏览器历史的主栈才传 `browserHistory: true`。WebView 的系统返回需宿主配合，不等同于原生预测返回。

## 刷新和滚动条

- `PullToRefresh` 的 `onRefresh` 收到完成函数，不是 DOM 事件。给刷新区设置高度；异步加载在 `finally` 中调用 `done()`，失败也要结束刷新。直接使用 `<mx-refresh>` 时改用 `event.detail.done()`。
- `VerticalScrollBar({content: list, maxHeight: 320})` 把列表节点放进滚动条容器，挂载返回的容器即可。横向用 `HorizontalScrollBar`。`isFadeEnabled: false` 保持可见，`interactive: false` 禁止拖动。

## 用 HTML 逐级进入与返回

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
