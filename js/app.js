/* หน้านักเรียน: เริ่ม → 4 ภารกิจ วางกล่อง 12 กล่อง → ส่ง ตรวจทันที → PDF / แก้ช่องที่ผิด / เริ่มใหม่ */
import * as FB from './fb.js';

const A = window.ACT, $ = id => document.getElementById(id);
const KEY = 'act-io-v1', QKEY = 'act-io-queue';
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* โหมดส่วนตัว: เก็บในหน่วยความจำอย่างเดียว */ } },
  del(k) { try { localStorage.removeItem(k); } catch { } }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const say = t => { $('live').textContent = ''; setTimeout(() => { $('live').textContent = t; }, 30); };

let S = null;            // { who, sessionId, startedAt, place:{slot:card}, attempts:[], checked:false }
let cur = 0, sel = null, tick = null;
const shuffled = (() => { const a = A.cards.map(c => c.id); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; })();

document.querySelectorAll('[data-min]').forEach(n => { n.textContent = A.minutes; });
$('tVal').textContent = A.mmss(A.minutes * 60);

/* ---------- ฉาก ---------- */
const stage = SCENE.mount($('stage'));
/* หน้าปกก่อนเริ่ม: แผนภาพ ข้อมูลเข้า → เงื่อนไข → ข้อมูลออก (ช่องเป็น ?) กับไอคอน 4 ภารกิจ
   ไฮไลต์ทีละภารกิจ ไม่แสดงฉากหรือข้อมูลในภารกิจ จะได้ไม่เฉลยก่อนทำ */
const ICON = {
  face: '<circle r="15" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="-5" cy="-3" r="2.6" fill="currentColor"/><circle cx="5" cy="-3" r="2.6" fill="currentColor"/><path d="M-6 6q6 5 12 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M-22-12v-10h10M22-12v-10h-10M-22 12v10h10M22 12v10h-10" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  bank: '<path d="M-20-6h40L0-20z" fill="currentColor"/><path d="M-15-3v16M-5-3v16M5-3v16M15-3v16" stroke="currentColor" stroke-width="4.5"/><rect x="-22" y="15" width="44" height="5" rx="2" fill="currentColor"/>',
  food: '<path d="M-22-2h44a22 18 0 0 1-44 0z" fill="currentColor"/><path d="M-8-8q-4-7 0-13M2-8q-4-7 0-13M12-8q-4-7 0-13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  wifi: '<path d="M-22-4a32 32 0 0 1 44 0M-14 5a20 20 0 0 1 28 0M-6 13a8 8 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cy="19" r="3.5" fill="currentColor"/>'
};
function cover() {
  const xs = [250, 350, 450, 550], BX = [140, 400, 660];
  const box = (i, cls, th, en) => `<g transform="translate(${BX[i]} 196)"><g class="cv-box ${cls}" data-b="${i}">
      <rect class="cv-glow" x="-112" y="-62" width="224" height="124" rx="22"/>
      <rect class="cv-frame" x="-104" y="-54" width="208" height="108" rx="18"/>
      <text class="cv-th" y="-14">${th}</text><text class="cv-en" y="13">${en}</text><text class="cv-q" y="45">?</text></g></g>`;
  const arrow = x => `<g class="cv-arw" transform="translate(${x} 196)"><path d="M-14 0h22"/><path d="M2-8l9 8-9 8"/></g>`;
  $('demo').innerHTML = `<svg class="scn cover" viewBox="0 0 800 300" role="img" aria-label="4 ภารกิจ: ระบุข้อมูลเข้า เงื่อนไข และข้อมูลออก">
    <defs>
      <radialGradient id="cvSpot"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <filter id="cvBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <g class="cv-bg">${Array.from({ length: 14 }, (_, i) => `<circle class="cv-dust" cx="${(i * 131) % 800}" cy="${40 + (i * 67) % 230}" r="${2 + i % 3}" style="--t:${6 + i % 5}s;--dl:-${i * .7}s"/>`).join('')}</g>
    <ellipse class="cv-spot" cx="250" cy="72" rx="70" ry="54" fill="url(#cvSpot)"/>
    ${A.missions.map((m, i) => `<g class="cv-ic" data-k="${m.key}" transform="translate(${xs[i]} 72)"><g class="cv-icb"><circle class="cv-ring" r="36"/><circle class="cv-disc" r="36"/><g class="cv-g">${ICON[m.key] || ''}</g></g></g>`).join('')}
    ${arrow(270)}${arrow(530)}
    ${box(0, 'in', 'ข้อมูลเข้า', 'Input')}${box(1, 'cond', 'เงื่อนไข', 'Condition')}${box(2, 'out', 'ข้อมูลออก', 'Output')}
    <g class="cv-trail"></g>
    <g class="cv-pk" opacity="0"><circle r="16" class="cv-pkg" filter="url(#cvBlur)"/><circle r="11" class="cv-pkc"/><text y="5" class="cv-pkt">?</text></g>
    <g class="cv-burst"></g>
    <rect class="cv-bar cv-bt" x="0" y="0" width="800" height="28"/><rect class="cv-bar cv-bb" x="0" y="272" width="800" height="28"/>
    <text class="cv-chap" x="22" y="20"></text><text class="cv-name" x="778" y="292"></text>
  </svg>`;
}
cover();
/* คัทซีนหน้าปก: ไอคอนภารกิจส่ง “ข้อมูล ?” วิ่งเข้า ข้อมูลเข้า → เงื่อนไข → ข้อมูลออก แล้วเปลี่ยนภารกิจ
   ช่องยังเป็น ? ตลอด ไม่บอกคำตอบ */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let di = 0, dt = null, anims = [];
