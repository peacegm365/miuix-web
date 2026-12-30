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
    connectedCallback() {
      if (this.list) return this.align();
      this.list = document.createElement('div');
      this.list.tabIndex = 0;
      this.list.setAttribute('role', 'listbox');
      this.list.setAttribute('aria-label', this.getAttribute('aria-label') || '选择数值');
      const min = Number(this.getAttribute('min') || 0);
      const max = Number(this.getAttribute('max') || 59);
      this.min = min;
      for (let i = min; i <= max; i++) {
        const option = document.createElement('button');
        option.type = 'button';
        option.tabIndex = -1;
        option.setAttribute('role', 'option');
        option.textContent = String(i).padStart(Number(this.getAttribute('digits')), '0');
        option.onclick = () => this.select(i - min);
        this.list.append(option);
      }
      this.append(this.list);
      this.list.onkeydown = e => {
        const steps = {ArrowDown:1, ArrowUp:-1, Home:-Infinity, End:Infinity};
        if (!(e.key in steps)) return;
        e.preventDefault();
        this.select(this.index + steps[e.key]);
      };
      this.list.onscroll = () => this.select(Math.round(this.list.scrollTop / 42), false);
      this.value = this.getAttribute('value') ?? min;
    }
    align() { this.list.scrollTop = this.index * 42; }
    get value() { return this.index + this.min; }
    set value(v) { this.select(Number(v) - this.min, true, false); }
    select(index, scroll = true, notify = true) {
      index = clamp(Math.round(index), this.list.children.length - 1);
      if (scroll) this.list.scrollTop = index * 42;
      if (index === this.index) return;
      this.list.children[this.index]?.setAttribute('aria-selected', 'false');
      this.index = index;
      this.list.children[index].setAttribute('aria-selected', 'true');
      if (notify) emit(this, 'change', this.value);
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
      this.setAttribute('aria-busy', 'true');
      emit(this, 'refresh', {done: () => this.removeAttribute('aria-busy')});
    }
  });

  customElements.define('mx-stack', class extends HTMLElement {
    connectedCallback() {
      if (this.history) return;
      this.history = [];
      this.push(this.querySelector('[data-page]').dataset.page);
      this.onclick = e => {
        const link = e.target.closest('[data-go],[data-back]');
        if (!link || link.closest('mx-stack') !== this) return;
        if (link.hasAttribute('data-back')) this.back();
        else this.push(link.dataset.go);
      };
      this.onpointerdown = e => {
        if (this.history.length < 2 || e.clientX - this.getBoundingClientRect().left > 26 || e.target.closest('input,button')) return;
        const page = this.history.at(-1), previous = this.history.at(-2);
        this.setPointerCapture(e.pointerId);
        previous.hidden = false;
        page.style.zIndex = 1;
        let distance = 0;
        this.onpointermove = move => {
          distance = clamp(move.clientX - e.clientX, this.clientWidth);
          page.style.transform = `translateX(${distance}px)`;
        };
        this.onpointerup = this.onpointercancel = end => {
          this.onpointermove = this.onpointerup = this.onpointercancel = null;
          page.style.transform = page.style.zIndex = '';
          if (end.type === 'pointerup' && distance > this.clientWidth * .32) this.back();
          else previous.hidden = true;
        };
      };
    }
    push(name) {
      const page = [...this.children].find(p => p.dataset.page === name);
      if (!page || page === this.history.at(-1)) return;
      const existing = this.history.indexOf(page);
      if (existing >= 0) this.history.length = existing;
      this.history.push(page);
      this.show(existing < 0 ? 1 : -1);
    }
    back() {
      if (this.history.length < 2) return false;
      this.history.pop();
      this.show(-1);
      return true;
    }
    show(direction) {
      const current = this.history.at(-1);
      for (const page of this.children) page.hidden = page !== current;
      if (this.started && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        current.animate([{transform:`translateX(${direction * 22}%)`,opacity:.4}, {transform:'none',opacity:1}], {duration:230,easing:'ease-out'});
      }
      this.started = true;
      emit(this, 'navigate', current.dataset.page);
    }
  });

  // Dismiss a sheet from its handle without interfering with content scrolling.
  document.addEventListener('pointerdown', e => {
    const sheet = e.target.closest('.mx-handle')?.closest('.mx-sheet');
    if (!sheet || e.button !== 0 || !e.isPrimary) return;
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
  document.addEventListener('click', ({target}) => {
    const button = target.closest('[data-window]');
    if (!button) return;
    const win = button.closest('.mx-window');
    switch (button.dataset.window) {
      case 'close': win.close(); break;
      case 'minimize': win.classList.toggle('mx-minimized'); break;
      case 'maximize': win.classList.remove('mx-minimized'); win.classList.toggle('mx-maximized'); break;
    }
  });
  document.addEventListener('pointerdown', e => {
    const bar = e.target.closest('.mx-caption');
    if (!bar || e.target.closest('button')) return;
    const win = bar.closest('.mx-window');
    if (win.matches('.mx-maximized,.mx-minimized')) return;
    bar.setPointerCapture(e.pointerId);
    const rect = win.getBoundingClientRect();
    bar.onpointermove = move => {
      win.style.margin = '0';
      win.style.left = clamp(rect.left + move.clientX - e.clientX, innerWidth - rect.width) + 'px';
      win.style.top = clamp(rect.top + move.clientY - e.clientY, innerHeight - rect.height) + 'px';
    };
    bar.onlostpointercapture = () => bar.onpointermove = null;
  });
})();
