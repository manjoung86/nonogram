// 홈 화면 아이콘(짙은 우표첩 위의 고양이 우표)을 만든다. 사용법: node tools/icon.js
const png = require('./png.js');
const art = ['k...k', 'kkkkk', 'kgkgk', 'kkpkk', '.kkk.'];
const pal = { k: [59, 59, 71], g: [158, 208, 92], p: [232, 158, 168], '.': [251, 238, 217] };
const GROUND = [19, 36, 42], PAPER = [251, 249, 241];
const A = 0.15, B = 0.85, HOLES = 9, R = 0.0235, IN = 0.215, CELL = (1 - IN * 2) / 5; // 화면 크기를 1로 본 자리

function colorAt(x, y) {
  if (x < A || x > B || y < A || y > B) return GROUND;
  const step = (B - A) / HOLES, near = v => A + (Math.floor((v - A) / step) + 0.5) * step;
  for (const e of [A, B]) if (Math.hypot(x - near(x), y - e) < R || Math.hypot(x - e, y - near(y)) < R) return GROUND;
  const row = art[Math.floor((y - IN) / CELL)];
  return (row && pal[row[Math.floor((x - IN) / CELL)]]) || PAPER;
}
for (const size of [180, 512]) {
  const px = Buffer.alloc(size * size * 3), n = 4;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sum = [0, 0, 0];
    for (let k = 0; k < n * n; k++) colorAt((x + (k % n + 0.5) / n) / size, (y + (Math.floor(k / n) + 0.5) / n) / size).forEach((v, i) => { sum[i] += v; });
    px.set(sum.map(v => Math.round(v / n / n)), (y * size + x) * 3);
  }
  png(`${__dirname}/../icon-${size}.png`, size, size, px);
}
