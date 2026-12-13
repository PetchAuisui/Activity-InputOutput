/* หน้าครู: เข้าสู่ระบบ (Firebase Auth) → ดูคะแนนแบบสด เปิด/ปิดกิจกรรม ดาวน์โหลด Excel และ PDF รายคน
   คะแนนคิดใหม่จากกล่องที่นักเรียนวาง (place) ไม่ใช้คะแนนจากเครื่องนักเรียน
   เวลาที่ใช้ = เวลาเซิร์ฟเวอร์ตอนส่งครั้งแรก − เวลาเซิร์ฟเวอร์ตอนกดเริ่ม */
import * as FB from './fb.js';

const A = window.ACT, R = A.rubric, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const msg = (t, k) => { const m = $('msg'); m.hidden = !t; m.textContent = t || ''; m.dataset.k = k || ''; };
let data = null, rows = [], stop = null, seen = new Set(), first = true;

if (!FB.enabled) {
  msg('ยังไม่ได้ตั้งค่า Firebase: ใส่ค่าใน js/firebase-config.js ตามขั้นตอนใน README.md ก่อน', 'err');
} else {
  FB.onUser(async u => {
    if (stop) { stop(); stop = null; }
    if (!u) { $('auth').hidden = false; $('board').hidden = true; return; }
    if (!FB.amTeacher(u)) {
      msg(`บัญชี ${u.email} ไม่ใช่บัญชีครูของกิจกรรมนี้`, 'err');
      await FB.logout(); return;
    }
    msg(''); $('auth').hidden = true; $('board').hidden = false; $('tUser').textContent = u.email;
    stop = await FB.watch(d => { data = d; build(); }, e => msg('อ่านข้อมูลไม่ได้: ' + e.message, 'err'));
  });
}

