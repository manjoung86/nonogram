// 그림 원본을 퍼즐로 바꾸고 줄 풀이로 검증해 puzzles.js를 쓴다. 안 풀리는 칸은 한 칸씩 고쳐 본다
const fs = require('fs'), path = require('path');
const E = require('../engine.js');
const { single, big } = require('./art.js');

const isOff = (p, ch) => ch === '.' || p.off.includes(ch);
const measure = p => E.solve(E.cluesOf(E.goalOf(p)));

// 막힌 칸 둘레에서 한 칸을 이웃 글자로 바꿔, 남는 칸이 가장 줄어드는 변화를 고른다
function repair(p, log) {
  let s = measure(p);
  for (let step = 0; !s.ok && step < 12; step++) {
    let best = null;
    const H = p.rows.length, W = p.rows[0].length;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!(s.g[y][x] & (s.g[y][x] - 1))) continue;
      const near = new Set([[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => (p.rows[y + b] || '')[x + a] || '.'));
      for (const ch of near) {
        if (ch === p.rows[y][x] || (p.kind === 'bw' && isOff(p, ch) === isOff(p, p.rows[y][x]))) continue;
        const rows = p.rows.slice();
        rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1);
        const t = measure({ ...p, rows });
        const cost = t.open;
        if (!best || cost < best.cost) best = { cost, rows, t, note: `(${x},${y}) ${p.rows[y][x]}→${ch}` };
      }
    }
    if (!best) break;
    p.rows = best.rows; s = best.t; log.push(best.note);
  }
  return s;
}

const usedPal = p => { // 실제로 쓰인 글자만 남긴다
  const used = new Set(p.rows.join(''));
  p.pal = Object.fromEntries(Object.entries(p.pal).filter(([c]) => used.has(c)));
  p.off = [...p.off].filter(c => used.has(c)).join('');
  return p;
};
const list = [];
let bad = 0;
function add(p) {
  const log = [];
  const w = p.rows[0].length;
  if (p.rows.some(r => r.length !== w)) { bad++; console.log('✗ 폭이 다름', p.id, p.rows.map(r => r.length).join()); return; }
  const s = repair(p, log);
  usedPal(p);
  if (!s.ok) bad++;
  console.log(s.ok ? '✓' : '✗', p.id.padEnd(14), `${w}×${p.rows.length}`, '바퀴', s.rounds, log.length ? '고침 ' + log.join(' ') : '', s.ok ? '' : `남은 칸 ${s.open}`);
  p.rounds = s.rounds;
  list.push(p);
}
single.forEach(p => add({ ...p }));
const albums = big.map(b => {
  const ids = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const id = `${b.id}-${j * 3 + i + 1}`;
    add({ id, name: b.name, album: b.id, kind: b.kind, bg: b.bg, pal: b.pal, off: b.off, rows: b.rows.slice(j * 10, j * 10 + 10).map(r => r.slice(i * 10, i * 10 + 10)) });
    ids.push(id);
  }
  return { id: b.id, name: b.name, kind: b.kind, bg: b.bg, ids };
});
if (bad) { console.log(`\n실패 ${bad}개. puzzles.js를 쓰지 않았다`); process.exitCode = 1; }
// 같은 크기 안에서는 쉬운 것부터
const singles = list.filter(p => !p.album).sort((a, b) => a.rows.length - b.rows.length || a.rounds - b.rounds);
const out = '// 퍼즐 자료. tools/build.js가 만든 파일이라 직접 고치지 않는다\n' +
  'const PUZZLES = [\n' + [...singles, ...list.filter(p => p.album)].map(p => '  ' + JSON.stringify(p)).join(',\n') + '\n];\n' +
  'const ALBUMS = ' + JSON.stringify(albums) + ';\n' +
  "if (typeof module !== 'undefined') module.exports = { PUZZLES, ALBUMS };\n";
if (!bad || process.argv[2] === '--force') fs.writeFileSync(path.join(__dirname, '../puzzles.js'), out);
console.log(`\n퍼즐 ${list.length}개`);
