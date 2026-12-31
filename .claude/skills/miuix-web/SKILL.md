---
name: miuix-web
description: >-
  用 Miuix Web 在 HTML、CSS、JavaScript 或 Android WebView 中搭建、修改和排查 HyperOS 4 / OS4 风格界面。
  适用于 miuix.css、miuix.js、.mx-*、<mx-*>、Miuix.*，以及用该库实现设置页、玻璃材质、导航、菜单和弹窗的任务。
  不用于 Flutter 的 flutter_miuix 或 Kotlin Compose 项目。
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
| 设置行、输入、滑块、滚轮、保存提示 | [表单与反馈](references/controls.md) | 原生 input 的值是状态来源 |
| 顶栏、标签、底栏、分页、二级页和路径 | [页面与导航](references/navigation.md) | 同级切换用 pager，逐级返回用 stack |
| 下拉、级联、确认、底部面板、搜索 | [菜单与弹层](references/overlays.md) | 触发器指向 ID，区分选择、确认和关闭 |
| 明暗主题、颜色、符号、OS4 玻璃和滚动性能 | [主题与玻璃](references/appearance.md) | 先用默认样式，再按需开启折射 |

## 最小可运行页面

假设三个文件与 HTML 同目录。新页面可从这里开始；已有页面只补缺少的部分，不再嵌套一套文档或重复注册组件。

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>通知设置</title>
  <link rel="stylesheet" href="miuix.css">
  <script defer src="miuix.js"></script>
  <script defer src="miuix-controls.js"></script>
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
5. `miuix-color.js`：种子色、调色板与颜色选择器。

静态页面由核心自动初始化。运行中插入滑块、标签栏、顶栏或面包屑后，在 DOM 挂载完成时调用 `Miuix.init(parent)`。传入包含新控件的父节点，因为初始化会查询其后代。不要在每次输入或滚动时重新初始化全页。

## 交付前只验证本次涉及的行为

- 检查所需资源加载成功，控制台没有未定义的 API、未知图标或重复注册错误。
- 在窄屏检查触控区域和横向溢出。表单核对标签与输入本体、键盘和禁用状态；弹层检查取消与焦点返回；导航检查往返后选中状态。
- 调整主题或材质时检查明暗两种模式和内容可读性。没有实际测过 WebView 性能就不要报告帧率或流畅度结论。
