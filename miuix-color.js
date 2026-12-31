// Apache-2.0 · Miuix color/Transforms.kt, with a numerical sRGB gamut boundary.
(() => {
  const clamp = x => Math.max(0,Math.min(1,x));
  const gamma = x => x <= .0031308 ? 12.92*x : 1.055*x**(1/2.4)-.055;
  const linear = x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4;
  function labToLinear(L,a,b) {
    const l = (L+.3963377774*a+.2158037573*b)**3;
    const m = (L-.1055613458*a-.0638541728*b)**3;
    const s = (L-.0894841775*a-1.291485548*b)**3;
    return [4.0767416621*l-3.3077115913*m+.2309699292*s,
      -1.2684380046*l+2.6097574011*m-.3413193965*s,
      -.0041960863*l-.7034186147*m+1.707614701*s];
  }
  function rgbToLab(rgb) {
    const [r,g,b] = rgb.map(linear);
    const l = Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
    const m = Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
    const s = Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
  }
  const toeInv = x => x*(x+.206)/((1.206/1.03)*(x+.03));
  function toe(x) {
    const k = x*1.206/1.03;
    return (k-.206 + Math.sqrt((k-.206)**2+.12*k))/2;
  }
  function gamut(a,b) {
    let low=0, high=1;
    for (let i=0;i<20;i++) {
      const c=(low+high)/2;
      if (Math.min(...labToLinear(1,a*c,b*c)) < 0) high=c;
      else low=c;
    }
    const peak = Math.cbrt(Math.max(...labToLinear(1,a*low,b*low)));
    return [low/(peak-1),1-.5/low];
  }
  function scale(a,b,lv,cv) {
    const L=toeInv(lv), C=cv*L/lv;
    return 1/Math.cbrt(Math.max(...labToLinear(L,a*C,b*C)));
  }
  function toRGB(space,[x,y,z]) {
    if (space==='HSV') return [5,3,1].map(n => {
      const k=(n+x/60)%6;
      return z*(1-y*Math.max(0,Math.min(1,k,4-k)));
    });
    if (space==='OkLab') return labToLinear(x,y,z).map(gamma);
    const angle=(space==='OkLch'?z:x)*Math.PI/180;
    const a=Math.cos(angle), b=Math.sin(angle);
    if (space==='OkLch') return labToLinear(x,y*a,y*b).map(gamma);
    if (!z) return [0,0,0];
    const [t,k]=gamut(a,b);
    const factor=.5*y/(.5+t-t*k*y);
    const lv=1-factor, cv=t*factor;
    const L=toeInv(z*lv)*scale(a,b,lv,cv), C=cv*L/lv;
    return labToLinear(L,a*C,b*C).map(gamma);
  }
  function fromRGB(space,rgb) {
    if (space==='HSV') {
      const [r,g,b]=rgb, v=Math.max(...rgb), d=v-Math.min(...rgb);
      const h=!d ? 0 : v===r ? (g-b)/d : v===g ? (b-r)/d+2 : (r-g)/d+4;
      return [(h+6)%6*60,v ? d/v : 0,v];
    }
    const [L,A,B]=rgbToLab(rgb);
    if (space==='OkLab') return [L,A,B];
    const c=Math.hypot(A,B), h=(Math.atan2(B,A)*180/Math.PI+360)%360;
    if (space==='OkLch') return [L,c,h];
    if (c<1e-7) return [0,0,toe(L)];
    const a=A/c,b=B/c,[t,k]=gamut(a,b);
    const lv=t*L/(c+L*t),cv=t*c/(c+L*t);
    return [h,clamp((.5+t)*cv/(t*(.5+k*cv))),clamp(toe(L/scale(a,b,lv,cv))/lv)];
  }
  const hex = rgb => '#' + rgb.map(v=>Math.round(clamp(v)*255).toString(16).padStart(2,'0')).join('');
  const channels = {HSV:'HSVA',OkHsv:'HSVA',OkLab:'Labα',OkLch:'LCHA'};
  Miuix.color = {toRGB,fromRGB};
  // Browser approximation of seed-based theme roles, shared by light/dark modes.
  Miuix.setSeed = (seed,root = document.querySelector('.miuix')) => {
    if (!seed) {
      root.removeAttribute('data-seed');
      root.style.removeProperty('--mx-seed');
      return;
    }
    if (!/^#[0-9a-f]{6}$/i.test(seed)) throw TypeError('Expected #RRGGBB');
    const [,c,h] = fromRGB('OkLch',seed.slice(1).match(/../g).map(v => parseInt(v,16)/255));
    root.style.setProperty('--mx-seed',`${Math.min(.18,c)} ${h}`);
    root.dataset.seed = seed;
  };

  // ColorPalette.kt: distribute hues around the middle row, then mix toward white/black.
  let paletteId = 0;
  customElements.define('mx-palette', class extends HTMLElement {
    connectedCallback() {
      if (this.childElementCount) return;
      const name = this.getAttribute('name') || `mx-palette-${++paletteId}`;
      const rows = Number(this.getAttribute('rows') ?? 7);
      const hues = Number(this.getAttribute('hue-columns') ?? 12);
      if (![rows,hues].every(n => Number.isInteger(n) && n > 0)) throw RangeError('Expected positive palette dimensions');
      this.gray = !this.hasAttribute('no-gray');
      if (!this.hasAttribute('role')) this.setAttribute('role','radiogroup');
      const columns = hues + Number(this.gray), middle = Math.floor(rows/2);
      this.style.gridTemplateColumns = `repeat(${columns},minmax(0,1fr))`;
      this.style.aspectRatio = `${columns}/${rows}`;
      const base = Array.from({length:hues},(_,i) => toRGB('HSV',[i*360/hues,1,rows === 1 ? 1 : 220/300]));
      for (let row=0; row<rows; row++) {
        const mix = row === middle ? 0 : row < middle ? .75*(middle-row)/middle : .6*(row-middle)/(rows-1-middle);
        for (let col=0; col<columns; col++) {
          const rgb = col === hues ? Array(3).fill(rows === 1 ? 1 : 1-row/(rows-1)) :
            base[col].map(c => c*(1-mix) + (row<middle ? mix : 0));
          const swatch = document.createElement('input');
          swatch.type = 'radio';
          swatch.name = name;
          swatch.value = swatch.style.backgroundColor = hex(rgb);
          swatch.setAttribute('aria-label',swatch.value);
          swatch.rgb = rgb;
          this.append(swatch);
        }
      }
      this.value = this.getAttribute('value') || '#3482ff';
      this.querySelector(':checked').defaultChecked = true;
      this.onpointerdown = e => {
        if (e.button !== 0 || !e.isPrimary) return;
        this.setPointerCapture(e.pointerId);
        this.onpointermove = move => {
          const rect = this.getBoundingClientRect();
          const cell = (v,n) => Math.max(0,Math.min(n-1,Math.floor(v*n)));
          const col = cell((move.clientX-rect.left)/rect.width,columns);
          const row = cell((move.clientY-rect.top)/rect.height,rows);
          const input = this.children[row*columns+(this.matches(':dir(rtl)') ? columns-1-col : col)];
          if (!input.checked) input.click();
        };
        this.onpointermove(e);
        this.onlostpointercapture = () => { this.onpointermove = null; };
      };
    }
    get value() { return this.querySelector(':checked')?.value || ''; }
    set value(value) {
      if (!/^#[\da-f]{6}([\da-f]{2})?$/i.test(value)) throw TypeError('Expected #RRGGBB or #RRGGBBAA');
      const target = value.slice(1,7).match(/../g).map(n => parseInt(n,16)/255);
      const gray = fromRGB('HSV',target)[1] < .05;
      let best = Infinity, nearest;
      for (const swatch of this.children) {
        if (this.gray && (swatch.rgb[0] === swatch.rgb[1] && swatch.rgb[1] === swatch.rgb[2]) !== gray) continue;
        const distance = swatch.rgb.reduce((sum,c,i) => sum + (c-target[i])**2,0);
        if (distance < best) { best = distance; nearest = swatch; }
      }
      nearest.checked = true;
    }
  });
  customElements.define('mx-color',class extends HTMLElement {
    connectedCallback() {
      if (this.space) return;
      this.innerHTML = '<div class="mx-actions"><select aria-label="颜色空间"></select><div class="mx-swatch"></div></div><output></output>';
      this.space=this.querySelector('select');
      for (const name in channels) this.space.add(new Option(name,name));
      this.space.value=this.getAttribute('space') || 'HSV';
      const single = this.getAttribute('channel');
      this.space.parentElement.hidden = !!single || this.hasAttribute('no-preview');
      this.querySelector('output').hidden = this.space.parentElement.hidden;
      this.rows=Array.from({length:4},(_,i)=>{
        const label=document.createElement('label');
        label.innerHTML='<span></span><input type="range"><output></output>';
        const key = i===3 ? 'alpha' : channels[this.space.value][i];
        label.hidden = single ? key!==single : i===3 && this.hasAttribute('no-alpha');
        this.append(label);
        return label.querySelector('input');
      });
      this.value=this.getAttribute('value') || '#3482ff';
      this.space.onchange=()=>this.reset();
      this.addEventListener('input',e=>{
        const i=this.rows.indexOf(e.target);
        if (i<0) return;
        this.coords[i]=e.target.valueAsNumber;
        this.draw();
      });
    }
    get value() {return hex([...this.rgb,this.coords[3]]);}
    set value(value) {
      if (!/^#[\da-f]{6}([\da-f]{2})?$/i.test(value)) throw TypeError('Expected #RRGGBB or #RRGGBBAA');
      const parts=value.slice(1).match(/../g).map(n=>parseInt(n,16)/255);
      this.rgb=parts.slice(0,3);
      this.coords=[0,0,0,parts[3]??1];
      this.reset();
    }
    reset() {
      const space=this.space.value;
      this.coords=[...fromRGB(space,this.rgb),this.coords[3]];
      this.rows.forEach((input,i)=>{
        const channel=channels[space][i];
        input.previousElementSibling.textContent=channel;
        input.setAttribute('aria-label',channel);
        input.min='ab'.includes(channel)?-.4:0;
        input.max=channel==='H'?360:'abC'.includes(channel)?.4:1;
        input.step=channel==='H'?.1:.001;
        input.value=this.coords[i];
      });
      this.draw();
    }
    draw() {
      this.rgb=toRGB(this.space.value,this.coords).map(clamp);
      this.style.setProperty('--color',this.value);
      this.querySelector('output').value=this.value.toUpperCase();
      this.rows.forEach((input,i)=>{
        if (input.parentElement.hidden) return;
        input.nextElementSibling.value=input.value;
        const stops=Array.from({length:25},(_,j)=>{
          const coord=this.coords.slice();
          coord[i]=Number(input.min)+(input.max-input.min)*j/24;
          return hex(i===3?[...this.rgb,coord[3]]:toRGB(this.space.value,coord));
        });
        input.style.backgroundImage=`linear-gradient(to right,${stops.join(',')})`;
      });
    }
  });
})();
