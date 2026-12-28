// 노노그램 숫자 계산, 줄 풀이기, 매일 퍼즐 생성기 (브라우저와 Node 공용)
const Engine = (() => {
  // 퍼즐 자료 → 정답 판. 0은 빈칸, 1 이상은 색 번호(흑백은 1뿐)
  function goalOf(p) {
    const colors = p.kind === 'color' ? Object.keys(p.pal).filter(c => !p.off.includes(c)) : null;
    return p.rows.map(r => [...r].map(ch => {
      if (ch === '.' || p.off.includes(ch)) return 0;
      return colors ? colors.indexOf(ch) + 1 : 1;
    }));
  }

  // 한 줄 → [{n 길이, c 색}]. 같은 색은 한 칸 이상 떨어지고, 다른 색은 붙을 수 있다
  function clueOf(line) {
    const out = [];
    let prev = 0;
    for (const v of line) {
      if (v && v === prev) out[out.length - 1].n++;
      else if (v) out.push({ n: 1, c: v });
      prev = v;
    }
    return out;
  }

  const column = (g, x) => g.map(r => r[x]);
  const cluesOf = goal => ({
    rows: goal.map(clueOf),
    cols: goal[0].map((_, x) => clueOf(column(goal, x))),
  });
  const sameClue = (a, b) => a.length === b.length && a.every((k, i) => k.n === b[i].n && k.c === b[i].c);

  // 줄 풀이: cells는 칸마다 가능한 값의 비트 묶음(비트 0 = 빈칸, 비트 c = 색 c)
  // 숫자에 맞는 모든 배치를 겹쳐 남는 가능성을 돌려준다. 모순이면 null
  // each를 주면 가능한 자리(묶음 번호, 시작 칸)를 하나씩 알려 준다
  function solveLine(clue, cells, each) {
    const N = cells.length, K = clue.length;
    const blank = i => cells[i] & 1;
    const fits = (j, s) => {
      if (s < 0 || s + clue[j].n > N) return false;
      for (let i = s; i < s + clue[j].n; i++) if (!(cells[i] >> clue[j].c & 1)) return false;
      return true;
    };
    const gap = j => clue[j].c === clue[j + 1].c; // j번과 j+1번 묶음 사이에 빈칸이 필요한가
    const pre = Array.from({ length: N + 1 }, () => new Uint8Array(K + 1));
    const suf = Array.from({ length: N + 1 }, () => new Uint8Array(K + 1));
    // 묶음 j가 s에서 시작할 때 왼쪽이, e에서 끝날 때 오른쪽이 성립하는가
    const left = (j, s) => j && gap(j - 1) ? s > 0 && blank(s - 1) && pre[s - 1][j] : pre[s][j];
    const right = (j, e) => j < K - 1 && gap(j) ? e < N && blank(e) && suf[e + 1][j + 1] : suf[e][j + 1];
    pre[0][0] = 1;
    for (let i = 1; i <= N; i++) for (let j = 0; j <= K; j++) {
      if (blank(i - 1) && pre[i - 1][j]) pre[i][j] = 1;
      else if (j && fits(j - 1, i - clue[j - 1].n) && left(j - 1, i - clue[j - 1].n)) pre[i][j] = 1;
    }
    if (!pre[N][K]) return null;
    suf[N][K] = 1;
    for (let i = N - 1; i >= 0; i--) for (let j = K; j >= 0; j--) {
      if (blank(i) && suf[i + 1][j]) suf[i][j] = 1;
      else if (j < K && fits(j, i) && right(j, i + clue[j].n)) suf[i][j] = 1;
    }
    const out = new Array(N).fill(0);
    for (let i = 0; i < N; i++) if (blank(i))
      for (let j = 0; j <= K; j++) if (pre[i][j] && suf[i + 1][j]) { out[i] |= 1; break; }
    for (let j = 0; j < K; j++) for (let s = 0; s + clue[j].n <= N; s++)
      if (fits(j, s) && left(j, s) && right(j, s + clue[j].n)) {
        for (let i = s; i < s + clue[j].n; i++) out[i] |= 1 << clue[j].c;
        if (each) each(j, s);
      }
    return out;
  }

  // 푸는 중인 한 줄(0 빈칸, -1 X, 1 이상 색)에서 다 칠한 숫자를 가려낸다. 정답은 보지 않는다
  // 칠한 덩어리가 어느 숫자인지 하나로 정해지고 길이도 같을 때만 끝난 것으로 친다. 줄이 숫자와 어긋나면 모두 false
  function doneClues(clue, line) {
    const any = clue.reduce((m, k) => m | 1 << k.c, 1), owner = line.map(() => -1);
    solveLine(clue, line.map(v => v > 0 ? 1 << v : v < 0 ? 1 : any), (j, s) => {
      for (let i = s; i < s + clue[j].n; i++) if (line[i] > 0) owner[i] = owner[i] === -1 || owner[i] === j ? j : -2;
    });
    const done = clue.map(() => false);
    for (let a = 0, b; a < line.length; a = b) {
      for (b = a + 1; b < line.length && line[b] === line[a]; b++);
      if (line[a] > 0 && owner[a] >= 0 && clue[owner[a]].n === b - a) done[owner[a]] = true;
    }
    return done;
  }

  // 줄 풀이만 되풀이한다. 끝까지 풀리면 찍기가 필요 없고 답도 하나뿐이다
  // rounds는 전체를 몇 바퀴 훑었는지로, 난이도 순서에 쓴다
  function solve(clues) {
    const H = clues.rows.length, W = clues.cols.length;
    let colors = 0;
    for (const l of clues.rows) for (const k of l) colors = Math.max(colors, k.c);
    const g = Array.from({ length: H }, () => new Array(W).fill((2 << colors) - 1));
    let rounds = 0, changed = true;
    while (changed) {
      changed = false;
      rounds++;
      for (let y = 0; y < H; y++) {
        const r = solveLine(clues.rows[y], g[y]);
        if (!r) return { ok: false, g, rounds };
        for (let x = 0; x < W; x++) if (r[x] !== g[y][x]) { g[y][x] = r[x]; changed = true; }
      }
      for (let x = 0; x < W; x++) {
        const c = solveLine(clues.cols[x], column(g, x));
        if (!c) return { ok: false, g, rounds };
        for (let y = 0; y < H; y++) if (c[y] !== g[y][x]) { g[y][x] = c[y]; changed = true; }
      }
    }
    let open = 0;
    for (const r of g) for (const m of r) if (m & (m - 1)) open++;
    return { ok: open === 0, open, g, rounds };
  }

  // ── 매일 퍼즐 ─────────────────────────────
  // 같은 날짜면 누구에게나 같은 퍼즐이 나온다. 배포 뒤에 바꾸면 지난 퍼즐이 달라진다
  const DAILY = [ // 일요일부터
    { n: 20 }, { n: 10 }, { n: 10, color: 1 }, { n: 15 }, { n: 15 }, { n: 15, color: 1 }, { n: 20 },
  ];
  const DAILY_PAL = [
    ['#d8573f', '#f0a53a', '#fbe9c8', '#fff6e4'], ['#2f6f9f', '#5fb0c9', '#d3ecef', '#eef8f8'],
    ['#5a4a9c', '#c06aa8', '#eedcef', '#f9f1f9'], ['#2f7d5b', '#8fb93e', '#e0efd0', '#f3f9ea'],
    ['#b23a5e', '#f08a7c', '#fbdcd6', '#fff2ef'], ['#28507a', '#e2933f', '#dfe6ee', '#f4f6f9'],
  ];

  function rng(seed) {
    let a = 2166136261;
    for (let i = 0; i < seed.length; i++) a = Math.imul(a ^ seed.charCodeAt(i), 16777619);
    return () => {
      a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // 좌우(때로는 상하까지) 대칭인 부드러운 얼룩을 만들고, 높은 순위부터 칠한다
  function field(n, rand, four, smooth) {
    let f = Array.from({ length: n }, () => Array.from({ length: n }, rand));
    const fold = (x, on) => on ? Math.min(x, n - 1 - x) : x;
    f = f.map((r, y) => r.map((_, x) => f[fold(y, four)][fold(x, true)]));
    for (let k = 0; k < smooth; k++) f = f.map((r, y) => r.map((_, x) => {
      let s = 0, c = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const v = f[y + dy] && f[y + dy][x + dx];
        if (v !== undefined) { const w = dx || dy ? 1 : 2; s += v * w; c += w; }
      }
      return s / c;
    }));
    return f;
  }
  const cut = (f, part) => f.flat().sort((a, b) => b - a)[Math.floor(f.length * f.length * part)];

  function daily(date) { // 'YYYY-MM-DD'
    const [y, m, d] = date.split('-').map(Number);
    const { n, color } = DAILY[new Date(y, m - 1, d).getDay()];
    const rand = rng('moonun-' + date);
    const pal = DAILY_PAL[Math.floor(rand() * DAILY_PAL.length)];
    for (let tries = 1; ; tries++) {
      const four = rand() < 0.5;
      const f = field(n, rand, four, 1), t = field(n, rand, four, 2);
      const lo = cut(f, 0.52 + 0.1 * rand() + Math.min(tries, 400) * 0.0004), hi = cut(t, 0.5);
      const rows = f.map((r, j) => r.map((v, i) => (v > lo ? 'ab' : 'op')[t[j][i] > hi ? 0 : 1]).join(''));
      const p = {
        id: 'd-' + date, name: `${m}월 ${d}일`, kind: color ? 'color' : 'bw',
        pal: { a: pal[0], b: pal[1], o: pal[2], p: pal[3] }, off: 'op', bg: pal[3], rows,
      };
      const clues = cluesOf(goalOf(p));
      if (clues.rows.some(k => !k.length) || clues.cols.some(k => !k.length)) continue;
      const s = solve(clues);
      if (s.ok) return Object.assign(p, { tries, rounds: s.rounds });
    }
  }

  return { goalOf, clueOf, cluesOf, sameClue, column, solveLine, doneClues, solve, daily, rng };
})();
if (typeof module !== 'undefined') module.exports = Engine;
