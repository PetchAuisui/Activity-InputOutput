/* หน้าปกก่อนเริ่ม: คัทซีน "เมืองจำลอง" กล้องแพนผ่าน 4 จุดของภารกิจ แล้วถอยออกเห็นทั้งเมือง
   แสดงแค่สถานที่ (บ้าน ธนาคาร ร้านอาหาร โรงเรียน) ไม่มีข้อมูลหรือคำตอบของภารกิจ
   สไตล์ทั้งหมดอยู่ใน <style> ของ SVG เอง จะได้ไม่พังถ้าเบราว์เซอร์จำ CSS เก่าไว้
   window.COVER.mount(el, missions, onSpot) -> { start(), stop() } */
window.COVER = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1800, GY = 236;               // ความกว้างโลก, ระดับพื้น
  const SPOTS = [250, 700, 1150, 1600];   // ตำแหน่งบ้าน ธนาคาร ร้านอาหาร โรงเรียน
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = `
  .cvw text{font-family:'IBM Plex Sans Thai Looped','Noto Sans Thai',system-ui,sans-serif}
  .sky{fill:#e8f0fb}
  .far{fill:#d5e1f3} .far2{fill:#c7d6ee}
  .cloud{fill:#fff;opacity:.9}
  .walk{fill:#dfe6f1} .road{fill:#3d4863} .lane{stroke:#f4f6fb;stroke-width:3;stroke-dasharray:22 18}
  .grass{fill:#cfe6cf}
  .wall{fill:#fff;stroke:#c9d3e3;stroke-width:2}
  .win{fill:#bcd5f5} .win.lit{fill:#ffe9a6}
  .door{fill:#8a6a4f}
  .roofH{fill:#d9573a} .roofB{fill:#0b4aa8} .roofS{fill:#146b78}
  .awn1{fill:#c8580f} .awn2{fill:#fff}
  .sign{fill:#0b4aa8} .signT{fill:#fff;font-size:15px;font-weight:700;text-anchor:middle}
  .col{fill:#e8eef8;stroke:#c9d3e3;stroke-width:1.5}
  .skin{fill:#f2c9a0} .hair{fill:#2b2b33} .shirt1{fill:#146b78} .shirt2{fill:#6a3fa8} .shirt3{fill:#c8580f} .pants{fill:#26324a}
  .phone{fill:#1b2232} .scr{fill:#7fd3ff}
  .scan{fill:none;stroke:#ffc61a;stroke-width:2.5;stroke-dasharray:6 4}
  .tree{fill:#7cbf7c} .trunk{fill:#8a6a4f}
  .wifi{fill:none;stroke:#0b4aa8;stroke-width:5;stroke-linecap:round}
  .flag{fill:#c62828}
  .car1{fill:#ffc61a} .car2{fill:#6a3fa8} .wheel{fill:#1b2232} .glass{fill:#bcd5f5}
  .box{fill:#ffc61a} .scoot{fill:#13803a}
  .coin{fill:#ffc61a;stroke:#d9a400;stroke-width:2} .coinT{fill:#8a6400;font-size:14px;font-weight:700;text-anchor:middle}
  .steam{fill:none;stroke:#c9d3e3;stroke-width:3;stroke-linecap:round}
  .chip{fill:#0b1a33;opacity:.88} .chipN{fill:#ffc61a;font-size:15px;font-weight:700} .chipT{fill:#fff;font-size:17px;font-weight:600}
  .ttl{fill:#0b4aa8;font-size:30px;font-weight:700;text-anchor:middle} .sub{fill:#56627c;font-size:17px;text-anchor:middle}
  .ttlBg{fill:#fff;opacity:.92}
  .pin{fill:#0b4aa8} .pinT{fill:#fff;font-size:15px;font-weight:700;text-anchor:middle}
  ${reduce ? '' : `
  .cloud{animation:cvCloud 40s linear infinite}
  .car1{animation:cvCar 9s linear infinite} .carB{animation:cvCarB 12s linear infinite}
  .rider{animation:cvRide 7s ease-in-out infinite}
  .wv{animation:cvWave 1.8s ease-out infinite;opacity:0} .wv2{animation-delay:.3s} .wv3{animation-delay:.6s}
  .scan{animation:cvDash 1s linear infinite}
  .coinF{animation:cvBob 2.2s ease-in-out infinite}
  .steam{animation:cvSteam 2s ease-in-out infinite} .st2{animation-delay:.5s} .st3{animation-delay:1s}
  .lane{animation:cvLane 1.2s linear infinite}
  .pinB{animation:cvBob 1.6s ease-in-out infinite}`}
  @keyframes cvCloud{from{transform:translateX(-200px)}to{transform:translateX(${W}px)}}
  @keyframes cvCar{from{transform:translateX(-120px)}to{transform:translateX(${W + 120}px)}}
  @keyframes cvCarB{from{transform:translateX(${W + 120}px)}to{transform:translateX(-120px)}}
  @keyframes cvRide{0%{transform:translateX(0)}45%,55%{transform:translateX(-360px)}100%{transform:translateX(0)}}
  @keyframes cvWave{0%{opacity:0}30%{opacity:1}100%{opacity:0}}
  @keyframes cvDash{to{stroke-dashoffset:-20}}
  @keyframes cvBob{50%{transform:translateY(-8px)}}
  @keyframes cvSteam{0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(-6px);opacity:1}}
  @keyframes cvLane{to{stroke-dashoffset:-40}}`;

  const person = (x, shirt, extra = '') => `<g transform="translate(${x} ${GY})">
    <rect class="pants" x="-9" y="-30" width="8" height="30" rx="3"/><rect class="pants" x="1" y="-30" width="8" height="30" rx="3"/>
    <rect class="${shirt}" x="-12" y="-62" width="24" height="36" rx="9"/>
    <circle class="skin" cy="-74" r="11"/><path class="hair" d="M-11-77a11 10 0 0 1 22 0z"/>${extra}</g>`;
  const tree = x => `<g transform="translate(${x} ${GY})"><rect class="trunk" x="-4" y="-34" width="8" height="34"/><circle class="tree" cy="-48" r="22"/><circle class="tree" cx="-14" cy="-38" r="14"/><circle class="tree" cx="14" cy="-38" r="14"/></g>`;
  const pin = (x, y, n) => `<g transform="translate(${x} ${y})"><g class="pinB"><path class="pin" d="M0 0c-14-16-18-22-18-30a18 18 0 0 1 36 0c0 8-4 14-18 30z"/><text class="pinT" y="-24">${n}</text></g></g>`;

  /* 1 บ้าน + คนสแกนใบหน้า */
  const house = x => `<g>
    <path class="roofH" d="M${x - 100} ${GY - 110}l100-58 100 58z"/>
    <rect class="wall" x="${x - 88}" y="${GY - 110}" width="176" height="110"/>
    <rect class="win lit" x="${x - 70}" y="${GY - 90}" width="44" height="34" rx="4"/><rect class="win" x="${x + 26}" y="${GY - 90}" width="44" height="34" rx="4"/>
    <rect class="door" x="${x - 16}" y="${GY - 58}" width="32" height="58" rx="3"/>
    ${person(x + 130, 'shirt1', `<rect class="phone" x="10" y="-68" width="13" height="22" rx="3"/><rect class="scr" x="12" y="-65" width="9" height="15" rx="1"/><rect class="scan" x="-17" y="-90" width="34" height="34" rx="6"/>`)}
    ${pin(x, GY - 182, 1)}</g>`;
  /* 2 ธนาคาร */
  const bank = x => `<g>
    <path class="roofB" d="M${x - 112} ${GY - 120}l112-46 112 46z"/>
    <rect class="wall" x="${x - 104}" y="${GY - 120}" width="208" height="120"/>
    ${[-78, -39, 0, 39, 78].map(d => `<rect class="col" x="${x + d - 9}" y="${GY - 112}" width="18" height="104"/>`).join('')}
    <rect class="sign" x="${x - 52}" y="${GY - 146}" width="104" height="24" rx="6"/><text class="signT" x="${x}" y="${GY - 128}">ธนาคาร</text>
    <rect class="wall" x="${x + 112}" y="${GY - 70}" width="40" height="70" rx="4"/><rect class="scr" x="${x + 118}" y="${GY - 62}" width="28" height="20" rx="2"/>
    ${person(x + 175, 'shirt2')}
    <g class="coinF"><circle class="coin" cx="${x + 132}" cy="${GY - 96}" r="13"/><text class="coinT" x="${x + 132}" y="${GY - 91}">฿</text></g>
    ${pin(x, GY - 180, 2)}</g>`;
  /* 3 ร้านอาหาร + ไรเดอร์ */
  const food = x => `<g>
    <rect class="wall" x="${x - 95}" y="${GY - 112}" width="190" height="112"/>
    ${Array.from({ length: 8 }, (_, i) => `<path class="${i % 2 ? 'awn2' : 'awn1'}" d="M${x - 104 + i * 26} ${GY - 112}h26v22a13 9 0 0 1-26 0z"/>`).join('')}
    <rect class="sign" x="${x - 60}" y="${GY - 144}" width="120" height="26" rx="6"/><text class="signT" x="${x}" y="${GY - 125}">ร้านอาหาร</text>
    <rect class="win lit" x="${x - 76}" y="${GY - 76}" width="70" height="44" rx="4"/><rect class="door" x="${x + 20}" y="${GY - 62}" width="34" height="62" rx="3"/>
    <path class="steam" d="M${x - 52} ${GY - 82}q-5-8 0-14"/><path class="steam st2" d="M${x - 42} ${GY - 82}q-5-8 0-14"/><path class="steam st3" d="M${x - 32} ${GY - 82}q-5-8 0-14"/>
    <g class="rider"><g transform="translate(${x + 150} ${GY + 16})">
      <rect class="scoot" x="-26" y="-22" width="52" height="16" rx="8"/><circle class="wheel" cx="-18" cy="-4" r="8"/><circle class="wheel" cx="18" cy="-4" r="8"/>
      <rect class="box" x="-28" y="-48" width="24" height="24" rx="4"/><rect class="shirt3" x="0" y="-44" width="16" height="24" rx="6"/><circle class="skin" cx="8" cy="-52" r="9"/><path class="flag" d="M-1-56a9 9 0 0 1 18 0z"/>
    </g></g>
    ${pin(x, GY - 176, 3)}</g>`;
  /* 4 โรงเรียน + Wi-Fi */
  const school = x => `<g>
    <path class="roofS" d="M${x - 120} ${GY - 116}h240l-20-26h-200z"/>
    <rect class="wall" x="${x - 112}" y="${GY - 116}" width="224" height="116"/>
    ${[-86, -46, 22, 62].map(d => `<rect class="win" x="${x + d}" y="${GY - 100}" width="28" height="26" rx="3"/><rect class="win" x="${x + d}" y="${GY - 60}" width="28" height="26" rx="3"/>`).join('')}
    <rect class="door" x="${x - 12}" y="${GY - 52}" width="24" height="52" rx="3"/>
    <rect class="pants" x="${x - 1}" y="${GY - 196}" width="3" height="56"/><path class="flag" d="M${x + 2} ${GY - 196}h30l-6 9 6 9h-30z"/>
    <rect class="pants" x="${x + 150}" y="${GY - 120}" width="6" height="120"/><circle class="sign" cx="${x + 153}" cy="${GY - 124}" r="7"/>
    <path class="wifi wv" d="M${x + 139} ${GY - 136}a20 20 0 0 1 28 0"/><path class="wifi wv wv2" d="M${x + 129} ${GY - 146}a34 34 0 0 1 48 0"/><path class="wifi wv wv3" d="M${x + 119} ${GY - 156}a48 48 0 0 1 68 0"/>
    ${person(x + 190, 'shirt2', `<rect class="phone" x="9" y="-64" width="12" height="20" rx="3"/>`)}
    ${pin(x - 60, GY - 168, 4)}</g>`;

  function mount(el, missions, onSpot) {
    const far = Array.from({ length: 22 }, (_, i) => {
      const w = 60 + (i * 37) % 70, h = 50 + (i * 53) % 90, x = i * 84 - 20;
      return `<rect class="${i % 2 ? 'far' : 'far2'}" x="${x}" y="${GY - h}" width="${w}" height="${h}" rx="4"/>`;
    }).join('');
    el.innerHTML = `<svg class="scn cvw" viewBox="0 0 800 300" role="img" aria-label="เมืองจำลอง 4 จุดของภารกิจ">
      <style>${css}</style>
      <rect class="sky" width="800" height="300"/>
      <g class="cam">
        <rect class="sky" x="-400" y="-200" width="${W + 800}" height="700"/>
        <g>${[0, 1, 2, 3, 4].map(i => `<g class="cloud" style="animation-delay:-${i * 8}s"><ellipse cx="${80 + i * 30}" cy="${40 + (i % 3) * 22}" rx="46" ry="16"/><ellipse cx="${108 + i * 30}" cy="${32 + (i % 3) * 22}" rx="28" ry="16"/></g>`).join('')}</g>
        ${far}
        <rect class="grass" x="-400" y="${GY - 2}" width="${W + 800}" height="8"/>
        <rect class="walk" x="-400" y="${GY + 6}" width="${W + 800}" height="10"/>
        <rect class="road" x="-400" y="${GY + 16}" width="${W + 800}" height="44"/>
        <path class="lane" d="M-400 ${GY + 38}h${W + 800}"/>
        <rect class="walk" x="-400" y="${GY + 60}" width="${W + 800}" height="200"/>
        ${[30, 470, 920, 1380, 1790].map(tree).join('')}
        ${house(SPOTS[0])}${bank(SPOTS[1])}${food(SPOTS[2])}${school(SPOTS[3])}
        <g class="car1"><g transform="translate(0 ${GY + 30})"><rect x="0" y="-18" width="70" height="20" rx="8"/><rect class="glass" x="14" y="-30" width="38" height="14" rx="5"/><circle class="wheel" cx="16" cy="3" r="7"/><circle class="wheel" cx="54" cy="3" r="7"/></g></g>
        <g class="carB"><g class="car2" transform="translate(0 ${GY + 50})"><rect x="0" y="-18" width="78" height="20" rx="8"/><rect class="glass" x="20" y="-30" width="38" height="14" rx="5"/><circle class="wheel" cx="18" cy="3" r="7"/><circle class="wheel" cx="60" cy="3" r="7"/></g></g>
      </g>
      <g class="chipG" opacity="0"><rect class="chip" x="16" y="246" width="420" height="38" rx="19"/><text class="chipN" x="36" y="271"></text><text class="chipT" x="118" y="271"></text></g>
      <g class="ttlG" opacity="0"><rect class="ttlBg" x="200" y="18" width="400" height="74" rx="18"/><text class="ttl" x="400" y="54">กิจกรรม ข้อมูลเข้า–ข้อมูลออก</text><text class="sub" x="400" y="80">4 ภารกิจในเมือง · กรอกชื่อแล้วกดเริ่มได้เลย</text></g>
    </svg>`;
    const svg = el.querySelector('svg'), cam = svg.querySelector('.cam'), chip = svg.querySelector('.chipG'), ttl = svg.querySelector('.ttlG');
    const s1 = 1.15, sAll = 800 / (W + 40);
    const at = cx => `translate(${400 - cx * s1}px, ${150 - 138 * s1}px) scale(${s1})`;
    const all = `translate(${20 * sAll}px, ${282 - (GY + 60) * sAll}px) scale(${sAll})`;
    let anims = [], timers = [];
    const stop = () => { anims.forEach(a => a.cancel()); timers.forEach(clearTimeout); anims = []; timers = []; };
    const T = 18000;
    const plan = [[0, 'all'], [.07, 0], [.19, 0], [.25, 1], [.37, 1], [.43, 2], [.55, 2], [.61, 3], [.73, 3], [.82, 'all'], [1, 'all']];
    function start() {
      stop();
      if (reduce) { cam.style.transform = all; ttl.setAttribute('opacity', 1); onSpot && onSpot(-1); return; }
      anims.push(cam.animate(plan.map(([o, k]) => ({ offset: o, transform: k === 'all' ? all : at(SPOTS[k]), easing: 'cubic-bezier(.65,0,.35,1)' })), { duration: T, iterations: Infinity }));
      const cycle = () => {
        timers.forEach(clearTimeout); timers = [];
        const showTtl = on => anims.push(ttl.animate([{ opacity: on ? 0 : 1, transform: on ? 'translateY(-12px)' : 'none' }, { opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(-12px)' }], { duration: 500, fill: 'forwards' }));
        timers.push(setTimeout(() => showTtl(false), 0));
        [[.08, 0], [.26, 1], [.44, 2], [.62, 3]].forEach(([o, i]) => {
          timers.push(setTimeout(() => {
            chip.querySelector('.chipN').textContent = `ภารกิจ ${i + 1}`;
            chip.querySelector('.chipT').textContent = missions[i].name;
            const w = 118 + chip.querySelector('.chipT').getComputedTextLength() + 24; chip.querySelector('.chip').setAttribute('width', w);
            anims.push(chip.animate([{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], { duration: 450, fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' }));
            onSpot && onSpot(i);
          }, o * T));
          timers.push(setTimeout(() => anims.push(chip.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })), (o + .11) * T));
        });
        timers.push(setTimeout(() => { showTtl(true); onSpot && onSpot(-1); }, .83 * T));
        timers.push(setTimeout(cycle, T));
      };
      ttl.setAttribute('opacity', 1); ttl.style.opacity = 0;
      cycle();
    }
    return { start, stop };
  }
  return { mount };
})();
