// Clean geometric house-roof & tax-ledger icon for ca-land-transfer.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + t * dx, cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.038;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      const dLeftRoof = distToSegment(u, v, 0.22, 0.48, 0.5, 0.24) * n;
      const dRightRoof = distToSegment(u, v, 0.5, 0.24, 0.78, 0.48) * n;
      const dBase = distToSegment(u, v, 0.30, 0.74, 0.70, 0.74) * n;
      const dLeftWall = distToSegment(u, v, 0.30, 0.44, 0.30, 0.74) * n;
      const dRightWall = distToSegment(u, v, 0.70, 0.44, 0.70, 0.74) * n;
      const dLed1 = distToSegment(u, v, 0.41, 0.54, 0.59, 0.54) * n;
      const dLed2 = distToSegment(u, v, 0.41, 0.64, 0.55, 0.64) * n;
      const ink = Math.min(dLeftRoof, dRightRoof, dBase, dLeftWall, dRightWall, dLed1, dLed2) < stroke;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
