/* ต่อ Firebase (Firestore + Auth) สำหรับหน้านักเรียนและหน้าครู
   Firestore:
     config/activity      { open: bool }                 ครูเปิด/ปิดกิจกรรม (ไม่มีเอกสาร = เปิด)
     sessions/{id}        { name, cls, no, startedAt }   สร้างตอนกดเริ่ม startedAt เป็นเวลาเซิร์ฟเวอร์
     submissions/{id}     { sessionId, name, cls, no, attempt, place, submittedAt }   1 รายการต่อการส่ง 1 ครั้ง
     teachers/{uid}       {}                             บัญชีครูที่อ่านคะแนนได้ (เพิ่มเองใน console)
   คะแนนและ Late ฝั่งครูคิดใหม่จาก place และเวลาเซิร์ฟเวอร์ ไม่เชื่อค่าที่เบราว์เซอร์นักเรียนคำนวณ */
import { firebaseConfig } from './firebase-config.js';

const V = '13.5.0', CDN = `https://www.gstatic.com/firebasejs/${V}`;
let ready = null;

export const enabled = !!(firebaseConfig && firebaseConfig.projectId);

function load() {
  if (!enabled) return Promise.resolve(null);
  if (!ready) ready = (async () => {
    const [app, fs, auth] = await Promise.all([
      import(`${CDN}/firebase-app.js`), import(`${CDN}/firebase-firestore.js`), import(`${CDN}/firebase-auth.js`)
    ]);
    const a = app.initializeApp(firebaseConfig);
    return { fs, auth, db: fs.getFirestore(a), au: auth.getAuth(a) };
  })();
  return ready;
}

/* ---------- นักเรียน ---------- */
export async function isOpen() {
  const F = await load(); if (!F) return true;
  try { const d = await F.fs.getDoc(F.fs.doc(F.db, 'config', 'activity')); return !d.exists() || d.data().open !== false; }
  catch { return true; } // อ่านไม่ได้ (เน็ตหลุด) ให้เล่นต่อ ตอนส่งจะรู้เอง
}
export async function startSession(who) {
  const F = await load(); if (!F) return null;
  const ref = await F.fs.addDoc(F.fs.collection(F.db, 'sessions'), { name: who.name, cls: who.cls, no: who.no, startedAt: F.fs.serverTimestamp() });
  return ref.id;
}
export async function submit(sessionId, who, attempt, place) {
  const F = await load(); if (!F || !sessionId) return false;
  await F.fs.addDoc(F.fs.collection(F.db, 'submissions'), {
    sessionId, name: who.name, cls: who.cls, no: who.no, attempt, place, submittedAt: F.fs.serverTimestamp()
  });
  return true;
}

/* ---------- ครู ---------- */
export async function onUser(cb) { const F = await load(); if (!F) return cb(null); F.auth.onAuthStateChanged(F.au, cb); }
export async function login(email, pass) {
  const F = await load();
  await F.auth.setPersistence(F.au, F.auth.browserSessionPersistence);
  return F.auth.signInWithEmailAndPassword(F.au, email, pass);
}
export async function logout() { const F = await load(); if (F) await F.auth.signOut(F.au); }
export async function amTeacher(uid) {
  const F = await load();
  try { return (await F.fs.getDoc(F.fs.doc(F.db, 'teachers', uid))).exists(); } catch { return false; }
}
/* ฟังข้อมูลทั้งหมดแบบสด: cb({ sessions:Map, submissions:[], open }) */
export async function watch(cb, onErr) {
  const F = await load();
  const st = { sessions: new Map(), submissions: [], open: true };
  const ts = v => (v && v.toMillis ? v.toMillis() : null);
  const emit = () => cb(st);
  const u1 = F.fs.onSnapshot(F.fs.collection(F.db, 'sessions'), s => {
    s.docChanges().forEach(c => { if (c.type === 'removed') st.sessions.delete(c.doc.id); else { const d = c.doc.data(); st.sessions.set(c.doc.id, { ...d, id: c.doc.id, startedAt: ts(d.startedAt) }); } });
    emit();
  }, onErr);
  const u2 = F.fs.onSnapshot(F.fs.collection(F.db, 'submissions'), s => {
    st.submissions = s.docs.map(d => { const x = d.data(); return { ...x, id: d.id, submittedAt: ts(x.submittedAt) }; });
    emit();
  }, onErr);
  const u3 = F.fs.onSnapshot(F.fs.doc(F.db, 'config', 'activity'), d => { st.open = !d.exists() || d.data().open !== false; emit(); }, onErr);
  return () => { u1(); u2(); u3(); };
}
export async function setOpen(open) { const F = await load(); await F.fs.setDoc(F.fs.doc(F.db, 'config', 'activity'), { open }); }
