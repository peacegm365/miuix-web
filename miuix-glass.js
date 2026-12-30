// Apache-2.0 · Web rendering of Miuix GlassStyles and GlassMaterials
(() => {
  const {styles, materials} = Miuix.glassPresets;
  const ns = 'http://www.w3.org/2000/svg';
  const filters = document.createElementNS(ns, 'svg');
  filters.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  filters.setAttribute('aria-hidden','true');
  document.body.append(filters);
  const instances = new Map();
  const applied = new WeakMap();
  let uid = 0;
  function node(parent, tag, attrs) {
    const el = document.createElementNS(ns, tag);
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
    parent.append(el);
    return el;
  }

  // Encode the surface normal at a rounded edge in R/G for feDisplacementMap.
  function normals(width, height, radius, edge) {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 420 / Math.max(width, height));
    const w = canvas.width = Math.ceil(width * scale), h = canvas.height = Math.ceil(height * scale);
    const ctx = canvas.getContext('2d');
    const data = ctx.createImageData(w, h);
    const r = Math.min(w / 2, h / 2, radius * scale);
    const band = Math.max(1, Math.min(w / 2, h / 2, edge.width * scale / 3));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x + .5 - w / 2, dy = y + .5 - h / 2;
        const a = Math.abs(dx) - w / 2 + r, b = Math.abs(dy) - h / 2 + r;
        const d = Math.hypot(Math.max(0,a), Math.max(0,b));
        const inset = r - d - Math.min(Math.max(a,b), 0);
        const power = 124 * Math.max(0, 1 - Math.max(inset, 0) / band) ** Math.max(.5, edge.pow / 2);
        const i = (y * w + x) * 4;
        data.data[i] = 128 - Math.sign(dx) * power * (d ? Math.max(a,0)/d : +(a > b));
        data.data[i+1] = 128 - Math.sign(dy) * power * (d ? Math.max(b,0)/d : +(b >= a));
        data.data[i+3] = 255;
      }
    }
    ctx.putImageData(data,0,0);
    return canvas.toDataURL();
  }

  function glass(el) {
    const dark = el.closest('.miuix')?.dataset.theme === 'dark';
    const preset = el.dataset.glass || (dark ? 'CommonMediumRegularDark' : 'CommonMediumRegularLowLight');
    const type = el.dataset.material || (el.matches('dialog') ? 'DialogGlass' : el.matches('.mx-menu,.mx-rich') ? 'PopupViewGlass' : el.matches('.mx-bar') ? 'ActionBarMask' : 'PuredThinGlass');
    const mat = materials[type] || materials[type + (dark ? 'Dark' : 'Light')];
    // A menu is reparented on every open/close. Reuse its material while inputs match.
    const style = styles[preset];
    const previous = applied.get(el);
    const refract = el.matches('[data-glass]:not(.mx-menu,[aria-haspopup=menu])');
    if (previous?.style === style && previous.material === mat && refract === instances.has(el)) return;
    applied.set(el, {style, material:mat});
    const {blend, inner, reflect, light} = style;
    const tint = inner.tint.map(n => Math.round(n * 255)).join(' ');
    const layers = mat.layers.map(([color]) => `linear-gradient(${color},${color})`).reverse();
    const modes = {PlusDarker:'darken',SoftLight:'soft-light',HardLight:'hard-light',ColorBurn:'color-burn',SrcOver:'normal'};
    const blends = mat.layers.map(([,mode]) => modes[mode] || mode.toLowerCase()).reverse();
    const set = (k,v) => el.style.setProperty('--mx-' + k, v);
    set('layers', layers.join(','));
    set('blends', blends.join(','));
    if (!el.matches('.mx-menu')) set('glass-tint', `rgb(${tint} / ${Math.min(.74,inner.tintStrength * inner.alpha * .45)})`);
    set('shine', Math.min(.95,(light.intensity + reflect.strength) * .26));
    set('saturation', Math.max(0, 1 + (blend.saturation - 1) * blend.amount));
    set('brightness', Math.max(.2,1 + (blend.brightness - blend.darker) * blend.amount));
    set('blur', mat.blur + 'px');
    // Only explicit glass presets need a per-element displacement map.
    if (!refract && instances.has(el)) removeRefraction(el);
    if (refract && !instances.has(el)) {
      const filter = node(filters, 'filter', {id:'mx-refraction-' + ++uid, x:0,y:0,width:1,height:1,'color-interpolation-filters':'sRGB'});
      const image = node(filter,'feImage',{width:'100%',height:'100%',preserveAspectRatio:'none',result:'normal'});
      const displacement = node(filter,'feDisplacementMap',{in:'SourceGraphic',in2:'normal',xChannelSelector:'R',yChannelSelector:'G'});
      instances.set(el, {filter, image, displacement});
      el.style.setProperty('--mx-refract', `url(#${filter.id})`);
      resize.observe(el);
    } else if (refract) updateRefraction(el);
  }
  function updateRefraction(el) {
    const instance = instances.get(el);
    if (!instance) return;
    const {image, displacement} = instance;
    const {edge, refract} = applied.get(el).style;
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const corner = getComputedStyle(el).borderTopLeftRadius;
    const radius = parseFloat(corner) * (corner.endsWith('%') ? Math.min(w,h) / 100 : 1);
    const normalKey = [w,h,radius,edge.width,edge.pow].join(':');
    if (instance.normalKey !== normalKey) {
      image.setAttribute('href', normals(w,h,radius,edge));
      instance.normalKey = normalKey;
    }
    displacement.setAttribute('scale', Math.min(w,h,edge.thickness) / 3 * (1 - 1 / refract.ior));
  }
  const resize = new ResizeObserver(entries => entries.forEach(({target}) => updateRefraction(target)));
  function removeRefraction(el) {
    resize.unobserve(el);
    instances.get(el)?.filter.remove();
    instances.delete(el);
    el.style.removeProperty('--mx-refract');
  }
  function remove(el) {
    applied.delete(el);
    if (instances.has(el)) removeRefraction(el);
  }
  const selector = '.mx-glass,[data-glass],.mx-tabs:not(.mx-scroll),.mx-nav,.mx-menu';
  function scan(root, fn) {
    if (!(root instanceof Element)) return;
    if (root.matches(selector)) fn(root);
    root.querySelectorAll(selector).forEach(fn);
  }
  scan(document.body, glass);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') {
        if (record.attributeName === 'data-theme') scan(record.target, glass);
        else if (record.target.matches(selector)) glass(record.target);
        else remove(record.target);
      } else {
        record.removedNodes.forEach(n => { if (!n.isConnected) scan(n, remove); });
        record.addedNodes.forEach(n => { if (n.isConnected) scan(n, glass); });
      }
    }
  }).observe(document.body,{subtree:true,childList:true,attributeFilter:['data-theme','data-glass','data-material']});
  Miuix.glass = glass;
})();
