const $ = selector => document.querySelector(selector);
$('#version').textContent = Miuix.version;
$('#filters').onchange = event => {
  if (event.target.value === 'symbol' && !$('#symbolPage').value) showSymbols();
  for (const section of document.querySelectorAll('[data-kind]')) {
    section.hidden = section.dataset.kind !== event.target.value;
  }
};

$('#actionMode').onchange = e => {
  $('#nav').inert = e.target.checked;
  $('#bottomBars .mx-action-bar').inert = !e.target.checked;
};

$('#notify').onchange = e => $('#preview').disabled = !e.target.checked;
const wheel = $('#intervalSheet mx-wheel');
$('[data-mx-open=intervalSheet]').onclick = () => wheel.value = parseInt($('#intervalValue').textContent);
$('#intervalSheet form').onsubmit = e => {
  if (e.submitter.value === 'save') $('#intervalValue').textContent = `${wheel.value} 分钟`;
};
const clock = [...document.querySelectorAll('#timeSheet mx-wheel')];
$('[data-mx-open=timeSheet]').onclick = () => {
  const parts = $('#timeValue').textContent.split(':');
  clock.forEach((wheel,i) => wheel.value = parts[i]);
};
$('#timeSheet form').onsubmit = e => {
  if (e.submitter.value === 'save') $('#timeValue').textContent = clock.map(w => String(w.value).padStart(2,'0')).join(':');
};
$('#inboxPages [data-longpress]').addEventListener('longpress', () => $('#messages').click());
const amount = $('#amount');
amount.oninput = () => {
  $('#progressBar').value = amount.value;
  $('#progressRing').style.setProperty('--mx-progress',amount.value + '%');
  $('#progressRing').setAttribute('aria-valuenow',amount.value);
};
amount.oninput();
$('#saveProgress').onclick = () => Miuix.snackbar(`已保存进度：${amount.value}%`);
$('#messages').onclick = () => {
  const badge = $('#messages .mx-badge');
  if (badge.hidden) return Miuix.snackbar('暂无新通知');
  Miuix.snackbar('有 3 条新通知', document.body, {
    label: '全部已读', withDismissAction: true,
    run: () => badge.hidden = true
  });
};
$('#noteHelp button').onclick = () => $('#note').focus();
$('#refreshBtn').onclick = () => $('#feed').refresh();
$('#feed').addEventListener('refresh', event => setTimeout(() => {
  event.detail.done();
  Miuix.snackbar('已刷新');
},700));
const picker = $('#colorPicker');
const hue = $('#hue');
const palette = $('mx-palette');
palette.oninput = () => hue.value = picker.value = palette.value + picker.value.slice(7);
picker.oninput = () => hue.value = palette.value = picker.value;
hue.oninput = () => picker.value = palette.value = hue.value;
const searchPanel = $('#searchPanel');
const query = $('#searchPanel input');
$('#searchPanel .mx-icon-btn').onclick = () => searchPanel.close();
function showMatches(input, matches) {
  const term = input.value.trim().toLowerCase();
  matches.replaceChildren();
  for (const section of document.querySelectorAll('[data-kind=common]')) {
    const heading = section.querySelector('h2');
    const content = section.contains(quick) ? heading : section;
    if (section.contains(input) || !content.textContent.toLowerCase().includes(term)) continue;
    const button = document.createElement('button');
    button.className = 'mx-row';
    button.textContent = heading.firstChild.textContent;
    button.onclick = () => {
      if (searchPanel.open) searchPanel.close();
      else document.activeElement.blur();
      section.scrollIntoView({block:'center'});
    };
    matches.append(button);
  }
  if (!matches.childElementCount) matches.textContent = '无匹配控件';
}
const quick = $('#quickSearch input');
query.oninput = () => showMatches(query,$('#matches'));
query.oninput();
quick.oninput = () => showMatches(quick,$('#quickResults'));
quick.oninput();
$('#quickSearch').addEventListener('mx-search', () => $('#quickResults button')?.click());

