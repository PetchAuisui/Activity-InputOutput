/* หน้าปกก่อนเริ่ม: เมืองชีวิตประจำวัน กล้องแพนช้า ๆ ต่อเนื่อง ไม่ตัดฉาก
   ไม่มีสถานที่ ชื่อ หรือของที่โยงกับภารกิจ (จะได้ไม่สปอยว่ามีด่านอะไร)
   ฉากเป็นแถบกว้าง 1600 วาดซ้ำ 2 ชุดแล้วเลื่อนวน จึงต่อกันไม่มีรอย
   มีชั้นระยะ (เมฆ ตึกไกล ถนน รถ) เลื่อนเร็วไม่เท่ากันให้มีมิติ
   สไตล์อยู่ใน <style> ของ SVG เอง   window.COVER.mount(el) -> { start(), stop() } */
window.COVER = (() => {
  const T = 1600, GY = 222;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = `
  .cvw text{font-family:'IBM Plex Sans Thai Looped','Noto Sans Thai',system-ui,sans-serif}
  .sky{fill:#e8f0fb} .sun{fill:#ffe39a}
  .cloud{fill:#fff;opacity:.95}
  .far1{fill:#d5e1f3} .far2{fill:#c8d7ee} .farW{fill:#e4ecf8}
  .grass{fill:#cfe6cf} .walk{fill:#dfe6f1} .curb{fill:#c9d3e3} .road{fill:#3d4863} .lane{stroke:#f4f6fb;stroke-width:3;stroke-dasharray:22 18}
  .wall{fill:#fff;stroke:#c9d3e3;stroke-width:2} .wall2{fill:#f3f6fb;stroke:#c9d3e3;stroke-width:2} .wall3{fill:#fdeee3;stroke:#e9cdb6;stroke-width:2}
  .win{fill:#bcd5f5} .winL{fill:#ffe9a6} .door{fill:#8a6a4f} .door2{fill:#146b78}
  .roofR{fill:#d9573a} .roofT{fill:#146b78} .roofP{fill:#6a3fa8} .roofO{fill:#c8580f}
  .awnA{fill:#6a3fa8} .awnB{fill:#fff}
  .tree{fill:#7cbf7c} .tree2{fill:#62aa6b} .trunk{fill:#8a6a4f}
  .pot{fill:#c8580f} .fl1{fill:#ff8fa3} .fl2{fill:#ffc61a} .fl3{fill:#b48be0}
  .bench{fill:#8a6a4f} .pole{fill:#56627c} .stopS{fill:#0b4aa8} .stopT{fill:#fff;font-size:12px;font-weight:700;text-anchor:middle}
  .lamp{fill:#ffe39a}
  .clock{fill:#fff;stroke:#56627c;stroke-width:3} .hand{stroke:#1b2232;stroke-width:3;stroke-linecap:round}
  .skin{fill:#f2c9a0} .hair{fill:#2b2b33} .s1{fill:#146b78} .s2{fill:#6a3fa8} .s3{fill:#c8580f} .s4{fill:#0b4aa8} .pants{fill:#26324a}
  .bike{fill:none;stroke:#1b2232;stroke-width:3}
  .car1{fill:#ffc61a} .car2{fill:#e86f6f} .bus{fill:#0b4aa8} .glass{fill:#bcd5f5} .wheel{fill:#1b2232}
  .bird{fill:none;stroke:#56627c;stroke-width:2;stroke-linecap:round}
  .dog{fill:#c79a6b}
  .tagI rect{fill:#146b78} .tagO rect{fill:#c8580f} .tagI text,.tagO text{fill:#fff;font-size:13px;font-weight:700;text-anchor:middle}
  .tagI,.tagO{opacity:0}
  .vm{fill:#e86f6f} .vmW{fill:#bcd5f5} .vmS{fill:#1b2232} .can{fill:#ffc61a} .coinV{fill:#ffc61a;stroke:#d9a400;stroke-width:1.5}
  .gl{fill:#cfe6f5;stroke:#9ec3e0;stroke-width:1.5} .sens{fill:#1b2232} .sensL{fill:#ff5a5a}
  .bell{fill:#ffc61a;stroke:#d9a400;stroke-width:1.5} .note{fill:#6a3fa8;font-size:20px;font-weight:700}
  .ring{fill:none;stroke:#ffc61a;stroke-width:2.5}
  ${reduce ? '' : `
  .L-cloud{animation:cvPan 90s linear infinite}
  .L-far{animation:cvPan 60s linear infinite}
  .L-near{animation:cvPan 34s linear infinite}
  .L-carR{animation:cvCarR 16s linear infinite}
  .L-carL{animation:cvCarL 11s linear infinite}
  .walker{animation:cvWalk 18s linear infinite}
  .leg1{animation:cvLeg .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:top center}
  .leg2{animation:cvLeg .5s ease-in-out infinite alternate-reverse;transform-box:fill-box;transform-origin:top center}
  .wheelS{animation:cvSpin .6s linear infinite;transform-box:fill-box;transform-origin:center}
  .rider{animation:cvRide 14s linear infinite}
  .birds{animation:cvBirds 26s linear infinite} .wing{animation:cvFlap .35s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
  .tail{animation:cvTail .3s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:left center}
  .hm{animation:cvSpin 12s linear infinite;transform-box:view-box}
  .winL{animation:cvBlink 5s ease-in-out infinite}
  .vmCoin{animation:cvCoin 5s ease-in-out infinite} .vmCan{animation:cvCan 5s ease-in infinite}
  .vm .tagI,.vmG .tagI{animation:cvTagI 5s ease-out infinite} .vmG .tagO{animation:cvTagO 5s ease-out infinite}
  .shopP{animation:cvShopP 7s ease-in-out infinite} .glL{animation:cvGlL 7s ease-in-out infinite} .glR{animation:cvGlR 7s ease-in-out infinite}
  .shopG .sensL{animation:cvSens 7s infinite} .shopG .tagI{animation:cvTagI2 7s ease-out infinite} .shopG .tagO{animation:cvTagO2 7s ease-out infinite}
  .bellArm{animation:cvArm 6s ease-in-out infinite;transform-box:fill-box;transform-origin:left center}
  .bellG .ring{animation:cvRing 6s ease-out infinite;transform-box:fill-box;transform-origin:center}
  .bellG .note{animation:cvNote 6s ease-out infinite}
  .bellG .tagI{animation:cvTagI3 6s ease-out infinite} .bellG .tagO{animation:cvTagO3 6s ease-out infinite}`}
  @keyframes cvPan{to{transform:translateX(-${T}px)}}
  @keyframes cvCarR{from{transform:translateX(-200px)}to{transform:translateX(1000px)}}
  @keyframes cvCarL{from{transform:translateX(1000px)}to{transform:translateX(-200px)}}
  @keyframes cvWalk{from{transform:translateX(0)}to{transform:translateX(220px)}}
  @keyframes cvRide{from{transform:translateX(-120px)}to{transform:translateX(920px)}}
  @keyframes cvLeg{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
  @keyframes cvSpin{to{transform:rotate(360deg)}}
  @keyframes cvBirds{from{transform:translate(-120px,10px)}50%{transform:translate(420px,-8px)}to{transform:translate(960px,6px)}}
  @keyframes cvFlap{to{transform:scaleY(-.6)}}
  @keyframes cvTail{to{transform:rotate(25deg)}}
  @keyframes cvBlink{50%{fill:#fff3c9}}
  @keyframes cvCoin{0%,8%{transform:translate(-26px,-4px);opacity:0}12%{opacity:1}30%{transform:translate(0,0);opacity:1}34%,100%{transform:translate(0,0);opacity:0}}
  @keyframes cvCan{0%,42%{transform:translateY(-34px);opacity:0}46%{opacity:1}60%{transform:translateY(0);opacity:1}88%{opacity:1}96%,100%{opacity:0;transform:translateY(0)}}
  @keyframes cvTagI{0%,14%{opacity:0;transform:translateY(6px)}20%,40%{opacity:1;transform:none}48%,100%{opacity:0}}
  @keyframes cvTagO{0%,50%{opacity:0;transform:translateY(6px)}58%,84%{opacity:1;transform:none}92%,100%{opacity:0}}
  @keyframes cvShopP{0%{transform:translateX(70px);opacity:1}35%{transform:translateX(18px)}55%{transform:translateX(0);opacity:1}68%,100%{transform:translateX(-6px);opacity:0}}
  @keyframes cvGlL{0%,38%{transform:none}48%,72%{transform:translateX(-15px)}82%,100%{transform:none}}
  @keyframes cvGlR{0%,38%{transform:none}48%,72%{transform:translateX(15px)}82%,100%{transform:none}}
  @keyframes cvSens{0%,24%{fill:#ff5a5a}28%,74%{fill:#36d17a}78%,100%{fill:#ff5a5a}}
  @keyframes cvTagI2{0%,22%{opacity:0;transform:translateY(6px)}28%,46%{opacity:1;transform:none}54%,100%{opacity:0}}
  @keyframes cvTagO2{0%,42%{opacity:0;transform:translateY(6px)}48%,72%{opacity:1;transform:none}80%,100%{opacity:0}}
  @keyframes cvArm{0%,18%{transform:rotate(30deg)}26%,34%{transform:rotate(-8deg)}42%,100%{transform:rotate(30deg)}}
  @keyframes cvRing{0%,28%{opacity:0;transform:scale(.6)}32%{opacity:1}52%,100%{opacity:0;transform:scale(1.8)}}
  @keyframes cvNote{0%,34%{opacity:0;transform:translate(0,0)}40%{opacity:1}78%{opacity:1;transform:translate(10px,-26px)}88%,100%{opacity:0;transform:translate(12px,-30px)}}
  @keyframes cvTagI3{0%,20%{opacity:0;transform:translateY(6px)}26%,46%{opacity:1;transform:none}54%,100%{opacity:0}}
  @keyframes cvTagO3{0%,40%{opacity:0;transform:translateY(6px)}46%,76%{opacity:1;transform:none}84%,100%{opacity:0}}`;

  const person = (x, sh, o = {}) => `<g transform="translate(${x} ${GY + 6})">
    <rect class="pants leg1" x="-8" y="-30" width="7" height="30" rx="3"/><rect class="pants leg2" x="1" y="-30" width="7" height="30" rx="3"/>
    <rect class="${sh}" x="-11" y="-60" width="22" height="34" rx="9"/>
    <circle class="skin" cy="-71" r="10"/><path class="hair" d="M-10-74a10 9 0 0 1 20 0z"/>${o.bag ? '<rect class="s3" x="9" y="-50" width="9" height="13" rx="3"/>' : ''}</g>`;
  const tag = (cls, x, y, t) => `<g class="${cls}"><g transform="translate(${x} ${y})"><rect x="-38" y="-13" width="76" height="22" rx="11"/><text y="3">${t}</text></g></g>`;
  const tree = (x, s = 1, c = 'tree') => `<g transform="translate(${x} ${GY}) scale(${s})"><rect class="trunk" x="-4" y="-36" width="8" height="36"/><circle class="${c}" cy="-52" r="22"/><circle class="${c}" cx="-15" cy="-40" r="15"/><circle class="${c}" cx="15" cy="-40" r="15"/></g>`;
  const wins = (x0, y0, cols, rows, w, h, gx, gy) => Array.from({ length: cols * rows }, (_, k) => {
    const c = k % cols, r = (k / cols) | 0; return `<rect class="${(c + r * 3) % 5 === 1 ? 'win winL' : 'win'}" x="${x0 + c * gx}" y="${y0 + r * gy}" width="${w}" height="${h}" rx="3"/>`;
  }).join('');

  /* ฉากใกล้ 1 ชุด กว้าง 1600 (ไม่มีสถานที่ของภารกิจ) */
  const near = ox => `<g transform="translate(${ox} 0)">
    <!-- บ้านหลังคาแดง -->
    <path class="roofR" d="M40 ${GY - 96}l90-52 90 52z"/><rect class="wall" x="52" y="${GY - 96}" width="156" height="96"/>
    <rect class="win" x="70" y="${GY - 78}" width="40" height="30" rx="4"/><rect class="door" x="140" y="${GY - 54}" width="30" height="54" rx="3"/>
    <g class="bellG">
      <circle class="bell" cx="178" cy="${GY - 34}" r="4"/><circle class="ring" cx="178" cy="${GY - 34}" r="7"/>
      <text class="note" x="150" y="${GY - 62}">♪</text>
      <g transform="translate(204 ${GY + 6})"><rect class="pants" x="-8" y="-30" width="7" height="30" rx="3"/><rect class="pants" x="1" y="-30" width="7" height="30" rx="3"/>
        <rect class="s2" x="-11" y="-60" width="22" height="34" rx="9"/><rect class="s2 bellArm" x="-26" y="-52" width="18" height="6" rx="3"/>
        <circle class="skin" cy="-71" r="10"/><path class="hair" d="M-10-74a10 9 0 0 1 20 0z"/></g>
      ${tag('tagI', 196, GY - 102, 'ข้อมูลเข้า')}${tag('tagO', 128, GY - 112, 'ข้อมูลออก')}
    </g>
    ${tree(240, .9)}
    <!-- อพาร์ตเมนต์ -->
    <rect class="wall2" x="280" y="${GY - 170}" width="150" height="170"/>${wins(296, GY - 156, 4, 5, 22, 18, 34, 28)}<rect class="door2" x="340" y="${GY - 30}" width="30" height="30"/>
    <!-- สวนสาธารณะ -->
    ${tree(470, 1.1, 'tree2')}${tree(540, .8)}
    <rect class="bench" x="560" y="${GY - 20}" width="56" height="6" rx="2"/><rect class="bench" x="564" y="${GY - 14}" width="4" height="14"/><rect class="bench" x="608" y="${GY - 14}" width="4" height="14"/>
    <g transform="translate(650 ${GY})"><circle class="dog" cx="0" cy="-12" r="8"/><rect class="dog" x="0" y="-18" width="22" height="12" rx="6"/><path class="dog tail" d="M22-14l10-6 2 3-10 6z"/><rect class="dog" x="2" y="-8" width="4" height="8"/><rect class="dog" x="16" y="-8" width="4" height="8"/></g>
    
    <!-- ป้ายรถเมล์ -->
    <rect class="pole" x="760" y="${GY - 80}" width="4" height="80"/><rect class="stopS" x="742" y="${GY - 100}" width="40" height="24" rx="6"/><text class="stopT" x="762" y="${GY - 84}">BUS</text>
    <rect class="bench" x="772" y="${GY - 18}" width="40" height="5" rx="2"/>
    <g class="vmG" transform="translate(-136 0)">
      <rect class="vm" x="816" y="${GY - 78}" width="40" height="78" rx="5"/><rect class="vmW" x="821" y="${GY - 72}" width="22" height="34" rx="2"/>
      ${[0, 1, 2].map(i => `<rect class="can" x="${824 + i * 6}" y="${GY - 66 + (i % 2) * 14}" width="4" height="10" rx="1"/>`).join('')}
      <rect class="vmS" x="847" y="${GY - 62}" width="4" height="12" rx="1"/><rect class="vmS" x="822" y="${GY - 20}" width="28" height="10" rx="2"/>
      <g transform="translate(849 ${GY - 56})"><circle class="coinV vmCoin" r="4"/></g>
      <g transform="translate(836 ${GY - 14})"><rect class="can vmCan" x="-4" y="-6" width="8" height="12" rx="2"/></g>
      ${tag('tagI', 836, GY - 98, 'ข้อมูลเข้า')}${tag('tagO', 786, GY - 44, 'ข้อมูลออก')}
    </g>
    <!-- ร้านดอกไม้ -->
    <rect class="wall3" x="840" y="${GY - 110}" width="170" height="110"/>
    ${Array.from({ length: 7 }, (_, i) => `<path class="${i % 2 ? 'awnB' : 'awnA'}" d="M${832 + i * 26.6} ${GY - 110}h26.6v20a13.3 8 0 0 1-26.6 0z"/>`).join('')}
    <rect class="win" x="856" y="${GY - 76}" width="70" height="44" rx="4"/>
    <g class="shopG">
      <rect class="door" x="944" y="${GY - 62}" width="38" height="62" rx="3"/>
      <rect class="gl glL" x="946" y="${GY - 60}" width="17" height="60"/><rect class="gl glR" x="963" y="${GY - 60}" width="17" height="60"/>
      <rect class="sens" x="955" y="${GY - 72}" width="16" height="7" rx="3"/><circle class="sensL" cx="963" cy="${GY - 68.5}" r="2"/>
      <g class="shopP">${person(978, 's4')}</g>
      ${tag('tagI', 963, GY - 120, 'ข้อมูลเข้า')}${tag('tagO', 1000, GY - 84, 'ข้อมูลออก')}
    </g>
    ${[856, 880, 904].map((x, i) => `<rect class="pot" x="${x}" y="${GY - 16}" width="18" height="16" rx="3"/><circle class="fl${i + 1}" cx="${x + 9}" cy="${GY - 22}" r="8"/>`).join('')}
    <!-- ทาวน์เฮาส์ -->
    ${[0, 1, 2].map(i => `<path class="${['roofT', 'roofP', 'roofO'][i]}" d="M${1040 + i * 70} ${GY - 120}h70l-8-18h-54z"/><rect class="wall" x="${1040 + i * 70}" y="${GY - 120}" width="70" height="120"/><rect class="win" x="${1052 + i * 70}" y="${GY - 104}" width="46" height="26" rx="3"/><rect class="door" x="${1060 + i * 70}" y="${GY - 50}" width="28" height="50" rx="3"/>`).join('')}
    ${tree(1280, .85)}
    <!-- หอนาฬิกา -->
    <rect class="wall2" x="1320" y="${GY - 190}" width="70" height="190"/><path class="roofT" d="M1312 ${GY - 190}l43-36 43 36z"/>
    <circle class="clock" cx="1355" cy="${GY - 160}" r="20"/><path class="hand" d="M1355 ${GY - 160}v-12"/><path class="hand hm" style="transform-origin:1355px ${GY - 160}px" d="M1355 ${GY - 160}h10"/>
    <rect class="door2" x="1340" y="${GY - 40}" width="30" height="40" rx="3"/>
    <!-- บ้านหลังคาส้ม -->
    <path class="roofO" d="M1430 ${GY - 90}l70-44 70 44z"/><rect class="wall" x="1440" y="${GY - 90}" width="120" height="90"/><rect class="win" x="1456" y="${GY - 72}" width="34" height="28" rx="4"/><rect class="door" x="1508" y="${GY - 50}" width="28" height="50" rx="3"/>
    <!-- เสาไฟ -->
    ${[268, 620, 1410].map(x => `<rect class="pole" x="${x}" y="${GY - 96}" width="4" height="96"/><rect class="pole" x="${x - 12}" y="${GY - 98}" width="20" height="5" rx="2"/><circle class="lamp" cx="${x - 8}" cy="${GY - 90}" r="4"/>`).join('')}
    <!-- คนเดิน -->
    <g class="walker">${person(1400, 's4')}</g>
    
    <g class="walker" style="animation-delay:-12s">${person(1150, 's2')}</g>
    ${person(790, 's3')}
  </g>`;

  const far = ox => `<g transform="translate(${ox} 0)">${Array.from({ length: 20 }, (_, i) => {
    const w = 60 + (i * 37) % 60, h = 60 + (i * 53) % 90, x = i * 80;
    return `<rect class="${i % 2 ? 'far1' : 'far2'}" x="${x}" y="${GY - h}" width="${w}" height="${h}" rx="4"/>${i % 3 ? '' : `<rect class="farW" x="${x + 10}" y="${GY - h + 12}" width="${w - 20}" height="6" rx="2"/>`}`;
  }).join('')}</g>`;
  const clouds = ox => `<g transform="translate(${ox} 0)">${[[120, 50], [460, 34], [820, 62], [1180, 40], [1460, 56]].map(([x, y]) => `<g class="cloud"><ellipse cx="${x}" cy="${y}" rx="48" ry="15"/><ellipse cx="${x + 26}" cy="${y - 9}" rx="28" ry="15"/></g>`).join('')}</g>`;
  const car = (cls, w) => `<rect class="${cls}" x="0" y="-18" width="${w}" height="20" rx="8"/><rect class="glass" x="${w * .2}" y="-30" width="${w * .52}" height="14" rx="5"/><circle class="wheel" cx="${w * .22}" cy="3" r="7"/><circle class="wheel" cx="${w * .78}" cy="3" r="7"/>`;
  const bus = () => `<rect class="bus" x="0" y="-32" width="140" height="34" rx="9"/>${[0, 1, 2, 3].map(i => `<rect class="glass" x="${12 + i * 31}" y="-26" width="24" height="13" rx="3"/>`).join('')}<circle class="wheel" cx="28" cy="3" r="7"/><circle class="wheel" cx="110" cy="3" r="7"/>`;

  function mount(el) {
    el.innerHTML = `<svg class="scn cvw" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="เมืองยามเช้า มีของรอบตัวที่รับข้อมูลเข้าแล้วให้ผลออกมา เช่น กริ่งหน้าบ้าน ตู้กดน้ำ และประตูอัตโนมัติ">
      <style>${css}</style>
      <rect class="sky" width="800" height="300"/><circle class="sun" cx="680" cy="64" r="30"/>
      <g class="L-cloud">${clouds(0)}${clouds(T)}</g>
      <g class="birds"><path class="bird wing" d="M0 0q6-6 12 0q6-6 12 0"/><path class="bird wing" style="animation-delay:-.15s" d="M30 12q5-5 10 0q5-5 10 0"/></g>
      <g class="L-far">${far(0)}${far(T)}</g>
      <rect class="grass" x="0" y="${GY}" width="800" height="6"/><rect class="walk" x="0" y="${GY + 6}" width="800" height="14"/><rect class="curb" x="0" y="${GY + 20}" width="800" height="4"/>
      <g class="L-near">${near(0)}${near(T)}</g>
      <rect class="road" x="0" y="${GY + 24}" width="800" height="54"/>
      <g class="L-near"><path class="lane" d="M0 ${GY + 51}h${T * 2}"/></g>
      <g class="L-carR"><g transform="translate(0 ${GY + 44})">${car('car1', 72)}</g></g>
      <g class="L-carL" style="animation-delay:-4s"><g transform="translate(0 ${GY + 66})">${bus()}</g></g>
      <g class="L-carR" style="animation-delay:-9s"><g transform="translate(0 ${GY + 44})">${car('car2', 64)}</g></g>
      <g class="rider" style="animation-delay:-3s"><g transform="translate(0 ${GY + 16})">
        <circle class="bike wheelS" cx="-14" cy="0" r="9"/><circle class="bike wheelS" cx="14" cy="0" r="9"/><path class="bike" d="M-14 0l10-16h14l4 16M-4-16l-3-6M10-16l2-8"/>
        <rect class="s1" x="-6" y="-44" width="16" height="22" rx="7"/><circle class="skin" cx="2" cy="-52" r="8"/><path class="hair" d="M-6-55a8 7 0 0 1 16 0z"/></g></g>
      <rect class="walk" x="0" y="${GY + 78}" width="800" height="${300 - GY - 78}"/>
    </svg>`;
    return { start() {}, stop() {} };
  }
  return { mount };
})();