const CV = sel => document.querySelector('#demo ' + sel);
function cvStop() { clearTimeout(dt); anims.forEach(a => a.cancel()); anims = []; }
function cvAnim(el, kf, o) { if (!el || RM) return null; const a = el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.4,0,.2,1)', ...o }); anims.push(a); return a; }
function cvType(el, txt, delay) {
  if (RM) { el.textContent = txt; return; }
  el.textContent = ''; [...txt].forEach((c, i) => anims.push({ cancel: clearTimeout.bind(null, setTimeout(() => { el.textContent += c; }, delay + i * 35)) }));
}
function cvBurst(x, y, color, delay) {
  const g = CV('.cv-burst'); if (!g || RM) return;
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2, d = 46 + (k % 3) * 10;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('r', k % 2 ? 4 : 6); c.setAttribute('fill', color); c.setAttribute('cx', x); c.setAttribute('cy', y); c.style.opacity = 0; g.append(c);
    cvAnim(c, [{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1)`, opacity: 0 }], { duration: 700, delay, easing: 'cubic-bezier(.1,.7,.3,1)' })
      ?.finished.then(() => c.remove(), () => c.remove());
  }
}
function demoNext() {
  cvStop(); if ($('start').hidden) return;
  const i = di++ % A.missions.length, m = A.missions[i], x0 = [250, 350, 450, 550][i];
  $('demoName').textContent = `· ${m.name}`;
  document.querySelectorAll('#demo .cv-ic').forEach(g => g.classList.toggle('on', g.dataset.k === m.key));
  document.querySelectorAll('#demo .cv-box').forEach(b => b.classList.remove('lit'));
  CV('.cv-burst').innerHTML = ''; CV('.cv-trail').innerHTML = '';
  const chap = CV('.cv-chap'), name = CV('.cv-name');
  chap.textContent = `ภารกิจ ${i + 1}/${A.missions.length}`;
  cvType(name, m.name, 250);
  const spot = CV('.cv-spot');
  if (RM) { spot.setAttribute('cx', x0); dt = setTimeout(demoNext, 3000); return; }
  /* 1. แถบดำเลื่อนเข้า + สปอตไลต์เลื่อนไปที่ไอคอน */
  cvAnim(CV('.cv-bt'), [{ transform: 'translateY(-28px)' }, { transform: 'translateY(0)' }], { duration: 500 });
  cvAnim(CV('.cv-bb'), [{ transform: 'translateY(28px)' }, { transform: 'translateY(0)' }], { duration: 500 });
  cvAnim(chap, [{ opacity: 0, transform: 'translateX(-20px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 200 });
  cvAnim(spot, [{ transform: `translateX(${(+spot.dataset.x || 250) - 250}px)` }, { transform: `translateX(${x0 - 250}px)` }], { duration: 600 });
  spot.dataset.x = x0;
  const ic = document.querySelector(`#demo .cv-ic[data-k="${m.key}"] .cv-icb`);
  cvAnim(ic, [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1.1)' }], { duration: 700, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  cvAnim(document.querySelector(`#demo .cv-ic[data-k="${m.key}"] .cv-ring`), [{ transform: 'scale(1)', opacity: .8 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 900, delay: 400, iterations: 2 });
  /* 2. ข้อมูล “?” หลุดจากไอคอน โค้งลงไปที่ ข้อมูลเข้า → เงื่อนไข → ข้อมูลออก */
  const pk = CV('.cv-pk'), pts = [[x0, 72], [(x0 + 140) / 2, 98], [140, 132], [140, 196], [270, 196], [400, 196], [530, 196], [660, 196]];
  const kf = pts.map(([x, y], k) => ({ transform: `translate(${x}px,${y}px) scale(${k === 0 ? .2 : 1})`, opacity: k === 0 ? 0 : 1 }));
  kf.push({ transform: 'translate(660px,196px) scale(1.8)', opacity: 0 });
  const off = [0, .1, .2, .3, .42, .55, .68, .82, 1];
  kf.forEach((f, k) => f.offset = off[k]);
  cvAnim(pk, kf, { duration: 3200, delay: 900, easing: 'linear' });
  [[0, 1700], [1, 2600], [2, 3500]].forEach(([b, t]) => {
    const el = document.querySelector(`#demo .cv-box[data-b="${b}"]`);
    anims.push({ cancel: clearTimeout.bind(null, setTimeout(() => el.classList.add('lit'), t)) });
    cvAnim(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 600, delay: t, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    cvAnim(el.querySelector('.cv-q'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 500, delay: t + 100 });
  });
  cvAnim(document.querySelector('#demo .cv-box[data-b="1"] .cv-frame'), [{ strokeDashoffset: 0 }, { strokeDashoffset: -64 }], { duration: 900, delay: 2600, easing: 'linear' });
  cvBurst(660, 196, 'var(--out)', 3750);
  /* 3. จบฉาก: แถบดำเลื่อนออก แล้วไปภารกิจถัดไป */
  cvAnim(CV('.cv-bt'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-28px)' }], { duration: 400, delay: 4900 });
  cvAnim(CV('.cv-bb'), [{ transform: 'translateY(0)' }, { transform: 'translateY(28px)' }], { duration: 400, delay: 4900 });
  cvAnim(chap, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 4900 });
  cvAnim(name, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 4900 });
  dt = setTimeout(demoNext, 5400);
}
const demo = { stop: cvStop };

/* ---------- เริ่ม ---------- */
function save() { if (S) store.set(KEY, S); }
function used() { return S.attempts.length ? S.attempts[0].used : (Date.now() - S.startedAt) / 1000; }

$('who').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('fName').value.trim().replace(/\s+/g, ' '), cls = $('fCls').value.trim(), no = $('fNo').value.trim();
  const err = !name || name.length < 3 ? 'กรอกชื่อ-สกุล' : !/^\d{1,2}$/.test(cls) ? 'กรอกห้องเป็นตัวเลข เช่น 1' : !/^\d{1,3}$/.test(no) ? 'กรอกเลขที่เป็นตัวเลข' : '';
  $('whoE').textContent = err; if (err) return;
  $('bStart').disabled = true;
  const who = { name, cls: 'ม.4/' + cls, no };
  let sessionId = null;
  if (FB.enabled) {
    if (!(await FB.isOpen())) { $('bStart').disabled = false; return showClosed(); }
    try { sessionId = await FB.startSession(who); }
    catch (x) { console.warn(x); $('whoE').textContent = 'เชื่อมต่อระบบเก็บคะแนนไม่ได้ ลองกดเริ่มอีกครั้ง'; $('bStart').disabled = false; return; }
  }
  S = { who, sessionId, startedAt: Date.now(), place: {}, attempts: [], checked: false };
  save(); $('bStart').disabled = false; play();
});
$('bResume').onclick = () => { S = store.get(KEY); play(); };

function showClosed() { $('start').hidden = true; $('closed').hidden = false; }
$('bCheck').onclick = async () => { if (await FB.isOpen()) { $('closed').hidden = true; $('start').hidden = false; demoNext(); } };

/* ---------- เล่น ---------- */
function play() {
  $('start').hidden = true; $('work').hidden = false; $('me').hidden = false;
  $('whoT').textContent = `${S.who.name} · ${S.who.cls} เลขที่ ${S.who.no}`;
  document.body.classList.add('playing'); demo.stop();
  cur = Math.max(0, A.missions.findIndex(m => !full(m.key))); if (cur < 0) cur = 0;
  render(); show(cur); startClock();
  if (S.attempts.length) { mark(); $('bShowRes').hidden = false; }
}
const full = mk => A.slots.every(s => S.place[`${mk}-${s.k}`]);
const placed = () => new Set(Object.values(S.place));
const right = mk => A.slots.every(s => S.place[`${mk}-${s.k}`] === `${mk}-${s.k}`);

function render() {
  const inUse = placed();
  $('tabs').innerHTML = A.missions.map((m, i) => {
    const pips = A.slots.map(s => { const k = `${m.key}-${s.k}`, v = S.place[k]; return `<i class="${S.checked && v ? (v === k ? 'ok' : 'no') : v ? 'on' : ''}"></i>`; }).join('');
    return `<button type="button" class="tab" data-i="${i}" aria-current="${i === cur}"><b>ภารกิจ ${i + 1}</b><span>${esc(m.name)}</span><span class="pips">${pips}</span>${S.checked && right(m.key) ? '<span class="star" aria-label="ผ่านภารกิจ">★</span>' : ''}</button>`;
  }).join('');
  const m = A.missions[cur];
  $('slots').innerHTML = A.slots.map(s => {
    const k = `${m.key}-${s.k}`, v = S.place[k], st = S.checked && v ? (v === k ? ' ok' : ' no') : '';
    return `<div class="slot s-${s.k}${v ? ' filled' : ''}${st}" data-slot="${k}" role="button" tabindex="0" aria-label="ช่อง${s.name} ${v ? 'วางแล้ว: ' + esc(A.text[v]) : 'ว่าง'}">
      <div class="sh"><b>${s.name}</b><small>${s.en}</small></div>
      ${v ? `<div class="put">${esc(A.text[v])}</div>${st ? `<span class="mk">${st === ' ok' ? '✓ ถูก' : '✗ ยังไม่ถูก'}</span>` : ''}` : `<span class="sq">${s.ask}?</span>`}
    </div>`;
  }).join('');
  const left = shuffled.filter(id => !inUse.has(id));
  $('cards').innerHTML = left.map(id => `<button type="button" class="cardx${sel === id ? ' sel' : ''}" data-card="${id}">${esc(A.text[id])}</button>`).join('');
  $('left').textContent = left.length ? `เหลือ ${left.length} กล่อง` : 'ครบ 12 กล่อง';
  $('barFill').style.width = `${(A.total - left.length) / A.total * 100}%`;
  const lockedAll = S.checked && Object.keys(S.place).every(k => S.place[k] === k) && Object.keys(S.place).length === A.total;
  $('bSubmit').hidden = S.checked; $('bSubmit').classList.toggle('off', left.length > 0); $('tray').classList.toggle('done', S.checked);
  $('hint').textContent = S.checked ? (lockedAll ? 'ถูกครบทุกช่อง เยี่ยมมาก!' : 'กด “แก้ช่องที่ผิด” ในหน้าผลคะแนน เพื่อแก้แล้วส่งอีกครั้ง') : sel ? 'แตะช่องที่จะวางกล่องนี้' : 'แตะกล่อง แล้วแตะช่องที่จะวาง (หรือลากไปวาง)';
}
function show(i, reveal) {
  cur = i; const m = A.missions[i];
  $('mNo').textContent = `ภารกิจ ${i + 1}/${A.missions.length}`; $('mName').textContent = m.name; $('mSensor').textContent = `อุปกรณ์รับข้อมูล: ${m.sensor}`;
  stage.show(m.key, { reveal: reveal ?? (S.checked && right(m.key)) });
  render();
}

$('tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) show(+b.dataset.i); });
$('cards').addEventListener('click', e => {
  const b = e.target.closest('.cardx'); if (!b || S.checked || dragged) return;
  sel = sel === b.dataset.card ? null : b.dataset.card; render();
});
function slotAct(slot) {
  if (S.checked) return;
  const k = slot.dataset.slot;
  if (sel) { put(k, sel); sel = null; }
  else if (S.place[k]) { delete S.place[k]; save(); render(); }
}
$('slots').addEventListener('click', e => { const s = e.target.closest('.slot'); if (s) slotAct(s); });
$('slots').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.slot')) { e.preventDefault(); slotAct(e.target.closest('.slot')); } });

function put(k, id) {
  for (const [kk, v] of Object.entries(S.place)) if (v === id) delete S.place[kk];
  S.place[k] = id; save(); render();
  const n = document.querySelector(`[data-slot="${k}"]`); if (n) n.classList.add('pop');
  say(`วาง “${A.text[id]}” ในช่อง${A.slots.find(s => k.endsWith('-' + s.k)).name}แล้ว`);
  const m = A.missions[cur];
  if (full(m.key)) {
    const next = A.missions.findIndex((mm, i) => i !== cur && !full(mm.key));
    if (next >= 0) setTimeout(() => show(next), 700);
  }
}

/* ลากด้วยเมาส์หรือนิ้ว */
let drag = null, dragged = false;
$('cards').addEventListener('pointerdown', e => {
  const b = e.target.closest('.cardx'); if (!b || S.checked) return;
  drag = { id: b.dataset.card, x: e.clientX, y: e.clientY, src: b, ghost: null }; dragged = false;
});
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    drag.ghost = drag.src.cloneNode(true); drag.ghost.classList.add('ghost'); document.body.append(drag.ghost); dragged = true;
  }
  drag.ghost.style.left = e.clientX - 40 + 'px'; drag.ghost.style.top = e.clientY - 24 + 'px';
  document.querySelectorAll('.slot').forEach(s => s.classList.remove('target'));
  const t = document.elementFromPoint(e.clientX, e.clientY); const s = t && t.closest('.slot'); if (s) s.classList.add('target');
});
addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag; drag = null;
  if (d.ghost) {
    d.ghost.remove(); document.querySelectorAll('.slot').forEach(s => s.classList.remove('target'));
    const t = document.elementFromPoint(e.clientX, e.clientY); const s = t && t.closest('.slot');
    if (s) { sel = null; put(s.dataset.slot, d.id); }
    setTimeout(() => { dragged = false; }, 0);
  }
});

