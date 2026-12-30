# Miuix Web

[![Web](https://img.shields.io/badge/Web-HTML%20%2F%20CSS%20%2F%20JS-4285F4)](index.html)
[![License](https://img.shields.io/badge/License-Apache--2.0-2088FF)](LICENSE)

基于 [Miuix](https://github.com/compose-miuix-ui/miuix) `0.9.5-rc07` 的非官方 OS4 玻璃与通用控件移植版。使用原生 HTML、CSS 和 JavaScript，不依赖 Compose 或前端框架。

> 当前处于候选版本阶段，并非稳定版。版本号独立于上游，当前版本见展示页标题下方或 `Miuix.version`。

## 支持平台

面向现代浏览器和 Android System WebView。需要 JavaScript、Web Animations、`:has()` 和 `color-mix()`。玻璃模糊依赖 `backdrop-filter`，折射使用 SVG 位移模拟，不等同于原生 AGSL 着色器。

## 演示

下载后直接打开 [index.html](index.html)，无需构建或联网。页面包含控件、通用、材质和图标四个分类。「通用」展示通知设置、亮度调节、排序、进度、搜索、导航刷新和颜色选择。「控件 → 更多设置」或「更多选项 → 设置」打开全屏二级页面，继续点「底部栏」可进入下一级。打开「更多选项 → 排序方式」可体验二级菜单。从悬浮工具栏或底部操作栏选择「删除 → 移至回收站」体验确认弹窗，选择「新建 → 新建文件夹」体验输入弹窗。所有文件操作仅作演示。

## 模块

| 文件 | 用途 |
| --- | --- |
| `miuix.css`、`miuix.js` | 主题、布局、控件交互、弹簧动画与弹窗管理 |
| `glassPresets.js`、`miuix-glass.js` | 玻璃样式与材质预设、背景模糊和折射 |
| `symbols.js`、`miuix-symbol.js` | 可选的可变字重图标与 `<mx-symbol>` |
| `miuix-controls.js` | 开关拖动、区间滑块、滚轮、卡片长按、行内搜索、滚动条、下拉刷新、页面栈、浮窗与底部面板手势 |
| `miuix-color.js` | 调色板、颜色空间转换、颜色选择器 |
| `demo.css`、`demo.js`、`demo-symbols.js` | 仅供展示页使用。首屏只载入页面使用的图标，打开「图标」时再载入完整的 `symbols.js` |

### OS4 控件移植情况

按上游 `miuix-glass` 公开的 `Glass*` 组件函数名统计，合并重载，不含修饰符、状态对象和内部渲染函数。共 **23 项**，均已有可用的主要交互或展示形式。「可用」不表示所有参数、手势和渲染细节都与原生一致。

| 上游组件 | 状态 | WebUI 入口与范围 |
| --- | --- | --- |
| `GlassCard` | 可用 | `.mx-card.mx-glass` 玻璃卡片 |
| `GlassIconButton` | 可用 | `.mx-icon-btn.mx-glass` 图标按钮 |
| `GlassFloatingActionButton` | 可用 | `.mx-fab.mx-glass` 悬浮按钮 |
| `GlassFloatingToolbar` | 可用 | `.mx-tools.mx-glass` 悬浮工具栏 |
| `GlassTextField` | 可用 | `.mx-field.mx-glass` 输入框、浮动标签和焦点反馈 |
| `GlassSegmentedTabRow` | 可用 | `.mx-tabs` 共享胶囊指示器，支持拖动 |
| `GlassTabRow` | 可用 | `.mx-tabs.mx-scroll` 内放 `.mx-glass` 标签，支持 `.mx-neutral` |
| `GlassScrollableTabRow` | 可用 | `.mx-tabs.mx-scroll` 内容超宽时横向滚动 |
| `GlassActionBar` | 可用 | `.mx-action-bar.mx-glass` 底部操作栏，按下时短暂高亮，不保留选中状态 |
| `GlassNavigationBar` | 可用 | `.mx-nav` 悬浮导航、拖动和边界挤压 |
| `GlassDropdownPreference` | 可用 | `.mx-row[data-mx-open]` 配合 `.mx-value` 显示选项 |
| `GlassDropdownPopup` | 可用 | `.mx-menu` 从设置行的值展开，长列表可滚动 |
| `GlassTransformPopup` | 可用 | 按钮 `[data-mx-open]` 变形为 `.mx-menu` |
| `GlassSecondaryPopup` | 可用 | 菜单项 `[data-mx-open]` 从原行展开，保留标题和返回交互 |
| `GlassPopupItem` | 可用 | `.mx-menu button` 支持图标、摘要、单选和勾选 |
| `GlassTopAppBar` | 可用 | `.mx-top-bar` 配合 `.mx-large-title`，滚动切换标题、渐变模糊与圆形玻璃按钮 |
| `GlassNavigationRail` | 可用 | `.mx-rail` 中的 `button[aria-expanded]` 切换展开状态，`[role=group]` 放副导航 |
| `GlassPopup` | 可用 | `Miuix.openMenu(trigger, menu, DOMRect)` 支持视口矩形锚点；默认按触发元素定位 |
| `GlassIconDropdownMenu` | 可用 | `.mx-icon-btn[data-mx-open]` 支持级联、禁用和选后收起策略，使用 DOM 声明菜单 |
| `GlassDialog` | 可用 | `dialog.mx-dialog.mx-glass` 底部滑入或居中缩放，支持遮罩关闭和焦点恢复 |
| `GlassDialogButton` | 可用 | `.mx-dialog-btn` 普通按钮，搭配 `.mx-primary` 或 `.mx-danger` 表示主要或危险操作 |
| `GlassBottomSheet` | 可用 | `dialog.mx-sheet.mx-glass`；手柄拖动、回弹和滑动关闭需加载 `miuix-controls.js` |
| `GlassSearchOverlay` | 可用 | `dialog.mx-search-overlay.mx-glass` 全屏搜索，顶部放 `.mx-search` 和关闭按钮，结果由应用提供 |

### 通用与设置组件

对应上游 `miuix-ui` 与 `miuix-preference`。有玻璃版本的导航、弹窗和菜单复用上表，不单独复刻旧版外观。Overlay / Window 同类组件在浏览器中使用同一套 DOM 浮层或 `<dialog>`，不创建系统窗口。未模拟系统预测返回、原生震动、原生着色器或每个 Compose 重载。以下按功能分组，不计入上方 23 项。

| 官方组件 | WebUI 写法 |
| --- | --- |
| Scaffold / Surface / Card / BasicComponent | `.mx-scaffold`、`.mx-surface`、`.mx-card.mx-glass`、`.mx-row`；`.mx-grow` 让标题占剩余空间 |
| Text / SmallTitle / Icon / Divider | 原生文字、`.mx-subtitle`、`<mx-symbol>`、`.mx-divider`（可加 `.mx-vertical`） |
| Button / IconButton / FloatingActionButton / FloatingToolbar | `.mx-btn`、`.mx-icon-btn`、`.mx-fab`、`.mx-tools`，按需组合 `.mx-glass` |
| Switch / Checkbox / RadioButton | 原生复选或单选输入配 `.mx-switch`、`.mx-check`、`.mx-radio`；支持 disabled、键盘和表单，复选支持 `indeterminate` |
| Arrow / Switch / Checkbox / RadioButton Preference | `.mx-row` 包含标题、可选 `.mx-summary` 和相应输入；跳转按钮加 `.mx-arrow` |
| Slider / RangeSlider / VerticalSlider 及设置项 | `.mx-slider`；两个同范围输入包在 `.mx-dual`；竖向加 `.mx-vertical`。包进 `.mx-row` 可配 `output[for]` |
| Dropdown / Spinner Preference | `.mx-row[data-mx-open]` 对应 `.mx-menu`，对话框模式用 `.mx-dialog` 和 `form[method=dialog]`，见「提醒方式」 |
| ListPopup / DropdownMenu / IconDropdownMenu 和级联变体 | `[data-mx-open]` 对应 `.mx-menu`，子项可再指向下级菜单。菜单项 `data-mx-dismiss` 支持 `none`、`level`、`all` |
| NumberPicker | `<mx-wheel min="1" max="60" value="10"></mx-wheel>`，五行滚动吸附，读取 `.value`、监听 `change` |
| ProgressIndicator | `<progress class="mx-progress">`，无 value 时循环；`.mx-ring` 设置 `--mx-progress:60%` 或加 `.mx-indeterminate`；`.mx-spinner` 为环内旋转点 |
| Badge / Tooltip / Snackbar | `.mx-badged` 内放 `.mx-badge`；`.mx-tip[data-tip]`、`.mx-rich[popover]`；`Miuix.snackbar('已保存')` |
| TextField / SearchBar / SearchClearButton | `.mx-field.mx-glass`、`.mx-search` 内放输入框及 `.mx-clear` |
| BreadcrumbBar / ScrollBar / PullToRefresh | `.mx-crumbs`、`.mx-scroll`；给 `<mx-refresh>` 限高，监听 `refresh`，刷新完成调用 `event.detail.done()` |
| 页面导航 | `<mx-stack>` 的直接子项设 `data-page`；内部按钮用 `data-go` 或 `data-back`，支持侧滑返回 |
| ColorPalette / ColorPicker | `<mx-palette>` 提供 7×13 色格，`<mx-color>` 调整 HSV、OkHsv、OkLab、OkLch 及透明度。示例将两者联动 |

### 扩展交互与移植边界

「通用」页包含以下可操作示例。除滑块标记、分组菜单、选择对话框和颜色通道外，交互扩展需加载 `miuix-controls.js`。

| 组件 | 用法 |
| --- | --- |
| GlassCard / PressFeedback | `button.mx-card.mx-glass` 加 `data-press="sink"` 或 `tilt`。加 `data-longpress` 后监听 `longpress`，长按不重复触发普通点击。 |
| NumberPicker | `<mx-wheel min="0" max="23" digits="2" rows="3" wrap></mx-wheel>`；`rows` 是不小于 3 的奇数，默认 5。`wrap` 可循环，`labels="低\|中\|高"` 按数值顺序替换显示文字，`disabled` 禁用。支持方向键、Home、End、PageUp 和 PageDown。 |
| Slider / RangeSliderPreference | 在单滑块或 `.mx-dual` 容器上设置 `data-mx-points="25,50,75"` 可显示标记，拖动接近标记时吸附。`data-mx-magnet` 为量程比例，默认 `0.02`，设 `0` 关闭吸附。键盘仍按 `step` 调整。 |
| DropdownEntry / SpinnerPreference | `.mx-menu` 中用 `role="group"` 包裹各组 `menuitemradio`，各组独立单选。菜单可统一指定 `data-mx-dismiss="none"`，单项可覆盖。用 `.mx-label` 标注主标题以排除摘要。`dialog` 的 `form[method=dialog]` 内用 `.mx-choices` 包裹带 `value` 和 `aria-pressed` 的选项按钮，取消放在组外。选择不同项时，触发按钮的 `value` 和 `.mx-value` 同步更新，并发出一次 `change`；取消不改变选择。 |
| SearchBar / InputField | `.mx-search-bar` 下放 `.mx-search` 输入区和初始隐藏的 `.mx-results`；焦点进入展开，离开或 Esc 收起。监听 `expandedchange` 和 `mx-search`，`event.detail` 分别为展开状态和回车时的查询文字。结果由应用提供。 |
| VerticalScrollBar / HorizontalScrollBar | `<mx-scrollbar>` 内放一个滚动容器，纵向给外层设置 `max-height`，横向给外层加 `horizontal` 并让内容超宽。滑块随滚动更新，支持拖动和空闲淡出。直接用 `.mx-scroll` 则保留浏览器滚动条。 |
| PullToRefresh | 除 `refresh` 外可监听 `pullprogress` 获取 0 到 1 的进度。调用 `done()` 后短暂显示完成状态。 |
| Scaffold / NavDisplay | `.mx-scaffold` 的三个子项分别放标题、正文、底部导航。`mx-stack` 或页面的 `data-transition` 可选 `modal`、`expand`、`none`；默认横向滑入并带下层视差。`expand` 从 `data-go` 按钮的矩形展开。导航、侧栏和标签单选项可用 `aria-controls` 指向页面 `id`；`data-go` 仍使用 `data-page` 值。可调用 `push(name)` / `back()`，监听 `navigate` 获取当前页名。栈默认只管理组件内页面，`browser-history` 可选接入浏览器历史。 |
| MiuixWindow / CaptionBar | `dialog.mx-window` 配 `.mx-caption` 和 `[data-window=minimize]`、`maximize`、`close`。用 `[data-mx-open]` 打开非模态浮窗。拖动标题栏移动，拖动角落缩放；操作只影响网页内的浮窗。 |
| 独立颜色通道 | 加载 `miuix-color.js`。例如 `<mx-color space="HSV" channel="H" value="#005ebb"></mx-color>`。HSV、OkHsv 支持 H/S/V，OkLab 支持 L/a/b，OkLch 支持 L/C/H，透明度统一为 `alpha`。可用 `no-preview` 隐藏预览及空间切换，`no-alpha` 隐藏透明度。 |

按上游 `0.9.5-rc07` 公开组件的用途对应到 Web，不以同名函数数量衡量。旧版顶部栏、标签、非悬浮导航和弹窗外观不重复实现；排版、分隔线、普通按钮、基础表单等直接使用 HTML 和 CSS。系统窗口后端、原生预测返回、系统取色、震动、GPU 着色器以及 Compose 专有的布局和状态接口不作为独立 Web 组件。页面手势、玻璃折射与转场是浏览器近似实现，不保证参数或逐帧效果完全一致。

## 快速开始

将需要的文件复制到页面目录，按以下顺序引入。图标、交互扩展和颜色脚本可按需省略。

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="stylesheet" href="miuix.css">
  <script defer src="miuix.js"></script>
  <script defer src="glassPresets.js"></script>
  <script defer src="miuix-glass.js"></script>
  <script defer src="symbols.js"></script>
  <script defer src="miuix-symbol.js"></script>
  <script defer src="miuix-controls.js"></script>
  <script defer src="miuix-color.js"></script>
</head>
<body class="miuix" data-mode="auto">
  <button class="mx-btn mx-glass" type="button">确定</button>
</body>
</html>
```

## 使用方法

将以下示例放在 `.miuix` 容器内。`data-mode="auto"` 跟随系统主题；脚本加载后可调用 `Miuix.setTheme('light')`、`Miuix.setTheme('dark')` 或 `Miuix.setTheme('auto')` 切换。

### 设置项

```html
<div class="mx-card mx-glass">
  <label class="mx-row">
    <span class="mx-grow">允许通知<span class="mx-summary">接收新消息提醒</span></span>
    <input type="checkbox" class="mx-switch" checked>
  </label>
  <label class="mx-row">
    <span>亮度</span><output for="level" data-unit="%"></output>
    <input type="range" class="mx-slider" id="level" value="65">
  </label>
</div>
```

滑块由 `input` 事件更新。脚本直接修改数值后调用 `Miuix.updateSlider(input)`。

### 设置入口与全屏二级页面

加载 `miuix-controls.js`，把首页和目标页放在同一个 `<mx-stack fullscreen>` 下。`data-go` 对应目标页的 `data-page`，`data-back` 返回上一层。每页独立滚动，返回时保留原页面的滚动位置和表单状态。给页面加 `.mx-scroll` 可让折叠标题栏跟随该页滚动。

```html
<mx-stack fullscreen browser-history>
  <div class="mx-scroll" data-page="home">
    <button type="button" class="mx-row mx-arrow" data-go="settings">
      <span class="mx-grow">更多设置</span>
    </button>
  </div>
  <div class="mx-scroll" data-page="settings" hidden>
    <header class="mx-top-bar">
      <button type="button" class="mx-icon-btn" data-back aria-label="返回"><mx-symbol name="ChevronBackward"></mx-symbol></button>
      <div class="mx-compact-title" aria-hidden="true">设置</div>
    </header>
    <h1 class="mx-large-title">设置</h1>
    <label class="mx-row"><span class="mx-grow">允许通知</span><input type="checkbox" class="mx-switch"></label>
  </div>
</mx-stack>
```

默认从侧边滑入，支持从起始边缘滑动返回和 Esc。`browser-history` 让浏览器后退、前进与页面栈同步，不改变 URL，返回操作在 `popstate` 时生效。只在一个主栈上启用；已有路由器或只需卡片内导航时省略。WebView 的系统返回键需宿主将返回操作交给浏览器历史。

### 多行输入与反馈

`.mx-field.mx-glass` 支持 `input` 和 `textarea`，浮动标签紧跟输入元素，可选前置图标和尾部清除按钮。清除后触发 `input` 并恢复焦点。富提示框通过原生 Popover API 打开，优先出现在按钮下方，空间不足时翻转；点击外部或按 Esc 收起。

```html
<div class="mx-field mx-glass">
  <mx-symbol name="Edit"></mx-symbol>
  <textarea rows="3" placeholder=" " aria-labelledby="memoLabel"></textarea><span id="memoLabel">备注</span>
  <button type="button" class="mx-clear" aria-label="清除备注">×</button>
</div>
<button type="button" class="mx-btn mx-glass" popovertarget="memoHelp">输入提示</button>
<div id="memoHelp" class="mx-rich" popover>
  <strong>添加备注</strong><p>按回车换行。</p>
  <button type="button" class="mx-btn mx-flat" popovertarget="memoHelp" popovertargetaction="hide">知道了</button>
</div>
```

`Miuix.snackbar(message, root, options)` 在同一 `.miuix` 容器底部堆叠消息，最新一条在下方。每条独立计时，横向滑过一半宽度即可关闭。`duration` 以毫秒计，默认 4000，`Infinity` 表示不自动消失。操作与关闭按钮均可省略。

```js
Miuix.snackbar('有新通知', document.querySelector('.miuix'), {
  label: '查看', run: () => document.querySelector('#messages').focus(),
  withDismissAction: true, duration: 10000
});
```

### 可折叠玻璃标题栏

```html
<header class="mx-top-bar">
  <div class="mx-compact-title" aria-hidden="true">相册</div>
  <div class="mx-top-actions">
    <button type="button" class="mx-icon-btn" aria-label="更多"><mx-symbol name="More"></mx-symbol></button>
  </div>
</header>
<h1 class="mx-large-title">相册</h1>
```

放在页面或 `.mx-scroll` 滚动容器顶部，大标题紧跟标题栏。滚动时大标题逐渐失焦，居中的小标题和圆形按钮浮现。顶部使用一层背景模糊，在标题栏下沿衰减至零。下方 18px 只保留渐淡的主题底色，不模糊正文。动态插入后调用 `Miuix.init(父容器)`。

### 玻璃分段导航

```html
<div class="mx-tabs" role="radiogroup" aria-label="分类">
  <label><input type="radio" name="tab" value="privacy" checked>隐私</label>
  <label><input type="radio" name="tab" value="security">安全</label>
</div>
```

轨道高 40px，内边距 3px，分段间距 8px。共享胶囊指示器可点击、左右拖动或用方向键切换；松手后通过原生 `change` 事件读取 `event.target.value`。`mx-nav` 采用相同结构，适合图标加短标题的 54px 悬浮导航。动态插入后调用 `Miuix.init(父容器)`。独立标签采用 `.mx-tabs.mx-scroll`，给每个 `label` 加 `.mx-glass`。

### 底部操作栏

```html
<div class="mx-action-bar mx-glass" role="group" aria-label="文件操作">
  <button type="button"><mx-symbol name="Share"></mx-symbol>分享</button>
  <button type="button"><mx-symbol name="MoveFile"></mx-symbol>移动</button>
  <button type="button"><mx-symbol name="Delete"></mx-symbol>删除</button>
</div>
```

每项都是原生按钮，监听 `click` 即可。要像展示页一样在原位置切换，将 `.mx-nav` 和 `.mx-action-bar` 放在同一个 `.mx-bar-slot` 下，对不显示的栏设置 `inert`，同时移除另一栏的 `inert`。导航选择会保留。示例见 [底部栏](index.html#bottomBars) 的「显示操作栏」开关。

### 从按钮变形展开的下拉菜单

```html
<button type="button" class="mx-btn mx-glass" data-mx-open="fileMenu" aria-haspopup="menu">更多选项</button>
<div class="mx-menu" role="menu" id="fileMenu" aria-label="更多选项">
  <button type="button" role="menuitem">重命名</button>
  <button type="button" role="menuitem" data-mx-open="order" aria-haspopup="menu">
    <span class="mx-grow">排序方式<span class="mx-summary">按名称</span></span>
  </button>
</div>
<div class="mx-menu" role="menu" id="order" aria-label="排序方式">
  <button type="button" role="menuitemradio" value="name" aria-checked="true">按名称</button>
  <button type="button" role="menuitemradio" value="date" aria-checked="false">按日期</button>
  <hr class="mx-divider">
  <button type="button" role="menuitemcheckbox" aria-checked="false">反向排序</button>
</div>
```

`data-mx-open` 指向菜单的 `id`。在触发按钮上设置 `data-mx-align="start"`、`"center"` 或 `"end"`（默认），分别对齐起始边、中心或末端；起始边随文字方向变化，靠近屏幕边缘时自动避让。菜单临时挂到 `.miuix` 根层，避免被卡片裁切。按钮菜单从按钮本身展开；在菜单项上再次使用 `data-mx-open`，会自动生成带标题和分隔线的二级菜单，不必手写返回行。

- 点击二级标题、空白处或按 Esc：收起当前层，焦点返回触发项。
- `menuitemradio`：更新单选状态、触发项的 `value` 和摘要，并派发冒泡的 `change` 事件。只收起当前层。
- `menuitemcheckbox`：切换 `aria-checked`，不影响单选项，也不关窗。
- `menuitem`：没有子菜单的普通操作关闭整个菜单。业务逻辑可监听按钮的 `click`。

同一个菜单也能从设置行的 `.mx-value` 展开：

```html
<button type="button" class="mx-row" data-mx-open="order" aria-haspopup="menu">
  <span class="mx-grow">排序方式</span><span class="mx-value">按名称</span>
</button>
```

### 玻璃对话框

用 `data-mx-open` 关联原生 `<dialog>`。菜单内触发时先收起菜单，关闭后焦点回到原按钮。仅在确认时提交表单；取消、点击遮罩或按 Esc 不提交。

```html
<button type="button" data-mx-open="trash" aria-haspopup="dialog">移至回收站</button>
<dialog id="trash" class="mx-dialog mx-glass" aria-labelledby="trashTitle">
  <form method="dialog">
    <h2 id="trashTitle">将所选文件移至回收站？</h2>
    <p>可在回收站中恢复所选文件。</p>
    <div class="mx-actions">
      <button type="button" class="mx-dialog-btn" onclick="this.closest('dialog').close()">取消</button>
      <button type="submit" class="mx-dialog-btn mx-danger" value="confirm">移至回收站</button>
    </div>
  </form>
</dialog>
```

默认对话框与下拉菜单共用 OS4 半透明底色、渐变高光和背景模糊（Web 端上限 20px），对话框保留独立遮罩，不加菜单外阴影。显式指定 `data-glass` 或 `data-material` 时使用所选预设。

窗口宽度至少 840px 且高度至少 480px 时居中显示，否则距底部安全区 12px。转场用 CSS 近似官方弹簧曲线，进出动画取决于浏览器对 `@starting-style` 和离散过渡的支持。

### 可变符号

`symbols.js` 提供原库 **920** 个轮廓：Core 176、Content 714、Layout 30。`miuix-symbol.js` 按需解码、插值后生成 SVG。字重范围 150–700，默认 330。图标页可按名称和分类过滤，点击后选择示例代码。

```html
<mx-symbol name="Search" weight="430" style="font-size:32px"></mx-symbol>
```

JS 可直接使用 `Miuix.symbol('Search', 430)` 取得 SVG 节点；图标按钮需另设 `aria-label`。`--mx-symbol-color` 可以覆盖图标默认颜色。

### 玻璃与材质

在卡片、标题栏、工具栏、输入框、标签、导航栏、侧栏、按钮、菜单、弹窗、搜索面板上叠加 `.mx-glass`。通过 `data-glass`、`data-material` 切换预设。`Miuix.glassPresets.styles`、`.materials` 可列出全部 35 种样式和 8 种明暗材质。未指定预设时跟随主题。普通玻璃使用 CSS 背景模糊，显式设置 `data-glass` 的静态控件再启用 SVG 折射。为减少滚动时的背景采样，展示页的普通控件用半透明色和边缘高光代替逐个实时采样；弹出菜单、对话框和材质预览保留实时模糊。`.mx-blur`、`.mx-progressive-blur`、`.mx-edge`、`.mx-squircle` 可独立使用。示例：

```html
<div class="mx-card mx-pad mx-glass mx-squircle" data-glass="TintBlue" data-material="PuredThinGlassLight">玻璃卡片</div>
```

`import_assets.py` 仅用于开发时从同级 `miuix-0.9.5-rc07` 重新提取数据；运行页面不需要 Python 或 Kotlin 源码。

## 许可证

基于 compose-miuix-ui contributors 的作品移植，采用 [Apache License 2.0](LICENSE)。