$('auth').addEventListener('submit', async e => {
  e.preventDefault(); $('authE').textContent = ''; $('bLogin').disabled = true;
  const u = $('inEmail').value.trim();
  // ชื่อผู้ใช้ (เช่น Teacher) → อีเมลของบัญชีใน Firebase Auth: teacher@activity-inputoutput.firebaseapp.com
  const email = u.includes('@') ? u : `${u.toLowerCase()}@activity-inputoutput.firebaseapp.com`;
  try { await FB.login(email, $('inPass').value); }
  catch (x) { $('authE').textContent = /invalid|wrong|not-found|credential/i.test(x.code || '') ? 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' : /too-many/i.test(x.code || '') ? 'ลองผิดหลายครั้ง รอสักครู่แล้วลองใหม่' : 'เข้าสู่ระบบไม่ได้: ' + (x.code || x.message); }
  $('bLogin').disabled = false;
});
$('bOut').onclick = () => FB.logout();
$('bGate').onclick = async () => {
  const open = !data.open;
  if (!confirm(open ? 'เปิดกิจกรรมให้นักเรียนเริ่มทำได้?' : 'ปิดกิจกรรม? นักเรียนจะเริ่มทำใหม่ไม่ได้ (คนที่ทำอยู่ยังส่งได้)')) return;
  try { await FB.setOpen(open); } catch (x) { msg('เปลี่ยนสถานะไม่ได้: ' + x.message, 'err'); }
};

/* ---------- รวมข้อมูล: 1 แถวต่อนักเรียน (ห้อง + เลขที่) ใช้รอบล่าสุดที่ส่งแล้ว ---------- */
function build() {
  const subsBy = new Map();
  for (const s of data.submissions) { if (!subsBy.has(s.sessionId)) subsBy.set(s.sessionId, []); subsBy.get(s.sessionId).push(s); }
  const people = new Map();
  for (const ses of data.sessions.values()) {
    const subs = (subsBy.get(ses.id) || []).filter(x => x.submittedAt).sort((a, b) => a.attempt - b.attempt || a.submittedAt - b.submittedAt);
    const key = `${ses.cls}|${ses.no}`;
    const run = { ses, subs };
    if (subs.length && ses.startedAt) {
      const f = subs[0], used = (f.submittedAt - ses.startedAt) / 1000;
      run.score = A.grade(f.place); run.used = used; run.late = used > A.minutes * 60; run.last = subs[subs.length - 1]; run.lastScore = A.grade(run.last.place);
    }
    if (!people.has(key)) people.set(key, []);
    people.get(key).push(run);
  }
  rows = [...people.values()].map(runs => {
    runs.sort((a, b) => (a.ses.startedAt || 0) - (b.ses.startedAt || 0));
    const done = runs.filter(r => r.subs.length), cur = done[done.length - 1], newest = runs[runs.length - 1];
    if (!cur) return { ses: newest.ses, doing: true, older: [] };
    const s1 = A.s1(cur.score), a1 = A.a1(cur.used - A.minutes * 60);
    return { ...cur, doing: newest !== cur && !newest.subs.length, s1, a1, pS1: s1.level >= R.passS1, pA1: a1.level >= R.passA1, older: done.slice(0, -1) };
  });
  draw();
}

const byNo = (a, b) => a.ses.cls.localeCompare(b.ses.cls, 'th', { numeric: true }) || (+a.ses.no - +b.ses.no);
function draw() {
  const sel = $('fCls'), want = sel.value, classes = [...new Set(rows.map(r => r.ses.cls))].sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));
  sel.innerHTML = '<option value="">ทุกห้อง</option>' + classes.map(c => `<option${c === want ? ' selected' : ''}>${esc(c)}</option>`).join('');
  const q = $('fQ').value.trim();
  const list = rows.filter(r => (!sel.value || r.ses.cls === sel.value) && (!q || r.ses.name.includes(q) || String(r.ses.no) === q)).sort(byNo);
  const done = list.filter(r => r.subs);

  $('gate').dataset.s = data.open ? 'open' : 'closed';
  $('gateT').textContent = data.open ? 'กิจกรรมเปิดอยู่' : 'กิจกรรมปิดอยู่';
  $('gateM').textContent = data.open ? 'นักเรียนเริ่มทำและส่งคำตอบได้' : 'นักเรียนเริ่มทำใหม่ไม่ได้';
  $('bGate').textContent = data.open ? 'ปิดกิจกรรม' : 'เปิดกิจกรรม';

  const n = done.length, avg = n ? (done.reduce((t, r) => t + r.score, 0) / n).toFixed(1) : '–';
  $('figs').innerHTML = [[n, 'ส่งแล้ว (คน)'], [`${avg}`, `คะแนนเฉลี่ย /${A.total}`], [n ? Math.round(done.filter(r => r.pS1).length / n * 100) + '%' : '–', 'ผ่าน S1'], [done.filter(r => r.late).length, 'ส่ง Late (คน)']]
    .map(([b, s]) => `<div class="fig"><b>${b}</b><span>${s}</span></div>`).join('');

  $('wrong').innerHTML = n ? `<h2>ช่องที่ตอบผิดบ่อย (การส่งครั้งแรก)</h2><div class="wgrid">${A.missions.map(m => `<div class="wm"><b>${esc(m.name)}</b>${A.slots.map(s => {
    const k = `${m.key}-${s.k}`, w = done.filter(r => r.subs[0].place[k] !== k).length, pct = Math.round(w / n * 100);
    return `<div><span>${s.name}</span><i class="${pct >= 40 ? 'hi' : ''}">ผิด ${w} คน</i></div>`;
  }).join('')}</div>`).join('')}</div>` : '';

  $('rows').innerHTML = list.map(r => {
    const id = r.subs ? r.subs[0].id : '', fresh = !first && id && !seen.has(id);
    if (r.doing && !r.subs) return `<tr><td>${esc(r.ses.cls)}</td><td class="c">${esc(r.ses.no)}</td><td>${esc(r.ses.name)}</td><td class="doing" colspan="7">กำลังทำ…</td></tr>`;
    const hist = [...r.older.map(o => `รอบก่อน ${o.score}`), r.subs.length > 1 ? `ส่งแก้ได้ ${r.lastScore}` : '', r.doing ? 'กำลังทำรอบใหม่' : ''].filter(Boolean).join(' · ');
    return `<tr class="${fresh ? 'new' : ''}"><td>${esc(r.ses.cls)}</td><td class="c">${esc(r.ses.no)}</td><td>${esc(r.ses.name)}</td>
      <td class="c">${r.score}/${A.total}</td><td class="${r.pS1 ? 'pass' : 'fail'}">${r.s1.level} ${r.s1.label}</td><td class="${r.pA1 ? 'pass' : 'fail'}">${r.a1.level} ${r.a1.label}</td>
      <td class="c">${A.mmss(r.used)}</td><td class="${r.late ? 'fail' : 'pass'}">${r.late ? 'Late' : 'ตรงเวลา'}</td><td class="hist">${esc(hist)}</td>
      <td><button type="button" class="btn btn-ghost btn-sm" data-pdf="${esc(r.ses.id)}">PDF</button></td></tr>`;
  }).join('') || `<tr><td colspan="10" class="doing">ยังไม่มีนักเรียน${sel.value ? 'ในห้องนี้' : ''}</td></tr>`;
  rows.forEach(r => r.subs && seen.add(r.subs[0].id)); first = false;
  $('foot').textContent = `คะแนนใช้การส่งครั้งแรกของรอบล่าสุด · Late = เกิน ${A.minutes} นาที (เวลาเซิร์ฟเวอร์)`;
  $('upd').textContent = 'อัปเดตสด · ' + new Date().toLocaleTimeString('th-TH');
}
$('fCls').onchange = draw; $('fQ').oninput = draw;

