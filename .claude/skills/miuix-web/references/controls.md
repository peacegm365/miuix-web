# 表单与反馈

将片段放在 `.miuix` 下。设置页用 `.mx-subtitle` 分组，每组用 `.mx-card`，行标题用 `.mx-grow` 占剩余宽度。跳转行使用 `button.mx-row.mx-arrow`；可切换行用原生 `label.mx-row`，不要在按钮里嵌套输入框。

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
