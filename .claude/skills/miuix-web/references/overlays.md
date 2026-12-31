# 菜单与弹层

`data-mx-open` 填目标元素的唯一 ID，不带 `#`。声明式触发与手动打开二选一。触发器和目标放在同一个 `.miuix` 根节点下。

## 从设置行选择

```html
<button type="button" class="mx-row" id="sortTrigger" data-mx-open="sortMenu" aria-haspopup="menu">
  <span class="mx-grow">排序方式</span><span class="mx-value">按名称</span>
</button>
<div class="mx-menu" id="sortMenu" role="menu" aria-label="排序方式">
  <button type="button" role="menuitemradio" value="name" aria-checked="true">按名称</button>
  <button type="button" role="menuitemradio" value="date" aria-checked="false">按日期</button>
</div>
```

- 单选 `menuitemradio` 更新触发器的 `value` 并派发 `change`；监听触发器，不必遍历菜单项改选中状态。`menuitemcheckbox` 独立切换，普通 `menuitem` 执行一次操作。
- 级联菜单在父项上再写 `data-mx-open` 指向另一个 `.mx-menu`，不手写返回行。必要时用 `data-mx-dismiss="none"`、`level` 或 `all` 控制关闭范围。
- 位置用触发器 `data-mx-align="start"`、`center` 或 `end`。确需自定义视口锚点时才调用 `Miuix.openMenu(trigger, menu, rect)`，其中 `rect` 可取自 `getBoundingClientRect()`。
- 展开期间菜单可能临时移到根层，避免依赖原父元素的 CSS 组合选择器和事件代理。要跟随展开状态，监听触发器 `expandedchange` 的布尔值 `event.detail`。

## 确认与取消

```html
<button type="button" class="mx-btn" data-mx-open="clearDialog" aria-haspopup="dialog">清空记录</button>
<dialog class="mx-dialog mx-glass" id="clearDialog" aria-labelledby="clearTitle">
  <form method="dialog">
    <h2 id="clearTitle">清空全部记录？</h2>
    <div class="mx-actions">
      <button type="button" class="mx-dialog-btn" data-mx-close>取消</button>
      <button type="submit" class="mx-dialog-btn mx-danger" value="confirm">清空</button>
    </div>
  </form>
</dialog>
```

在表单 `submit` 中检查 `event.submitter?.value === 'confirm'` 后才执行业务操作。不要把 `close` 当成确认：取消按钮、Esc 和遮罩也能关闭。需等待异步结果时先阻止默认提交，成功后再调用对话框的 `close()`。

## 其他表面

- 可拖动底部面板：`dialog.mx-sheet.mx-glass` 加载 `miuix-controls.js`。长内容用 `data-nested-scroll`，固定标题放在直接子元素 `.mx-sheet-header`。
- 全屏搜索：`dialog.mx-search-overlay.mx-glass` 内放 `.mx-search` 与关闭按钮；结果由应用提供，回车搜索监听 `mx-search`。
- `.mx-popup-surface`、`.mx-dialog-surface`、`.mx-sheet-surface` 只是样式，不能代替实际弹层。不要为了层级问题重复挂载对话框。