/* ---------- เวลา ---------- */
function startClock() {
  clearInterval(tick);
  const total = A.minutes * 60, fg = $('ringFg');
  const draw = () => {
    const u = used(), rem = total - u, late = rem < 0;
    $('tVal').textContent = late ? '+' + A.mmss(-rem) : A.mmss(rem);
    $('tLbl').textContent = S.attempts.length ? 'ส่งแล้ว' : late ? 'เกินเวลา (Late)' : 'เวลาที่เหลือ';
    $('clock').classList.toggle('late', late);
    fg.style.strokeDashoffset = 119.4 * (1 - Math.max(0, rem) / total);
    $('bSubmit').textContent = late && !S.attempts.length ? 'ส่งคำตอบ (Late)' : 'ส่งคำตอบ';
    $('bSubmit').classList.toggle('late', late && !S.attempts.length);
  };
  draw(); tick = setInterval(draw, 1000);
}

/* ---------- ส่ง ---------- */
function tell(t, m) {
  return new Promise(res => {
    $('askT').textContent = t; $('askM').textContent = m; $('askNo').hidden = true; const d = $('dAsk'); d.showModal();
    $('askYes').onclick = () => { d.close(); $('askNo').hidden = false; res(); };
  });
}
function ask(t, m) {
  return new Promise(res => {
    $('askT').textContent = t; $('askM').textContent = m; const d = $('dAsk'); d.showModal();
    $('askYes').onclick = () => { d.close(); res(true); }; $('askNo').onclick = () => { d.close(); res(false); };
  });
}
$('bSubmit').onclick = async () => {
  const n = Object.keys(S.place).length;
  if (n < A.total) {
    const miss = A.missions.map((m, i) => ({ m, i })).filter(x => !full(x.m.key));
    await tell('ยังทำไม่ครบ 4 ภารกิจ', `วางแล้ว ${n} จาก ${A.total} กล่อง ต้องวางให้ครบทุกช่องก่อนจึงจะส่งได้ · ยังไม่ครบ: ${miss.map(x => `ภารกิจ ${x.i + 1} ${x.m.name}`).join(', ')}`);
    show(miss[0].i); return;
  }
  const a = { place: { ...S.place }, score: A.grade(S.place), used: S.attempts.length ? S.attempts[0].used : used(), at: Date.now() };
  S.attempts.push(a); S.checked = true; save();
  queue({ sessionId: S.sessionId, who: S.who, attempt: S.attempts.length, place: a.place });
  mark(); result();
};
function mark() {
  render(); show(cur);
  A.missions.forEach((m, i) => { if (right(m.key) && i === cur) stage.show(m.key, { reveal: true }); });
}

