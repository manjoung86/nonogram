// 스테이지 2부터의 그림을 그려 퍼즐로 만드는 생성기 (브라우저와 Node 공용). 같은 번호면 늘 같은 퍼즐이 나온다
// 배포한 뒤에 그림이나 순서를 바꾸면 풀던 판과 맞지 않게 되므로, 이미 나온 스테이지가 달라지는 수정은 하지 않는다
const Stages = (() => {
  const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js');

  // [기본, 진한, 연한]
  const HUES = {
    red: ['#d8483f', '#9c2f35', '#f9d5cf'], orange: ['#e8823a', '#b4552a', '#fbe0c6'], yellow: ['#efb93a', '#b98424', '#fcefc6'],
    green: ['#4f9d58', '#2f6b45', '#d9eed6'], teal: ['#3c9a9c', '#24666f', '#d2ecea'], blue: ['#3f78b8', '#284f86', '#d5e6f5'],
    purple: ['#7a5cb0', '#4f3b80', '#e6dcf3'], pink: ['#e07a9c', '#ad4a70', '#fadfe8'], brown: ['#8a5a3c', '#5c3a28', '#ecdccb'],
  };
  const DARK = '#353846', WHITE = '#fffaf0', LEAF = '#4f9d58', WOOD = '#8a5a3c', GOLD = '#efb93a';
  const SKY = ['#e4f1f8', '#fdf0de', '#eaf4e4', '#f4ebf6', '#fdeae6', '#e6f3f1'];

  // 0~1 자리로 그리는 도화지. 칸 한가운데가 도형 안에 들면 칠한다
  function paper(w, h = w) {
    const g = Array.from({ length: h }, () => new Array(w).fill('.')), e = 1e-6;
    const d = {
      g, w, h,
      paint(hit, c) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hit((x + 0.5) / w, (y + 0.5) / h, x, y)) g[y][x] = c; },
      rect(x0, y0, x1, y1, c) { // 아무리 가늘어도 한 칸은 남긴다
        const a = Math.round(x0 * w), b = Math.max(a + 1, Math.round(x1 * w)), p = Math.round(y0 * h), q = Math.max(p + 1, Math.round(y1 * h));
        d.paint((u, v, x, y) => x >= a && x < b && y >= p && y < q, c);
      },
      mid(y0, y1, r, c) { d.paint((u, v) => Math.abs(u - 0.5) <= Math.max(r, 0.5 / w) + e && v >= y0 && v <= y1, c); }, // 가운데 기둥
      ell(cx, cy, rx, ry, c, when) { d.paint((u, v) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1 && (!when || when(u, v)), c); },
      poly(pts, c) {
        d.paint((u, v) => {
          let on = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xa, ya] = pts[i], [xb, yb] = pts[j];
            if (ya > v !== yb > v && u < (xb - xa) * (v - ya) / (yb - ya) + xa) on = !on;
          }
          return on;
        }, c);
      },
      line(x1, y1, x2, y2, t, c) {
        const dx = x2 - x1, dy = y2 - y1, r = Math.max(t / 2, 0.55 / w);
        d.paint((u, v) => { const k = Math.max(0, Math.min(1, ((u - x1) * dx + (v - y1) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(u - x1 - k * dx, v - y1 - k * dy) <= r; }, c);
      },
      dot(cx, cy, c, s = 1) { // s칸짜리 네모 점
        const x0 = Math.round(cx * w - s / 2 + (cx > 0.5 ? -e : e)), y0 = Math.round(cy * h - s / 2);
        for (let y = y0; y < y0 + s; y++) for (let x = x0; x < x0 + s; x++) if (g[y] && g[y][x]) g[y][x] = c;
      },
      both(f) { f(x => x); f(x => 1 - x); },
    };
    return d;
  }

  // 그림마다 이름, 색(소문자 o w는 문제에서 빈칸이고 완성하면 드러난다), 그리는 법
  // R: num(범위) pick(고르기) yes(확률) hue(색 묶음)
  const ART = [
    ['꽃', (d, R) => {
      const h = R.hue('red', 'pink', 'purple', 'orange', 'blue'), k = R.pick([5, 6, 8]), r = R.num(0.2, 0.23), p = R.num(0.12, 0.145);
      d.mid(0.5, 1, 0.035, 'g');
      const y = R.num(0.72, 0.82);
      d.both(m => d.ell(m(0.3), y, 0.17, 0.075, 'g'));
      for (let i = 0; i < k; i++) d.ell(0.5 + r * Math.sin(i / k * 2 * Math.PI), 0.35 - r * Math.cos(i / k * 2 * Math.PI), p, p, 'a');
      d.ell(0.5, 0.35, 0.13, 0.13, R.yes(0.5) ? 'y' : 'w');
      return { a: h[0], g: LEAF, y: GOLD, w: '#fdeeb5' };
    }],
    ['선인장', (d, R) => {
      const h = R.hue('orange', 'red', 'blue', 'purple'), top = R.num(0.1, 0.2), l = R.num(0.32, 0.5), r = R.num(0.32, 0.5);
      d.ell(0.5, top + 0.13, 0.14, 0.13, 'g'); d.mid(top + 0.13, 0.8, 0.14, 'g');
      d.rect(0.12, l + 0.1, 0.42, l + 0.2, 'g'); d.rect(0.12, l - 0.08, 0.22, l + 0.2, 'g');
      d.rect(0.58, r + 0.1, 0.88, r + 0.2, 'g'); d.rect(0.78, r - 0.08, 0.88, r + 0.2, 'g');
      if (R.yes(0.6)) d.mid(top - 0.07, top + 0.02, 0.07, 'f');
      for (const y of [0.35, 0.52, 0.66]) d.dot(0.5 + (y === 0.52 ? 0.07 : -0.04), y, 'o');
      d.mid(0.76, 0.84, 0.27, 'p'); d.mid(0.84, 1, 0.2, 'p');
      return { g: LEAF, f: '#e07a9c', o: '#d9eed6', p: h[0] };
    }],
    ['물고기', (d, R) => {
      const h = R.hue('orange', 'blue', 'red', 'teal', 'yellow'), k = R.hue('purple', 'pink', 'green'), ry = R.num(0.23, 0.3);
      d.poly([[0.68, 0.5], [0.98, 0.5 - ry], [0.92, 0.5], [0.98, 0.5 + ry]], 'b');
      d.poly([[0.28, 0.5 - ry * 0.7], [0.62, 0.5 - ry - 0.18], [0.62, 0.5]], 'b');
      if (R.yes(0.6)) d.poly([[0.38, 0.55], [0.6, 0.5 + ry + 0.15], [0.62, 0.55]], 'b');
      d.ell(0.42, 0.5, 0.36, ry, 'a');
      const s = R.pick(['stripe', 'scale', 'plain']);
      if (s === 'stripe') for (const x of [0.42, 0.6]) d.ell(0.42, 0.5, 0.36, ry, 'o', u => Math.abs(u - x) < 0.04);
      if (s === 'scale') for (const [x, y] of [[0.45, 0.4], [0.58, 0.5], [0.45, 0.6]]) d.dot(x, y, 'o', 2);
      d.dot(0.22, 0.43, 'w', d.w > 16 ? 2 : 1);
      return { a: h[0], b: k[0], o: h[2], w: WHITE };
    }],
    ['나비', (d, R) => {
      const h = R.hue('blue', 'purple', 'orange', 'pink', 'teal'), k = R.hue('yellow', 'red', 'green'), ry = R.num(0.2, 0.25);
      d.both(m => {
        d.ell(m(0.27), 0.34, 0.24, ry, 'a'); d.ell(m(0.31), 0.72, 0.19, R.lo, 'b');
        d.line(m(0.48), 0.2, m(0.34), 0.05, 0.05, 'k');
        d.dot(m(0.24), 0.33, 'o', R.two); d.dot(m(0.3), 0.73, 'o', d.w > 16 ? 2 : 1);
      });
      d.mid(0.18, 0.88, 0.045, 'k');
      return { a: h[0], b: k[0], k: DARK, o: h[2] };
    }],
    ['로봇', (d, R) => {
      const h = R.hue('teal', 'blue', 'orange', 'red', 'purple'), k = R.hue('yellow', 'pink', 'green'), w = R.num(0.28, 0.36), t = R.num(0.16, 0.22);
      d.mid(0.02, t, 0.03, 'b'); d.mid(0, 0.1, 0.07, 'b');
      d.mid(t, 0.6, w, 'a');
      d.both(m => { const e = R.lo * 0.5; d.dot(m(0.36), 0.34, 'w', d.w > 16 ? 3 : 2); d.ell(m(0.5 - w - 0.03), 0.38, 0.06, 0.08 + e * 0.2, 'b'); });
      d.mid(0.47, 0.54, w * 0.62, 'o');
      if (R.two > 1) d.dot(0.5, 0.5, 'a', d.w % 2 ? 1 : 2);
      d.mid(0.6, 0.67, 0.1, 'b'); d.mid(0.67, 0.93, w * 0.85, 'a');
      d.both(m => { d.ell(m(0.5 - w - 0.05), 0.78, 0.065, 0.12, 'b'); d.ell(m(0.36), 0.97, 0.1, 0.06, 'b'); });
      d.mid(0.74, 0.84, 0.1, 'o');
      return { a: h[0], b: k[1], w: WHITE, o: h[2] };
    }],
    ['집', (d, R) => {
      const h = R.hue('red', 'blue', 'teal', 'purple', 'brown'), k = R.hue('yellow', 'orange', 'pink'), y = R.num(0.42, 0.5), side = R.yes(0.5);
      d.rect(side ? 0.7 : 0.18, 0.1, side ? 0.82 : 0.3, 0.4, 'c');
      d.poly([[0.5, 0.04], [1.02, y], [-0.02, y]], 'a');
      d.rect(0.12, y, 0.88, 1, 'b');
      d.mid(y + 0.22, 1, 0.09, 'c');
      d.both(m => { d.dot(m(0.27), y + 0.2, 'w', d.w > 16 ? 3 : 2); });
      if (R.yes(0.5)) d.dot(0.5, y - 0.17, 'w', d.w % 2 ? 1 : 2);
      return { a: h[0], b: k[0], c: WOOD, w: '#fdf3c4' };
    }],
    ['로켓', (d, R) => {
      const h = R.hue('blue', 'teal', 'purple', 'green'), k = R.hue('red', 'orange', 'pink'), w = R.num(0.17, 0.21);
      d.both(m => d.poly([[m(0.5 - w * 0.6), 0.5], [m(0.14), 0.72], [m(0.14), 0.86], [m(0.5 - w * 0.6), 0.76]], 'b'));
      d.ell(0.5, 0.42, w, 0.42, 'a', (u, v) => v < 0.8);
      d.ell(0.5, 0.42, w, 0.42, 'b', (u, v) => v < 0.2);
      d.ell(0.5, 0.4, 0.09, 0.09, 'w');
      if (R.yes(0.6)) d.mid(0.6, 0.67, w, 'b');
      d.ell(0.5, 0.82, 0.12, 0.16, 'f', (u, v) => v > 0.8);
      return { a: h[0], b: k[0], w: '#dff0fa', f: GOLD };
    }],
    ['케이크', (d, R) => {
      const h = R.hue('pink', 'brown', 'purple', 'teal'), k = R.hue('red', 'yellow', 'blue'), n = R.pick([1, 2, 3]);
      const top = 0.3;
      for (let i = 0; i < n; i++) { const x = 0.5 + (i - (n - 1) / 2) * 0.18; d.dot(x, 0.21, 'b', d.w > 16 ? 2 : 1); d.dot(x, 0.27, 'b', d.w > 16 ? 2 : 1); d.dot(x, 0.1, 'f', d.w > 16 ? 2 : 1); }
      d.mid(top, 0.58, 0.3, 'a'); d.mid(0.58, 0.93, 0.44, 'a');
      d.paint((u, v, x) => Math.abs(u - 0.5) < 0.3 && v > top + 0.08 && v < top + (x % 4 < 2 ? 0.2 : 0.13), 'o');
      d.mid(0.7, 0.78, 0.44, 'b');
      d.mid(0.93, 1, 0.5, 'k');
      return { a: h[0], b: k[0], f: GOLD, o: h[2], k: DARK };
    }],
    ['찻잔', (d, R) => {
      const h = R.hue('teal', 'blue', 'red', 'green', 'purple'), k = R.hue('orange', 'yellow', 'pink');
      d.ell(0.76, 0.56, 0.2, 0.17, 'a'); d.ell(0.76, 0.56, 0.1, 0.08, '.');
      d.poly([[0.08, 0.36], [0.76, 0.36], [0.68, 0.86], [0.16, 0.86]], 'a');
      d.rect(0.08, 0.36, 0.76, 0.43, 'c');
      if (R.yes(0.5)) d.rect(0.12, 0.58, 0.72, 0.66, 'b'); else d.ell(0.41, 0.63, 0.12, 0.11, 'o');
      d.rect(0.02, 0.9, 0.86, 1, 'b');
      for (const x of R.yes(0.5) ? [0.28, 0.54] : [0.41]) { d.rect(x, 0.04, x + 0.06, 0.16, 's'); d.rect(x + 0.06, 0.14, x + 0.12, 0.28, 's'); }
      return { a: h[0], b: k[0], c: WOOD, o: h[2], s: '#9fb3bd' };
    }],
    ['버섯', (d, R) => {
      const h = R.hue('red', 'purple', 'orange', 'blue', 'brown'), y = R.num(0.5, 0.58), ry = R.num(0.42, 0.5);
      d.mid(y, 0.94, 0.14, 'c'); d.ell(0.5, 0.9, 0.2, 0.09, 'c');
      d.ell(0.5, y, 0.48, ry, 'a', (u, v) => v < y);
      d.both(m => { d.ell(m(0.24), y - 0.14, 0.085, 0.085, 'w'); });
      d.ell(0.5, y - ry * 0.62, 0.11, 0.09, 'w');
      if (R.yes(0.6)) d.mid(y - 0.08, y, 0.06, 'w');
      if (R.yes(0.7)) { d.rect(0.02, 0.86, 0.12, 1, 'g'); d.rect(0.84, 0.8, 0.94, 1, 'g'); }
      d.rect(0, 0.95, 1, 1, 'g');
      return { a: h[0], c: '#cfa77c', w: WHITE, g: LEAF };
    }],
    ['트리', (d, R) => {
      const k = R.hue('red', 'blue', 'purple'), n = R.pick([2, 3]);
      d.mid(0.84, 1, 0.08, 't');
      for (let i = 0; i < n; i++) { const a = 0.1 + i * 0.74 / n * 0.85, b = 0.1 + (i + 1) * 0.76 / n; d.poly([[0.5, a - 0.04], [0.5 + 0.24 + i * 0.44 / n, b], [0.5 - 0.24 - i * 0.44 / n, b]], 'g'); }
      d.mid(0, 0.1, 0.06, 'y');
      for (const [x, y] of [[0.42, 0.34], [0.58, 0.46], [0.36, 0.58], [0.56, 0.7], [0.28, 0.76], [0.74, 0.76]]) if (R.yes(0.8)) d.dot(x, y, 'o', d.w > 16 && R.two > 1 ? 2 : 1);
      return { g: '#3a8450', t: WOOD, y: GOLD, o: k[0] };
    }],
    ['과일나무', (d, R) => {
      const k = R.hue('red', 'orange', 'yellow', 'pink'), y = R.num(0.32, 0.38);
      d.mid(0.5, 0.95, 0.08, 't'); d.line(0.5, 0.7, 0.3, 0.52, 0.06, 't');
      d.both(m => d.ell(m(0.27), y + 0.08, 0.25, 0.2, 'g'));
      d.ell(0.5, y - 0.08, 0.28, 0.25, 'g');
      for (const [x, a] of [[0.24, 0.1], [0.44, -0.12], [0.62, 0.02], [0.78, 0.12], [0.42, 0.12]]) if (R.yes(0.85)) d.dot(x, y + a, 'o', d.w > 16 ? 2 : 1);
      d.rect(0.08, 0.94, 0.92, 1, 'h');
      return { g: LEAF, t: WOOD, o: k[0], h: '#2f6b45' };
    }],
    ['부엉이', (d, R) => {
      const h = R.hue('brown', 'purple', 'teal', 'blue'), b = R.num(0.2, 0.26);
      d.both(m => d.poly([[m(0.16), 0.02], [m(0.46), 0.2], [m(0.16), 0.36]], 'a'));
      d.ell(0.5, 0.5, 0.38, 0.4, 'a');
      d.both(m => { d.ell(m(0.33), 0.35, 0.14, 0.14, 'w'); d.dot(m(0.36), 0.36, 'k', d.w > 16 ? 2 : 1); });
      d.mid(0.42, 0.53, 0.05, 'y');
      d.ell(0.5, 0.72, b, 0.15, 'o');
      d.both(m => { d.ell(m(0.13), 0.6, 0.08, 0.2, 'b'); d.rect(Math.min(m(0.34), m(0.42)), 0.88, Math.max(m(0.34), m(0.42)), 0.93, 'y'); });
      d.rect(0, 0.93, 1, 1, 'b');
      return { a: h[0], b: h[1], w: WHITE, k: DARK, y: GOLD, o: h[2] };
    }],
    ['동물 친구', (d, R) => {
      const kind = R.pick(['곰', '고양이', '토끼', '강아지']), h = R.hue('brown', 'orange', 'pink', 'purple', 'blue'), cy = kind === '토끼' ? 0.66 : 0.56;
      d.both(m => {
        if (kind === '곰') { d.ell(m(0.2), 0.2, 0.15, 0.15, 'a'); d.ell(m(0.2), 0.2, 0.07, 0.07, 'o'); }
        if (kind === '고양이') { d.poly([[m(0.1), 0.03], [m(0.46), 0.26], [m(0.1), 0.5]], 'a'); d.poly([[m(0.17), 0.14], [m(0.3), 0.25], [m(0.17), 0.34]], 'o'); }
        if (kind === '토끼') { d.ell(m(0.33), 0.24, 0.11, 0.25, 'a'); d.ell(m(0.33), 0.24, 0.045, 0.16, 'o'); }
      });
      d.ell(0.5, cy, 0.42, kind === '토끼' ? 0.33 : 0.4, 'a');
      if (kind === '강아지') d.both(m => d.ell(m(0.1), 0.45, 0.11, 0.28, 'b'));
      d.ell(0.5, cy + 0.16, 0.2, 0.13, 'w');
      d.both(m => d.dot(m(0.33), cy - 0.04, 'w', d.w > 16 ? 2 : 1));
      d.mid(cy + 0.07, cy + 0.15, 0.07, 'k');
      return { name: kind, a: h[0], b: h[1], o: '#f4b6b2', w: WHITE, k: DARK };
    }],
    ['아이스크림', (d, R) => {
      const a = R.hue('pink', 'purple', 'red'), b = R.hue('green', 'teal', 'blue'), n = R.pick([2, 3]);
      d.poly([[0.24, 0.56], [0.76, 0.56], [0.5, 1.04]], 'c');
      for (const [x, y] of [[0.42, 0.66], [0.58, 0.66], [0.5, 0.76]]) d.dot(x, y, 'o');
      if (n === 3) { d.ell(0.5, 0.2, 0.17, 0.17, 'e'); d.ell(0.5, 0.32, 0.23, 0.16, 'a'); } else d.ell(0.5, 0.28, 0.22, 0.2, 'a');
      d.ell(0.5, 0.48, 0.3, 0.14, 'b');
      d.mid(0, n === 3 ? 0.07 : 0.1, 0.06, 'r');
      d.dot(0.38, n === 3 ? 0.3 : 0.24, 'w', d.w > 16 ? 2 : 1);
      return { c: '#d79a52', o: '#fbe0c6', a: a[0], b: b[0], e: GOLD, r: '#c8323a', w: WHITE };
    }],
    ['우산', (d, R) => {
      const h = R.hue('red', 'blue', 'purple', 'teal', 'orange'), k = R.hue('yellow', 'pink', 'green'), y = R.num(0.48, 0.54);
      d.mid(0, 0.1, 0.03, 'k');
      d.ell(0.5, y, 0.5, y - 0.07, 'a', (u, v) => v < y);
      d.ell(0.5, y, 0.24, y - 0.07, 'b', (u, v) => v < y);
      if (R.yes(0.5)) d.ell(0.5, y, 0.08, y - 0.07, 'a', (u, v) => v < y);
      for (const x of [0.13, 0.5, 0.87]) d.ell(x, y + 0.01, 0.1, 0.06, '.');
      d.mid(y - 0.05, 0.92, 0.03, 'k'); d.rect(0.52, 0.92, 0.72, 0.99, 'k'); d.rect(0.65, 0.82, 0.72, 0.99, 'k');
      return { a: h[0], b: k[0], k: DARK };
    }],
    ['눈사람', (d, R) => {
      const h = R.hue('red', 'green', 'purple', 'orange'), t = R.num(0.24, 0.28);
      d.ell(0.5, 0.74, 0.34, 0.26, 'a'); d.ell(0.5, 0.36, 0.24, 0.2, 'a');
      d.mid(0.02, 0.17, 0.16, 'k'); d.mid(0.16, 0.22, t, 'k');
      d.both(m => { d.dot(m(0.41), 0.33, 'w'); d.line(m(0.2), 0.68, m(0.04), 0.5, 0.05, 't'); });
      d.mid(0.39, 0.45, 0.05, 'o');
      d.mid(0.51, 0.58, 0.2, 's'); d.rect(0.6, 0.56, 0.69, 0.74, 's');
      d.dot(0.5, 0.72, 'w', d.w % 2 ? 1 : 2); d.dot(0.5, 0.86, 'w', d.w % 2 ? 1 : 2);
      return { a: '#9cc4dd', k: DARK, w: WHITE, t: WOOD, o: '#f6a04d', s: h[0] };
    }],
    ['자동차', (d, R) => {
      const h = R.hue('red', 'blue', 'teal', 'yellow', 'green'), x = R.num(0.2, 0.3), y = R.num(0.2, 0.28);
      d.poly([[x, y], [x + 0.42, y], [x + 0.58, 0.5], [x - 0.12, 0.5]], 'a');
      d.poly([[x + 0.03, y + 0.07], [x + 0.16, y + 0.07], [x + 0.16, 0.44], [x, 0.44]], 'w');
      d.poly([[x + 0.24, y + 0.07], [x + 0.38, y + 0.07], [x + 0.44, 0.44], [x + 0.24, 0.44]], 'w');
      d.rect(0, 0.5, 1, 0.76, 'a'); d.dot(0, 0.5, '.'); d.rect(0.92, 0.55, 1, 0.62, 'y');
      d.rect(0, 0.7, 1, 0.77, 'b');
      for (const c of [0.24, 0.76]) { d.ell(c, 0.79, 0.15, 0.15, 'k'); d.ell(c, 0.79, 0.06, 0.06, 'o'); }
      d.rect(0, 0.95, 1, 1, 'r');
      return { a: h[0], b: h[1], w: '#dff0fa', y: '#fdf3c4', k: DARK, o: '#d8dde0', r: '#8d979b', off: 'y' };
    }],
    ['버스', (d, R) => {
      const h = R.hue('blue', 'green', 'red', 'yellow', 'purple'), k = R.hue('orange', 'pink', 'teal'), y = R.num(0.12, 0.2), n = R.pick([3, 4]);
      d.rect(0.02, y, 0.98, 0.8, 'a');
      for (let i = 0; i < n; i++) { const w = 0.9 / n; d.rect(0.07 + i * w, y + 0.1, 0.07 + i * w + w - 0.07, y + 0.32, 'w'); }
      d.rect(0.02, 0.6, 0.98, 0.67, 'b');
      for (const c of [0.24, 0.76]) { d.ell(c, 0.82, 0.13, 0.13, 'k'); d.ell(c, 0.82, 0.05, 0.05, 'o'); }
      return { a: h[0], b: k[0], w: '#dff0fa', k: DARK, o: '#d8dde0' };
    }],
    ['돛단배', (d, R) => {
      const a = R.hue('red', 'orange', 'pink', 'purple'), b = R.hue('yellow', 'teal', 'green'), x = R.num(0.44, 0.54);
      d.poly([[x - 0.05, 0.1], [x - 0.05, 0.62], [0.06, 0.62]], 'a');
      d.poly([[x + 0.06, 0.2], [x + 0.06, 0.62], [0.92, 0.62]], 'b');
      d.rect(x - 0.03, 0.02, x + 0.04, 0.7, 'm');
      if (R.yes(0.5)) d.rect(x + 0.04, 0.02, x + 0.2, 0.12, 'a');
      d.poly([[0.04, 0.68], [0.96, 0.68], [0.8, 0.88], [0.2, 0.88]], 'm');
      d.paint((u, v, X, Y) => v > 0.88 && (Y === d.h - 1 || X % 4 < 2), 's');
      return { a: a[0], b: b[0], m: WOOD, s: '#3f78b8' };
    }],
    ['열기구', (d, R) => {
      const a = R.hue('red', 'blue', 'purple', 'green'), b = R.hue('yellow', 'orange', 'pink', 'teal'), r = R.num(0.38, 0.44);
      d.both(m => d.line(m(0.3), 0.6, m(0.42), 0.84, 0.04, 'k'));
      d.ell(0.5, 0.36, r, 0.36, 'a'); d.poly([[0.5 - r * 0.8, 0.52], [0.5 + r * 0.8, 0.52], [0.6, 0.76], [0.4, 0.76]], 'a');
      d.ell(0.5, 0.38, r * 0.58, 0.38, 'b'); d.ell(0.5, 0.38, r * 0.22, 0.38, 'a');
      if (R.yes(0.5)) d.paint((u, v, x, y) => d.g[y][x] !== '.' && v > 0.32 && v < 0.4, 'o');
      d.mid(0.76, 0.84, 0.03, '.');
      d.mid(0.84, 1, 0.12, 'c');
      return { a: a[0], b: b[0], k: DARK, c: WOOD, o: WHITE };
    }],
    ['유령', (d, R) => {
      const h = R.hue('purple', 'blue', 'teal', 'pink'), k = R.pick([3, 4]), e = R.num(0.32, 0.4);
      d.ell(0.5, 0.42, 0.38, 0.4, 'a', (u, v) => v < 0.45); d.mid(0.42, 0.95, 0.38, 'a');
      d.paint((u, v) => v > 0.86 && v < 0.96 && Math.abs(((u - 0.12) / 0.76 * k) % 1 - 0.5) > 0.3, '.');
      d.both(m => { d.ell(m(0.36), e, 0.085, 0.11, 'w'); d.dot(m(0.38), e + 0.03, 'k'); d.ell(m(0.06), 0.6, 0.09, 0.07, 'a'); });
      d.ell(0.5, e + 0.24, R.num(0.07, 0.13), 0.06, 'o');
      return { a: h[0], w: WHITE, k: DARK, o: '#f4b6b2' };
    }],
    ['꽃게', (d, R) => {
      const h = R.hue('red', 'orange', 'pink'), y = R.num(0.58, 0.64);
      d.both(m => {
        d.ell(m(0.15), 0.24, 0.15, 0.17, 'a'); d.poly([[m(0.16), 0.02], [m(0.27), 0.02], [m(0.17), 0.24]], '.');
        d.line(m(0.14), 0.36, m(0.24), y, 0.07, 'b');
        d.line(m(0.24), y + 0.08, m(0.03), y + 0.12, 0.05, 'b'); d.line(m(0.26), y + 0.16, m(0.1), 0.96, 0.05, 'b');
        d.rect(Math.min(m(0.37), m(0.43)), 0.3, Math.max(m(0.37), m(0.43)), y - 0.1, 'b'); d.dot(m(0.4), 0.29, 'k', d.w > 16 ? 2 : 1);
      });
      d.ell(0.5, y, 0.32, 0.22, 'a'); d.mid(y + 0.05, y + 0.12, 0.12, 'o');
      return { a: h[0], b: h[1], k: DARK, o: h[2] };
    }],
    ['무당벌레', (d, R) => {
      const h = R.hue('red', 'orange', 'yellow', 'pink'), s = d.w > 16 ? 3 : 2;
      d.both(m => { d.line(m(0.45), 0.12, m(0.3), 0.02, 0.05, 'k'); for (const y of [0.4, 0.62, 0.8]) d.line(m(0.2), y, m(0.02), y + (y > 0.5 ? 0.08 : -0.06), 0.05, 'k'); });
      d.ell(0.5, 0.2, 0.2, 0.13, 'k'); d.ell(0.5, 0.6, 0.37, 0.38, 'a');
      d.mid(0.24, 1, 0.03, 'o');
      const ys = R.pick([[0.42, 0.62, 0.8], [0.45, 0.74], [0.5, 0.78]]);
      d.both(m => ys.forEach((y, i) => d.dot(m(i % 2 ? 0.24 : 0.35), y, 'k', s)));
      return { a: h[0], k: DARK, o: h[2] };
    }],
    ['성', (d, R) => {
      const h = R.hue('blue', 'purple', 'teal', 'brown'), k = R.hue('red', 'orange', 'pink'), t = R.num(0.22, 0.32), roof = R.yes(0.5);
      d.rect(0.1, 0.5, 0.9, 1, 'a'); d.paint((u, v, x) => Math.abs(u - 0.5) < 0.4 && v > 0.43 && v < 0.5 && x % 2 === 0, 'a');
      d.both(m => {
        const a = Math.min(m(0.02), m(0.26)), b = Math.max(m(0.02), m(0.26));
        d.rect(a, t, b, 1, 'b');
        if (roof) d.poly([[m(-0.02), t], [m(0.14), 0.02], [m(0.3), t]], 'c'); else { d.dot(m(0.05), t - 0.03, 'b', 2); d.dot(m(0.23), t - 0.03, 'b', 2); }
        d.dot(m(0.14), t + 0.18, 'w', 2);
      });
      d.ell(0.5, 0.84, 0.13, 0.16, 'k'); d.mid(0.84, 1, 0.13, 'k');
      return { a: h[0], b: h[1], c: k[0], w: '#fdf3c4', k: WOOD, off: 'k' };
    }],
    ['선물', (d, R) => {
      const a = R.hue('blue', 'green', 'purple', 'teal', 'pink'), b = R.hue('red', 'yellow', 'orange'), y = R.num(0.32, 0.38);
      d.both(m => { d.ell(m(0.32), y - 0.13, 0.2, 0.13, 'b'); d.ell(m(0.3), y - 0.13, 0.09, 0.05, '.'); });
      d.mid(y - 0.16, y, 0.07, 'b');
      d.rect(0.04, y, 0.96, y + 0.16, 'a'); d.rect(0.1, y + 0.16, 0.9, 1, 'a');
      d.rect(0.1, y + 0.16, 0.9, y + 0.21, 'o');
      d.mid(y, 1, 0.09, 'b');
      if (R.yes(0.6)) for (const [u, v] of [[0.24, 0.68], [0.76, 0.68], [0.24, 0.86], [0.76, 0.86]]) d.dot(u, v, 'o', d.w > 16 ? 2 : 1);
      return { a: a[0], b: b[0], o: a[2] };
    }],
    ['과일', (d, R) => {
      const kind = R.pick(['사과', '배', '귤', '레몬', '자두']), hue = { 사과: 'red', 배: 'yellow', 귤: 'orange', 레몬: 'yellow', 자두: 'purple' }[kind], h = HUES[hue];
      if (kind === '배') { d.ell(0.5, 0.42, 0.22, 0.24, 'a'); d.ell(0.5, 0.7, 0.36, 0.29, 'a'); }
      else if (kind === '사과') d.both(m => d.ell(m(0.35), 0.6, 0.29, 0.36, 'a'));
      else if (kind === '레몬') { d.ell(0.5, 0.6, 0.42, 0.3, 'a'); d.rect(0, 0.54, 1, 0.66, 'a'); }
      else d.ell(0.5, 0.6, 0.42, 0.38, 'a');
      d.mid(0.06, 0.28, 0.035, 't');
      d.poly([[0.54, 0.2], [0.68, 0.04], [0.94, 0.06], [0.8, 0.24]], 'g');
      d.ell(0.3, 0.56, 0.06, R.num(0.08, 0.13), 'o');
      if (R.yes(0.5)) d.dot(0.32, 0.76, 'o', d.w > 16 ? 2 : 1);
      d.paint((u, v, x, y) => d.g[y][x] === 'a' && u > R.edge, 'b');
      return { name: kind, a: h[0], b: h[1], t: WOOD, g: LEAF, o: h[2] };
    }],
    ['행성', (d, R) => {
      const a = R.hue('orange', 'purple', 'teal', 'pink', 'blue'), b = R.hue('yellow', 'red', 'green'), t = R.pick([-1, 1]) * R.num(0.08, 0.2);
      d.ell(0.5, 0.5, 0.33, 0.33, 'a');
      d.ell(0.5, 0.5, 0.33, 0.33, 'c', (u, v) => v > 0.3 && v < 0.38); d.ell(0.62, 0.68, 0.07, 0.06, 'o');
      d.line(0.03, 0.5 + t, 0.97, 0.5 - t, 0.1, 'b');
      for (const [x, y] of [[0.08, 0.12], [0.9, 0.1], [0.1, 0.9], [0.92, 0.88]]) if (R.yes(0.75)) d.dot(x, y, 'y', d.w > 16 ? 2 : 1);
      return { a: a[0], b: b[0], c: a[1], o: a[2], y: GOLD };
    }],
    ['고래', (d, R) => {
      const h = R.hue('blue', 'teal', 'purple'), y = R.num(0.56, 0.62);
      d.ell(0.4, y, 0.4, 0.26, 'a'); d.poly([[0.55, y - 0.1], [0.86, y - 0.12], [0.86, y - 0.3], [0.96, y - 0.3], [0.96, y], [0.7, y + 0.2]], 'a');
      d.poly([[0.7, y - 0.4], [0.9, y - 0.3], [0.9, y - 0.2], [0.7, y - 0.28]], 'a'); d.rect(0.9, y - 0.36, 1, y - 0.24, 'a');
      d.ell(0.36, y + 0.16, 0.34, 0.13, 'o', (u, v) => v > y + 0.09);
      d.dot(0.2, y - 0.03, 'w', d.w > 16 ? 2 : 1);
      d.rect(0.32, 0.12, 0.39, y - 0.24, 's'); d.rect(0.19, 0.06, 0.32, 0.13, 's'); d.rect(0.39, 0.06, 0.52, 0.13, 's');
      d.paint((u, v, x, Y) => Y === d.h - 1 || (Y === d.h - 2 && x % 5 < 3), 'v');
      return { a: h[0], o: h[2], w: WHITE, s: '#7fc3e0', v: h[1] };
    }],
    ['오리', (d, R) => {
      const h = R.hue('yellow', 'green', 'brown', 'pink'), k = R.num(0.28, 0.34);
      d.poly([[0.62, 0.62], [0.98, 0.4], [0.94, 0.78]], 'a');
      d.ell(0.54, 0.68, 0.38, 0.2, 'a'); d.ell(k, 0.28, 0.2, 0.2, 'a'); d.rect(k - 0.06, 0.4, k + 0.18, 0.66, 'a');
      d.rect(0, 0.28, k - 0.14, 0.38, 'b'); d.dot(k - 0.05, 0.24, 'w', d.w > 16 ? 2 : 1);
      d.ell(0.6, 0.66, 0.17, 0.09, 'c');
      d.rect(0, 0.88, 1, 1, 's');
      return { a: h[0], b: '#e8752a', c: h[1], w: WHITE, s: '#3f78b8' };
    }],
    ['화분', (d, R) => {
      const a = R.hue('red', 'pink', 'purple', 'yellow'), p = R.hue('blue', 'teal', 'orange', 'brown'), n = R.pick([2, 3]);
      const xs = n === 3 ? [0.16, 0.5, 0.84] : [0.26, 0.74];
      for (const x of xs) { const y = x === 0.5 ? 0.18 : R.lo + 0.12; d.line(x, y, 0.5 + (x - 0.5) * 0.3, 0.66, 0.05, 'g'); d.ell(x, y, 0.15, 0.13, 'a'); d.rect(x - 0.03, y - 0.14, x + 0.03, y - 0.06, '.'); }
      d.mid(0.62, 0.7, 0.32, 'p'); d.poly([[0.24, 0.7], [0.76, 0.7], [0.68, 1.01], [0.32, 1.01]], 'p');
      d.mid(0.8, 0.86, 0.3, 'o'); d.paint((u, v, x, y) => d.g[y][x] === 'o' && Math.abs(u - 0.5) > 0.23, '.');
      return { a: a[0], g: LEAF, p: p[0], o: p[2] };
    }],
    ['왕관', (d, R) => {
      const h = R.hue('yellow', 'orange'), k = R.hue('red', 'blue', 'purple', 'green'), y = R.num(0.2, 0.28), s = d.w > 16 ? 2 : 1;
      d.poly([[0.04, 0.8], [0.04, y + 0.06], [0.27, 0.52], [0.5, y - 0.08], [0.73, 0.52], [0.96, y + 0.06], [0.96, 0.8]], 'a');
      d.rect(0.04, 0.8, 0.96, 0.96, 'b');
      d.both(m => { d.ell(m(0.07), y, 0.08, 0.08, 'c'); d.dot(m(0.24), 0.68, 'o', s); d.dot(m(0.24), 0.88, 'o', s); });
      d.ell(0.5, y - 0.12, 0.09, 0.09, 'c'); d.ell(0.5, 0.62, 0.09, 0.09, 'o'); d.dot(0.5, 0.88, 'o', d.w % 2 ? 1 : 2);
      return { a: h[0], b: h[1], c: k[0], o: k[2] };
    }],
    ['알람 시계', (d, R) => {
      const h = R.hue('red', 'teal', 'blue', 'purple', 'green'), hand = R.pick([[0.5, 0.3, 0.68, 0.56], [0.5, 0.3, 0.32, 0.56], [0.66, 0.42, 0.5, 0.56], [0.5, 0.32, 0.62, 0.68]]);
      d.both(m => { d.ell(m(0.22), 0.16, 0.17, 0.13, 'b'); d.line(m(0.26), 0.86, m(0.16), 0.98, 0.07, 'k'); });
      d.mid(0.03, 0.2, 0.04, 'k');
      d.ell(0.5, 0.55, 0.41, 0.4, 'a'); d.ell(0.5, 0.55, 0.29, 0.28, 'w');
      d.line(0.5, 0.55, hand[0], hand[1], 0.05, 'k'); d.line(0.5, 0.55, hand[2], hand[3], 0.05, 'k');
      return { a: h[0], b: GOLD, k: DARK, w: WHITE };
    }],
    ['거북이', (d, R) => {
      const h = R.hue('green', 'teal', 'brown', 'purple'), k = R.hue('yellow', 'orange', 'pink'), y = R.num(0.66, 0.72);
      d.ell(0.13, y - 0.12, 0.13, 0.12, 'b'); d.rect(0.12, y - 0.06, 0.34, y + 0.06, 'b');
      for (const x of [0.28, 0.68]) d.rect(x, y, x + 0.14, 0.95, 'b');
      d.rect(0.86, y - 0.02, 1, y + 0.06, 'b');
      d.ell(0.56, y, 0.36, y - 0.18, 'a', (u, v) => v < y + 0.03);
      d.rect(0.2, y, 0.92, y + 0.08, 'c');
      for (const [u, v] of [[0.4, 0.2], [0.56, 0.32], [0.72, 0.2], [0.56, 0.14]]) d.dot(u, y - v, 'o', d.w > 16 ? 3 : 2);
      d.dot(0.09, y - 0.14, 'w');
      return { a: h[0], b: k[0], c: h[1], o: h[2], w: DARK, off: 'w' };
    }],
    ['펭귄', (d, R) => {
      const h = R.hue('blue', 'purple', 'teal'), s = R.hue('red', 'orange', 'pink', 'green'), b = R.num(0.22, 0.27), hat = R.yes(0.5);
      d.ell(0.5, 0.36, 0.28, 0.28, 'a'); d.ell(0.5, 0.64, 0.36, 0.32, 'a');
      d.both(m => { d.ell(m(0.12), 0.62, 0.09, 0.2, 'a'); d.ell(m(0.33), 0.95, 0.13, 0.055, 'y'); d.ell(m(0.41), 0.32, 0.09, 0.1, 'w'); d.dot(m(0.42), 0.33, 'k'); });
      d.ell(0.5, 0.7, b, 0.22, 'w'); d.mid(0.38, 0.47, 0.07, 'y');
      if (hat) { d.mid(0, 0.12, 0.13, 's'); d.mid(0.1, 0.16, 0.24, 's'); } else d.mid(0.5, 0.57, 0.27, 's');
      return { a: h[1], w: WHITE, k: DARK, y: '#eea03a', s: s[0] };
    }],
    ['도넛', (d, R) => {
      const h = R.hue('pink', 'purple', 'teal', 'brown'), k = R.hue('yellow', 'blue', 'green');
      d.ell(0.5, 0.52, 0.47, 0.45, 'b'); d.ell(0.5, 0.47, 0.42, 0.38, 'a');
      d.ell(0.5, 0.5, R.num(0.13, 0.17), 0.13, '.');
      for (const [x, y] of [[0.28, 0.28], [0.52, 0.2], [0.75, 0.3], [0.2, 0.52], [0.8, 0.55], [0.34, 0.72], [0.62, 0.74]]) if (R.yes(0.8)) d.dot(x, y, 'o', d.w > 16 ? 2 : 1);
      return { a: h[0], b: '#cf9a5b', o: k[2] };
    }],
    ['주전자', (d, R) => {
      const h = R.hue('red', 'blue', 'green', 'purple', 'teal'), k = R.hue('yellow', 'pink', 'orange'), y = R.num(0.58, 0.63);
      d.ell(0.84, y, 0.16, 0.18, 'b'); d.ell(0.84, y, 0.08, 0.1, '.');
      d.poly([[0.3, y + 0.14], [0.02, y - 0.2], [0.14, y - 0.24], [0.34, y - 0.04]], 'b');
      d.ell(0.5, y, 0.32, 0.29, 'a'); d.mid(y - 0.33, y - 0.24, 0.19, 'b'); d.mid(y - 0.43, y - 0.33, 0.06, 'b');
      if (R.yes(0.5)) d.paint((u, v, x, Y) => d.g[Y][x] === 'a' && Math.abs(v - y) < 0.05, 'o'); else d.ell(0.5, y + 0.02, 0.12, 0.11, 'o');
      d.mid(y + 0.27, y + 0.34, 0.2, 'b');
      return { a: h[0], b: k[1], o: h[2] };
    }],
    ['스탠드', (d, R) => {
      const h = R.hue('orange', 'teal', 'pink', 'green', 'red'), k = R.hue('blue', 'purple', 'brown'), a = R.num(0.16, 0.22);
      d.poly([[0.5 - a, 0.04], [0.5 + a, 0.04], [0.9, 0.48], [0.1, 0.48]], 'a');
      d.paint((u, v, x, y) => d.g[y][x] === 'a' && v > 0.36 && v < 0.43, 'o');
      if (R.yes(0.6)) for (const x of [0.36, 0.5, 0.64]) d.dot(x, 0.24, 'o', d.w % 2 ? 1 : 2);
      d.mid(0.48, 0.9, 0.035, 'b'); d.ell(0.5, 0.68, 0.12, 0.13, 'b'); d.mid(0.89, 1, 0.26, 'b');
      return { a: h[0], b: k[0], o: h[2] };
    }],
    ['수박', (d, R) => {
      const h = R.hue('red', 'yellow', 'pink'), y = R.num(0.22, 0.28);
      d.ell(0.5, y, 0.5, 0.96 - y, 'g', (u, v) => v > y); d.ell(0.5, y, 0.43, 0.86 - y, 'o', (u, v) => v > y); d.ell(0.5, y, 0.37, 0.78 - y, 'a', (u, v) => v > y);
      for (const [u, v] of [[0.26, 0.1], [0.5, 0.12], [0.74, 0.1], [0.38, 0.26], [0.62, 0.26], [0.5, 0.4]]) if (R.yes(0.85)) d.dot(u, y + v, 'k', d.w > 16 ? 2 : 1);
      return { g: '#3a8450', o: '#d9eed6', a: h[0], k: DARK, off: 'k' };
    }],
    ['기타', (d, R) => {
      const h = R.hue('orange', 'red', 'teal', 'purple', 'brown'), y = R.num(0.72, 0.76);
      d.mid(0.02, 0.16, 0.1, 'k'); d.mid(0.14, 0.62, 0.035, 'n');
      d.both(m => { d.dot(m(0.35), 0.06, 'k'); d.dot(m(0.35), 0.13, 'k'); });
      d.ell(0.5, y - 0.18, 0.22, 0.17, 'a'); d.ell(0.5, y + 0.04, 0.33, 0.22, 'a');
      d.ell(0.5, y - 0.06, 0.09, 0.09, 'o'); d.mid(y + 0.12, y + 0.18, 0.14, 'k');
      if (R.yes(0.5)) d.both(m => d.dot(m(0.27), y + 0.02, 'o', d.w > 16 ? 2 : 1));
      return { a: h[0], k: DARK, n: '#b98424', o: h[2] };
    }],
  ];

  // 세 장씩 아홉 조각으로 나뉘는 30×30 풍경
  const SCENES = [
    ['해 질 녘 바다', (d, R) => {
      const y = R.num(0.56, 0.62), x = R.num(0.22, 0.34), b = R.num(0.62, 0.72), a = R.hue('red', 'pink', 'green');
      d.ell(x, y - 0.06, 0.17, 0.17, 'y'); d.rect(0, y, 1, 1, 's');
      clouds(d, R, [[0.06, 0.08], [0.42, 0.12], [0.72, 0.06], [0.74, 0.2]], 'c');
      for (let i = 0; i < 9; i++) { const u = R.num(0, 0.85), v = y + 0.04 + i * 0.04; d.rect(u, v, u + R.num(0.08, 0.2), v + 0.03, 'v'); }
      d.rect(x - 0.1, y + 0.02, x + 0.1, y + 0.05, 'y'); d.rect(x - 0.05, y + 0.08, x + 0.07, y + 0.11, 'y');
      d.rect(b, 0.32, b + 0.03, 0.74, 'm'); d.poly([[b - 0.02, 0.36], [b - 0.02, 0.68], [b - 0.2, 0.68]], 'a'); d.poly([[b + 0.05, 0.42], [b + 0.05, 0.68], [b + 0.22, 0.68]], 'a');
      d.poly([[b - 0.22, 0.72], [b + 0.25, 0.72], [b + 0.18, 0.82], [b - 0.15, 0.82]], 'm');
      return { bg: '#fde3c8', y: '#f3a63a', s: '#3f78b8', c: '#f1b7a0', v: '#a9d0ea', m: WOOD, a: a[0], off: 'v' };
    }],
    ['눈 덮인 산', (d, R) => {
      const p = R.num(0.3, 0.42), q = R.num(0.72, 0.82), t = R.num(0.18, 0.24);
      d.ell(R.num(0.82, 0.88), 0.14, 0.09, 0.09, 'y'); clouds(d, R, [[0.02, 0.1], [0.5, 0.08], [0.02, 0.28]], 'c');
      d.poly([[q, t + 0.12], [q + 0.42, 0.82], [q - 0.42, 0.82]], 'n'); d.poly([[p, t], [p + 0.48, 0.82], [p - 0.48, 0.82]], 'm');
      d.paint((u, v, x, y) => d.g[y][x] === 'm' && v < t + 0.16 + (x % 4 < 2 ? 0.05 : 0), 'w');
      d.paint((u, v, x, y) => d.g[y][x] === 'n' && v < t + 0.24 + (x % 4 < 2 ? 0.04 : 0), 'w');
      d.rect(0, 0.78, 1, 1, 'g');
      for (const [u, v] of [[0.08, 0.72], [0.24, 0.8], [0.6, 0.76], [0.78, 0.82], [0.92, 0.7]]) pine(d, u + R.num(-0.02, 0.02), v, 0.16, 'f');
      d.ell(0.45, 0.95, 0.2, 0.05, 'o');
      return { bg: '#e4f1f8', y: GOLD, c: '#a8d0ea', m: '#3f5a8c', n: '#9a86b8', w: WHITE, g: '#8fbf62', f: '#2f6b45', o: '#a9d0ea' };
    }],
    ['밤의 도시', (d, R) => {
      d.ell(R.num(0.16, 0.24), 0.17, 0.11, 0.11, 'y');
      for (const [u, v] of [[0.42, 0.08], [0.55, 0.22], [0.7, 0.06], [0.9, 0.12], [0.36, 0.26], [0.8, 0.26]]) d.dot(u, v, 'y', R.pick([1, 2]));
      let x = 0, i = 0;
      while (x < 30) {
        const w = R.pick([4, 5, 6]), top = Math.round(R.num(10, 17)), c = 'abc'[i++ % 3];
        d.rect(x / 30, top / 30, (x + w) / 30, 1, c);
        if (w > 4 && R.yes(0.5)) d.rect((x + 2) / 30, (top - 2) / 30, (x + 3) / 30, top / 30, c);
        for (let y = top + 2; y < 27; y += 3) for (let k = x + 1; k < x + w - 1; k += 2) if (R.yes(0.6)) d.rect(k / 30, y / 30, (k + 1) / 30, (y + 1) / 30, 'o');
        x += w;
      }
      d.rect(0, 0.93, 1, 1, 'k');
      return { bg: '#26335a', y: '#f7dc8a', a: '#4a78b4', b: '#8a4f8f', c: '#2f8f84', o: '#ffd97a', k: '#171f3a' };
    }],
    ['바닷속', (d, R) => {
      const a = R.hue('orange', 'yellow', 'red'), b = R.hue('pink', 'purple');
      for (const [x, y, s, c, flip] of [[0.3, 0.2, 1, 'a', 1], [0.75, 0.38, 0.85, 'b', -1], [0.28, 0.6, 0.8, 'b', 1], [0.72, 0.68, 0.7, 'a', -1]]) {
        const u = x + R.num(-0.04, 0.04), v = y + R.num(-0.03, 0.03);
        d.ell(u, v, 0.14 * s, 0.1 * s, c); d.poly([[u + flip * 0.1 * s, v], [u + flip * 0.22 * s, v - 0.1 * s], [u + flip * 0.22 * s, v + 0.1 * s]], c);
        d.dot(u - flip * 0.08 * s, v - 0.02, 'w'); d.rect(u - 0.01, v - 0.06 * s, u + 0.03, v + 0.06 * s, 'w');
      }
      for (const [x, y] of [[0.08, 0.08], [0.62, 0.07], [0.88, 0.16], [0.52, 0.42], [0.08, 0.42], [0.92, 0.55]]) d.ell(x, y, 0.045, 0.045, 'u');
      d.paint((u, v) => v > 0.88 + 0.03 * Math.sin(u * 9 + R.edge), 's');
      for (const x of [0.06, 0.14, 0.5, 0.86, 0.94]) { const h = R.num(0.66, 0.78); d.paint((u, v, X, Y) => v > h && v < 0.95 && Math.abs(u - x - (Y % 4 < 2 ? 0.02 : -0.02)) < 0.025, 'g'); }
      return { bg: '#cfe8f2', a: a[0], b: b[0], w: WHITE, u: '#5fa6cc', s: '#dcb878', g: '#3a8450' };
    }],
    ['사막의 오후', (d, R) => {
      const p = R.num(0.34, 0.42), y = 0.68;
      d.ell(R.num(0.8, 0.86), 0.17, 0.11, 0.11, 'y'); clouds(d, R, [[0.04, 0.1], [0.4, 0.06], [0.02, 0.26]], 'c');
      d.poly([[0.76, 0.42], [1.02, y + 0.02], [0.5, y + 0.02]], 'q'); d.poly([[p, 0.26], [p + 0.4, y + 0.02], [p - 0.4, y + 0.02]], 'p');
      d.poly([[p, 0.26], [p + 0.4, y + 0.02], [p + 0.1, y + 0.02]], 'q');
      d.paint((u, v) => v > y + 0.03 * Math.sin(u * 7 + R.edge * 6), 's');
      for (const [x, v, s] of [[0.14, 0.86, 1], [0.86, 0.9, 1.1]]) { d.rect(x - 0.03, v - 0.2 * s, x + 0.04, v + 0.03, 'g'); d.rect(x - 0.1, v - 0.1 * s, x + 0.11, v - 0.06 * s, 'g'); d.rect(x - 0.1, v - 0.16 * s, x - 0.06, v - 0.06 * s, 'g'); d.rect(x + 0.07, v - 0.18 * s, x + 0.11, v - 0.06 * s, 'g'); }
      for (const [x, v] of [[0.38, 0.82], [0.56, 0.92], [0.28, 0.95], [0.66, 0.8]]) d.rect(x, v, x + R.num(0.08, 0.16), v + 0.03, 'o');
      return { bg: '#fdeccb', y: '#ef8f3a', c: '#f2b8a0', p: '#d98f3f', q: '#8f5630', s: '#f0d28a', g: '#3f8a56', o: '#fbe6b8' };
    }],
    ['들판의 풍차', (d, R) => {
      const x = R.num(0.6, 0.68), a = R.hue('red', 'blue', 'purple'), y = 0.7;
      clouds(d, R, [[0.04, 0.08], [0.02, 0.24], [0.34, 0.03], [0.76, 0.05]], 'c'); d.ell(0.07, 0.42, 0.08, 0.08, 'y');
      d.ell(0.2, 0.86, 0.5, 0.26, 'h'); d.rect(0, y + 0.04, 1, 1, 'g');
      d.poly([[x - 0.08, 0.36], [x + 0.09, 0.36], [x + 0.14, 0.84], [x - 0.13, 0.84]], 'b'); d.poly([[x, 0.24], [x + 0.12, 0.37], [x - 0.11, 0.37]], 'a');
      for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) d.line(x, 0.36, x + i * 0.24, 0.36 + j * 0.24, 0.06, 'w');
      d.rect(x - 0.03, 0.72, x + 0.04, 0.84, 'a');
      for (let i = 0; i < 9; i++) { const u = 0.04 + i * 0.11, v = R.num(0.86, 0.95); d.dot(u, v, i % 2 ? 'f' : 'k', 2); }
      return { bg: '#e4f1f8', c: '#b4cfe0', y: GOLD, h: '#b9d97a', g: '#458f4f', b: '#d9b98f', a: a[0], w: '#7a5236', f: '#e07a9c', k: '#fff1a8', off: 'k' };
    }],
    ['우주 여행', (d, R) => {
      const a = R.hue('orange', 'pink', 'purple'), b = R.hue('teal', 'green', 'blue'), x = R.num(0.6, 0.66);
      d.ell(0.24, 0.3, 0.17, 0.17, 'a'); d.line(0.03, 0.38, 0.46, 0.22, 0.05, 'r');
      d.ell(0.2, 0.82, 0.13, 0.13, 'b'); d.ell(0.17, 0.79, 0.04, 0.04, 'w');
      d.ell(0.94, 0.94, 0.26, 0.22, 'c'); d.ell(0.86, 0.88, 0.05, 0.04, 'o');
      d.ell(x, 0.44, 0.1, 0.24, 's', (u, v) => v < 0.62); d.ell(x, 0.44, 0.1, 0.24, 'e', (u, v) => v < 0.3); d.ell(x, 0.42, 0.045, 0.045, 'w');
      for (const m of [-1, 1]) d.poly([[x + m * 0.07, 0.46], [x + m * 0.18, 0.62], [x + m * 0.18, 0.7], [x + m * 0.07, 0.62]], 'e');
      d.poly([[x - 0.06, 0.62], [x + 0.06, 0.62], [x, 0.78]], 'f');
      for (const [u, v] of [[0.08, 0.06], [0.44, 0.08], [0.9, 0.1], [0.82, 0.28], [0.05, 0.56], [0.42, 0.56], [0.44, 0.9], [0.92, 0.56], [0.36, 0.7]]) d.dot(u, v, 'y', R.pick([1, 2]));
      return { bg: '#232a4e', a: a[0], r: '#5fc2a8', b: b[0], c: '#9a8478', s: '#a9b8d6', e: '#c93a34', f: '#f0932e', y: '#f7dc6a', w: '#e2eef7', o: '#7a665c' };
    }],
    ['별밤 캠핑', (d, R) => {
      const a = R.hue('yellow', 'pink', 'purple', 'blue'), x = R.num(0.34, 0.4);
      d.ell(0.84, 0.16, 0.1, 0.1, 'y');
      for (const [u, v] of [[0.08, 0.1], [0.24, 0.05], [0.4, 0.14], [0.56, 0.06], [0.64, 0.24], [0.22, 0.28], [0.94, 0.32]]) d.dot(u, v, 'y', R.pick([1, 2]));
      for (const [u, v, s] of [[0.08, 0.62, 0.3], [0.62, 0.62, 0.26], [0.78, 0.66, 0.34], [0.95, 0.62, 0.28]]) pine(d, u, v, s, 'f');
      d.rect(0, 0.68, 1, 1, 'g');
      d.poly([[x, 0.4], [x + 0.32, 0.84], [x - 0.32, 0.84]], 'a'); d.poly([[x, 0.52], [x + 0.13, 0.84], [x - 0.13, 0.84]], 'k');
      d.ell(0.82, 0.84, 0.06, 0.1, 'r'); d.ell(0.82, 0.88, 0.03, 0.05, 'o'); d.rect(0.73, 0.92, 0.91, 0.96, 't');
      return { bg: '#27365c', y: '#f7dc8a', f: '#1f4d4a', g: '#4f9a5a', a: a[0], k: '#5b3b2a', r: '#ee6a34', o: '#ffd97a', t: WOOD };
    }],
    ['눈 오는 마을', (d, R) => {
      const a = R.hue('red', 'orange', 'pink'), b = R.hue('blue', 'purple');
      for (const [u, v] of [[0.06, 0.06], [0.22, 0.14], [0.4, 0.05], [0.56, 0.16], [0.74, 0.06], [0.92, 0.14], [0.1, 0.27], [0.84, 0.27], [0.46, 0.26]]) d.dot(u + R.num(-0.03, 0.03), v, 's', R.pick([1, 2]));
      pine(d, 0.52, 0.62, 0.3, 'f'); pine(d, 0.95, 0.66, 0.26, 'f');
      for (const [x, y, w, h, c] of [[0.05, 0.52, 0.34, 0.32, 'a'], [0.6, 0.56, 0.3, 0.28, 'b']]) {
        d.rect(x, y, x + w, y + h, c); d.rect(x + w * 0.7, y - 0.22, x + w * 0.88, y, 'k');
        d.poly([[x + w / 2, y - 0.2], [x + w + 0.05, y + 0.02], [x - 0.05, y + 0.02]], 's');
        d.rect(x + 0.05, y + 0.08, x + 0.12, y + 0.15, 'o'); d.rect(x + w - 0.12, y + 0.08, x + w - 0.05, y + 0.15, 'o');
        d.rect(x + w / 2 - 0.035, y + h - 0.13, x + w / 2 + 0.04, y + h, 'k');
      }
      d.rect(0, 0.82, 1, 1, 's'); d.ell(0.48, 0.9, 0.1, 0.03, 'v'); d.rect(0.1, 0.92, 0.24, 0.95, 'v'); d.rect(0.74, 0.9, 0.9, 0.93, 'v');
      return { bg: '#5a7396', f: '#2f6b5a', a: a[0], b: b[0], k: '#5b3b2a', s: '#b4d2ea', o: '#ffd97a', v: '#e2eef7', off: 'v' };
    }],
  ];
  function clouds(d, R, at, c) {
    for (const [x, y] of at) { const u = x + R.num(0, 0.05), w = R.num(0.14, 0.22); d.rect(u, y + 0.03, u + w, y + 0.09, c); d.rect(u + 0.04, y, u + w - 0.04, y + 0.04, c); }
  }
  function pine(d, x, y, s, c) {
    d.poly([[x, y - s], [x + s * 0.4, y - s * 0.35], [x - s * 0.4, y - s * 0.35]], c); d.poly([[x, y - s * 0.6], [x + s * 0.55, y + s * 0.2], [x - s * 0.55, y + s * 0.2]], c);
  }

  function dice(rand) {
    const num = (a, b) => a + rand() * (b - a), pick = a => a[Math.floor(rand() * a.length)], left = {};
    return {
      num, pick, yes: k => rand() < k, hue: (...n) => HUES[pick(n)],
      lo: num(0.14, 0.2), two: pick([1, 2]), edge: num(0.68, 0.9), left, // 좌우를 똑같이 그려야 하는 값은 미리 뽑아 둔다
    };
  }

  // 색 퍼즐에서 두 색이 비슷하거나 흰 칸과 비슷하면 숫자를 구분할 수 없다. 눈에 느껴지는 차이(Lab 거리)로 잰다
  const labs = new Map();
  function lab(h) {
    if (!labs.has(h)) {
      const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; });
      const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
      const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
      labs.set(h, [116 * y - 16, 500 * (x - y), 200 * (y - z)]);
    }
    return labs.get(h);
  }
  const apart = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
  function clear(p) {
    const c = Object.keys(p.pal).filter(k => !isOff(p, k)).map(k => p.pal[k]);
    return c.every((a, i) => apart(a, '#ffffff') >= 18 && c.slice(0, i).every(b => apart(a, b) >= 23));
  }

  const isOff = (p, ch) => ch === '.' || p.off.includes(ch);
  const measure = p => E.solve(E.cluesOf(E.goalOf(p)));
  function finish(id, name, kind, bg, pal, rows, album) { // 쓰인 색만 남기고, 빈칸으로 볼 색을 정한다
    const used = new Set(rows.join('')), off = new Set([...'ow', ...(pal.off || '')]);
    const keys = Object.keys(pal).filter(c => c.length === 1 && used.has(c));
    const p = { id, name, kind, bg, pal: Object.fromEntries(keys.map(c => [c, pal[c]])), off: keys.filter(c => off.has(c)).join(''), rows };
    if (album) p.album = album;
    return p;
  }
  // 막힌 칸 하나를 이웃 색으로 바꿔 가며 풀리게 만든다
  function repair(p, steps) {
    let s = measure(p);
    for (; !s.ok && steps > 0; steps--) {
      let best = null, seen = 0;
      for (let y = 0; y < p.rows.length; y++) for (let x = 0; x < p.rows[0].length; x++) {
        if (!(s.g[y][x] & (s.g[y][x] - 1)) || seen > 40) continue;
        const near = new Set([[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => (p.rows[y + b] || '')[x + a] || '.'));
        for (const ch of near) {
          if (ch === p.rows[y][x] || (isOff(p, ch) && isOff(p, p.rows[y][x])) || (p.kind === 'bw' && isOff(p, ch) === isOff(p, p.rows[y][x]))) continue;
          const rows = p.rows.slice();
          rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1);
          const t = measure({ ...p, rows });
          seen++;
          if (!best || t.open < best.t.open) best = { rows, t };
        }
      }
      if (!best || best.t.open >= s.open) return null;
      p.rows = best.rows; s = best.t;
    }
    return s.ok ? s : null;
  }

  function single(id, art, n, kind, rand) {
    const [label, draw] = art;
    for (let tries = 0; tries < 24; tries++) {
      const d = paper(n), R = dice(rand), { name = label, ...pal } = draw(d, R);
      const p = finish(id, name, kind, R.pick(SKY), pal, d.g.map(r => r.join('')));
      const goal = E.goalOf(p), clues = E.cluesOf(goal), fill = goal.flat().filter(Boolean).length / n / n;
      const lines = [...clues.rows, ...clues.cols];
      if (fill < 0.28 || fill > 0.8 || Math.max(...lines.map(c => c.length)) > (kind === 'color' ? 7 : 8)) continue;
      if (kind === 'color' && (new Set(goal.flat().filter(Boolean)).size < 2 || !clear(p))) continue;
      const s = E.solve(clues);
      if (s.ok) return Object.assign(p, { rounds: s.rounds });
      if (tries > 11 && s.open <= 24) { // 손대지 않고 풀리는 모양을 먼저 찾는다
        const t = repair(p, 3); if (t) return Object.assign(finish(id, name, kind, p.bg, { ...p.pal, off: p.off }, p.rows), { rounds: t.rounds }); }
    }
    return null;
  }
  function scene(id, first, rand, skip = []) { // skip: 같은 스테이지에서 이미 쓴 풍경
    const order = SCENES.map((_, i) => SCENES[(first + i) % SCENES.length]).filter(s => !skip.includes(s[0]));
    for (let tries = 0; ; tries++) {
      const [name, draw] = order[Math.floor(tries / 60) % order.length]; // 60번 그려도 안 되면 다음 풍경으로
      const d = paper(30), R = dice(rand), { bg, ...pal } = draw(d, R), flip = R.yes(0.5), rows = d.g.map(r => (flip ? r.slice().reverse() : r).join('')), out = [];
      for (let k = 0; k < 9; k++) {
        const at = k % 3 * 10, piece = rows.slice(Math.floor(k / 3) * 10, Math.floor(k / 3) * 10 + 10).map(r => r.slice(at, at + 10));
        const p = finish(`${id}-${k + 1}`, name, 'color', bg, pal, piece, id);
        if (!E.goalOf(p).flat().some(Boolean) || !clear(p)) break;
        const s = repair(p, 8);
        if (!s) break;
        out.push(Object.assign(finish(p.id, name, 'color', bg, pal, p.rows, id), { rounds: s.rounds }));
      }
      if (out.length === 9) return out;
    }
  }

  const PLAN = [['bw', 15, 8], ['bw', 20, 8], ['color', 15, 8]]; // 종류, 크기, 장수
  const SIZE = 51, SIZES = { bw: 16, color: 8, album: 27 }; // 한 스테이지의 장수, 탭마다의 장수
  const made = new Map();
  function make(n) { // n: 스테이지 번호(2부터)
    if (made.has(n)) return made.get(n);
    const rand = E.rng('kankan-stage-' + n), deck = ART.map(a => [rand(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    const puzzles = [];
    for (const [kind, size, count] of PLAN) {
      const set = [];
      while (set.length < count) {
        const art = deck.shift(), p = single('', art, size, kind, rand);
        if (p) set.push(p); else deck.push(art); // 이 크기에서 안 되는 그림은 뒤로 미룬다
      }
      set.sort((a, b) => a.rounds - b.rounds); // 쉬운 것부터
      set.forEach((p, i) => { p.id = `s${n}-${kind[0]}${size}-${i + 1}`; puzzles.push(p); });
    }
    // 큰 그림 세 판. 첫 판은 한 판뿐일 때 나온 그림 그대로여야 하므로 둘째, 셋째 판은 난수를 따로 쓴다
    const albums = [];
    for (const k of [1, 2, 3]) {
      const id = `s${n}-big${k > 1 ? k : ''}`;
      const pieces = scene(id, n - 2 + (k - 1) * 3, k > 1 ? E.rng(`kankan-${id}`) : rand, albums.map(a => a.name));
      puzzles.push(...pieces);
      albums.push({ id, name: pieces[0].name, kind: 'color', bg: pieces[0].bg, ids: pieces.map(p => p.id) });
    }
    const stage = { puzzles, albums };
    made.set(n, stage);
    return stage;
  }
  return { make, clear, SIZE, SIZES };
})();
if (typeof module !== 'undefined') module.exports = Stages;