function options(id, labels, current) {
  for (const [value, text] of labels) {
    const button = document.createElement('button');
    button.setAttribute('role','menuitemradio');
    button.setAttribute('aria-checked',value === current);
    button.value = value;
    button.textContent = text;
    $(id).append(button);
  }
}
options('#styles', Object.keys(Miuix.glassPresets.styles).map(s => [s,s]), $('#lens').dataset.glass);
options('#materials', [['auto','跟随主题'], ...Object.keys(Miuix.glassPresets.materials).map(s => [s,s])], 'auto');
options('#categories', [['all','全部分类'],['Core','Core'],['Content','Content'],['Layout','Layout']], 'all');
$('#glassStyle').onchange = e => $('#lens').dataset.glass = e.target.value;
$('#glassMaterial').onchange = e => $('#lens').dataset.material = e.target.value === 'auto' ? '' : e.target.value;

document.addEventListener('change', e => {
  const name = e.target.dataset.mxOpen;
  if (!['appearance','view','sortOptions'].includes(name)) return;
  if (name === 'appearance') Miuix.setTheme(e.target.value);
  const selected = $(`#${name} [role=menuitemradio][aria-checked=true]`);
  for (const label of document.querySelectorAll(`[data-mx-open="${name}"] :is(.mx-summary,.mx-value)`)) {
    label.textContent = selected.textContent;
  }
});
const fileDialog = $('#fileDialog');
const folderName = fileDialog.querySelector('input');
const confirmFile = fileDialog.querySelector('[type=submit]');
for (const item of document.querySelectorAll('[data-mx-open="fileDialog"]')) {
  item.onclick = () => {
    const menu = item.closest('.mx-menu').id;
    const move = menu === 'move';
    const create = item.value === '新建';
    $('#fileTitle').textContent = menu === 'remove' ? '将所选文件移至回收站？' : item.textContent.trim();
    if (move) $('#fileTitle').textContent = '移动文件';
    $('#fileSummary').textContent = move ? `将所选文件移至「${item.textContent.trim()}」？` : item.dataset.summary || '';
    $('#fileSummary').hidden = create;
    folderName.closest('label').hidden = folderName.disabled = !create;
    folderName.value = '';
    confirmFile.className = 'mx-dialog-btn ' + (menu === 'remove' ? 'mx-danger' : 'mx-primary');
    confirmFile.textContent = item.value;
  };
}
fileDialog.querySelector('[type=button]').onclick = () => fileDialog.close();
fileDialog.querySelector('form').onsubmit = () => {
  const name = folderName.disabled ? '' : `「${folderName.value.trim()}」`;
  Miuix.snackbar(`已确认：${confirmFile.textContent}${name}`);
};
$('#copyLink').onclick = () => Miuix.snackbar('已选择：复制链接');

const symbolNames = Object.keys(Miuix.symbols);
let page = 0;
let selected = 'Search';
function showSymbols() {
  const query = $('#symbolSearch').value.trim().toLowerCase();
  const group = $('#symbolGroup').value;
  const names = symbolNames.filter(n => (!group || group==='all' || Miuix.symbols[n].category === group) && n.toLowerCase().includes(query));
  const weight = $('#weight').value;
  const size = 36;
  const buttons = names.slice(page*size, (page+1)*size).map(name => {
    const button = document.createElement('button');
    const text = document.createElement('span');
    text.textContent = name;
    button.append(Miuix.symbol(name, weight),text);
    button.setAttribute('aria-pressed',name === selected);
    button.onclick = () => {
      $('#symbols [aria-pressed=true]')?.setAttribute('aria-pressed','false');
      button.setAttribute('aria-pressed','true');
      selected = name;
      showCode();
    };
    return button;
  });
  function showCode() {
    $('#symbolCode').value = `<mx-symbol name="${selected}" weight="${weight}"></mx-symbol>`;
  }
  showCode();
  $('#symbols').replaceChildren(...buttons);
  $('#symbolPage').value = names.length ? `${page+1} / ${Math.ceil(names.length/size)} · ${names.length} 个` : '无匹配图标';
  $('#prev').disabled = page === 0;
  $('#next').disabled = (page+1)*size >= names.length;
}
$('#symbolSearch').oninput = $('#symbolGroup').onchange = () => { page=0; showSymbols(); };
$('#weight').oninput = showSymbols;
$('#prev').onclick = () => { page--; showSymbols(); };
$('#next').onclick = () => { page++; showSymbols(); };
