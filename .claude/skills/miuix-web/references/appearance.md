# 主题、图标与 OS4 玻璃

## 主题与颜色

把 `.miuix` 放在应用根节点，`data-mode="auto"` 跟随系统。需要用户指定外观时调用 `Miuix.setTheme('dark', root)`，模式还可选 `light` 或 `auto`。`data-theme` 是解析后的结果，单独改它会绕开跟随模式。

自定义样式优先用 `--mx-text`、`--mx-summary`、`--mx-primary`、`--mx-card`、`--mx-surface`、`--mx-line` 等语义变量。作用域限于目标组件，不要覆盖整个库的按钮和过渡。

加载 `miuix-color.js` 后可用 `Miuix.setSeed('#6750a4', root)` 设置种子色，传 `null` 还原。`<mx-palette>` 的 `input` 事件可读取 `.value`。要编辑通道时使用 `<mx-color space="HSV" channel="H" value="#005ebb"></mx-color>`。Web 端生成色阶，不会自动读取 Android 壁纸。

## 用 Compose 风格 API 创建主题根

已有 `.miuix` 根时直接使用上面的 `setTheme`。新页面可让 `MiuixTheme` 创建根节点；下例的 `#app` 是普通容器，已加载 `miuix-compose.js`。

```js
const {mount, MiuixTheme, ThemeController, SwitchPreference} = Miuix;
const controller = new ThemeController({colorSchemeMode: 'Light'});
mount(document.querySelector('#app'), MiuixTheme({controller, content: () =>
  SwitchPreference({title: '深色模式', checked: false,
    onCheckedChange: dark => { controller.colorSchemeMode = dark ? 'Dark' : 'Light'; }})
}));
```

- 跟随系统用 `controller.colorSchemeMode = 'System'`。主题控制器使用 `System` / `Light` / `Dark`，与 `setTheme` 的 `auto` / `light` / `dark` 不同。设置 `keyColor` 前加载 `miuix-color.js`，种子色模式用 `MonetSystem`、`MonetLight` 或 `MonetDark`。
- `ColorPicker({color: '#3482ff', colorSpace: Miuix.ColorSpace.OKLCH, onColorChanged})` 的回调接收颜色字符串。`ColorPalette` 使用同名回调。两者都需要颜色模块和适配层；只用 `Miuix.toHsv('#3482ff').toColor(0.5)` 转换颜色无需适配层。
- 不要混用颜色单位。`Hsv` 的 S/V 是百分数，`OkHsv` 的 H/S/V 为 0–1；`HsvHueSlider` 的 `currentHue` 是角度，`onHueChanged` 返回 0–1。`Transforms` 采用上游的 Lab 转换约定，已有 `Miuix.color` 采用 CSS 色彩转换约定。

## 彩色流光背景

加载 `miuix-background.js`，再加载 `miuix-compose.js`。使用 `Miuix.BgEffectBackground({dynamicBackground:true, isFullSize:true, height:320, content})` 或 `<mx-bg-effect dynamic full-size>`。用 `bg.dynamicBackground` 控制播放，`bg.alpha` 可绑定滚动进度函数，`bg.effectBackground = false` 只关流光。没有可用的 WebGL 2 时内容仍显示。预设自动跟随窗口尺寸和明暗主题，不引入 OS3。

如需前景模糊文字，创建 `const backdrop = Miuix.rememberLayerBackdrop()`，背景传 `bgModifier: Miuix.Modifier.layerBackdrop(backdrop)`，内部纯文本传 `modifier: Miuix.Modifier.textureBlur({backdrop, contentBlendMode:'DstIn', blurRadius:100})`。只采样同一容器的背景画布。修改模糊参数后调用 `bg.refresh()`。

## 图标

先加载 `symbols.js`，再加载 `miuix-symbol.js`。名称区分大小写，动态名称用 `Object.hasOwn(Miuix.symbols, name)` 核对，未知名称会抛错。用 `font-size` 调尺寸，`weight` 范围 150–700，默认 330。

```html
<button type="button" class="mx-icon-btn mx-glass" aria-label="搜索">
  <mx-symbol name="Search" weight="430" aria-hidden="true"></mx-symbol>
</button>
```

动态创建用 `Miuix.symbol('Search', 430)` 获取 SVG 节点。使用适配层时可写 `Miuix.Icon({imageVector: Miuix.MiuixIcons.Symbol.Search, size: 24})`，仍需完整的符号数据与组件脚本。装饰图标不设 `contentDescription`，把动作名称留给按钮。展示页的 `demo-symbols.js` 是子集，不可据此判定完整库没有某个图标。

## 按需要增加玻璃效果

1. 先确定表面：卡片 `.mx-card.mx-glass`，独立面板 `.mx-panel.mx-glass`，工具栏 `.mx-tools.mx-glass`。在有背景层次的页面检查效果，纯色背景本身没有可辨别的折射细节。
2. 需要特定材质时，按顺序加载 `glassPresets.js` 和 `miuix-glass.js`，从 `Miuix.glassPresets.styles` 和 `.materials` 核对名称。固定明暗材质可能不适合自动主题。

```html
<div class="mx-panel mx-glass mx-pad mx-edge" data-glass="TintBlue" data-shadow="low">
  存储空间充足
</div>
```

3. 显式 `data-glass` 可使符合条件的静态表面启用 SVG 折射；菜单和菜单触发器不走同一折射路径。仅调整圆角后可调用 `Miuix.glass(panel)` 重算。`Miuix.setTilt(panel, roll, pitch)` 使用应用提供的偏移量，不会读取传感器。
4. 长列表优先在外层统一使用表面，不给每行叠加实时采样。排查卡顿时用 `data-shading="off"` 对比关闭位移后的表现，它不会关闭 CSS 模糊。复用库已有的滤镜共享和视口管理，不给每块卡片加滚动监听。

浏览器的 `backdrop-filter` 和 SVG 位移不是原生着色器。确认不支持折射时文字仍清晰；需要适配 WebView 时在目标版本检查效果，而不是只根据桌面截图推断。
