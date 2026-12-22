// 홈 화면 아이콘(모눈 위의 고양이)을 만든다. 사용법: node tools/icon.js
const png = require('./png.js');
const art = ['k...k', 'kkkkk', 'kgkgk', 'kkpkk', '.kkk.'];
const pal = { k: [31, 54, 74], g: [143, 209, 79], p: [242, 122, 100], '.': [255, 255, 255] };
for (const size of [180, 512]) {
  const px = Buffer.alloc(size * size * 3), s = Math.round(size * 0.148), gap = Math.max(1, Math.round(size / 128)), o = Math.round((size - s * 5) / 2);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = Math.floor((x - o) / s), j = Math.floor((y - o) / s);
    const line = (((x - o) % s) + s) % s < gap || (((y - o) % s) + s) % s < gap;
    const ch = art[j] && art[j][i];
    px.set(line ? [207, 223, 217] : pal[ch] || [238, 244, 241], (y * size + x) * 3);
  }
  png(`${__dirname}/../icon-${size}.png`, size, size, px);
}