/* ส่งคะแนนให้ครู: เก็บคิวไว้ในเครื่อง ถ้าเน็ตหลุดจะส่งซ้ำเองเมื่อกลับมา */
function queue(item) { if (!FB.enabled || !item.sessionId) return; const q = store.get(QKEY) || []; q.push(item); store.set(QKEY, q); flush(); }
let flushing = false;
async function flush() {
  if (flushing || !FB.enabled) return; flushing = true;
  let q = store.get(QKEY) || [];
  while (q.length) {
    try { await FB.submit(q[0].sessionId, q[0].who, q[0].attempt, q[0].place); q.shift(); store.set(QKEY, q); }
    catch (x) { console.warn(x); break; }
  }
  flushing = false; syncNote();
}
function syncNote() {
  if (!$('dRes').open) return;
  const q = store.get(QKEY) || [];
  $('rSync').textContent = !FB.enabled ? 'โหมดฝึก: ยังไม่ได้เชื่อมระบบเก็บคะแนน' : q.length ? 'กำลังส่งคะแนนให้ครู… (ถ้าเน็ตหลุด จะส่งให้เองเมื่อเน็ตกลับมา)' : 'ส่งคะแนนให้ครูแล้ว ✓';
}
addEventListener('online', flush); setInterval(flush, 15000); flush();