$('rows').addEventListener('click', async e => {
  const b = e.target.closest('[data-pdf]'); if (!b) return;
  const r = rows.find(x => x.ses.id === b.dataset.pdf); if (!r) return;
  b.disabled = true;
  try {
    await PDF.save({ name: r.ses.name, cls: r.ses.cls, no: r.ses.no, minutes: A.minutes,
      attempts: r.subs.map(s => ({ place: s.place, score: A.grade(s.place), used: (s.submittedAt - r.ses.startedAt) / 1000, at: s.submittedAt })) });
  } catch (x) { msg('สร้าง PDF ไม่สำเร็จ: ' + x.message, 'err'); }
  b.disabled = false;
});

$('bXlsx').onclick = () => {
  const want = $('fCls').value, list = rows.filter(r => r.subs && (!want || r.ses.cls === want));
  if (!list.length) return msg('ยังไม่มีคะแนนให้ดาวน์โหลด', 'err');
  const groups = new Map();
  for (const r of list) { if (!groups.has(r.ses.cls)) groups.set(r.ses.cls, []); groups.get(r.ses.cls).push(r); }
  const slotHead = A.missions.flatMap((m, i) => A.slots.map(s => `${i + 1}.${s.name}`));
  const head = ['ห้อง', 'เลขที่', 'ชื่อ-สกุล', 'คะแนน', 'ระดับ S1', 'ผ่าน S1', 'ระดับ A1', 'ผ่าน A1', 'เวลาที่ใช้', 'สถานะการส่ง', 'ส่งเมื่อ', 'ส่งแก้ (ครั้ง)', ...slotHead];
  const sheets = [...groups].sort((a, b) => a[0].localeCompare(b[0], 'th', { numeric: true })).map(([c, l]) => {
    l.sort(byNo); const n = l.length, avg = (l.reduce((t, r) => t + r.score, 0) / n).toFixed(1);
    return {
      name: c, title: `คะแนน ${A.short} · ห้อง ${c}`,
      note: `ส่ง ${n} คน · คะแนนเฉลี่ย ${avg}/${A.total} · ผ่าน S1 ${l.filter(r => r.pS1).length} คน · ส่ง Late ${l.filter(r => r.late).length} คน (เกิน ${A.minutes} นาที) · ดาวน์โหลดเมื่อ ${new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}`,
      head,
      rows: l.map(r => [r.ses.cls, +r.ses.no || r.ses.no, r.ses.name, r.score, r.s1.level, r.pS1 ? 'ผ่าน' : 'ไม่ผ่าน', r.a1.level, r.pA1 ? 'ผ่าน' : 'ไม่ผ่าน', A.mmss(r.used), r.late ? 'Late' : 'ตรงเวลา',
        new Date(r.subs[0].submittedAt).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }), r.subs.length - 1,
        ...A.cards.map(cd => r.subs[0].place[cd.id] === cd.id ? 1 : 0)]),
      cols: [9, 7, 28, 8, 8, 9, 8, 9, 10, 12, 16, 10, ...slotHead.map(() => 11)],
      center: [0, 1, 3, 4, 5, 6, 7, 8, 9, 11, ...slotHead.map((_, i) => 12 + i)]
    };
  });
  const url = URL.createObjectURL(window.XLSX.book(sheets)), a = document.createElement('a');
  a.href = url; a.download = `คะแนนกิจกรรม-IO-${(want || 'ทุกห้อง').replace(/[\\/:*?"<>|]/g, '-')}-${new Date().toLocaleDateString('en-CA')}.xlsx`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
};
