/* ฉากจำลองของแต่ละภารกิจ (SVG + CSS) เล่นเป็นจังหวะ:
   idle → in (เกิดข้อมูลเข้า ตัวเลขบนจอวิ่ง) → ask (ระบบควรทำอะไร?) → out (ระบบทำตามข้อมูลออก)
   ฉากเป็นหน้าจอมือถือ: ปลดล็อกด้วยใบหน้า · โอนเงิน · แอปสั่งอาหาร · Wi-Fi โรงเรียน
   ช่วง out เล่นเฉพาะเมื่อขอ (reveal) เช่น หลังส่งงานแล้วภารกิจนั้นถูกครบ จะได้ไม่เฉลยก่อนตอบ
   window.SCENE.mount(el) -> { show(key, {reveal}), stop() } */
window.SCENE = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const person = (cls, x, y, c = '#1559c7') => `
    <g class="${cls}" transform="translate(${x} ${y})">
      <circle cx="0" cy="-92" r="15" fill="#f2c9a0"/>
      <path d="M-12-104a14 12 0 0 1 24 0z" fill="#2b2b33"/>
      <rect x="-17" y="-75" width="34" height="48" rx="12" fill="${c}"/>
      <rect class="leg l1" x="-13" y="-32" width="11" height="34" rx="5" fill="#26324a"/>
      <rect class="leg l2" x="2" y="-32" width="11" height="34" rx="5" fill="#26324a"/>
    </g>`;

  /* มือถือกลางฉาก: x 300–500 จอ x 314–486 y 34–266 */
  const phone = inner => `
      <rect x="296" y="14" width="208" height="280" rx="30" fill="#1b2232"/>
      <rect x="310" y="30" width="180" height="248" rx="20" fill="#f7f9fc"/>
      <rect x="370" y="36" width="60" height="10" rx="5" fill="#1b2232"/>
      <g class="sc">${inner}</g>`;
  const svg = {
    face: () => `
      <rect width="800" height="300" fill="#e9f1fb"/>
      <circle cx="120" cy="150" r="70" fill="#dbe7f7"/><circle cx="690" cy="110" r="46" fill="#dbe7f7"/>
      ${phone(`
        <rect x="310" y="30" width="180" height="248" rx="20" fill="#20324a" class="lock-bg"/>
        <text x="400" y="86" text-anchor="middle" class="tm">08:15</text>
        <g class="pad"><rect x="388" y="112" width="24" height="20" rx="4" fill="#ffc61a"/><path class="sh" d="M392 112v-7a8 8 0 0 1 16 0v7" stroke="#ffc61a" stroke-width="4" fill="none"/></g>
        <g class="fc"><rect x="350" y="150" width="100" height="100" rx="18" fill="none" stroke="#7fd3ff" stroke-width="3" stroke-dasharray="14 10"/>
          <circle cx="400" cy="192" r="24" fill="#f2c9a0"/><path d="M376 186a24 22 0 0 1 48 0z" fill="#2b2b33"/><circle cx="391" cy="194" r="2.5" fill="#222"/><circle cx="409" cy="194" r="2.5" fill="#222"/><path d="M392 204q8 6 16 0" stroke="#222" stroke-width="2" fill="none"/>
          <rect class="scan" x="352" y="152" width="96" height="4" fill="#7fd3ff"/></g>
        <g class="home"><rect x="310" y="30" width="180" height="248" rx="20" fill="#bfe3f5"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="${330 + (i % 3) * 52}" y="${70 + Math.floor(i / 3) * 56}" width="36" height="36" rx="10" fill="${['#0b4aa8', '#13803a', '#d9480f', '#6a3fa8', '#ffc61a', '#c62828', '#146b78', '#26324a', '#f472b6'][i]}"/>`).join('')}
          <text x="400" y="252" text-anchor="middle" class="ok">ปลดล็อกแล้ว</text></g>`)}`,
    bank: () => `
      <rect width="800" height="300" fill="#eef6ee"/>
      <circle cx="660" cy="80" r="40" fill="#d8ead6"/><text x="660" y="94" text-anchor="middle" class="big">฿</text>
      ${phone(`
        <rect x="310" y="30" width="180" height="48" rx="20" fill="#13803a"/><text x="400" y="66" text-anchor="middle" class="hd">โอนเงิน</text>
        <text x="324" y="104" class="lb">เงินในบัญชี</text><text x="476" y="104" text-anchor="end" class="v">320.00</text>
        <text x="324" y="136" class="lb">ยอดที่จะโอน</text>
        <rect x="322" y="144" width="156" height="40" rx="8" fill="#fff" stroke="#13803a" stroke-width="2"/>
        <text class="num amt" x="466" y="172" text-anchor="end" data-count="0,500,2">0.00</text>
        <rect class="go" x="322" y="200" width="156" height="38" rx="10" fill="#13803a"/><text x="400" y="225" text-anchor="middle" class="hd sm">ยืนยันการโอน</text>
        <g class="msg"><rect x="318" y="116" width="164" height="110" rx="14" fill="#fff" stroke="#c62828" stroke-width="3"/>
          <circle cx="400" cy="146" r="16" fill="#c62828"/><path d="M400 137v11M400 153v1" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
          <text x="400" y="186" text-anchor="middle" class="er">ยอดเงินไม่เพียงพอ</text><text x="400" y="210" text-anchor="middle" class="lb">ไม่ได้โอนเงิน</text></g>`)}`,
    food: () => `
      <rect width="800" height="300" fill="#fbf3e6"/>
      <g class="rider"><rect x="40" y="214" width="96" height="30" rx="12" fill="#13803a"/><circle cx="58" cy="250" r="14" fill="#26324a"/><circle cx="120" cy="250" r="14" fill="#26324a"/><rect x="60" y="176" width="40" height="40" rx="6" fill="#ffc61a"/><circle cx="118" cy="190" r="12" fill="#f2c9a0"/></g>
      ${phone(`
        <rect x="310" y="30" width="180" height="48" rx="20" fill="#d9480f"/><text x="400" y="66" text-anchor="middle" class="hd">ตะกร้าของฉัน</text>
        ${[['ข้าวกะเพรา', '50'], ['ชาไทย', '35'], ['ขนมปัง', '35']].map(([n, v], i) => `<g class="it it${i}"><text x="324" y="${106 + i * 28}" class="lb">${n}</text><text x="476" y="${106 + i * 28}" text-anchor="end" class="v">${v}</text></g>`).join('')}
        <path d="M322 180h156" stroke="#dde3ee" stroke-width="2"/>
        <text x="324" y="204" class="lb">ราคาอาหาร</text><text class="num v2" x="476" y="204" text-anchor="end" data-count="0,120,0">0</text>
        <text x="324" y="230" class="lb">ค่าส่ง</text><text class="fee" x="476" y="230" text-anchor="end">?</text>
        <g class="msg"><rect x="322" y="238" width="156" height="30" rx="8" fill="#13803a"/><text x="400" y="259" text-anchor="middle" class="hd sm">ส่งฟรี! ชำระ 120 บาท</text></g>`)}`,
    wifi: () => `
      <rect width="800" height="300" fill="#f0ecfa"/>
      <g transform="translate(640 120)"><path d="M-46-10a66 66 0 0 1 92 0M-30 8a42 42 0 0 1 60 0M-14 26a18 18 0 0 1 28 0" stroke="#6a3fa8" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="0" cy="44" r="7" fill="#6a3fa8"/></g>
      ${phone(`
        <rect x="310" y="30" width="180" height="48" rx="20" fill="#6a3fa8"/><text x="400" y="66" text-anchor="middle" class="hd">School-WiFi</text>
        <text x="324" y="108" class="lb">รหัสผ่าน</text>
        <g class="pw"><rect x="322" y="116" width="156" height="40" rx="8" fill="#fff" stroke="#c62828" stroke-width="2"/><text x="336" y="143" class="dots">••••••</text></g>
        <text x="400" y="182" text-anchor="middle" class="er tries">ผิดครั้งที่ <tspan class="n">1</tspan> จาก 3</text>
        <rect x="322" y="200" width="156" height="38" rx="10" fill="#6a3fa8"/><text x="400" y="225" text-anchor="middle" class="hd sm">เชื่อมต่อ</text>
        <g class="msg"><rect x="310" y="30" width="180" height="248" rx="20" fill="#26324a" opacity=".94"/>
          <rect x="384" y="104" width="32" height="26" rx="5" fill="#ffc61a"/><path d="M390 104v-9a10 10 0 0 1 20 0v9" stroke="#ffc61a" stroke-width="5" fill="none"/>
          <text x="400" y="168" text-anchor="middle" class="hd">ล็อกการเข้าระบบ</text><text x="400" y="200" text-anchor="middle" class="tm sm">05:00</text></g>`)}`
  };

  function mount(el) {
    let timers = [], key = null;
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const at = (ms, f) => timers.push(setTimeout(f, reduce ? 0 : ms));
    function count(node) {
      const [a, b, dec] = node.dataset.count.split(',').map(Number), fmt = node.dataset.fmt;
      const put = v => {
        const s = v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
        node.textContent = fmt === 'kg' ? `${s} กก.` : fmt === 'baht' ? `ยอดเงิน ${s} บาท` : s;
      };
      if (reduce) return put(b);
      const t0 = performance.now(), dur = 1400;
      const step = t => { const p = Math.min(1, (t - t0) / dur); put(a + (b - a) * (1 - Math.pow(1 - p, 3))); if (p < 1 && node.isConnected) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    function show(k, o = {}) {
      clear(); key = k;
      el.innerHTML = `<svg viewBox="0 0 800 300" class="scn scn-${k}" role="img" aria-label="${(window.ACT.missions.find(m => m.key === k) || {}).name || ''}">
        <defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#d9480f"/></marker></defs>${svg[k]()}</svg>
        <div class="ask" aria-hidden="true">ระบบควรทำอะไรต่อ?</div>`;
      el.dataset.phase = 'idle';
      at(150, () => { el.dataset.phase = 'in'; el.querySelectorAll('[data-count]').forEach(count); });
      const n = el.querySelector('.tries .n'); if (n) { at(900, () => { n.textContent = '2'; }); at(1800, () => { n.textContent = '3'; }); }
      at(2600, () => { el.dataset.phase = o.reveal ? 'out' : 'ask'; const f = el.querySelector('.fee'); if (f && o.reveal) f.textContent = '0'; });
      if (o.loop) at(o.reveal ? 7000 : 6000, () => o.loop());
    }
    return { show, stop: clear, get key() { return key; } };
  }
  return { mount };
})();
