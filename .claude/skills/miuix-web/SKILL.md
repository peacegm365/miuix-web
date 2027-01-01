---
name: miuix-web
description: >-
  用 Miuix Web 在 HTML、CSS、JavaScript 或 Android WebView 中搭建、修改和排查 HyperOS 4 / OS4 风格界面。
  适用于将官方 Miuix Compose 界面迁移到 Web、使用 miuix-compose.js 的 Miuix.mount 和同名组件、接入或离线升级运行库，以及用 .mx-*、<mx-*>、Miuix.* 实现彩色流光背景、前景模糊、玻璃材质、导航、菜单和弹窗。
  不用于修改 Flutter 或 Kotlin Compose 原生项目。
license: Apache-2.0
---

# Miuix Web 界面开发

先找到目标页面加载的 `miuix.css` 和 `miuix.js`，再选组件。这个 Skill 只提供用法，不包含运行库。若目标项目尚无资源，先确认可用的本地库目录，再按项目方式引入文件；不要猜 npm 包名或 CDN 地址。

## 先核对，再接入

1. 查看目标页的资源路径、`.miuix` 根节点、现有主题及导航。用 `window.Miuix?.version` 或 `miuix.js` 末尾的导出核对 Web 版，不能用 Compose 或 Flutter 版本推断 API。
2. 按下表只读相关参考。若版本不同，以实际加载的 CSS 选择器、`Miuix` 导出和 `customElements.define` 注册为准。库源码仓库中的 `index.html` 可查完整组合，`demo.*` 和 `demo-symbols.js` 不是应用依赖。
3. 优先沿用原生表单、已有路由和业务状态。用库处理外观及交互，业务逻辑只处理结果。不要另造开关、菜单定位、弹簧动画或 OS3 兼容层。

