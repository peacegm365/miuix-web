const $ = selector => document.querySelector(selector);
$('#version').textContent = Miuix.version;
// Classic scripts also work when index.html is opened directly from disk.
const scripts = new Map();
function loadScript(src) {
  if (!scripts.has(src)) {
    scripts.set(src, new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        scripts.delete(src);
        script.remove();
        reject(new Error(src));
      };
      document.head.append(script);
    }));
  }
  return scripts.get(src);
}

async function showCategory() {
  const selected = $('#filters :checked');
  const kind = selected.value;
  const gallery = $(`[data-kind="${kind}"]`);
  const template = gallery.querySelector('template');
  if (template && kind !== 'symbol') {
    const glass = loadScript('glassPresets.js').then(() => loadScript('miuix-glass.js'));
    try {
      await Promise.all([glass, kind !== 'materials' && loadScript('miuix-color.js'),
        kind === 'common' && loadScript('miuix-compose.js')]);
    } catch {
      if (selected.checked) {
        const previous = $('.gallery:not([hidden])').dataset.kind;
        $(`#filters [value="${previous}"]`).click();
        Miuix.snackbar('控件加载失败，请重新选择分类');
      }
      return;
    }
    if (!selected.checked || !template.isConnected) return;
  }
  if (template) {
    mountControls(template);
    if (kind === 'common') initCommon();
    if (kind === 'materials') initMaterials();
    if (kind === 'os4') initOS4();
    if (kind === 'symbol') initSymbols();
    Miuix.init(gallery);
  }
  const current = $('.gallery:not([hidden])');
  if (current !== gallery) {
    current.hidden = true;
    gallery.hidden = false;
  }
  if (kind === 'symbol' && !symbolNames) showSymbols();
}

$('#options [data-settings]').onclick = () => {
  const source = $('[data-mx-open=options][aria-expanded=true]');
  $('#appPages').push('settings',source);
};
const actionMode = $('#actionMode');
actionMode.onchange = () => {
  $('#nav').inert = actionMode.checked;
  $('#bottomBars .mx-action-bar').inert = !actionMode.checked;
  const mode = $(`[name=barMode][value=${actionMode.checked ? 'actions' : 'navigation'}]`);
  mode.checked = true;
  $('#barValue').textContent = mode.labels[0].textContent;
};
$('#barModes').onchange = e => {
  actionMode.checked = e.target.value === 'actions';
  actionMode.onchange();
};
actionMode.onchange();

function mountControls(template) {
  if (template.isConnected) template.replaceWith(template.content);
}

