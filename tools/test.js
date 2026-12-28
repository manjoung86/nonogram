// 전 퍼즐과 매일 퍼즐이 논리만으로 풀리고 답이 하나인지 검증한다. 사용법: node tools/test.js [스테이지 시작] [끝]
// 스테이지 범위를 주면 그 스테이지만 검증한다(여러 개를 동시에 돌릴 때)
const assert = require('assert');
const E = require('../engine.js');
const { PUZZLES, ALBUMS } = require('../puzzles.js');
const Stages = require('../stages.js');

// 엔진의 풀이기를 쓰지 않는 별도 확인: 줄마다 가능한 배치를 모두 늘어놓고 위에서부터 끼워 답을 센다
function countAnswers(clues, limit = 2) {
  const W = clues.cols.length, H = clues.rows.length;
  const layouts = clue => {
    const out = [];
    (function go(j, line) {
      if (j === clue.length) { out.push([...line, ...new Array(W - line.length).fill(0)]); return; }
      const min = j && clue[j].c === clue[j - 1].c ? 1 : 0;
      for (let gap = j ? min : 0; line.length + gap + clue[j].n <= W; gap++)
        go(j + 1, [...line, ...new Array(gap).fill(0), ...new Array(clue[j].n).fill(clue[j].c)]);
    })(0, []);
    return out;
  };
  const opts = clues.rows.map(layouts), grid = [];
  const fits = (x, done) => {
    const got = E.clueOf(grid.map(r => r[x])), want = clues.cols[x];
    if (done) return E.sameClue(got, want);
    if (got.length > want.length) return false;
    return got.every((k, i) => k.c === want[i].c && (i < got.length - 1 ? k.n === want[i].n : k.n <= want[i].n));
  };
  let found = 0;
  (function down(y) {
    if (found >= limit) return;
    if (y === H) { found++; return; }
    for (const r of opts[y]) {
      grid.push(r);
      let ok = true;
      for (let x = 0; x < W && ok; x++) ok = fits(x, y === H - 1);
      if (ok) down(y + 1);
      grid.pop();
    }
  })(0);
  return found;
}

function check(p) {
  const goal = E.goalOf(p), clues = E.cluesOf(goal), s = E.solve(clues);
  assert(s.ok, `${p.id}: 논리만으로 풀리지 않는다`);
  s.g.forEach((r, y) => r.forEach((m, x) => assert.equal(m, 1 << goal[y][x], `${p.id}: 풀이가 그림과 다르다`)));
  for (const ch of p.rows.join('')) assert(ch === '.' || p.pal[ch], `${p.id}: 색이 없는 글자 ${ch}`);
  return clues;
}

function colorCount(p) {
  const n = Object.keys(p.pal).filter(c => !p.off.includes(c)).length;
  assert(n >= (p.album ? 1 : 2) && n <= 6, `${p.id}: 색 ${n}가지`);
}

// 스테이지 2부터: 장수와 번호, 풀이, 큰 그림 조각의 답이 하나인지 확인
function checkStages(from, to) {
  let slow = 0, answers = 0;
  for (let n = from; n <= to; n++) {
    const t = performance.now(), { puzzles, albums } = Stages.make(n);
    slow = Math.max(slow, performance.now() - t);
    assert.equal(puzzles.length, Stages.SIZE);
    for (const tab in Stages.SIZES) assert.equal(puzzles.filter(p => (p.album ? 'album' : p.kind) === tab).length, Stages.SIZES[tab], `스테이지 ${n}: ${tab} 장수가 다르다`);
    assert.equal(new Set(puzzles.map(p => p.id)).size, Stages.SIZE, `스테이지 ${n}: id가 겹친다`);
    assert.equal(new Set(puzzles.filter(p => !p.album).map(p => p.rows.join())).size, 24, `스테이지 ${n}: 같은 그림이 있다`);
    assert.deepEqual(albums.flatMap(a => a.ids), puzzles.filter(p => p.album).map(p => p.id));
    assert.equal(new Set(albums.map(a => a.name)).size, 3, `스테이지 ${n}: 같은 풍경이 있다`);
    for (const p of puzzles) {
      assert(p.id.startsWith(`s${n}-`));
      const clues = check(p);
      if (p.kind === 'color') { colorCount(p); assert(Stages.clear(p), `${p.id}: 비슷한 색이 있다`); }
      if (p.album) { assert.equal(countAnswers(clues), 1, `${p.id}: 답이 하나가 아니다`); answers++; }
    }
  }
  console.log(`✓ 스테이지 ${from}~${to} (${(to - from + 1) * Stages.SIZE}개, 큰 그림 조각 ${answers}개는 답의 수도 직접 셈, 만드는 데 최대 ${slow.toFixed(0)}ms)`);
}
if (process.argv[2]) { checkStages(+process.argv[2], +process.argv[3]); process.exit(); }

