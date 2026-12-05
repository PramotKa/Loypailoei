// GET /api/health → ตรวจว่าเซิร์ฟเวอร์เชื่อมฐานข้อมูลได้ไหม (ใช้ตรวจปัญหาหลัง deploy)
// ไม่แสดงรหัสผ่านหรือ connection string — บอกแค่สถานะและชื่อตัวแปรที่ใช้
import { getStore, dbInfo, isServerless } from '../lib/store.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const info = { ok: false, storage: dbInfo.connected ? 'postgres' : (isServerless ? 'none' : 'file'), dbEnv: dbInfo.envName || null };
  try {
    const store = getStore();
    const [krathongs, lanterns] = await Promise.all([store.list(200, 'krathong'), store.list(200, 'lantern')]);
    return res.status(200).json({ ...info, ok: true, krathongs: krathongs.length, lanterns: lanterns.length });
  } catch (err) {
    console.error(err);
    return res.status(503).json({ ...info, error: err.status ? err.message : `ต่อฐานข้อมูลไม่ได้: ${err.code || err.message}` });
  }
}
