# 表单与反馈

将片段放在 `.miuix` 下。迁移 Compose 设置页时，`SmallTitle` 对应 `.mx-subtitle`，`Card` 对应 `.mx-card`，`GlassCard` 再加 `.mx-glass`。`BasicComponent` 用 `.mx-row`，按顺序放 `startAction`、`.mx-grow`（标题和可选 `.mx-summary`）、`endActions`、`.mx-row-bottom`（`bottomAction`）。跳转用 `button.mx-row.mx-arrow`，整行切换用 `label.mx-row`。`enabled = false` 要禁用实际按钮或输入。

`SwitchPreference` 将开关放在末尾。`CheckboxPreference`、`RadioButtonPreference` 默认 `Start`，输入放标题前；明确指定 `End` 时放标题后。保留逻辑顺序，RTL 由布局处理。

## 使用 Compose 风格构造器

有 `miuix-compose.js` 时优先按上游名称迁移。让业务脚本在运行库之后执行。下例的 `#settings` 位于 `.miuix` 下；需要 `miuix-controls.js` 提供双滑块交互。

```js
const {mount, GlassCard, SwitchPreference, RangeSliderPreference} = Miuix;
const settings = {enabled: true, range: [20, 80]};
mount(document.querySelector('#settings'), GlassCard({content: [
  SwitchPreference({title: '自动调节', checked: settings.enabled,
    onCheckedChange: checked => { settings.enabled = checked; }}),
  RangeSliderPreference({title: '亮度范围', value: settings.range, valueRange: [0, 100],
    valueText: ([a, b]) => `${Math.round(a)}–${Math.round(b)}%`,
    onValueChange: range => { settings.range = range; }})
]}));
```

`mount` 追加并初始化，不会清空容器或自动重组。上例的 `settings` 保存新值；反过来只改 `settings.range` 不会移动滑块。

| 构造器 | 初值与回调 |
| --- | --- |
| `SwitchPreference` / `CheckboxPreference` | `checked` → `onCheckedChange(boolean)`。rc7 起不传回调时控件不会自行切换。半选框用 `state: 'Indeterminate'` 和 `onClick`。不要给整行再绑一次切换 |
| `RadioButtonPreference` | `selected` 指定初选，同组共用 `name`，各项设不同 `value`。用 `onClick` 记录选项；`radioButtonLocation: 'End'` 将单选放到末尾 |
| `SliderPreference` / `RangeSliderPreference` | `onValueChange` 收到数值或 `[下限, 上限]`，`onValueChangeFinished()` **不传值**，需要保存时读取前一回调记录的值。`valueText` 传函数才会跟随输入更新 |
| `NumberPicker` | `range: [1, 60]`、`value: 10`，按需加 `wrapAround: true` 和奇数 `visibleItemCount`，用 `onValueChange` 读值。需加载 `miuix-controls.js` |
| `GlassTextField` / `TextField` | 默认是多行 `textarea`，单行设 `singleLine: true`。用 `value` 和 `onValueChange(text)`，或传 `state: {text: '初始值'}` 让输入同步写入该对象 |

开关和滑块的 `Preference` 返回整行，不是输入本体。滑块用 `inputId` 标识内部输入，双滑块传两个不同 ID 的数组。`steps: 99` 配合 `[0, 100]` 表示每次变化 1；只想显示三个标记时另传 `showKeyPoints: true, keyPoints: [25, 50, 75]`。

## 用输入控件承载状态

| 用途 | 结构 | 读写与事件 |
| --- | --- | --- |
| 启用或关闭 | `input[type=checkbox].mx-switch` | `change` 读取 `.checked`；整行 label 已会触发输入，不要再手动反转 |
| 多选 / 单选 | `input[type=checkbox].mx-check` / `input[type=radio].mx-radio` | 同组单选共享 `name`，各项设不同 `value`；半选用 `.indeterminate` |
| 文本 | `.mx-field` 包含原生 input 或 textarea | 关联可见 label；提交时读 `.value`，不要用 placeholder 代替名称 |
| 滚轮 | `<mx-wheel min="1" max="60" value="10"></mx-wheel>` | 加载交互扩展，监听 `change` 读取 `.value` |

输入值用于实时预览时监听 `input`；提交或持久化用 `change` 或表单 `submit`，不要让同一次操作触发两次保存。开关拖动交给 `miuix-controls.js`。若切换中再次拖动出现跳变，先核对 CSS 与交互脚本版本，再检查自定义 `:active` 或 `::before` 是否覆盖了滑块的 `transform` 和过渡。

## 亮度与区间

```html
<div class="mx-row">
  <label class="mx-grow" for="brightness">亮度</label>
  <output for="brightness" data-unit="%"></output>
  <input id="brightness" class="mx-slider" type="range" min="0" max="100" value="65">
</div>
```

迁移 `SliderPreference` 时将 `valueRange` 显式写成 `min` 和 `max`。官方 `steps` 为中间档位数：正数时 `step = (max - min) / (steps + 1)`，连续滑动用 `step="any"`。`data-mx-points` 表示实际刻度值，不是档位数量。`onValueChange` 对应 `input`，用户确认新值后用 `change` 保存。

核心按输入的 ID 更新 `output[for]`。程序赋值不会自动触发 `input`，恢复设置时显式刷新：

```js
const brightness = document.getElementById('brightness');
brightness.value = '80';
Miuix.updateSlider(brightness);
```

区间用 `.mx-dual` 包住两个 `.mx-slider`，先下限后上限，保持 `min`、`max`、`step` 一致并分别提供可访问名称。加载 `miuix-controls.js`，不要叠加第二套拖动处理器。

## 操作与反馈

- 普通操作用 `button.mx-btn`，主操作加 `.mx-primary`。表单中非提交按钮写 `type="button"`。
- 已知进度用 `<progress class="mx-progress" max="100" value="65" aria-label="下载"></progress>`；未知进度移除 `value`，不要写成零。
- 业务确认成功后再调用 `Miuix.snackbar('已保存')`。错误需要用户处理时保留现场和错误说明，不能只弹一条短提示。
- 需要等待用户选择时，创建 `const state = new Miuix.SnackbarHostState()`，在 `.miuix` 下挂载一次 `Miuix.SnackbarHost({state})`。异步处理函数中用 `await state.showSnackbar('已保存', '撤销')`，只有返回 `Miuix.SnackbarResult.ActionPerformed` 才撤销。不要和 `Miuix.snackbar(...).result` 的小写结果 `action` / `dismissed` 混用。
