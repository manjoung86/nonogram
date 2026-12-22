// 퍼즐 그림 원본: 글자 하나가 한 칸이고, off에 적힌 글자는 문제에서는 빈칸이지만 완성하면 색이 드러난다
const mirror = (half, odd) => half.map(r => r + [...r].reverse().slice(odd ? 1 : 0).join(''));

// 도형으로 그리는 판. 좌표 단위는 칸이고 칸의 가운데를 기준으로 칠한다
function draw(w, h, fn) {
  const g = Array.from({ length: h }, () => new Array(w).fill('.'));
  const paint = (hit, c) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hit(x + 0.5, y + 0.5)) g[y][x] = c;
  };
  fn({
    paint,
    rect: (x, y, a, b, c) => paint((i, j) => i > x && i < x + a && j > y && j < y + b, c),
    ell: (cx, cy, rx, ry, c) => paint((i, j) => ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1, c),
    poly: (pts, c) => paint((i, j) => {
      let inside = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const [xa, ya] = pts[a], [xb, yb] = pts[b];
        if (ya > j !== yb > j && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
      }
      return inside;
    }, c),
    line: (x1, y1, x2, y2, t, c) => paint((i, j) => {
      const dx = x2 - x1, dy = y2 - y1;
      const k = Math.max(0, Math.min(1, ((i - x1) * dx + (j - y1) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(i - x1 - k * dx, j - y1 - k * dy) <= t / 2;
    }, c),
    px: (list, c) => list.forEach(([x, y]) => { g[y][x] = c; }),
  });
  return g.map(r => r.join(''));
}

const S = []; // 낱장 퍼즐
const bw = (id, name, bg, pal, off, rows) => S.push({ id, name, kind: 'bw', bg, pal, off, rows });
const color = (id, name, bg, pal, off, rows) => S.push({ id, name, kind: 'color', bg, pal, off, rows });

// ── 흑백 5×5 ─────────────────────────────
bw('heart5', '하트', '#fde8e6', { r: '#e0483e' }, '', ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..']);
bw('tree5', '나무', '#e6f3ea', { g: '#3f9b5c', b: '#8a5a3c' }, '', ['.ggg.', 'ggggg', '.ggg.', '..b..', '..b..']);
bw('house5', '집', '#e4f0f7', { r: '#d2553f', y: '#e9b872', d: '#7a4a32' }, 'd', ['..r..', '.rrr.', 'rrrrr', '.ydy.', '.ydy.']);
bw('duck5', '오리', '#dff1f6', { y: '#f3c13a', o: '#e8752a' }, '', ['.yy..', 'oyy..', '.yy.y', '.yyyy', '..yy.']);
bw('cup5', '커피잔', '#f6ece0', { k: '#6b4630', c: '#3c8f9c' }, '', ['kkk..', 'ccccc', 'ccc.c', 'ccccc', 'ccc..']);
bw('mushroom5', '버섯', '#eef4df', { r: '#d5433b', w: '#fff6ea', c: '#d9b98f' }, 'w', ['.rrr.', 'rwrwr', 'rrrrr', '..c..', '..c..']);
bw('boat5', '돛단배', '#dcedf7', { s: '#ec7a4b', b: '#7a4a32' }, '', ['..s..', '..ss.', '..sss', 'bbbbb', '.bbb.']);
bw('cat5', '고양이', '#fbefd9', { k: '#3a3f4b', g: '#8fd14f', p: '#f29ba5' }, 'gp', ['k...k', 'kkkkk', 'kgkgk', 'kkpkk', '.kkk.']);

// ── 흑백 10×10 ───────────────────────────
bw('apple10', '사과', '#eaf5e4', { r: '#d8392f', w: '#ffd9d2', b: '#6f4a33', g: '#59a743' }, 'w', [
  '....b.gg..', '....bgg...', '.rrrbrrrr.', 'rrwrrrrrrr', 'rwrrrrrrrr',
  'rrrrrrrrrr', 'rrrrrrrrrr', '.rrrrrrrr.', '.rrrrrrrr.', '..rr..rr..']);
bw('kitty10', '고양이 얼굴', '#fdeedd', { k: '#e39a4e', p: '#f6b9b4', e: '#2f3a3d', w: '#fff8ee' }, 'pew', [
  'k........k', 'kk......kk', 'kpkkkkkkpk', 'kkkkkkkkkk', 'kkekkkkekk',
  'kkekkkkekk', 'kkkwppwkkk', 'kkwwwwwwkk', '.kkkwwkkk.', '..kkkkkk..']);
bw('teacup10', '찻잔', '#f7efe4', { s: '#c4b2a0', c: '#4d8fa6', w: '#d5ecf2', k: '#2f6578' }, 'w', [
  '...s..s...', '..s..s....', '...s..s...', 'cccccccc..', 'cccccccccc',
  'ccwwcccc.c', 'cccccccc.c', 'cccccccccc', '.cccccc...', 'kkkkkkkkkk']);
bw('fish10', '물고기', '#d8eef5', { o: '#ee7f35', y: '#f6bd3d', w: '#ffffff' }, 'w', [
  '...yy.....', '..oooo....', '.oooooo..y', 'oowoooo.yy', 'oooooyooyy',
  'ooooyyoooy', '.ooooyooyy', '.oooooo.yy', '..oooo...y', '...yy.....']);
bw('cactus10', '선인장', '#fbeeda', { g: '#4b9a63', t: '#c96b45' }, '', [
  '....gg....', '...gggg...', 'gg.gggg...', 'gg.gggg.gg', 'gg.gggg.gg',
  'ggggggg.gg', '.ggggggggg', '...ggggg..', '..tttttt..', '...tttt...']);
bw('rocket10', '로켓', '#dfe3f3', { r: '#d9473f', w: '#8fa0b8', b: '#cfeaf7', y: '#f4b63c' }, 'b', [
  '....rr....', '...rrrr...', '...wwww...', '...wbbw...', '...wbbw...',
  '...wwww...', '..rwwwwr..', '.rrwwwwrr.', '.rr.yy.rr.', '....yy....']);
bw('umbrella10', '우산', '#e3eef5', { k: '#5b4a42', r: '#dd4b52', y: '#f7c651' }, '', [
  '....kk....', '..rryyrr..', '.rrryyrrr.', 'rrryyyyrrr', 'rrryyyyrrr',
  'rr..kk..rr', '....kk....', '....kk....', '.kk.kk....', '..kkk.....']);
bw('bulb10', '전구', '#eceaf6', { y: '#f6c62f', w: '#fff7cf', k: '#6d7683' }, 'w', [
  '...yyyy...', '.yyyyyyyy.', '.ywwyyyyy.', 'yywyyyyyyy', 'yywyyyyyyy',
  '.yyyyyyyy.', '..yyyyyy..', '...yyyy...', '...kkkk...', '....kk....']);
bw('ghost10', '꼬마 유령', '#e2def2', { w: '#8d7cc3', k: '#2e2850', p: '#f3b6cf' }, 'kp', [
  '...wwww...', '..wwwwww..', '.wwwwwwww.', '.wkkwwkkw.', '.wkkwwkkw.',
  'wwwwwwwwww', 'wpwwkkwwpw', 'wwwwwwwwww', 'wwwwwwwwww', 'w.ww..ww.w']);
bw('duck10', '아기 오리', '#d9eff2', { y: '#f5c638', k: '#2f3437', o: '#ea7a2c', l: '#fff0b3' }, 'kl', [
  '...yyy....', '..yyyyy...', '..ykyyy...', 'oooyyyy...', '.ooyyyy..y',
  '...yyyyyyy', '..yyyyyyyy', '..yyllllyy', '..yyyyyyy.', '...yyyyy..']);
bw('dino10', '공룡', '#f8efd8', { g: '#58a55c', w: '#ffffff', l: '#b7d877' }, 'w', [
  '......gggg', '......gwgg', '......gggg', '......ggg.', 'g....ggl..',
  'gg..ggllg.', 'ggggggll..', '.gggglll..', '..ggggg...', '..gg.gg...']);
bw('butterfly10', '나비', '#eaf4e6', { k: '#3d3550', p: '#7a5cc0', y: '#fbd75a', b: '#4aa3d6' }, 'y', mirror([
  '..k..', 'pp.k.', 'ppppk', 'pyypk', 'ppypk', '.pppk', '..ppk', '.bbbk', 'bbybk', 'bb..k']));

// ── 흑백 15×15 ───────────────────────────
bw('owl15', '부엉이', '#dcdff0', { b: '#8b6245', w: '#fff3d6', k: '#2d2622', o: '#ee9a2f', t: '#d9b48c' }, 'wt', mirror([
  'b.......', 'bb...bbb', 'bbbbbbbb', 'bbwwwbbb', 'bwwwwwbb', 'bwwkkwbo', 'bwwkkwoo', 'bbwwwbbo',
  'bbbbbbbb', 'bbbtbtbt', 'bbbbtbtb', 'bbbtbtbt', '.bbbbbbb', '..bbbbbb', '...oo...'], 1));
bw('snowman15', '눈사람', '#cfe3f1', { k: '#39424e', r: '#d6463f', s: '#ffffff', e: '#39424e', n: '#ee8232', b: '#7b563e' }, 'e', mirror([
  '....kkkk', '....kkkk', '....rrrr', '..kkkkkk', '....ssss', '...ssess', '...ssssn', '....ssss',
  '..rrrrrr', 'b.ssssss', 'bbssssse', '.sssssss', '.sssssse', '.sssssss', '..ssssss'], 1));
bw('puppy15', '강아지', '#e6f1e3', { t: '#e2a964', b: '#8c5a37', e: '#2c2522', w: '#fff6e8', k: '#33292a', p: '#ef8f94' }, 'ew', mirror([
  '...ttttt', '.bbttttt', 'bbbttttt', 'bbbttttt', 'bbbteett', 'bbbteett', 'bbbttttt', 'bbttwwww',
  'bbttwwkk', '.bttwwkk', '..ttwwwk', '..ttwkkw', '...ttwpp', '....ttpp', '.....ttt'], 1));
bw('camera15', '카메라', '#f3ead9', { s: '#8a5a3c', d: '#a9b2ba', l: '#4a4f57', r: '#d8453d', w: '#e9f5fa', g: '#dfe4e8', k: '#26405c', y: '#fdf0b0' }, 'wgy', [
  '..sssssssssss..', '.s...........s.', 's...ddddddd...s', 'srr.ddwwwdd...s', 'ddddddddddddddd',
  'ddddddgggdddyyd', 'llllggkkkggllll', 'lllggkkkkkgglll', 'lllgkkwwkkkglll', 'lllgkkwkkkkglll',
  'lllgkkkkkkkglll', 'lllggkkkkkgglll', 'llllggkkkggllll', 'ddddddgggdddddd', '.ddddddddddddd.']);
bw('snail15', '달팽이', '#e7f3e6', { s: '#c2703f', w: '#f3cf9f', b: '#d8b36a', o: '#33302b', g: '#66a857' }, 'wo', [
  '......ssssss...', '....sssssssss..', 'b.b.sswwwwwsss.', 'b.bsswwssswwss.', 'bbbsswssssswsss',
  'bbbsswsswwswsss', 'bobsswsswwwwsss', 'bbbsswwssssssss', 'bbbbsswwwwwwss.', '.bbbbssssssss..',
  '.bbbbbssssssbb.', '..bbbbbbbbbbbbb', '...bbbbbbbbbbbb', '.ggggggggggggg.', '..gg..ggg..gg..']);
bw('whale15', '고래', '#e3f3f8', { c: '#6bbfd8', b: '#2f6ea5', e: '#ffffff', l: '#a9d2e6', w: '#dff0f7' }, 'ew', [
  '...cc.cc.......', '..c..c..c......', '.....c.........', '.....c....bb.bb', '..bbbbbb..bbbbb',
  '.bbbbbbbb...bb.', 'bbbbbbbbbb..bb.', 'bbbbbbbbbbbbbb.', 'bbebbbbbbbbbbb.', 'bbbbbbbbbbbbbb.',
  'lllllbbbbbbbb..', 'llwlwlbbbbbb...', '.lllllbbbbb....', '...lllbbb......', 'cc.ccc.ccc.ccc.']);
bw('guitar15', '기타', '#f4e6da', { k: '#4a2f22', y: '#e8c15a', n: '#7a4b30', o: '#d98036', h: '#33211a' }, 'h', mirror([
  '......kk', '.....ykk', '......kk', '.....ykk', '.......n', '.......n', '.......n', '....ooon',
  '...ooooo', '...ooohh', '....oohh', '...ooooh', '..oooooo', '..ooohhh', '...ooooo'], 1));
bw('octopus15', '문어', '#d9eef2', { p: '#d9587a', w: '#ffffff', k: '#33202b' }, 'w', mirror([
  '....pppp', '..pppppp', '.ppppppp', '.ppppppp', '.ppwwppp', '.ppwkppp', '.ppppppp', '.ppppppw',
  '..pppppp', 'p..ppppp', 'pp.pp.pp', '.ppp.pp.', '....pp.p', 'pp.pp..p', '.ppp..pp'], 1));
bw('tulip15', '튤립 화분', '#fdf0ea', { r: '#e2506a', g: '#4f9e5b', t: '#c4724a', w: '#f7dfc6' }, 'w', mirror([
  '.....r.r', '.....rrr', 'r.r..rrr', 'rrr...rr', 'rrr....g', '.r.....g', '.g..g..g', '.gg.gg.g',
  '..gg.ggg', '...ggggg', '..tttttt', '..tttttt', '...twtwt', '...ttttt', '....tttt'], 1));
bw('robot15', '로봇', '#e9eef1', { r: '#e2574c', k: '#4d5963', m: '#7f95a6', c: '#a8f0e4', d: '#33404a', b: '#4b86b4', y: '#ffe08a' }, 'cdy', mirror([
  '.......r', '.......k', '..mmmmmm', '..mmmmmm', 'r.mccmmm', 'rrmccmmm', '..mmmmmm', '..mmdddd',
  '..mmmmmm', '......mm', 'mmmbbbbb', 'm..bbyyb', 'm..bbbbb', 'r..bbbbb', '...mm...'], 1));

// ── 흑백 20×20 ───────────────────────────
bw('fox20', '여우', '#e3efe2', { o: '#e2762f', k: '#4a2c22', e: '#2b211d', w: '#fff7ec', n: '#2b211d' }, 'kew', mirror([
  'o.........', 'oo........', 'okoo......', 'okkoo.....', 'okkkoooooo', 'okkooooooo', 'oooooooooo', 'oooooooooo',
  'oooooooooo', 'oooeeooooo', 'oooeeeoooo', 'wooooooooo', 'wwwooooooo', 'wwwwwooooo', '.wwwwwwooo', '..wwwwwwoo',
  '...wwwwwoo', '....wwwwwo', '.....wwwnn', '......wwnn']));
bw('sunflower20', '해바라기', '#dceef8', { y: '#f5bb2c', k: '#6b4226', s: '#c58a4a', g: '#4c9750' }, 's', draw(20, 20, d => {
  d.rect(9, 13, 2, 7, 'g');
  d.ell(5.6, 17, 3.6, 1.7, 'g'); d.ell(14.4, 16.2, 3.6, 1.7, 'g');
  d.paint((x, y) => { const a = Math.atan2(y - 7.5, x - 10), r = Math.hypot(x - 10, y - 7.5); return r < 5.6 + 2.2 * Math.abs(Math.cos(a * 4)); }, 'y');
  d.ell(10, 7.5, 4.1, 4.1, 's'); d.ell(10, 7.5, 3.1, 3.1, 'k');
  d.px([[9, 6], [11, 7], [8, 8], [10, 9]], 's');
}));
bw('ship20', '범선', '#dff0f7', { s: '#e9a04a', m: '#6b432c', h: '#a5482f', f: '#d8433b', w: '#3f8fb8', o: '#ffe9a8' }, 'o', draw(20, 20, d => {
  d.rect(9, 1, 1, 13, 'm');
  d.poly([[10, 0], [14, 1], [10, 2.2]], 'f');
  d.poly([[8.6, 2], [8.6, 12], [1, 12]], 's');
  d.poly([[10.6, 3], [16, 6], [18.6, 12], [10.6, 12]], 's');
  d.poly([[0.4, 13], [19.6, 13], [16.5, 18], [3.5, 18]], 'h');
  d.px([[5, 15], [8, 15], [11, 15], [14, 15]], 'o');
  d.px([0, 1, 2, 5, 6, 7, 10, 11, 12, 15, 16, 17].map(x => [x, 19]), 'w');
  d.px([3, 4, 8, 9, 13, 14, 18, 19].map(x => [x, 18]), 'w');
}));
bw('elephant20', '코끼리', '#f6efdc', { g: '#8397a8', p: '#e9b9bd', e: '#26303a', w: '#fffdf4', l: '#6aa757' }, 'pew', draw(20, 20, d => {
  d.ell(12.5, 9.5, 7, 5.6, 'g');
  d.rect(7, 11, 4, 7, 'g'); d.rect(14.5, 11, 4, 7, 'g');
  d.rect(11, 14, 3.5, 4, '.');
  d.ell(5.5, 7, 4.3, 4.3, 'g');
  d.poly([[1.2, 6], [4.2, 8], [3.2, 15], [0, 15]], 'g'); d.rect(0, 14, 5, 2, 'g');
  d.ell(9, 7.2, 2.6, 3.8, 'p'); d.ell(9.6, 7, 1.8, 2.8, 'g');
  d.rect(4, 6, 1, 2, 'e'); d.rect(4, 11, 3, 1, 'w');
  d.rect(19, 8, 1, 5, 'g');
  d.rect(0, 18, 20, 2, 'l'); d.px([[2, 18], [6, 18], [12, 18], [13, 18], [19, 18]], '.');
}));
bw('turtle20', '거북이', '#def0ee', { s: '#3f8a5a', l: '#bfe08a', b: '#93bf56', e: '#23302a', w: '#4b9fc1' }, 'le', draw(20, 20, d => {
  d.ell(16.6, 9.2, 3.2, 3, 'b'); d.poly([[13, 9], [17, 11], [15, 15], [12, 15]], 'b');
  d.ell(4, 16, 2.6, 2.2, 'b'); d.ell(11.5, 16, 2.6, 2.2, 'b'); d.poly([[0, 14.6], [3, 12], [3, 15]], 'b');
  d.paint((x, y) => ((x - 7.7) / 7) ** 2 + ((y - 14) / 9.4) ** 2 <= 1 && y < 14, 's');
  d.line(7.7, 5, 7.7, 8, 1, 'l'); d.poly([[5.5, 8], [10, 8], [11.4, 10.6], [10, 13], [5.5, 13], [4, 10.6]], 'l');
  d.poly([[6, 9], [9.4, 9], [10.4, 10.6], [9.4, 12], [6, 12], [5, 10.6]], 's');
  d.line(1.5, 10.5, 4, 10.5, 1, 'l'); d.line(11.4, 10.5, 14, 10.5, 1, 'l');
  d.px([[17, 8]], 'e');
  d.px([0, 1, 2, 5, 6, 7, 8, 11, 12, 13, 16, 17, 18].map(x => [x, 19]), 'w');
}));
bw('train20', '증기 기관차', '#eaf0f2', { s: '#b9c4cc', k: '#3b4650', r: '#cc4238', y: '#f2b53a', w: '#d6eef7', t: '#7b5a43', h: '#f2f5f6' }, 'wh', draw(20, 20, d => {
  d.ell(6, 1.6, 2.6, 1.6, 's'); d.ell(10.5, 2.4, 2, 1.4, 's');
  d.rect(3, 4, 4, 1, 'k'); d.rect(4, 5, 2, 3, 'k'); d.rect(8, 6, 2, 2, 'y');
  d.rect(2, 8, 11, 6, 'r'); d.rect(1, 9, 1, 4, 'k'); d.rect(5, 8, 1, 6, 'y'); d.rect(9, 8, 1, 6, 'y');
  d.rect(12, 4, 8, 1, 'k'); d.rect(13, 5, 6, 9, 'r'); d.rect(14, 6, 4, 4, 'w');
  d.rect(1, 14, 18, 1, 'k');
  d.ell(4, 17, 2.2, 2.2, 'k'); d.ell(9, 17, 2.2, 2.2, 'k'); d.ell(15.5, 16.5, 2.7, 2.7, 'k');
  d.px([[3, 16], [4, 17], [8, 16], [9, 17], [15, 16], [14, 15], [16, 17], [14, 17], [16, 15]], 'h');
  d.rect(0, 19, 20, 1, 't');
}));

// ── 색 10×10 ─────────────────────────────
color('melon10', '수박', '#fff3e6', { g: '#2f8a4c', l: '#a9d66b', r: '#e8474c', k: '#3a2a2a' }, '', [
  'g........g', 'grrrrrrrrg', 'grrkrrkrrg', 'grrrrrrrrg', 'glrrkrrrlg',
  'glrrrrkrlg', '.glrrrrlg.', '.gllrrllg.', '..ggllgg..', '....gg....']);
color('strawberry10', '딸기', '#fdecea', { g: '#46a04f', r: '#e23b46', y: '#f7cf55' }, '', [
  '...g..g...', '..gggggg..', '.rrggggrr.', 'rrrrggrrrr', 'ryrrrryrrr',
  'rrrryrrrrr', '.rrrrrryr.', '.rryrrrrr.', '..rrrryr..', '....rr....']);
color('ladybug10', '무당벌레', '#e8f4de', { k: '#2f2f38', r: '#e0402f', w: '#ffffff' }, 'w', [
  '..k....k..', '...kkkk...', '..kwkkwk..', '.rrrkkrrr.', 'rrkrkkrkrr',
  'rrrrkkrrrr', 'rkrrkkrrkr', 'rrrrkkrrrr', '.rkrkkrkr.', '..rrkkrr..']);
color('icecream10', '아이스크림', '#e6f2f8', { r: '#d8353f', p: '#f59ab5', m: '#74cbb0', t: '#d99a52' }, '', [
  '....rr....', '...pppp...', '..pppppp..', '.pppppppp.', '.mmmmmmmm.',
  'mmmmmmmmmm', '.tttttttt.', '..tt.ttt..', '...tttt...', '....tt....']);
color('penguin10', '펭귄', '#dcecf6', { k: '#333c50', b: '#a9cfe6', o: '#f0972f', w: '#ffffff' }, 'w', [
  '...kkkk...', '..kkkkkk..', '.kkwkkwkk.', '.kbboobbk.', '.kkboobkk.',
  'kkbbbbbbkk', 'kkbbbbbbkk', 'k.bbbbbb.k', '..kbbbbk..', '..oo..oo..']);
color('cherry10', '체리', '#eef6e6', { k: '#7a5236', g: '#58a84c', r: '#e6394a', d: '#a81f3a', w: '#ffd6d6' }, 'w', [
  '......kggg', '.....kkggg', '....k.k.gg', '...k..k...', '..k....k..',
  '.rrr..ddd.', 'rwrrrdwddd', 'rrrrrddddd', 'rrrrrddddd', '.rrr..ddd.']);

// ── 색 15×15 ─────────────────────────────
color('balloon15', '열기구', '#dff0fa', { b: '#3f7fc4', r: '#e24a43', y: '#f6c33b', k: '#7a5236' }, '', mirror([
  '.....rry', '...brryy', '..bbrryy', '.bbbrryy', '.bbrrryy', '.bbrrryy', '.bbbrryy', '..bbrryy',
  '...bbryy', '....bbry', '.....k..', '.....k..', '.....kkk', '.....kkk', '......kk'], 1));
color('gift15', '선물 상자', '#fdf0e2', { y: '#f4b932', d: '#b2303f', r: '#e0525a', p: '#fbc4c0' }, '', mirror([
  '..yyy...', '.yy.yy..', '.yy..yyy', '..yyyyyy', '......yy', 'ddddddyy', 'ddddddyy', 'ddddddyy',
  '.rrrrryy', '.rprrryy', '.rrrpryy', '.rprrryy', '.rrrpryy', '.rprrryy', '.rrrrryy'], 1));
color('burger15', '햄버거', '#eef3e2', { t: '#dc9443', g: '#5fae4a', y: '#f8c838', k: '#6f3f2c', w: '#fff3d8' }, 'w', mirror([
  '.....ttt', '...ttttt', '..ttwttt', '.tttttwt', '.tttwttt', 'tttttttt', 'tttttttt', 'gggggggg',
  'gg.gg.gg', 'yyyyyyyy', 'kkykkkkk', 'kkkkkkkk', 'tttttttt', '.ttttttt', '..tttttt'], 1));
color('parrot15', '앵무새', '#e5f4e2', { r: '#e23f38', k: '#4a3a34', y: '#f6c23a', b: '#2f78c2', w: '#ffffff' }, 'w', [
  '....rrrr.......', '...rrrrrr......', '..kkrwwrrr.....', '.kkrwkwrrr.....', '.kkrwwwrrr.....',
  '.k.rrrrrrrr....', '...rrrrryyb....', '...rrrryybbb...', '...rrrryybbbb..', '....rrrrybbbb..',
  '.....rrrrbbbbb.', 'kkkkkkkkkkkkkbb', '.......rrr..bbb', '........rrr..bb', '.........rr...b']);
color('fishbowl15', '어항', '#f7eee2', { k: '#5c7488', b: '#bfe4f2', g: '#4ea566', o: '#ef7d2e', w: '#ffffff', s: '#dcae5c' }, 'bw', [
  '...kkkkkkkkk...', '....k.....k....', '..kk.......kk..', '.kbbbbbbbbbbbk.', 'kbbbbbbbbbbbbbk',
  'kbgbbboooobbobk', 'kbgbbowooooobbk', 'kbggbooooooobbk', 'kbbgbboooobbobk', 'kbbggbbbbbbbgbk',
  'kbbbgbbbbbbggbk', '.kbbgbbbbbbgbk.', '.ksssssssssssk.', '..kkssssssskk..', '....kkkkkkk....']);
color('windmill15', '풍차', '#e2f1f8', { t: '#c98a58', b: '#4a6fa8', g: '#62ab52', r: '#e24b5a', w: '#fff3d0' }, 'w', draw(15, 15, d => {
  d.poly([[5, 3], [10, 3], [11.6, 13], [3.4, 13]], 't');
  d.rect(6, 10, 3, 3, 'w');
  d.line(2, 0.5, 13, 9.5, 1.7, 'b'); d.line(13, 0.5, 2, 9.5, 1.7, 'b');
  d.rect(0, 13, 15, 2, 'g'); d.px([[1, 12], [3, 13], [12, 12], [13, 13], [0, 13]], 'r');
}));

// ── 큰 그림 30×30 ────────────────────────
const B = [];
B.push({ id: 'sea', name: '등대가 있는 바다', kind: 'color', bg: '#e6f4fa', off: 'wv',
  pal: { s: '#a8d4ea', y: '#f6b93b', r: '#dd4a41', k: '#4b4a5c', g: '#5fa858', b: '#2f7fb5', w: '#ffffff', v: '#bfe3f0' },
  rows: draw(30, 30, d => {
    d.ell(24, 5.5, 3.6, 3.6, 'y');
    d.px([[24, 0], [23, 0], [24, 10], [23, 10], [18, 5], [29, 5], [19, 1], [28, 1], [19, 9], [28, 9], [18, 6], [29, 6]], 'y');
    d.ell(4, 5, 3.6, 1.9, 's'); d.ell(6, 3.6, 2.4, 1.8, 's'); d.ell(16, 13, 3.2, 1.6, 's'); d.ell(18, 12, 2.2, 1.6, 's');
    d.ell(2, 13, 2.4, 1.3, 's');
    d.rect(0, 20, 30, 10, 'b');
    d.poly([[0, 17], [4, 16], [15, 18], [18, 22], [16, 24], [0, 26]], 'g');
    d.poly([[8, 7], [13, 7], [14.4, 19], [6.6, 19]], 'w');
    d.paint((x, y) => y > 7 && y < 19 && Math.floor((y - 7) / 2) % 2 === 0 && x > 8 - (y - 7) * 0.117 && x < 13 + (y - 7) * 0.117, 'r');
    d.rect(7, 6, 7, 1, 'k'); d.rect(8, 3, 5, 3, 'y'); d.rect(8, 3, 1, 3, 'k'); d.rect(12, 3, 1, 3, 'k');
    d.rect(8, 2, 5, 1, 'r'); d.rect(9, 1, 3, 1, 'r'); d.rect(10, 0, 1, 1, 'r');
    d.rect(10, 16, 1, 3, 'k');
    d.poly([[24, 12], [24, 20], [19.4, 20]], 'r'); d.poly([[25, 13.5], [25, 20], [28.6, 20]], 'y');
    d.poly([[19, 21], [29.4, 21], [27.4, 24], [21, 24]], 'k');
    d.px([[20, 8], [21, 9], [22, 8]], 'k');
    for (const [x, y, n] of [[2, 27, 4], [9, 26, 3], [15, 28, 4], [22, 26, 4], [26, 28, 3], [19, 25, 2], [6, 29, 3], [13, 25, 2]]) d.rect(x, y, n, 1, 'v');
  }) });
B.push({ id: 'cabin', name: '가을 산 오두막', kind: 'color', bg: '#fdf1e0', off: 'wv',
  pal: { m: '#7c93ad', w: '#ffffff', o: '#e8802f', r: '#cf3f33', y: '#f3b933', t: '#8a5b3d', k: '#4c3a35', b: '#5aa6c4', g: '#8aa650', v: '#d9eef4' },
  rows: draw(30, 30, d => {
    d.poly([[8, 1], [18.5, 16], [-3, 16]], 'm'); d.poly([[21, 3], [31, 17], [11, 17]], 'm');
    d.poly([[8, 1], [11, 5.5], [9.4, 6.4], [8, 5], [6.4, 6.6], [5.2, 5]], 'w');
    d.poly([[21, 3], [24, 7.2], [22.4, 8], [21, 6.6], [19.6, 8.2], [18, 7.2]], 'w');
    d.rect(0, 16, 30, 7, 'g');
    d.rect(0, 23, 30, 7, 'b');
    d.ell(4, 13.5, 3.6, 4.4, 'o'); d.rect(3, 17, 2, 4, 'k');
    d.ell(26, 13, 3.6, 4.6, 'r'); d.rect(25, 17, 2, 4, 'k');
    d.ell(20.6, 16, 2.4, 3.2, 'y'); d.rect(20, 18, 1, 3, 'k');
    d.rect(9, 15, 9, 7, 't'); d.poly([[7.4, 15], [13.5, 9.6], [19.6, 15]], 'r');
    d.rect(16, 9, 2, 4, 'k'); d.ell(18, 7, 1.6, 1.2, 'w');
    d.rect(12, 18, 3, 4, 'k'); d.rect(10, 16, 1, 2, 'y'); d.rect(16, 16, 1, 2, 'y');
    for (const [x, y, n] of [[1, 25, 5], [9, 24, 4], [16, 26, 6], [24, 24, 4], [4, 28, 6], [22, 28, 5], [13, 28, 3]]) d.rect(x, y, n, 1, 'v');
    d.px([[7, 24], [3, 26], [8, 27]], 'o'); d.px([[14, 25], [18, 28], [11, 27]], 'r'); d.px([[22, 25], [27, 26]], 'y');
  }) });
B.push({ id: 'moon', name: '달밤의 고양이', kind: 'bw', bg: '#24304f', off: 'yslc',
  pal: { n: '#2b3a63', y: '#fbe6a2', l: '#f0d27e', s: '#fff6cf', k: '#141722', t: '#8a4038', c: '#c0685a', g: '#ffd45e' },
  rows: draw(30, 30, d => {
    d.rect(0, 0, 30, 30, 'n');
    d.ell(17, 11, 9.3, 9.3, 'y'); d.ell(21, 7, 1.7, 1.5, 'l'); d.ell(11, 9, 1.3, 1.6, 'l');
    d.px([[2, 2], [5, 6], [1, 10], [6, 1], [27, 2], [29, 7], [4, 14], [28, 13], [3, 5], [25, 0], [11, 1], [7, 11], [1, 17], [29, 18]], 's');
    d.poly([[-1, 21.6], [31, 21.6], [31, 31], [-1, 31]], 't');
    d.paint((x, y) => y > 22 && (Math.floor(y) % 3 === 0 ? true : (Math.floor(x) + (Math.floor(y / 3) % 2 ? 2 : 0)) % 4 === 0), 'c');
    d.ell(16, 18, 3.6, 5, 'k'); d.ell(16.5, 10.5, 3, 2.7, 'k');
    d.poly([[13.6, 10], [13.6, 5.6], [16.4, 8.4]], 'k'); d.poly([[19.4, 10], [19.4, 5.6], [16.6, 8.4]], 'k');
    d.rect(12, 20, 8, 2, 'k');
    d.rect(8, 20, 5, 2, 'k'); d.rect(7, 17, 2, 4, 'k'); d.rect(8, 16, 2, 1, 'k');
    d.rect(24, 16, 4, 6, 't'); d.rect(23, 15, 6, 1, 'k');
  }) });

module.exports = { single: S, big: B };
