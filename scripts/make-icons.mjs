// يولّد أيقونات PNG بسيطة (خلفية كحلية + حلقة رادار ذهبية) بدون أي مكتبة خارجية.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

function crc32(buf) {
  let c, crc = ~0;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return ~crc >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size) {
  const navy = [15, 23, 42], gold = [197, 154, 63], goldD = [143, 102, 27];
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const cx = size / 2, cy = size / 2;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - cx, y - cy) / size;
      let col = navy;
      if (d > 0.30 && d < 0.37) col = gold;                 // الحلقة الخارجية
      else if (d > 0.20 && d < 0.215) col = goldD;          // حلقة داخلية رفيعة
      else if (d < 0.07) col = gold;                        // النقطة المركزية
      // إبرة الرادار
      const dx = x - cx, dy = y - cy;
      if (dx > 0 && dy < 0 && Math.abs(dx + dy) < size * 0.006 && d < 0.30) col = gold;
      const i = y * (size * 4 + 1) + 1 + x * 4;
      raw[i] = col[0]; raw[i + 1] = col[1]; raw[i + 2] = col[2]; raw[i + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}
writeFileSync('public/icon-192.png', png(192));
writeFileSync('public/icon-512.png', png(512));
writeFileSync('public/apple-touch-icon.png', png(180));
writeFileSync('public/favicon.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0F172A"/><circle cx="32" cy="32" r="21" fill="none" stroke="#C59A3F" stroke-width="4"/><circle cx="32" cy="32" r="12" fill="none" stroke="#8F661B" stroke-width="1.5"/><circle cx="32" cy="32" r="4" fill="#C59A3F"/><path d="M32 32 L47 17" stroke="#C59A3F" stroke-width="2.5" stroke-linecap="round"/></svg>`);
console.log('icons ok');
