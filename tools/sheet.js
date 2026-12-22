// 퍼즐 그림을 한 장의 PNG로 뽑아 눈으로 확인한다. 사용법: node tools/sheet.js 출력.png [걸러낼 말]
const fs = require('fs'), zlib = require('zlib');
const { PUZZLES, ALBUMS } = require('../puzzles.js');
const [, , file, want = ''] = process.argv;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const join = a => { const ps = a.ids.map(id => PUZZLES.find(p => p.id === id));
  return { ...a, pal: Object.assign({}, ...ps.map(p => p.pal)), off: ps.map(p => p.off).join(''), rows: [0, 1, 2].flatMap(j => ps[j * 3].rows.map((_, y) => [0, 1, 2].map(i => ps[j * 3 + i].rows[y]).join(''))) }; };
const items = want === 'album' ? ALBUMS.map(join) : PUZZLES.filter(p => !p.album && (p.kind + p.rows.length).includes(want));
const box = want === 'album' ? 300 : 150, per = want === 'album' ? 1 : 3, W = per * (box * 2 + 30), H = Math.ceil(items.length / per) * (box + 20);
const px = Buffer.alloc(W * H * 3, 255);
const fill = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px.set(c, (j * W + i) * 3); };
items.forEach((p, k) => {
  const n = p.rows.length, s = Math.floor(box / n), ox = (k % per) * (box * 2 + 30) + 8, oy = Math.floor(k / per) * (box + 20) + 10;
  p.rows.forEach((r, y) => [...r].forEach((ch, x) => {
    fill(ox + x * s, oy + y * s, s, s, rgb(p.pal[ch] || p.bg));
    const off = ch === '.' || p.off.includes(ch);
    fill(ox + box + 8 + x * s, oy + y * s, s - 1, s - 1, off ? [235, 240, 238] : p.kind === 'bw' ? [32, 54, 74] : rgb(p.pal[ch]));
  }));
});
const raw = Buffer.concat(Array.from({ length: H }, (_, y) => Buffer.concat([Buffer.from([0]), px.subarray(y * W * 3, (y + 1) * W * 3)])));
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + d.length + 4); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(zlib.crc32(b), 8 + d.length); return o; };
const head = Buffer.alloc(13); head.writeUInt32BE(W); head.writeUInt32BE(H, 4); head.set([8, 2, 0, 0, 0], 8);
fs.writeFileSync(file, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(items.map(p => p.id).join(' '));