function initCommon() {
  mountControls($('#commonOverlays'));
  const {GlassCard, SliderPreference, RangeSliderPreference} = Miuix;
  const brightness = {valueRange:[0,100], steps:99, showKeyPoints:true, keyPoints:[25,50,75]};
  Miuix.mount($('#brightnessSettings'),GlassCard({content:[
    SliderPreference({...brightness, title:'亮度', value:65, inputId:'brightness', valueText:n => `${n}%`}),
    RangeSliderPreference({...brightness, title:'自动调节范围', value:[20,85], inputId:['low','high'],
      valueText:([low,high]) => `${low}–${high}%`})
  ]}));
  $('#notify').onchange = e => $('#preview').disabled = !e.target.checked;
  const intervalControls = $('#intervalSheet template');
  const wheel = intervalControls.content.querySelector('mx-wheel');
  $('[data-mx-open=intervalSheet]').onclick = () => {
    mountControls(intervalControls);
    wheel.value = parseInt($('#intervalValue').textContent);
  };
  $('#intervalSheet form').onsubmit = e => {
    if (e.submitter.value === 'save') $('#intervalValue').textContent = `${wheel.value} 分钟`;
  };
  const timeControls = $('#timeSheet template');
  const clock = [...timeControls.content.querySelectorAll('mx-wheel')];
  $('[data-mx-open=timeSheet]').onclick = () => {
    mountControls(timeControls);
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
  const palette = $('#colorPalette');
  palette.oninput = () => hue.value = picker.value = palette.value + picker.value.slice(7);
  picker.oninput = () => hue.value = palette.value = picker.value;
  hue.oninput = () => picker.value = palette.value = hue.value;
  const searchPanel = $('#searchPanel');
  const query = $('#searchPanel input');
  function showMatches(input, matches) {
    const term = input.value.trim().toLowerCase();
    matches.replaceChildren();
    for (const section of document.querySelectorAll('[data-kind=common] > section')) {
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
  quick.oninput = () => showMatches(quick,$('#quickResults'));
  $('#quickSearch').addEventListener('mx-search', () => $('#quickResults button')?.click());

  query.oninput();
  quick.oninput();
}

function options(id, labels, current) {
  const menu = $(id);
  for (const [value, text] of labels) {
    const button = document.createElement('button');
    button.setAttribute('role','menuitemradio');
    button.setAttribute('aria-checked',value === current);
    button.value = value;
    button.textContent = text;
    menu.append(button);
  }
}
function initMaterials() {
  options('#styles', Object.keys(Miuix.glassPresets.styles).map(s => [s,s]), $('#lens').dataset.glass);
  options('#materials', [['auto','跟随主题'], ...Object.keys(Miuix.glassPresets.materials).map(s => [s,s])], 'auto');
  $('#glassStyle').onchange = e => $('#lens').dataset.glass = e.target.value;
  $('#glassMaterial').onchange = e => $('#lens').dataset.material = e.target.value === 'auto' ? '' : e.target.value;
}

function initOS4() {
  mountControls($('#os4Overlays'));
  Miuix.init($('#glassSheet'));
  const navPreview = $('#navPreview');
  $('#navDisplay').onchange = ({target}) => {
    navPreview.classList.toggle('mx-floating',target.value === 'floating');
    navPreview.dataset.display = target.value;
  };
  $('#photoPath').onclick = ({target,currentTarget}) => {
    if (!target.matches('button')) return;
    currentTarget.querySelector('[aria-current]').removeAttribute('aria-current');
    target.setAttribute('aria-current','location');
    $('#currentFolder').value = target.textContent;
  };
  const panel = $('#os4Panel');
  const seedPalette = $('#seedPalette');
  seedPalette.oninput = () => Miuix.setSeed(seedPalette.value);
  $('#resetSeed').onclick = () => {
    Miuix.setSeed(null);
    const selected = seedPalette.querySelector(':checked');
    if (selected) selected.checked = false;
  };
  $('#resetSeed').onclick();
  syncMenuLabel('appearance');
  options('#shadows', [['none','无'],['low','低'],['regular','常规'],['high','高'],['extra-high','极高'],['float','悬浮']], 'regular');
  $('[data-mx-open=shadows]').onchange = e => panel.dataset.shadow = e.target.value;
  function light() {
    Miuix.setTilt(panel,$('#roll').valueAsNumber,$('#pitch').valueAsNumber);
  }
  $('#roll').oninput = $('#pitch').oninput = light;
  $('#refraction').onchange = e => panel.dataset.shading = e.target.checked ? 'on' : 'off';
  $('#glassScene + .mx-nav-group').onchange = e => panel.dataset.glass = e.target.value;
}

document.addEventListener('change', e => {
  // Let the track measure its target before swapping the gallery layout.
  if (e.target.name === 'category') return showCategory();
  const name = e.target.dataset.mxOpen;
  if (!['appearance','view','sortOptions'].includes(name)) return;
  if (name === 'appearance') Miuix.setTheme(e.target.value);
  syncMenuLabel(name);
});
function syncMenuLabel(name) {
  const selected = $(`#${name} [role=menuitemradio][aria-checked=true]`);
  for (const label of document.querySelectorAll(`[data-mx-open="${name}"] :is(.mx-summary,.mx-value)`)) {
    label.textContent = selected.textContent;
  }
}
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

let symbolNames, loadingSymbols;
let page = 0;
let selected = 'Search';
function showSymbols() {
  if (!symbolNames) {
    if (loadingSymbols) return;
    loadingSymbols = true;
    $('#prev').disabled = $('#next').disabled = true;
    $('#symbolPage').value = '正在加载图标…';
    loadScript('symbols.js').then(() => {
      symbolNames = Object.keys(Miuix.symbols);
      showSymbols();
    }, () => {
      loadingSymbols = false;
      $('#symbolPage').value = '加载失败，请重新打开图标页';
    });
    return;
  }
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
function initSymbols() {
  options('#categories', [['all','全部分类'],['Core','Core'],['Content','Content'],['Layout','Layout']], 'all');
  $('#symbolSearch').oninput = $('#symbolGroup').onchange = () => { page=0; showSymbols(); };
  $('#weight').oninput = showSymbols;
  $('#prev').onclick = () => { page--; showSymbols(); };
  $('#next').onclick = () => { page++; showSymbols(); };
}
showCategory();
