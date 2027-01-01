# Miuix Web

[![Web](https://img.shields.io/badge/Web-HTML%20%2F%20CSS%20%2F%20JS-4285F4)](index.html)
[![License](https://img.shields.io/badge/License-Apache--2.0-2088FF)](LICENSE)

基于 [Miuix](https://github.com/compose-miuix-ui/miuix) `0.9.5-rc07` 的非官方 OS4 玻璃与通用控件移植版。使用原生 HTML、CSS 和 JavaScript，不依赖 Compose 或前端框架。

> **1.0.0rc7 · 候选版**，版本独立于上游。下载：[GitHub Releases](https://github.com/peacegm365/miuix-web/releases/tag/v1.0.0rc7) · [GitLab Releases](https://gitlab.com/FengGuan/miuix-web/-/releases/v1.0.0rc7)。运行时用 `Miuix.version` 核对版本。

## 1.0.0rc7 发布内容

- 新增可选的[彩色流光背景](#彩色流光背景)，提供 `<mx-bg-effect>` 和 `Miuix.BgEffectBackground`。按手机、平板及明暗主题切换四色预设，支持暂停续播、全屏布局和滚动渐隐。
- 演示页「通用 → 彩色流光」可预览前景模糊文字，切换八种混合预设，调节模糊半径、噪声、亮度、对比度及饱和度。流光使用 WebGL 2，不支持时保留底色和内容。
- 修复滑块值文本、区间初值、选择控件、多组下拉菜单和搜索结果更新。补齐布局与底部面板插槽、浮窗回调、`GlassMotion` 和部分组件默认值。`NavDisplay` 支持通过唯一 `contentKey` 在同一栈中打开多个详情实例。
- 同步更新 [miuix-web Skill](.claude/skills/miuix-web/SKILL.md) 与接入示例。仍不包含 OS3。

**从 rc6 升级**：按[离线更新](#离线更新)整套替换运行库。只在使用流光时加载 `miuix-background.js`。使用 Compose 风格接口时，交互式开关和普通复选框要传 `onCheckedChange`，单选和三态控件要传 `onClick`；多组菜单如需选后立即收起，传 `collapseOnSelection: true`。

## 1.0.0rc6 发布内容

- 新增可选的 [Compose 风格 DOM API](#从官方-compose-迁移设置页)，可用与官方同名的函数构建设置项、导航、弹窗和主题，也可在已有 HTML 中只挂载一张卡片。
- 对齐设置行布局、单选和复选位置及滑块反馈。打开演示页的「通用」，对照 [demo.js](demo.js) 的 `initCommon()` 查看亮度和自动调节范围的实现。
- 新增 `Transforms`、`Hsv`、`OkHsv`、`OkLab`、`OkLch` 等颜色转换接口，更新迁移指南和 [开发 Skill](.claude/skills/miuix-web/SKILL.md)。

**从 rc5 升级**：按[离线更新](#离线更新)替换整套运行库，已有 HTML 无需改写。仅在使用新接口时引入 `miuix-compose.js`，不要将它与旧版脚本混用。

## 1.0.0rc5 发布内容

- 修复下拉菜单展开时文字错位、按钮收起时跳动和快速开合时动画重置。长列表在面板内滚动，二级菜单从对应行展开。
- 对照上游调整开关弹簧、复选框、单选按钮、角标及禁用色。开关切换中再次拖动会接续当前滑块位置。
- 首屏下拉菜单自动在空闲时预热，演示页按需加载玻璃、颜色和图标资源。
- 新增控件库 ZIP、独立演示 ZIP 和离线 npm 包。升级已有页面请看[离线更新](#离线更新)。使用 AI 辅助开发时，可从源码复制整个 [miuix-web Skill](.claude/skills/miuix-web/SKILL.md) 所在目录，保留 `references/`。

## 支持平台

面向现代浏览器和 Android System WebView。需要 JavaScript、Web Animations、`:has()` 和 `color-mix()`。玻璃模糊依赖 `backdrop-filter`，折射使用 SVG 位移模拟，不等同于原生 AGSL 着色器。

## 演示

下载后直接打开 [index.html](index.html)，无需构建或联网。页面包含控件、通用、材质、OS4 和图标五个分类。「OS4」可调整玻璃面板的光源、阴影与折射，试用主题色，并体验展开、替换和下滑返回。其他分类同样使用 OS4 样式。「通用」展示通知设置、亮度调节、彩色流光、排序、进度、搜索、导航刷新和颜色选择。「控件 → 更多设置」或「更多选项 → 设置」打开全屏二级页面，继续点「底部栏」可进入下一级。打开「更多选项 → 排序方式」可体验二级菜单。从悬浮工具栏或底部操作栏选择「删除 → 移至回收站」体验确认弹窗，选择「新建 → 新建文件夹」体验输入弹窗。所有文件操作仅作演示。

## 模块

| 文件 | 用途 |
| --- | --- |
| `miuix.css`、`miuix.js` | 主题、布局、控件交互、弹簧动画与弹窗管理 |
| `glassPresets.js`、`miuix-glass.js` | 玻璃样式与材质预设、背景模糊和折射 |
| `symbols.js`、`miuix-symbol.js` | 可选的可变字重图标与 `<mx-symbol>` |
| `miuix-controls.js` | 开关拖动、区间滑块、滚轮、卡片长按、行内搜索、滚动条、下拉刷新、页面栈、浮窗与底部面板手势 |
| `miuix-background.js` | 可选的彩色流光背景 `<mx-bg-effect>`。演示见「通用 → 彩色流光」 |
| `miuix-color.js` | 调色板、颜色空间转换、颜色选择器 |
| `miuix-compose.js` | 可选的 [Compose 风格 API](#从官方-compose-迁移设置页)，在所需功能模块之后、业务脚本之前加载。rc6 起随控件库提供 |
| `demo.css`、`demo.js`、`demo-symbols.js` | 仅供展示页使用。首屏使用默认玻璃样式和精简图标集；「通用」「材质」「OS4」按需加载玻璃模块，「通用」「OS4」还加载颜色模块。仅「通用」加载 `miuix-background.js` 和 `miuix-compose.js`，仅「图标」加载完整的 `symbols.js` |

### OS4 控件对应表

按上游 `miuix-glass` 公开的 `Glass*` 组件函数名统计，合并重载，不含修饰符、状态对象和内部渲染函数。共 **23 项**，下表列出对应的 DOM 入口。数字仅代表 `miuix-glass` 的公开组件，不是整套库的完成率。移植以功能为单位，不包含 OS3 专用控件、主题或兼容模式。

| 上游组件 | WebUI 入口与范围 |
| --- | --- |
| `GlassCard` | `.mx-card.mx-glass` 使用 20px 圆角和明暗半透明填充，默认不重复模糊下层玻璃 |
| `GlassIconButton` | `.mx-icon-btn.mx-glass` 图标按钮 |
| `GlassFloatingActionButton` | `.mx-fab.mx-glass` 悬浮按钮 |
| `GlassFloatingToolbar` | `.mx-tools.mx-glass` 悬浮工具栏 |
| `GlassTextField` | `.mx-field.mx-glass` 输入框、浮动标签和焦点反馈 |
| `GlassSegmentedTabRow` | `.mx-tabs` 共享胶囊指示器，支持拖动 |
| `GlassTabRow` | `.mx-tabs.mx-scroll` 内放 `.mx-glass` 标签，支持 `.mx-neutral` |
| `GlassScrollableTabRow` | `.mx-tabs.mx-scroll` 内容超宽时横向滚动 |
| `GlassActionBar` | `.mx-action-bar.mx-glass` 底部操作栏，按下时短暂高亮，不保留选中状态 |
| `GlassNavigationBar` | `.mx-nav` 悬浮导航、拖动和边界挤压；用 `.mx-nav-group` 包裹导航和尾部 `.mx-icon-btn` |
| `GlassDropdownPreference` | `.mx-row[data-mx-open]` 配合 `.mx-value` 显示选项 |
| `GlassDropdownPopup` | `.mx-menu` 从设置行的值展开，长列表可滚动 |
| `GlassTransformPopup` | 按钮 `[data-mx-open]` 变形为 `.mx-menu` |
| `GlassSecondaryPopup` | 菜单项 `[data-mx-open]` 从原行展开，保留标题和返回交互 |
| `GlassPopupItem` | `.mx-menu button` 支持图标、摘要、单选和勾选 |
| `GlassTopAppBar` | `.mx-top-bar` 配合 `.mx-large-title`，滚动切换标题、渐变模糊与圆形玻璃按钮 |
| `GlassNavigationRail` | `.mx-rail` 由 44px 横向文字胶囊展开为 250px 图标侧栏，`button[aria-expanded]` 控制展开，`[role=group]` 放副导航 |
| `GlassPopup` | `Miuix.openMenu(trigger, menu, DOMRect)` 支持视口矩形锚点；默认按触发元素定位 |
| `GlassIconDropdownMenu` | `.mx-icon-btn[data-mx-open]` 支持级联、禁用和选后收起策略，使用 DOM 声明菜单 |
| `GlassDialog` | `dialog.mx-dialog.mx-glass` 底部滑入或居中缩放，支持遮罩关闭和焦点恢复 |
| `GlassDialogButton` | `.mx-dialog-btn` 普通按钮，搭配 `.mx-primary` 或 `.mx-danger` 表示主要或危险操作 |
| `GlassBottomSheet` | `dialog.mx-sheet.mx-glass`；手柄拖动、回弹和滑动关闭需加载 `miuix-controls.js` |
| `GlassSearchOverlay` | `dialog.mx-search-overlay.mx-glass` 全屏搜索，顶部放 `.mx-search` 和关闭按钮，结果由应用提供 |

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

以下交互分布在「控件」「通用」和「OS4」中。滚轮、手势、滚动与导航扩展需加载 `miuix-controls.js`。

| 组件 | 用法 |
| --- | --- |
| GlassCard / PressFeedback | `button.mx-card.mx-glass` 加 `data-press="sink"` 或 `tilt`。加 `data-longpress` 后监听 `longpress`，长按不重复触发普通点击。 |
| NumberPicker | `<mx-wheel min="0" max="23" digits="2" rows="3" wrap></mx-wheel>`；`rows` 是不小于 3 的奇数，默认 5，`item-height` 为每项高度（px，默认 42）。`wrap` 可循环，`labels="低\|中\|高"` 按数值顺序替换显示文字，`disabled` 禁用。支持方向键、Home、End、PageUp 和 PageDown。 |
| Slider / RangeSliderPreference | 在单滑块或 `.mx-dual` 容器上设置 `data-mx-points="25,50,75"` 可显示标记，拖动接近标记时吸附。`data-mx-magnet` 为量程比例，默认 `0.02`，设 `0` 关闭吸附。键盘仍按 `step` 调整。 |
| DropdownEntry / SpinnerPreference | `.mx-menu` 中用 `role="group"` 包裹各组 `menuitemradio`，各组独立单选。菜单可统一指定 `data-mx-dismiss="none"`，单项可覆盖。用 `.mx-label` 标注主标题以排除摘要。`dialog` 的 `form[method=dialog]` 内用 `.mx-choices` 包裹带 `value` 和 `aria-pressed` 的选项按钮，取消放在组外。选择不同项时，触发按钮的 `value` 和 `.mx-value` 同步更新，并发出一次 `change`；取消不改变选择。 |
| SearchBar / InputField | `.mx-search-bar` 下放 `.mx-search` 输入区和初始隐藏的 `.mx-results`；焦点进入展开，离开或 Esc 收起。监听 `expandedchange` 和 `mx-search`，`event.detail` 分别为展开状态和回车时的查询文字。结果由应用提供。 |
| VerticalScrollBar / HorizontalScrollBar | `<mx-scrollbar>` 内放一个滚动容器，纵向给外层设置 `max-height`，横向给外层加 `horizontal` 并让内容超宽。滑块随滚动更新，支持拖动和空闲淡出。`persistent` 保持可见，`passive` 禁用拖动。直接用 `.mx-scroll` 则保留浏览器滚动条。 |
| PullToRefresh | `threshold` 指触发所需下拉距离（默认 112px），`disabled` 停用。除 `refresh` 外可监听 `pullprogress` 获取 0 到 1 的进度。调用 `done()` 后短暂显示完成状态。 |
| Scaffold / NavDisplay | `.mx-scaffold` 的三个子项分别放标题、正文、底部导航。`mx-stack` 或页面的 `data-transition` 可选 `modal`、`expand`、`none`；默认横向滑入并带下层视差。`expand` 从 `data-go` 按钮的矩形展开。导航、侧栏和标签单选项可用 `aria-controls` 指向页面 `id`；`data-go` 仍使用 `data-page` 值。可调用 `push(name)` / `back()`，监听 `navigate` 获取当前页名。栈默认只管理组件内页面，`browser-history` 可选接入浏览器历史。 |
| MiuixWindow / CaptionBar | `dialog.mx-window` 配 `.mx-caption` 和 `[data-window=minimize]`、`maximize`、`close`。用 `[data-mx-open]` 打开非模态浮窗。拖动标题栏移动，拖动角落缩放；操作只影响网页内的浮窗。 |
| 独立颜色通道 | 加载 `miuix-color.js`。例如 `<mx-color space="HSV" channel="H" value="#005ebb"></mx-color>`。HSV、OkHsv 支持 H/S/V，OkLab 支持 L/a/b，OkLch 支持 L/C/H，透明度统一为 `alpha`。可用 `no-preview` 隐藏预览及空间切换，`no-alpha` 隐藏透明度。 |

**移植边界**：`miuix-core`、`miuix-ui` 和 `miuix-preference` 使用 HTML 表单、CSS 布局与 DOM 事件；`miuix-nav` 使用已挂载的页面节点和可选的 History API，不实现 Compose 生命周期、ViewModel、进程恢复或系统预测返回。`miuix-blur`、`miuix-squircle`、`miuix-material` 使用浏览器滤镜、圆角和图层近似，不能执行原生 RuntimeShader、采样系统窗口或复现每个像素。没有自动读取传感器、系统壁纸颜色或触发震动。弹窗、搜索、页面和菜单内容由应用提供。

## 快速开始

将控件库 ZIP 中的 `miuix/` 目录解压到页面旁边。业务代码和自定义样式放在目录外，按以下顺序引入需要的模块。只使用基础控件时保留 `miuix.css` 和 `miuix.js` 即可。

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="stylesheet" href="miuix/miuix.css">
  <script defer src="miuix/miuix.js"></script>
  <script defer src="miuix/glassPresets.js"></script>
  <script defer src="miuix/miuix-glass.js"></script>
  <script defer src="miuix/symbols.js"></script>
  <script defer src="miuix/miuix-symbol.js"></script>
  <script defer src="miuix/miuix-controls.js"></script>
  <script defer src="miuix/miuix-color.js"></script>
  <script defer src="miuix/miuix-background.js"></script>
</head>
<body class="miuix" data-mode="auto">
  <button class="mx-btn mx-glass" type="button">确定</button>
</body>
</html>
```

### 彩色流光背景

在 `.miuix` 内使用，加载 `miuix-background.js` 即可写 `<mx-bg-effect dynamic full-size style="height:320px">…</mx-bg-effect>`。也可加上 `miuix-compose.js`，在页面准备好 `#about` 容器后创建背景：

```js
const bg = Miuix.BgEffectBackground({
  dynamicBackground: true, isFullSize: true, height: 320,
  content: Miuix.Text({text: '关于'})
});
Miuix.mount(document.querySelector('#about'), bg);
```

移植自 rc07 示例 `component/effect` 的 OS2 分支，不提供 OS3 变体。手机、平板各用官方明暗两套预设。视口宽度 ≥ 840px，或宽度 ≥ 600px 且高宽比 < 1.2 时选平板。四个色点移动并叠加噪声；各阶段调色板相同，不额外轮换色板。

| JS 参数及同名元素属性 | HTML 属性 | 行为 |
| --- | --- | --- |
| `dynamicBackground` | `dynamic` | 默认静态；设为 `false` 停在当前帧，重新开启后续播。遵循系统的减少动态效果设置 |
| `isFullSize` | `full-size` | 竖向或正方形画布的绘制高度从 50% 增至 80%；横向按宽高比缩放并保持中心位置 |
| `effectBackground` | `disabled`（反向） | `false` 只显示底色和内容 |
| `alpha` | `alpha` | 0–1，仅控制流光。JS 可传取值函数，例如 `alpha: () => 1 - progress`，静态及从零恢复时也会更新 |

`modifier` 作用于整个容器，`bgModifier` 只作用于背景画布。`Miuix.isRuntimeShaderSupported()` 检查 WebGL 2。前景文字与流光共用一个背景记录，不需要把文字截图或把整页作为纹理：

```js
const {Modifier, Text, BgEffectBackground, rememberLayerBackdrop} = Miuix;
const backdrop = rememberLayerBackdrop();
const preview = BgEffectBackground({
  height: 280, isFullSize: true, dynamicBackground: true,
  modifier: {display: 'grid', alignItems: 'center'},
  bgModifier: Modifier.layerBackdrop(backdrop),
  content: Text({text: 'Miuix Web', fontSize: 32, fontWeight: 900, textAlign: 'center',
    modifier: Modifier.textureBlur({backdrop, contentBlendMode: 'DstIn', blurRadius: 100,
      colors: Miuix.BlurDefaults.blurColors({contrast: 1.5, saturation: 1.8})})})
});
Miuix.mount(document.querySelector('#preview'), preview);
```

`DstIn` 适配同一流光容器内的纯文本（支持显式换行），不是任意 DOM 截图。支持 `blurRadiusX/Y`（0–100）、`noiseCoefficient`、亮度、对比度、饱和度和 `blendColors`（按顺序传 `{color:'#RRGGBBAA', mode:'Overlay'}`）。修改模糊参数后调用 `preview.refresh()`。WebGL 版使用降采样高斯近似，不保证与原生模糊逐像素一致。演示页「通用 → 彩色流光」可调八种混合预设及五项参数；进入全屏示例后，轻触流光打开设置，上滑渐隐、回滑恢复。

## 离线更新

使用 `miuix-web-<版本>.zip`，不要用演示包覆盖自己的项目。

- **已使用 `miuix/` 目录**：备份旧目录，整目录换成新版，重新加载页面。兼容更新不需要修改页面或业务代码。
- **旧项目把库文件和 HTML 放在一起**：将压缩包 `miuix/` 内已使用的库文件按原路径同名替换即可，不改引入路径。也可一次性将这些文件移入 `miuix/`，按上面的示例修改路径，之后只换目录。不要同时加载两份库。
- **曾直接修改过库文件**：先备份并将定制逻辑移到自己的 CSS / JS，避免被覆盖。各模块应来自同一版本，不要混用新旧文件。可在控制台查看 `Miuix.version`；如果仍显示旧版，检查页面实际加载的路径和 WebView 缓存。

已有的 `data-mx-open` 下拉菜单无需修改 HTML。页面加载后，库会在空闲时预备首屏按钮和文字下拉；保留 `data-mx-preload` 的区域也会预备屏幕外已有布局的菜单。弹窗仍以实际点击时的位置和内容为准。

修复和新增功能应保留现有类名、属性、事件和 `Miuix` 接口；候选版本也尽量兼容。如需不兼容调整，应在发行说明中列出受影响用法和迁移步骤。

### npm 项目离线安装与更新

使用构建工具的项目可以像官方 Gradle 依赖一样锁定控件库版本。下载对应的 `.tgz` 放入项目的 `vendor/`，运行以下命令（本地包，不依赖公共 npm 仓库）：

```sh
npm install --offline ./vendor/miuix-web-1.0.0-rc.7.tgz
```

在浏览器应用入口按需引入，使用上面的 HTML 标记，不再重复加载 `<link>` 和 `<script>`：

```js
import 'miuix-web/miuix.css';
import 'miuix-web';
import 'miuix-web/miuix-controls.js';
import 'miuix-web/miuix-background.js'; // 仅彩色流光需要
```

升级时换成新版文件名重新安装并构建，保留 `vendor/` 中被引用的包和项目锁文件。Web 版本 `1.0.0rc7` 在 npm 中表示为 `1.0.0-rc.7`，两者是同一套代码。纯 HTML / WebView 项目仍可直接使用 ZIP。

### 从源码打包

在仓库根目录运行 `python3 package_web.py`，仅需 Python 标准库。文件名使用 `miuix.js` 中的 `Miuix.version`，无需另配版本号。

- `dist/miuix-web-<版本>.zip`：只有 `miuix/` 下的运行库和许可证，供安装及更新。
- `dist/miuix-web-<SemVer>.tgz`：同一套运行库和许可证，包含 npm 包描述，适用于前端构建项目。
- `dist/miuix-web-demo-<版本>.zip`：同一套 `miuix/` 加上展示页，解压后直接打开 `index.html`。源码目录本身仍可直接运行，不需要打包。

## 使用方法

将以下示例放在 `.miuix` 容器内。`data-mode="auto"` 跟随系统主题；脚本加载后可调用 `Miuix.setTheme('light')`、`Miuix.setTheme('dark')` 或 `Miuix.setTheme('auto')` 切换。

加载 `miuix-color.js` 后，`Miuix.setSeed('#6750a4', root)` 为指定 `.miuix` 容器设置主题色（省略 `root` 时使用首个容器），`Miuix.setSeed(null, root)` 还原。使用 OkLch 生成明暗色阶，不等同于 Android Monet/HCT。`<mx-palette rows="3" hue-columns="8" no-gray></mx-palette>` 表示三行、八个色相、无灰度列。默认 7 行、12 个色相加灰度列，单行模式使用满亮度。监听 `input` 读取 `.value`。

`TextStyles` 可用 `.mx-title1` 到 `.mx-title4`、`.mx-headline1/2`、`.mx-body1/2`、`.mx-footnote1/2`、`.mx-text-main`、`.mx-text-subtitle`、`.mx-text-button` 和 `.mx-paragraph`。例如 `.mx-body2` 为 14px。原生标题和按钮仍保留各自的语义。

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

行内按 DOM 顺序放前置图标、`.mx-grow` 标题、末尾操作和可选的 `.mx-row-bottom` 整行内容。滑块由 `input` 事件更新。脚本直接修改数值后调用 `Miuix.updateSlider(input)`。

### 从官方 Compose 迁移设置页

使用 rc7 控件库 ZIP 时，在快速开始示例的 `</head>` 前追加以下两个外部脚本。已有 HTML 可保留，业务代码放在页面旁的 `settings.js`，不要用紧随 `defer` 脚本的普通内联脚本直接访问 `Miuix`。

```html
<script defer src="miuix/miuix-compose.js"></script>
<script defer src="settings.js"></script>
```

使用离线 npm 包时，在核心和所需扩展之后写 `import 'miuix-web/miuix-compose.js';`，无需上述脚本标签。两种方式都从 `window.Miuix` 取组件，不使用具名模块导入。

以下 `settings.js` 示例使用快速开始中的 `body.miuix`。若只想把设置项加到某个区域，可把 `document.body` 换成该区域的 DOM 节点。

```js
const {mount, SmallTitle, GlassCard, SwitchPreference, GlassDropdownPreference,
       SliderPreference, GlassDialog, GlassDialogButton, ArrowPreference} = Miuix;
const prefs = {enabled: true, mode: 0, volume: 60};
const info = GlassDialog({title: '关于提醒', summary: '仅在应用运行时提醒。',
  content: () => GlassDialogButton({role: 'Primary', content: '知道了', onClick: () => info.close()})});
mount(document.body, SmallTitle({text: '通知'}), GlassCard({content: () => [
  SwitchPreference({title: '启用通知', checked: prefs.enabled,
    onCheckedChange: checked => { prefs.enabled = checked; }}),
  GlassDropdownPreference({title: '提醒方式', items: ['声音', '静默'], selectedIndex: prefs.mode,
    onSelectedIndexChange: index => { prefs.mode = index; }}),
  SliderPreference({title: '音量', value: prefs.volume, valueRange: [0, 100], steps: 99,
    valueText: n => `${n}%`, onValueChange: n => { prefs.volume = n; }}),
  ArrowPreference({title: '关于提醒', onClick: () => info.showModal()})
]}), info);
```

#### 按功能选择模块

`miuix-compose.js` 创建 DOM，不会自动加载扩展。以下是 `miuix.css`、`miuix.js` 和适配层之外的依赖：

| 功能与示例 | 额外模块 |
| --- | --- |
| [设置项与反馈](.claude/skills/miuix-web/references/controls.md)：普通开关点击、单滑块、`SnackbarHost` | 无。开关拖动、`RangeSliderPreference` 和 `NumberPicker` 需 `miuix-controls.js` |
| [导航、刷新与滚动](.claude/skills/miuix-web/references/navigation.md)：`NavDisplay`、`PullToRefresh`、`VerticalScrollBar` | `miuix-controls.js` |
| [菜单与弹层](.claude/skills/miuix-web/references/overlays.md)：`GlassDropdownPreference`、`GlassDialog` | 无。底部面板手势、行内搜索展开和浮窗拖动需 `miuix-controls.js` |
| [主题与颜色](.claude/skills/miuix-web/references/appearance.md)：`ThemeController`、`ColorPicker` | 普通明暗切换无额外依赖；`keyColor`、取色和颜色转换需 `miuix-color.js` |
| `BgEffectBackground` 彩色流光 | 在 `miuix-compose.js` 前加载 `miuix-background.js`，需要 WebGL 2；不可用时保留主题底色和内容 |
| `Icon` 符号、玻璃材质预设 | 符号用 `symbols.js` → `miuix-symbol.js`；材质用 `glassPresets.js` → `miuix-glass.js`。默认 `GlassCard` 不需要加载材质预设 |

#### 参数、状态与回调

- **调用与状态**：参数用对象，`content`、`startAction`、`endActions` 等槽位可传节点、文本、数组或返回它们的函数。字符串按文字处理，不解析 HTML。`mount(parent, ...children)` 追加并初始化，处理初始 `show`，返回父节点。需要操作组件时，像上面的 `info` 一样先保存组件本身。部分组合返回 `DocumentFragment`，挂载后子节点会移入父容器。
- **更新与保存**：没有 Compose 自动重组。上例回调接收布尔值、选项索引或数值，不是 DOM 事件。修改 `prefs` 不会反向刷新控件，也不要反复挂载整页。若只在滑动结束时保存，保留 `onValueChange` 更新 `prefs.volume`，再在 `onValueChangeFinished()` 中读取它；结束回调不传新值。
- **尺寸与控件**：数值尺寸用 CSS px，`modifier` 可用样式对象或 `Modifier.then(Modifier.fillMaxWidth(), Modifier.padding(16))`。区间和双滑块值用 `[min, max]`；`steps` 表示两个端点之间的档位数。`CheckboxLocation.End`、`RadioButtonLocation.End` 可将控件放到行尾；同组单选传相同的 `name`。`Icon({imageVector: MiuixIcons.Symbol.Search})` 需要加载符号数据与组件脚本。
- **主题**：`const controller = new Miuix.ThemeController({colorSchemeMode: 'System'})`，把它传给 `Miuix.MiuixTheme({controller, content})` 并挂载，设置 `controller.colorSchemeMode = 'Dark'` 切换。也可传 `colors: Miuix.lightColorScheme({primary: '#005ebb'})`。组件可引用 `Miuix.MiuixTheme.colorScheme.primary` 等 CSS 变量。Monet 模式用 `keyColor` 和颜色模块近似，不读取系统壁纸。
- **颜色**：`miuix-color.js` 提供 `Transforms`、`Hsv`、`OkHsv`、`OkLab`、`OkLch`，颜色字符串使用 `#RRGGBB` / `#RRGGBBAA`。如 `Miuix.toHsv('#3482ff').toColor(0.5)`。`Hsv` 的 S/V 为百分数，`OkHsv` 三通道为 0–1；`HsvHueSlider` 输入角度，回调返回 0–1，`OkLabAChannelSlider` 和 B 通道范围是 −0.3 到 0.3。原有 `Miuix.color` 保持 CSS 色彩转换约定，与上游 `Transforms` 的 Lab 输入不同。
- **浮层与反馈**：菜单可传 `entry: Miuix.DropdownEntry({items: [{text: '排序', children: [{text: '名称', onClick: sortByName}]}]})`。弹窗使用 DOM `showModal()` / `close()`，`onDismissRequest` 在关闭后通知，`onDismissFinished` 在动画结束后调用。`new Miuix.SnackbarHostState()` 传入 `SnackbarHost({state})`，`await state.showSnackbar('已保存', '撤销')` 返回 `ActionPerformed` 或 `Dismissed`。
- **导航**：`const nav = Miuix.rememberNavController('home')`，挂载 `Miuix.NavDisplay({navController: nav, content: {home: homeView, detail: detailView}})`。视图可为函数；也可用 `content: ({entry}) => { entry('home', homeView); entry('detail', detailView); }`。用 `nav.push('detail')` / `nav.pop()` / `nav.replace(key)` / `nav.popUntil(predicate)` 操作。字符串路由默认按页名复用；需要同一路由的多个实例时，用对象 key、`entry` 的 `contentKey` 返回唯一值，并让视图使用函数生成独立 DOM。`browserHistory` 只适合一个顶层页面栈。

**适配范围**：上表的 23 个 Glass 组件和通用、Preference 组件均有同名 JS 入口，部分重载合并；参数以 [miuix-compose.js](miuix-compose.js) 实际读取的字段为准，不是 Kotlin 二进制兼容层。原生 `CompositionLocal`、`ProvideDisplayCutoutFix`、`WindowNavigationEventScope`、预测返回、着色器和系统窗口等没有直接等价实现。使用 CSS 安全区、浏览器事件、内嵌浮窗和滤镜代替；不包含 OS3。

**直接使用 HTML**：保留业务状态，把 `SmallTitle`、`Card` 和每个 `Preference` 分别映射为 `.mx-subtitle`、`.mx-card` 和 `.mx-row`。普通卡片用 `.mx-card`，只有 `GlassCard` 才加 `.mx-glass`。

| 官方参数或回调 | HTML / JavaScript 对应写法 |
| --- | --- |
| `BasicComponent(title, summary)` | `.mx-grow` 内放标题和可选的 `.mx-summary`；省略摘要时不需要占位 |
| `startAction` / `endActions` / `bottomAction` | 标题前的图标、标题后的操作、最后一个 `.mx-row-bottom`。`ArrowPreference` 用 `button.mx-row.mx-arrow`，箭头自动随 RTL 翻转 |
| `enabled = false` / `holdDownState = true` | 给实际的 `button` 或 `input` 加 `disabled`；`data-hold` 只保留按下反馈，不改变选中状态 |
| `SwitchPreference(checked, onCheckedChange)` | `label.mx-row` 末尾放 `.mx-switch`，监听输入的 `change` 读取 `checked`。无需再给整行绑定切换事件 |
| `CheckboxPreference` / `RadioButtonPreference` | 默认 `Start`：把 `.mx-check` 或 `.mx-radio` 放在标题前；`End` 放在标题后。同组单选共用 `name`，选中状态用 `checked` |
| `SliderPreference(valueRange, steps, valueText)` | 显式设置 `min`、`max`。官方 `steps` 是中间档位数，HTML `step` 是间隔：`(max - min) / (steps + 1)`；连续值用 `step="any"`。用 `output[for]` 显示当前值 |
| `onValueChange` / `onValueChangeFinished` | 用 `input` 实时预览，`change` 在用户确认新值时保存；数值用 `valueAsNumber` 读取 |

例如 `SliderPreference(valueRange = 0f..1f, steps = 3)` 对应 0、0.25、0.5、0.75、1 五档。刻度显示与取值间隔分别设置：

```html
<label class="mx-row">
  <span class="mx-grow">透明度<span class="mx-summary">调整面板背景</span></span>
  <output for="opacity"></output>
  <input class="mx-slider" id="opacity" type="range" min="0" max="1" step="0.25"
         value="0.5" data-mx-points="0.25,0.5,0.75">
</label>
```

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

栈的直接子页面使用唯一名称，一个节点只保留一份状态。`push(name, source)` 进入新页，已有页面则退回该页；`replace(name)` 用不在栈内的页面替换栈顶；`back()` 退一级；`popUntil(name)` 或 `popUntil(key => …)` 退至匹配页面，未匹配会保留根页。HTML 分别用 `data-go="名称"`、`data-replace="名称"`、`data-back`、`data-back="名称"`。只在主栈使用 `browser-history`，不要和其他路由器交错写入历史。

- `data-pop-transition` 单独指定返回转场。`data-duration` 指定转场毫秒数。`data-dim` 为 0–1 的遮罩强度，`--mx-backdrop` 和 `--mx-nav-radius` 控制全屏栈底色和转场圆角，栈加 `data-block-input` 可在动画中阻止指针点击。
- `data-swipe="right"` 或 `left` 从相应的起始边缘向指定方向滑动；默认随文字方向。`up` / `down` 仅从 `.mx-swipe-handle` 开始，避免拦截正文滚动。`modal` 默认不接受手势，`data-swipe="none"` 可禁用。慢拖到一半或快速滑动（每秒至少一页）提交，反向快滑取消。
- 平级分页使用 `<mx-pager>`，直接子项各有一个 `id`。让 `.mx-tabs`、`.mx-nav` 或 `.mx-rail` 中的单选框通过 `aria-controls` 指向对应 `id`。点选切页、横滑吸附后同步选中项，不创建历史记录。见「控件 → 分段导航」。
- 给滚动容器加 `data-overscroll="vertical"` 或 `horizontal`，触屏从边界向外拉时回弹，`overscroll` 事件的 `detail` 是偏移像素值。正常滚动仍交给浏览器。

### 多行输入与反馈

`.mx-field.mx-glass` 支持 `input` 和 `textarea`，浮动标签紧跟输入元素，可选前置图标和尾部清除按钮。聚焦时显示描边；输入内容后标签上移缩小，失焦保留，清空时回落。使用 `placeholder=" "` 让浏览器识别空值。清除后触发 `input` 并恢复焦点。富提示框通过原生 Popover API 打开，优先出现在按钮下方，空间不足时翻转；点击外部或按 Esc 收起。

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

`Miuix.snackbar(message, root, options)` 在同一 `.miuix` 容器底部堆叠消息，最新一条在下方。每条独立计时，横向滑过一半宽度即可关闭。`duration` 以毫秒计，默认 4000，`Infinity` 表示不自动消失。操作与关闭按钮均可省略。传入 `swipe:false` 可关闭滑动移除。返回对象的 `dismiss()` 可主动收起，`result` 是解析为 `action` 或 `dismissed` 的 Promise。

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

放在页面或 `.mx-scroll` 滚动容器顶部，大标题紧跟标题栏。滚动时大标题逐渐失焦，居中的小标题和圆形按钮浮现。顶部使用一层背景模糊，在标题栏下沿衰减至零。下方 18px 只保留渐淡的主题底色，不模糊正文。即使不足一屏也保留一个标题高度的折叠距离。省略大标题时直接显示紧凑标题，`small` 放副标题。`.mx-top-start`、`.mx-top-actions` 和 `.mx-top-bottom` 分别放前置操作、尾部操作和第二行内容。在前两组同级放带 `.mx-alternate` 的替代组，用标题栏的 `data-alternate` 切换。动态插入后调用 `Miuix.init(父容器)`。

### 玻璃分段导航

```html
<div class="mx-tabs" role="radiogroup" aria-label="分类">
  <label><input type="radio" name="tab" value="privacy" checked>隐私</label>
  <label><input type="radio" name="tab" value="security">安全</label>
</div>
```

轨道高 40px，内边距 3px，分段间距 8px。共享胶囊指示器可点击、左右拖动或用方向键切换；松手后通过原生 `change` 事件读取 `event.target.value`。`mx-nav` 采用相同结构，适合图标加短标题的 54px 悬浮导航。动态插入后调用 `Miuix.init(父容器)`。独立标签采用 `.mx-tabs.mx-scroll`，给每个 `label` 加 `.mx-glass`。

### 导航显示与路径选择

「OS4 → 底部导航」用 `TabRowWithContour` 切换导航外观。轮廓标签沿用上面的单选结构，容器改为 `class="mx-tabs mx-scroll mx-contour"`，标签不加玻璃。轨道高 45px，选中块 200ms 滑动，空间不足可横向滚动。动态插入后调用 `Miuix.init(父容器)`。

```html
<nav class="mx-navigation" data-display="selected" aria-label="图库">
  <label><input type="radio" name="galleryTab" checked><mx-symbol name="Image"></mx-symbol><span class="mx-label">照片</span></label>
  <label><input type="radio" name="galleryTab"><mx-symbol name="Folder"></mx-symbol><span class="mx-label">相册</span></label>
</nav>
```

- `NavigationBar` 默认显示图标和文字。`data-display="icons"` 仅显示图标，`selected` 仅显示选中项的文字。加 `.mx-floating` 切换为 `FloatingNavigationBar` 悬浮图标布局。保留 `.mx-label` 作为可访问名称，角标用 `.mx-badged` 包裹图标和 `.mx-badge`。
- `input` 支持 `disabled` 和方向键。用 `aria-controls` 指向 `<mx-pager>` 或 `<mx-stack>` 子页的 `id` 即可联动（需加载 `miuix-controls.js`）。
- `BreadcrumbBar` 使用 `<nav class="mx-crumbs">`，每段为一个按钮或链接。应用将 `aria-current="location"` 移到选中的路径段即可保留完整路径并使该段居中，靠近两端时滚到边界。见 [路径导航](index.html#photoPath)。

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

设置行按 `.mx-value` 所在位置自动选择展开方向，`data-mx-align` 用于按钮菜单。收起途中再次点击同一触发器，位置未变时会接续动画。自定义菜单项样式用 `.mx-menu button`，不要依赖 `.mx-menu > button` 或直接操作面板的 `scrollTop`：一级菜单打开时，库会将列表放入独立的滚动容器。

菜单支持方向键、Home、End、Tab 和 Esc；`--mx-menu-min`、`--mx-menu-max`、`--mx-menu-height` 分别控制最小宽度、最大宽度和高度上限。支持 Popover API 时，原生模态对话框内的菜单显示在对话框之上。菜单和模态框触发器、侧栏都可监听 `expandedchange`，`event.detail` 为布尔值。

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

用 `data-placement="center"` 或 `bottom` 强制指定对话框位置。对话框和底部面板支持 `data-dim="off"` 关闭遮罩底色、`closedby="none"` 禁止手势及外部关闭；内部按钮加 `data-mx-close` 主动关闭。`--mx-dialog-width`、`--mx-sheet-width` 控制各自最大宽度。

`dialog.mx-sheet.mx-glass` 可加 `data-nested-scroll`，内容已在顶部时下拉关闭；滚轮及输入控件保留原手势。直接子元素 `.mx-sheet-header` 固定在面板顶部，可内置标题、操作和额外内容，组合 `.mx-progressive-blur` 使用渐变模糊。见「OS4 → 玻璃面板」。`dialog.mx-search-overlay` 可用 `data-threshold` 设置搜索栏切换到玻璃效果的滚动距离（px），回车触发 `mx-search`。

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

- `.mx-panel.mx-glass` 为独立玻璃面板，`.mx-press` 依短边长度缩放。`data-shadow` 可选 `none`、`low`、`regular`、`high`、`extra-high`、`float`。`.mx-popup-surface`、`.mx-dialog-surface`、`.mx-sheet-surface` 配合 `.mx-glass` 只提供表面样式，不负责打开或关闭。
- `.mx-panel.mx-glass` 和显式 `data-glass` 面板在远离视口时暂停背景采样，尺寸、圆角与折射参数相同的面板共用 SVG 滤镜。同一容器内多块面板一起滚动时暂用材质底色、纹理和边缘高光，停止后恢复实时模糊与折射。
- 面板加 `.mx-edge` 后可调用 `Miuix.setTilt(panel, roll, pitch)` 调整边缘光源，两个参数是应用提供的数值偏移量。`data-shading="off"` 关闭 SVG 位移；不支持时保留普通模糊。`Miuix.glass(element)` 可在改变圆角后重算折射。
- `.mx-texture` 添加噪点，`--mx-noise` 控制强度；`.mx-progressive-blur` 用 `--mx-blur-direction` 指定渐变方向。`.mx-squircle` 在浏览器支持 `corner-shape` 时使用连续圆角，否则回落到普通圆角。

`import_assets.py` 仅用于开发时从同级 `miuix-0.9.5-rc07` 重新提取数据；运行页面不需要 Python 或 Kotlin 源码。

## 许可证

基于 compose-miuix-ui contributors 的作品移植，采用 [Apache License 2.0](LICENSE)。