function result() {
  const first = S.attempts[0], last = S.attempts[S.attempts.length - 1], lateSec = first.used - A.minutes * 60;
  $('rScore').textContent = last.score;
  $('rStars').innerHTML = A.missions.map(m => { const n = A.slots.filter(s => last.place[`${m.key}-${s.k}`] === `${m.key}-${s.k}`).length; return `<div><span>${esc(m.name)}</span><span class="st3" aria-label="${n} จาก 3">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</span></div>`; }).join('');
  $('rName').textContent = S.who.name; $('rCls').textContent = `${S.who.cls} · ${S.who.no}`;
  $('rTime').textContent = `${A.mmss(first.used)} จาก ${A.minutes} นาที`;
  const late = lateSec > 0; $('rLate').textContent = late ? `Late (เกิน ${A.mmss(lateSec)})` : 'ตรงเวลา'; $('rLate').className = 'st ' + (late ? 'late' : 'on');
  const s1 = A.s1(first.score), a1 = A.a1(lateSec);
  for (const [id, r, pass] of [['rS1', s1, s1.level >= A.rubric.passS1], ['rA1', a1, a1.level >= A.rubric.passA1]]) {
    const n = $(id); n.className = 'lvl ' + (pass ? 'pass' : 'fail'); n.querySelector('b').textContent = r.level; n.querySelector('em').textContent = `${r.label} · ${pass ? 'ผ่าน' : 'ไม่ผ่าน'}`;
  }
  $('rNote').textContent = S.attempts.length > 1 ? `คะแนนที่ครูใช้คือการส่งครั้งแรก ${first.score}/12 · ครั้งนี้เป็นการส่งแก้ครั้งที่ ${S.attempts.length}` : '';
  $('bFix').hidden = last.score === A.total;
  $('dRes').showModal(); syncNote();
  if (last.score === A.total) confetti();
}
$('bShowRes').onclick = result;
$('bClose').onclick = () => { $('dRes').close(); $('bShowRes').hidden = false; };
$('bFix').onclick = () => {
  for (const [k, v] of Object.entries(S.place)) if (k !== v) delete S.place[k];
  S.checked = false; save(); $('dRes').close(); $('bShowRes').hidden = false;
  const i = A.missions.findIndex(m => !full(m.key)); show(i < 0 ? 0 : i, false);
  say('ช่องที่ผิดว่างแล้ว วางใหม่แล้วกดส่งคำตอบอีกครั้ง');
};
$('bAgain').onclick = async () => {
  if (!(await ask('เริ่มใหม่สำหรับคนถัดไป', 'ผลของคนนี้จะหายจากเครื่องนี้ (ครูยังเห็นคะแนนที่ส่งไปแล้ว) ดาวน์โหลด PDF ไว้ก่อนแล้วหรือยัง?'))) return;
  store.del(KEY); location.reload();
};
$('bPdf').onclick = async () => {
  $('bPdf').disabled = true;
  try { await PDF.save({ ...S.who, minutes: A.minutes, attempts: S.attempts }); }
  catch (x) { console.warn(x); alert('สร้าง PDF ไม่สำเร็จ ลองอีกครั้ง'); }
  $('bPdf').disabled = false;
};

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fx = $('fx'), cs = ['#146b78', '#6a3fa8', '#c8580f', '#ffc61a', '#0b4aa8', '#13803a'];
  fx.innerHTML = Array.from({ length: 80 }, () => `<i style="left:${Math.random() * 100}%;background:${cs[Math.random() * cs.length | 0]};animation-delay:${Math.random() * .6}s;--dx:${(Math.random() - .5) * 200}px;--r:${Math.random() * 720}deg"></i>`).join('');
  setTimeout(() => { fx.innerHTML = ''; }, 3600);
}

/* ---------- เปิดหน้า ---------- */
(async () => {
  const old = store.get(KEY);
  if (old && old.who && Date.now() - old.startedAt < 3600e3) {
    $('bResume').hidden = false;
    $('whoM').hidden = false; $('whoM').textContent = `มีงานของ ${old.who.name} (${old.who.cls} เลขที่ ${old.who.no}) ค้างอยู่ในเครื่องนี้`;
  } else store.del(KEY);
  demoNext();
  if (FB.enabled && !(await FB.isOpen()) && !old) showClosed();
})();
