// Miuix WebUI · Apache-2.0
(() => {
  const emit = (el, type, detail) => el.dispatchEvent(new CustomEvent(type, {bubbles: true, detail}));
  const clamp = (n, max) => Math.max(0, Math.min(n, max));

  // Keep native click, label and keyboard activation; only take over horizontal drags.
  document.addEventListener('pointerdown', e => {
    const input = e.target.closest('.mx-switch:enabled');
    if (!input || !e.isPrimary || e.button !== 0) return;
    const sign = getComputedStyle(input).direction === 'rtl' ? -1 : 1;
    const initial = input.checked ? 21 : 0;
    let offset = initial, dragging = false;
    input.setPointerCapture(e.pointerId);
    input.onpointermove = move => {
      const dx = (move.clientX - e.clientX) * sign;
      if (!dragging && Math.abs(dx) < 4) return;
      dragging = true;
      offset = clamp(initial + dx,21);
      input.style.setProperty('--mx-drag',offset * sign + 'px');
    };
    input.onpointerup = input.onlostpointercapture = end => {
      input.onpointermove = input.onpointerup = input.onlostpointercapture = null;
      input.style.removeProperty('--mx-drag');
      if (!dragging || end.type !== 'pointerup') return;
      // The following native click should toggle only if the thumb crossed halfway.
      if ((offset >= 10.5) === input.checked) {
        const suppress = event => event.preventDefault();
        input.addEventListener('click',suppress,{once:true});
        setTimeout(() => input.removeEventListener('click',suppress),0);
      }
    };
  });

  // The two native inputs retain their keyboard controls and form names.
  document.addEventListener('pointerdown', event => {
    const group = event.target.closest('.mx-dual');
    if (!group || event.button !== 0 || !event.isPrimary) return;
    const [low, high] = group.querySelectorAll('input');
    const rect = group.getBoundingClientRect();
    const min = Number(low.min || 0), max = Number(low.max || 100);
    const rtl = getComputedStyle(group).direction === 'rtl';
    const valueAt = e => {
      const distance = rtl ? rect.right - e.clientX : e.clientX - rect.left;
      return min + clamp((distance - 14) / (rect.width - 28), 1) * (max - min);
    };
    const mid = (low.valueAsNumber + high.valueAsNumber) / 2;
    const input = valueAt(event) < mid ? low : high;
    if (input.disabled) return;
    event.preventDefault();
    group.setPointerCapture(event.pointerId);
    input.focus({preventScroll:true});
    const initial = input.value;
    group.onpointermove = e => {
      const before = input.value;
      input.value = input === low ? Math.min(high.valueAsNumber,valueAt(e)) : Math.max(low.valueAsNumber,valueAt(e));
      if (input.value !== before) emit(input, 'input');
    };
    group.onpointermove(event);
    group.onlostpointercapture = () => {
      group.onpointermove = null;
      if (input.value !== initial) emit(input, 'change');
    };
  });

  customElements.define('mx-wheel', class extends HTMLElement {
    static observedAttributes = ['disabled'];
    attributeChangedCallback() { this.inert = this.hasAttribute('disabled'); }
    connectedCallback() {
      if (this.list) return this.resize.observe(this.list);
      this.list = document.createElement('div');
      this.list.tabIndex = 0;
      this.list.setAttribute('role','listbox');
      this.list.setAttribute('aria-label',this.getAttribute('aria-label') || '选择数值');
      this.min = Number(this.getAttribute('min') || 0);
      this.count = Number(this.getAttribute('max') || 59) - this.min + 1;
      const rows = Number(this.getAttribute('rows') || 5);
      if (!Number.isInteger(this.count) || this.count < 1 || !Number.isInteger(rows) || rows < 3 || rows % 2 !== 1) {
        throw RangeError('Expected a non-empty integer range and an odd row count of at least 3');
      }
      this.style.setProperty('--wheel-pad', (rows-1)*21+'px');
      // Only the centre cycle is exposed to assistive technologies.
      const wrap = this.hasAttribute('wrap') && this.count > 1;
      this.base = wrap ? Math.ceil(rows / this.count) * this.count : 0;
      const digits = Number(this.getAttribute('digits'));
      const labels = this.getAttribute('labels')?.split('|');
      for (let i=0; i<this.count+2*this.base; i++) {
        const option = document.createElement('button');
        const index = i % this.count;
        option.type = 'button';
        option.tabIndex = -1;
        option.setAttribute('role','option');
        if (i < this.base || i >= this.base+this.count) option.setAttribute('aria-hidden','true');
        option.textContent = labels?.[index] ?? String(index+this.min).padStart(digits,'0');
        option.onclick = () => this.select(index);
        this.list.append(option);
      }
      this.append(this.list);
      this.list.onkeydown = e => {
        const steps = {ArrowDown:1, ArrowUp:-1, PageDown:rows-1, PageUp:1-rows};
        let index = this.index + steps[e.key];
        if (e.key === 'Home') index = 0;
        else if (e.key === 'End') index = this.count-1;
        else if (!Number.isFinite(index)) return;
        else if (wrap) index = ((index % this.count)+this.count) % this.count;
        e.preventDefault();
        this.select(index);
      };
      this.list.onscroll = () => {
        if (!this.list.clientHeight) return;
        const row = clamp(Math.round(this.list.scrollTop / 42),this.list.childElementCount-1);
        this.select(row % this.count,false,true,row);
        if (wrap) {
          clearTimeout(this.settle);
          if (row < this.base || row >= this.base+this.count) this.settle = setTimeout(() => this.align(),150);
        }
      };
      this.select(Number(this.getAttribute('value') ?? this.min)-this.min,false,false);
      this.resize = new ResizeObserver(() => this.align());
      this.resize.observe(this.list);
    }
    disconnectedCallback() {
      this.resize?.disconnect();
      clearTimeout(this.settle);
    }
    align() { this.select(this.index,true,false); }
    get value() { return this.index + this.min; }
    set value(v) { this.select(Number(v)-this.min,true,false); }
    select(index, scroll = true, notify = true, row) {
      index = clamp(Math.round(index),this.count-1);
      const centre = this.base+index;
      if (scroll) this.list.scrollTop = centre*42;
      this.selected?.classList.remove('mx-centre');
      this.selected = this.list.children[row ?? centre];
      this.selected.classList.add('mx-centre');
      if (index === this.index) return;
      if (this.index != null) this.list.children[this.base+this.index].setAttribute('aria-selected','false');
      this.index = index;
      this.list.children[centre].setAttribute('aria-selected','true');
      if (notify) emit(this,'change',this.value);
    }
  });

  customElements.define('mx-scrollbar', class extends HTMLElement {
    connectedCallback() {
      const view = this.firstElementChild;
      const horizontal = this.hasAttribute('horizontal');
      const thumb = this.thumb ||= document.createElement('div');
      thumb.className = 'mx-thumb';
      thumb.setAttribute('aria-hidden','true');
      this.append(thumb);
      const offset = horizontal ? 'scrollLeft' : 'scrollTop';
      const axis = horizontal ? 'clientX' : 'clientY';
      let ratio;
      const sync = () => {
        const size = horizontal ? view.clientWidth : view.clientHeight;
        const total = horizontal ? view.scrollWidth : view.scrollHeight;
        const track = size-8;
        thumb.hidden = total <= size || track <= 0;
        if (thumb.hidden) return;
        const len = Math.min(track,Math.max(36,track*size/total));
        ratio = (track-len)/(total-size);
        thumb.style[horizontal ? 'width' : 'height'] = len+'px';
        thumb.style.transform = `translate${horizontal ? 'X' : 'Y'}(${view[offset]*ratio}px)`;
        thumb.classList.add('mx-visible');
        clearTimeout(this.fade);
        this.fade = setTimeout(() => thumb.classList.remove('mx-visible'),1000);
      };
      thumb.onpointerdown = e => {
        if (!e.isPrimary || e.button || !ratio) return;
        thumb.setPointerCapture(e.pointerId);
        const start = view[offset];
        thumb.onpointermove = move => {
          if (move.pointerId === e.pointerId) view[offset] = start+(move[axis]-e[axis])/ratio;
        };
        thumb.onlostpointercapture = () => { thumb.onpointermove = null; };
      };
      this.resize = new ResizeObserver(sync);
      this.resize.observe(view);
      this.content = new MutationObserver(sync);
      this.content.observe(view,{subtree:true,childList:true,characterData:true});
      this.events = new AbortController();
      view.addEventListener('scroll',sync,{signal:this.events.signal});
      view.addEventListener('load',sync,{capture:true,signal:this.events.signal});
    }
    disconnectedCallback() {
      this.events.abort();
      this.resize.disconnect();
      this.content.disconnect();
      clearTimeout(this.fade);
    }
  });

  customElements.define('mx-refresh', class extends HTMLElement {
    connectedCallback() {
      let start;
      this.ontouchstart = e => {
        if (this.scrollTop <= 0 && this.getAttribute('aria-busy') !== 'true') start = e.touches[0].clientY;
      };
      this.ontouchmove = e => {
        if (start == null) return;
        const delta = e.touches[0].clientY - start;
        if (delta <= 0 || this.scrollTop > 0) return this.ontouchcancel();
        if (e.cancelable) e.preventDefault();
        this.style.setProperty('--pull', Math.min(90, delta / 2) + 'px');
        this.toggleAttribute('data-ready', delta >= 112);
        emit(this,'pullprogress',clamp(delta / 112,1));
      };
      this.ontouchcancel = () => {
        start = undefined;
        this.removeAttribute('data-ready');
        this.style.removeProperty('--pull');
      };
      this.ontouchend = () => {
        if (this.hasAttribute('data-ready')) this.refresh();
        this.ontouchcancel();
      };
    }
    refresh() {
      if (this.getAttribute('aria-busy') === 'true') return;
      clearTimeout(this.complete);
      this.removeAttribute('data-complete');
      this.setAttribute('aria-busy','true');
      const done = () => {
        if (this.done !== done) return;
        this.done = null;
        this.removeAttribute('aria-busy');
        this.setAttribute('data-complete','');
        this.complete = setTimeout(() => this.removeAttribute('data-complete'),500);
      };
      this.done = done;
      emit(this,'refresh',{done});
    }
  });

  // NavSettleEasing(response=.8, damping=.95), sampled every 25 ms over 500 ms.
  const navCurve = 'linear(0,.0603,.1897,.338,.4794,.6023,.7032,.7829,.844,.8897,.9232,.9474,.9645,.9764,.9846,.9901,.9938,.9962,.9978,.9987,1)';
  const easing = 'cubic-bezier(.2,.8,.2,1)';
  customElements.define('mx-stack', class extends HTMLElement {
    connectedCallback() {
      if (this.history) return;
      this.fullscreen = this.hasAttribute('fullscreen');
      this.browserHistory = this.hasAttribute('browser-history');
      this.history = [];
      this.restore(this.browserHistory && history.state);
      this.onclick = e => {
        const link = e.target.closest('[data-go],[data-back]');
        if (!link || link.closest('mx-stack') !== this) return;
        if (link.hasAttribute('data-back')) this.back();
        else this.push(link.dataset.go,link);
      };
      this.onpointerdown = e => {
        if (this.history.length < 2 || this.pendingBack != null || !e.isPrimary || e.button || e.target.closest('input,button,textarea,select,mx-stack') !== this) return;
        const rect = this.getBoundingClientRect(), sign = this.matches(':dir(rtl)') ? -1 : 1;
        if ((sign > 0 ? e.clientX-rect.left : rect.right-e.clientX) > 26) return;
        const page = this.history.at(-1), previous = this.history.at(-2);
        const motion = page.dataset.transition || this.dataset.transition;
        if (motion === 'none' || motion === 'modal') return;
        this.finishMotion?.();
        this.setPointerCapture(e.pointerId);
        previous.hidden = false;
        previous.inert = true;
        page.style.zIndex = 1;
        let distance = 0;
        this.finishMotion = () => {
          this.onpointermove = this.onpointerup = this.onlostpointercapture = null;
          page.style.transform = page.style.zIndex = previous.style.transform = previous.style.opacity = '';
          previous.hidden = true;
          previous.inert = false;
          this.finishMotion = null;
        };
        this.onpointermove = move => {
          distance = clamp((move.clientX-e.clientX)*sign,rect.width);
          page.style.transform = `translateX(${sign*distance}px)`;
          previous.style.transform = `translateX(${sign*(distance-rect.width)/4}px)`;
          previous.style.opacity = this.coverOpacity(1-distance/rect.width);
        };
        this.onpointermove(e);
        this.onpointerup = this.onlostpointercapture = end => {
          this.onpointermove = this.onpointerup = this.onlostpointercapture = null;
          if (end.type === 'pointerup' && distance > rect.width*.32 && this.back(distance/rect.width)) return;
          if (!distance || matchMedia('(prefers-reduced-motion: reduce)').matches) return this.finishMotion();
          const timing = {duration:220,easing,fill:'both'};
          const slide = page.animate({transform:'none'},timing);
          const cover = previous.animate({transform:`translateX(${-sign*25}%)`,opacity:this.coverOpacity(1)},timing);
          this.settle([cover,slide],this.finishMotion);
        };
      };
    }
    settle(animations, finish) {
      const slide = animations.at(-1);
      this.finishMotion = slide.onfinish = () => {
        slide.onfinish = null;
        for (const animation of animations) animation.cancel();
        finish();
        this.finishMotion = null;
      };
    }
    coverOpacity(depth) {
      // Fold NavDisplay's dim scrim into the covered page over the black backdrop.
      return (1-.1*depth) * (this.fullscreen ? 1-.5*depth : 1);
    }
    restore(state) {
      const pages = [...this.children].filter(p => p.hasAttribute('data-page'));
      const path = state?.mxPages?.map(name => pages.find(p => p.dataset.page === name));
      const from = this.history.at(-1);
      this.history = path?.[0] === pages[0] && path.every(Boolean) ? path : [pages[0]];
      const progress = this.pendingBack || 0;
      this.pendingBack = null;
      if (from !== this.history.at(-1)) this.show(from,!!from && !this.history.includes(from),progress);
    }
    push(name, source) {
      const page = [...this.children].find(p => p.dataset.page === name);
      const from = this.history.at(-1);
      if (!page || page === from || this.pendingBack != null) return;
      const index = this.history.indexOf(page);
      if (this.browserHistory) {
        if (index >= 0) return this.goBack(this.history.length-1-index,0);
        history.pushState({mxPages:[...this.history.map(p => p.dataset.page),name]},'');
      }
      if (index < 0) page.mxSource = source;
      else this.history.length = index;
      this.history.push(page);
      this.show(from,index >= 0);
    }
    goBack(levels, progress) {
      this.pendingBack = progress;
      history.go(-levels);
      return true;
    }
    back(progress = 0) {
      if (this.history.length < 2 || this.pendingBack != null) return false;
      if (this.browserHistory) return this.goBack(1,progress);
      this.show(this.history.pop(),true,progress);
      return true;
    }
    show(from, back, progress = 0) {
      this.finishMotion?.();
      const current = this.history.at(-1);
      const top = back ? from : current, under = back ? current : from;
      const motion = top.dataset.transition || this.dataset.transition;
      for (const page of this.children) page.hidden = page !== current;
      if (from && motion !== 'none' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        from.hidden = false;
        from.inert = true;
        top.style.zIndex = 1;
        const rtl = this.matches(':dir(rtl)') ? -1 : 1;
        const rest = 1-progress;
        const side = {transform:`translateX(${rtl*100}%)`};
        const normal = {transform:'none',opacity:1};
        const nav = this.fullscreen && !progress;
        const play = (page,frames) => page.animate(back ? frames.reverse() : frames,{
          duration:nav ? 500 : Math.round(320*rest),
          easing:nav && CSS.supports('animation-timing-function',navCurve) ? navCurve : easing,fill:'both'
        });
        const animations = [];
        if (motion === 'modal') side.transform = 'translateY(100%)';
        else if (motion === 'expand' && top.mxSource?.offsetWidth && !progress) {
          const a = top.mxSource.getBoundingClientRect(), b = top.getBoundingClientRect();
          side.transform = `translate(${a.x-b.x+(a.width-b.width)/2}px,${a.y-b.y+(a.height-b.height)/2}px) scale(${a.width/b.width},${a.height/b.height})`;
          side.opacity = .35;
        } else {
          const covered = {transform:`translateX(${-rtl*25*rest}%)`,opacity:this.coverOpacity(rest)};
          animations.push(play(under,[normal,covered]));
        }
        const start = progress ? {transform:`translateX(${rtl*100*progress}%)`} : normal;
        animations.push(play(top,[side,start]));
        this.settle(animations,() => {
          from.hidden = true;
          from.inert = false;
          top.style.zIndex = '';
        });
      }
      if (back && top.mxSource && current.contains(top.mxSource)) top.mxSource.focus({preventScroll:true});
      else if (this.fullscreen && from) current.querySelector('.mx-top-bar [data-back]')?.focus({preventScroll:true});
      emit(this,'navigate',current.dataset.page);
    }
  });

  window.addEventListener('popstate', e => document.querySelector('mx-stack[browser-history]')?.restore(e.state));

  // Navigation bars can drive pages without duplicating a router.
  document.addEventListener('change', ({target}) => {
    if (!target.matches(':is(.mx-nav,.mx-rail,.mx-tabs) input[type=radio][aria-controls]:checked')) return;
    const page = document.getElementById(target.getAttribute('aria-controls'));
    if (page?.parentElement?.matches('mx-stack')) page.parentElement.push(page.dataset.page,target);
  });
  document.addEventListener('navigate', ({target}) => {
    if (!target.matches('mx-stack')) return;
    const page = target.history.at(-1);
    if (!page.id) return;
    const selector = `:is(.mx-nav,.mx-rail,.mx-tabs) input[type=radio][aria-controls="${CSS.escape(page.id)}"]`;
    for (const radio of document.querySelectorAll(selector)) {
      if (!radio.checked) {
        radio.checked = true;
        emit(radio,'change');
      }
    }
  });

  // Inline SearchBar: the application supplies the results, just like the overlay.
  function expandSearch(box, expanded) {
    const input = box.querySelector('input');
    const results = box.querySelector('.mx-results');
    if (results.hidden === !expanded) return;
    results.hidden = !expanded;
    input.setAttribute('aria-expanded',expanded);
    emit(box,'expandedchange',expanded);
  }
  document.addEventListener('focus', e => {
    const box = e.target.closest('.mx-search-bar');
    if (box) expandSearch(box,true);
  },true);
  document.addEventListener('focusout', e => {
    const box = e.target.closest('.mx-search-bar');
    if (box && !box.contains(e.relatedTarget)) expandSearch(box,false);
  });
  document.addEventListener('keydown', e => {
    const box = e.target.closest('.mx-search-bar');
    if (!box || e.isComposing) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      expandSearch(box,false);
      e.target.blur();
    } else if (e.key === 'Enter' && e.target.matches('input')) {
      e.preventDefault();
      emit(box,'mx-search',e.target.value);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.repeat) return;
    if (document.querySelector('dialog[open]') || (CSS.supports('selector(:popover-open)') && document.querySelector(':popover-open'))) return;
    if (document.querySelector('mx-stack[fullscreen]')?.back()) e.preventDefault();
  });

  function suppressLongClick(event) {
    if (event.detail) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
  document.addEventListener('pointerdown', e => {
    const card = e.target.closest('button.mx-card');
    if (!card || !e.isPrimary || e.button || card.disabled) return;
    card.removeEventListener('click',suppressLongClick,true);
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx-tilt-x',(0.5-(e.clientY-rect.y)/rect.height)*16+'deg');
    card.style.setProperty('--mx-tilt-y',((e.clientX-rect.x)/rect.width-0.5)*16+'deg');
    if (!card.hasAttribute('data-longpress')) return;
    const events = new AbortController();
    const stop = () => { clearTimeout(timer); events.abort(); };
    const timer = setTimeout(() => {
      stop();
      card.addEventListener('click',suppressLongClick,{capture:true,once:true});
      emit(card,'longpress');
    },500);
    window.addEventListener('pointermove', move => {
      if (Math.hypot(move.clientX-e.clientX,move.clientY-e.clientY)>8) stop();
    },{signal:events.signal});
    for (const type of ['pointerup','pointercancel','blur']) window.addEventListener(type,stop,{signal:events.signal});
  });

  // Dismiss a sheet from its handle without interfering with content scrolling.
  document.addEventListener('pointerdown', e => {
    const sheet = e.target.closest('.mx-handle,.mx-sheet h2')?.closest('.mx-sheet');
    if (!sheet || sheet.getAttribute('closedby') === 'none' || e.button !== 0 || !e.isPrimary) return;
    const rect = sheet.getBoundingClientRect();
    const start = e.timeStamp;
    sheet.setPointerCapture(e.pointerId);
    let distance = 0;
    sheet.onpointermove = move => {
      distance = Math.max(0, move.clientY - e.clientY);
      sheet.style.transform = `translateY(${distance}px)`;
    };
    sheet.onpointerup = sheet.onpointercancel = end => {
      sheet.onpointermove = sheet.onpointerup = sheet.onpointercancel = null;
      sheet.style.transform = '';
      const velocity = distance / Math.max(1,end.timeStamp - start);
      if (end.type === 'pointerup' && (distance > Math.min(150,rect.height / 2) || velocity > .8)) sheet.close();
      else if (distance && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        sheet.animate([{transform:`translateY(${distance}px)`},{transform:'none'}],{duration:250,easing:'ease-out'});
      }
    };
  });

  document.addEventListener('scroll', ({target}) => {
    if (target.parentElement?.matches('.mx-scaffold')) {
      target.parentElement.querySelector('.mx-large')?.classList.toggle('mx-collapsed', target.scrollTop > 36);
    }
  }, true);
  function fitWindow(win) {
    if (!win.style.left || win.matches('.mx-maximized,.mx-minimized')) return;
    const rect = win.getBoundingClientRect();
    win.style.left = clamp(rect.left,innerWidth-rect.width)+'px';
    win.style.top = clamp(rect.top,innerHeight-rect.height)+'px';
  }
  const windowSize = new ResizeObserver(entries => {
    for (const {target} of entries) if (target.open) fitWindow(target);
  });
  window.addEventListener('resize', () => document.querySelectorAll('.mx-window[open]').forEach(fitWindow));
  document.addEventListener('click', ({target}) => {
    const button = target.closest('[data-window]');
    if (!button) return;
    const win = button.closest('.mx-window');
    switch (button.dataset.window) {
      case 'close': win.close(); break;
      case 'minimize': win.classList.toggle('mx-minimized'); break;
      case 'maximize':
        if (win.classList.contains('mx-minimized')) {
          win.classList.remove('mx-minimized');
          win.classList.add('mx-maximized');
        } else win.classList.toggle('mx-maximized');
        break;
    }
  });
  document.addEventListener('pointerdown', e => {
    const bar = e.target.closest('.mx-caption');
    if (!bar || !e.isPrimary || e.button || e.target.closest('button')) return;
    const win = bar.closest('.mx-window');
    if (win.matches('.mx-maximized,.mx-minimized')) return;
    bar.setPointerCapture(e.pointerId);
    windowSize.observe(win);
    const rect = win.getBoundingClientRect();
    bar.onpointermove = move => {
      win.style.margin = '0';
      win.style.inset = 'auto';
      win.style.left = clamp(rect.left + move.clientX - e.clientX, innerWidth - rect.width) + 'px';
      win.style.top = clamp(rect.top + move.clientY - e.clientY, innerHeight - rect.height) + 'px';
    };
    bar.onlostpointercapture = () => bar.onpointermove = null;
  });
})();