| 要做的事 | 先读 | 关键选择 |
| --- | --- | --- |
| Compose 设置页、输入、滑块、滚轮、Snackbar | [表单与反馈](references/controls.md) | 区分实时值与提交回调 |
| 顶栏、标签、分页、NavDisplay、刷新和滚动条 | [页面与导航](references/navigation.md) | 同级切换用 pager，逐级返回用页面栈 |
| 下拉、级联、确认、底部面板、搜索和浮窗 | [菜单与弹层](references/overlays.md) | 区分选择、确认和关闭 |
| ThemeController、颜色转换、符号和 OS4 玻璃 | [主题与玻璃](references/appearance.md) | 区分主题模式和颜色通道单位 |
| 彩色流光、滚动渐隐、前景模糊文字 | [彩色流光背景](references/appearance.md#彩色流光背景) | HTML 用 `<mx-bg-effect>`，Compose 风格用 `BgEffectBackground` |

## 选择 HTML 或 Compose 风格 API

- **维护现有 HTML**：保留 `.mx-*`、`<mx-*>` 和 DOM 事件。不要为了添加一个控件重写页面。
- **从官方 Miuix `0.9.5-rc07` 迁移**：优先用同名 JS 函数。从 Web `1.0.0rc6` 起，发行包包含 `miuix-compose.js`。先确认目标库有该文件，加载后检查 `typeof window.Miuix?.mount === 'function'` 及目标组件导出。只有旧包时使用对应 HTML，不能混装单个新脚本。
- **组合组件**：用对象传命名参数，`content` 等插槽接受节点、文本、数组或返回它们的函数。字符串不会解析为 HTML。尺寸数字为 CSS px；`modifier` 可传样式对象或 `Miuix.Modifier.then(Miuix.Modifier.fillMaxWidth(), Miuix.Modifier.padding(16))`。
- **挂载与更新**：`Miuix.mount(parent, ...children)` 追加并初始化，返回父节点；需后续操作的组件先单独保存引用。部分组合返回 `DocumentFragment`，挂载后子节点会移入父容器。回调里更新状态和已有节点，不要反复 `mount`。没有 Compose 自动重组，不能照搬未核实的 Kotlin 重载或平台行为。

## 接入或升级运行库

- **HTML / WebView**：用 `miuix-web-<版本>.zip` 中的 `miuix/`。已有项目按原路径整套替换所用模块，保留业务文件和自定义样式。若修改过库文件，先备份并分离定制部分。`miuix-web-demo-*.zip` 仅用于体验。
- **npm 构建项目**：将发行页的 `.tgz` 放入 `vendor/`，例如 `npm install --offline ./vendor/miuix-web-1.0.0-rc.7.tgz`。入口按顺序导入 `miuix-web/miuix.css`、`miuix-web` 和所需模块，保留包和锁文件，重新构建。不要再用脚本标签引入同一份库。
- **升级验收**：保持原页面标记和事件绑定，确认 CSS、核心脚本和扩展来自同一版。重新加载后核对 `Miuix.version`（如 `1.0.0rc7`）；仍是旧版时检查实际资源路径和 WebView 缓存。

## 最小可运行页面

以下示例使用控件库 ZIP 的目录结构。已有页面只补缺少的部分，不再嵌套一套文档或重复注册组件。

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>通知设置</title>
  <link rel="stylesheet" href="miuix/miuix.css">
  <script defer src="miuix/miuix.js"></script>
  <script defer src="miuix/miuix-controls.js"></script>
</head>
<body class="miuix" data-mode="auto">
  <main>
    <h1 class="mx-title1">通知设置</h1>
    <div class="mx-card">
      <label class="mx-row">
        <span class="mx-grow">登录提醒<span class="mx-summary">新设备登录时通知我</span></span>
        <input type="checkbox" class="mx-switch" name="loginAlerts" checked>
      </label>
    </div>
  </main>
</body>
</html>
```

## 脚本顺序

经典外部脚本用 `defer`，按下列顺序保留实际需要的项，应用脚本放最后。不要对依赖链使用 `async`。

1. `miuix.js`：核心，配套 `miuix.css`。含主题、单滑块、标签、菜单和对话框。
2. `glassPresets.js` → `miuix-glass.js`：材质预设、玻璃采样与折射。
3. `symbols.js` → `miuix-symbol.js`：符号数据与 `<mx-symbol>`。仅用文字时省略两者。
4. `miuix-controls.js`：开关拖动、区间滑块、滚轮、分页、页面栈、面板手势等。
5. `miuix-color.js`：种子色、调色板、颜色选择器和 `Transforms`。
6. `miuix-background.js`：Web `1.0.0rc7` 起提供的可选流光模块。只用 HTML 时不需要适配层；用 `BgEffectBackground` 时先加载本模块。
7. `miuix-compose.js`：可选。提供 `mount`、同名组件和 `Modifier`，不会自动加载以上模块。使用离线 npm 包时，最后用 `import 'miuix-web/miuix-compose.js';` 注册到 `window.Miuix`，不要使用具名导入。

静态页面由核心自动初始化。运行中插入滑块、标签栏、顶栏或面包屑后，在 DOM 挂载完成时调用 `Miuix.init(parent)`。传入包含新控件的父节点，因为初始化会查询其后代。不要在每次输入或滚动时重新初始化全页。

## 交付前只验证本次涉及的行为

- 检查所需资源加载成功，控制台没有未定义的 API、未知图标或重复注册错误。
- 在窄屏检查触控区域和横向溢出。表单核对标签与输入本体、键盘和禁用状态；弹层检查取消与焦点返回；导航检查往返后选中状态。
- 使用流光时先确认 `customElements.get('mx-bg-effect')` 已注册，容器有高度。用 `Miuix.isRuntimeShaderSupported()` 区分 WebGL 2 不可用和资源未加载。检查暂停续播、透明度归零再恢复，以及无流光时前景是否可读。
- 调整主题或材质时检查明暗两种模式和内容可读性。没有实际测过 WebView 性能就不要报告帧率或流畅度结论。
