/* ค่าเชื่อมต่อ Firebase ของเว็บนี้ (ค่าเหล่านี้เปิดเผยได้ ไม่ใช่รหัสลับ ความปลอดภัยอยู่ที่ firestore.rules)
   วิธีได้ค่า: Firebase console → Project settings → General → Your apps → เพิ่ม Web app → คัดลอก firebaseConfig มาวางแทน null
   ถ้ายังเป็น null หน้านักเรียนยังเล่นและตรวจคะแนนในเครื่องได้ แต่จะไม่ส่งคะแนนให้ครู */
export const firebaseConfig = {
  apiKey: "AIzaSyBk-GZy-wJfhi8HKMUos8XGqxJ6sFzdFSA",
  authDomain: "activity-inputoutput.firebaseapp.com",
  projectId: "activity-inputoutput",
  storageBucket: "activity-inputoutput.firebasestorage.app",
  messagingSenderId: "578502321053",
  appId: "1:578502321053:web:afe11f1db298567d06c574"
};
/* ตัวอย่าง
export const firebaseConfig = {
  apiKey: '...',
  authDomain: 'xxx.firebaseapp.com',
  projectId: 'xxx',
  appId: '...'
};
*/
