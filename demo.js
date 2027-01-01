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
        kind === 'common' && loadScript('miuix-background.js'),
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

function initBackground() {
  const {mount, BgEffectBackground, GlassCard, GlassBottomSheet, SliderPreference, SwitchPreference,
    GlassDropdownPreference, Text, Modifier, BlurDefaults, rememberLayerBackdrop} = Miuix;
  const supported = Miuix.isRuntimeShaderSupported();
  const dynamic = supported && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ColorBlendToken and the two logo stacks from the upstream foreground demo.
  const blends = {
    '无': [[],[]],
    'Logo Blend': [[['#4a4a4acc','ColorBurn'],['#4f4f4f','LinearLight'],['#1af200','Lab']],
      [['#a1a1a1e6','ColorDodge'],['#e6e6e64d','LinearLight'],['#1af500','Lab']]],
    'Colored Thin': [[['#1c1c1c99','Overlay'],['#2b2b2b80','SoftLight']], [['#9c9c9c1a','ColorBurn'],['#7a7a7a33','PlusDarker']]],
    'Colored Regular': [[['#3f3f3f80','Overlay'],['#e6e6e61c','PlusLighter']], [['#00000070','Overlay'],['#00000014','SrcOver']]],
    'Colored Thick': [[['#bdbdbde6','Overlay'],['#2b2b2b99','ColorDodge'],['#9c9c9c33','SrcOver']],
      [['#7a7a7a66','ColorBurn'],['#74747433','Overlay'],['#2b2b2b32','SrcOver']]],
    'Pured Regular': [[['#0034f934','Overlay'],['#ffffffb3','HardLight']], [['#00000075','ColorBurn'],['#00000052','SrcOver']]],
    'Overlay Thin': [[['#a9a9a94d','Luminosity'],['#9c9c9c1a','PlusDarker']]],
    'Info Colored': [[['#9c27b0','ColorDodge'],['#ffffff0f','PlusLighter']]]
  };
  const names = Object.keys(blends);
  const colors = (dark,index=1) => {
    const [light,night=light] = blends[names[index]];
    return (dark ? night : light).map(([color,mode]) => ({color,mode}));
  };
  const animationSwitch = bg => SwitchPreference({title:'动态背景',checked:dynamic,enabled:supported,
    onCheckedChange:on => { bg.dynamicBackground = on; }});
  const backdrop = rememberLayerBackdrop();
  let selected = 1;
  const settings = BlurDefaults.blurColors();
  const blur = {backdrop,contentBlendMode:'DstIn',blurRadius:100,noiseCoefficient:BlurDefaults.NoiseCoefficient,
    colors:dark => ({...settings,blendColors:colors(dark,selected)})};
  const preview = BgEffectBackground({dynamicBackground:dynamic,isFullSize:true,height:280,cornerRadius:20,
    bgModifier:Modifier.layerBackdrop(backdrop),modifier:{display:'grid',alignItems:'center'},
    content:Text({text:'前景模糊\nMiuix Web',fontSize:32,fontWeight:900,textAlign:'center',modifier:Modifier.textureBlur(blur)})});
  const slider = (title,target,key,min,max,digits=2) => SliderPreference({title,value:target[key],valueRange:[min,max],
    valueText:n => Number(n.toFixed(digits)),onValueChange:n => { target[key] = n; preview.refresh(); }});
  const controls = GlassBottomSheet({title:'前景模糊',content:GlassCard({content:[
    GlassDropdownPreference({title:'混合模式',items:names,selectedIndex:selected,onSelectedIndexChange:i => { selected = i; preview.refresh(); }}),
    slider('模糊半径',blur,'blurRadius',0,100,0),slider('噪声',blur,'noiseCoefficient',0,.1,4),
    slider('亮度',settings,'brightness',-1,1),slider('对比度',settings,'contrast',0,3),slider('饱和度',settings,'saturation',0,3)
  ]})});
  mount($('#bgEffectPreview'),preview,GlassCard({content:[animationSwitch(preview),
    Miuix.ArrowPreference({title:supported ? '前景模糊设置' : '当前浏览器不支持 WebGL 2',enabled:supported,onClick:() => controls.showModal()})]}));

  const page = $('[data-page=bgAbout]');
  const logo = rememberLayerBackdrop();
  const name = Text({text:'Miuix Web',fontSize:35,fontWeight:700,textAlign:'center',modifier:Modifier.textureBlur({
    backdrop:logo,contentBlendMode:'DstIn',blurRadius:100,colors:dark => ({blendColors:colors(dark)})})});
  const version = Text({text:'v'+Miuix.version,className:'mx-summary'});
  const about = BgEffectBackground({dynamicBackground:dynamic,isFullSize:true,modifier:Modifier.fillMaxSize(),
    bgModifier:Modifier.layerBackdrop(logo),content:[name,version]});
  const sheet = GlassBottomSheet({title:'背景效果',content:GlassCard({content:[animationSwitch(about),
    SwitchPreference({title:'全屏背景',checked:true,onCheckedChange:on => { about.isFullSize = on; }})]})});
  mount(document.body,controls,sheet);
  page.prepend(about);
  const scroller = $('#bgScroll'), spacer = $('#bgSpacer');
  spacer.disabled = !supported;
  spacer.onclick = () => sheet.showModal();
  scroller.onscroll = () => {
    const progress = Math.min(1,Math.max(0,scroller.scrollTop/spacer.offsetHeight));
    for (const [el,start] of [[version,.05],[name,.2]]) {
      const fade = Math.min(1,Math.max(0,(progress-start)/.15));
      el.style.opacity = 1-fade;
      el.style.scale = 1-.05*fade;
    }
    page.classList.toggle('collapsed',progress >= .45);
    about.alpha = 1-progress;
  };
}

function initCommon() {
  mountControls($('#commonOverlays'));
  const {GlassCard, SliderPreference, RangeSliderPreference} = Miuix;
  initBackground();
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