// 줄 풀이기: 모든 배치를 겹친 결과와 같은지 무작위로 비교
for (let t = 0; t < 3000; t++) {
  const n = 1 + t % 8, k = 1 + t % 3;
  const line = Array.from({ length: n }, () => Math.random() < 0.4 ? 0 : 1 + Math.floor(Math.random() * k));
  const clue = E.clueOf(line);
  const cells = line.map(v => Math.random() < 0.3 ? 1 << v : (2 << k) - 1);
  const want = new Array(n).fill(0);
  for (let c = 0; c < (k + 1) ** n; c++) {
    const l = Array.from({ length: n }, (_, i) => Math.floor(c / (k + 1) ** i) % (k + 1));
    if (l.every((v, i) => cells[i] >> v & 1) && E.sameClue(E.clueOf(l), clue)) l.forEach((v, i) => { want[i] |= 1 << v; });
  }
  assert.deepEqual(E.solveLine(clue, cells), want);
}
// 끝난 숫자 가려내기: 가능한 배치를 모두 늘어놓고, 덩어리를 맡는 숫자가 하나뿐인지 직접 세어 비교
for (let t = 0; t < 3000; t++) {
  const n = 2 + t % 8, k = 1 + t % 2;
  const goal = Array.from({ length: n }, () => Math.random() < 0.4 ? 0 : 1 + Math.floor(Math.random() * k)), clue = E.clueOf(goal);
  const line = goal.map(v => Math.random() < 0.4 ? 0 : Math.random() < 0.05 ? 1 : v || -1);
  const owners = line.map(() => new Set());
  for (let c = 0; c < (k + 1) ** n; c++) {
    const l = Array.from({ length: n }, (_, i) => Math.floor(c / (k + 1) ** i) % (k + 1));
    if (!l.every((v, i) => !line[i] || v === Math.max(line[i], 0)) || !E.sameClue(E.clueOf(l), clue)) continue;
    let j = -1;
    l.forEach((v, i) => { if (v && v !== l[i - 1]) j++; if (v) owners[i].add(j); });
  }
  const want = clue.map(() => false);
  line.forEach((v, i) => {
    if (v <= 0 || line[i - 1] === v) return;
    let e = i;
    while (line[e] === v) e++;
    const [j] = owners[i];
    if (owners[i].size === 1 && clue[j].n === e - i) want[j] = true;
  });
  assert.deepEqual(E.doneClues(clue, line), want);
}
const ones = (...ns) => ns.map(n => ({ n, c: 1 })), put = (len, ...runs) => Array.from({ length: len }, (_, i) => runs.some(([a, b]) => i >= a && i < b) ? 1 : 0);
assert.deepEqual(E.doneClues(ones(11, 4), put(20, [2, 13])), [true, false]);
assert.deepEqual(E.doneClues(ones(11, 4), put(20, [2, 14])), [false, false]); // 12칸을 칠했으면 끝난 것이 아니다
assert.deepEqual(E.doneClues(ones(2, 2), put(10, [4, 6])), [false, false]); // 어느 2인지 아직 모른다
assert.equal(E.solveLine([{ n: 3, c: 1 }], [1, 3, 3]), null);
// 답이 둘인 판을 걸러 내는지
const two = { rows: [[{ n: 1, c: 1 }], [{ n: 1, c: 1 }]], cols: [[{ n: 1, c: 1 }], [{ n: 1, c: 1 }]] };
assert.equal(E.solve(two).ok, false);
assert.equal(countAnswers(two), 2);
console.log('✓ 풀이 엔진');

assert.equal(new Set(PUZZLES.map(p => p.id)).size, PUZZLES.length, 'id가 겹친다');
let cross = 0;
for (const p of PUZZLES) {
  const clues = check(p);
  if (p.kind === 'color') colorCount(p);
  if (p.rows.length <= 10) { assert.equal(countAnswers(clues), 1, `${p.id}: 답이 하나가 아니다`); cross++; }
}
for (const a of ALBUMS) assert(a.ids.length === 9 && a.ids.every(id => PUZZLES.some(p => p.id === id)));
console.log(`✓ 퍼즐 ${PUZZLES.length}개 (10×10 이하 ${cross}개는 답의 수도 직접 셈)`);

const d = new Date(2026, 11, 1);
let days = 0, slow = 0;
for (; days < 1100; days++, d.setDate(d.getDate() + 1)) {
  const key = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-');
  const t = performance.now(), p = E.daily(key);
  slow = Math.max(slow, performance.now() - t);
  check(p);
  assert.deepEqual(E.daily(key).rows, p.rows);
}
console.log(`✓ 매일 퍼즐 ${days}일치 (만드는 데 최대 ${slow.toFixed(0)}ms)`);

checkStages(2, 12);
