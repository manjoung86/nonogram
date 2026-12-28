// 브라우저 콘솔용 넘어가기 점검: 기록을 바꿔 가며 마지막 퍼즐을 풀고 완성 화면의 버튼을 실제로 눌러 본다. 저장된 기록을 지우니 개발용으로만 쓴다(autoplay.js를 먼저 불러온다)
window.flow = async (from = 1, to = 4) => {
  const bad = [], out = [], ok = (v, why) => { if (!v) bad.push(why); };
  const go = () => document.querySelector('#done .next'), tabs = ['bw', 'color', 'album'];
  const idsOf = (n, tab) => groupsOf(n).filter(g => g.tab === tab).flatMap(g => g.ids);
  const lock = () => document.querySelectorAll('.stage button')[1];
  for (const tab of tabs) {
    save.solved = {}; save.boards = {}; save.last = null; save.at = { bw: 1, color: 1, album: 1 }; save.tab = tab;
    for (let n = 1; n < from; n++) idsOf(n, tab).forEach(id => { save.solved[id] = '2026-01-01'; });
    if (P) leave();
    toStage(from);
    for (let n = from; n <= to; n++) {
      const ids = idsOf(n, tab), say = `${tab} 스테이지 ${n}`;
      ok(lock().disabled, `${say}: 다 풀기 전에 다음이 열려 있다`);
      // 뒤에서부터 풀어도, 묶음 중간이 마지막이어도 되게 가운데 두 개만 남기고 채운다
      const mid = ids.length >> 1, left = [ids[mid], ids[mid - 1]];
      ids.forEach(id => { if (!left.includes(id)) save.solved[id] = '2026-01-01'; });
      const a = await autoplay([left[0]]);
      ok(!a.failed.length && go().textContent === '다음 퍼즐', `${say}: 하나 남았는데 버튼이 ${go().textContent}`);
      go().click();
      ok(P && P.id === left[1], `${say}: 남은 퍼즐이 아니라 ${P && P.id}가 열렸다`);
      const b = await autoplay([left[1]]);
      ok(!b.failed.length && go().textContent === passTo(n + 1), `${say}: 다 풀었는데 버튼이 ${go().textContent}`);
      out.push(`${say} → ${go().textContent}`);
      if (n % 2) go().click(); // 완성 화면의 버튼으로 넘어가기
      else { // 목록으로 나와서 카드로 넘어가기
        $('back').click();
        ok(!lock().disabled, `${say}: 다 풀었는데 자물쇠가 남아 있다`);
        const card = [...document.querySelectorAll('.resume')].find(x => x.textContent.includes('넘어가기'));
        ok(card, `${say}: 목록에 넘어가기 카드가 없다`);
        if (card) card.click();
      }
      ok(!P && save.tab === tab && save.at[tab] === n + 1 && document.querySelector('.stage p').textContent.startsWith(`스테이지 ${n + 1}0`), `${say}: 다음 스테이지 목록이 아니다`);
      ok(tabs.every(t => t === tab || save.at[t] === 1), `${say}: 다른 탭까지 넘어갔다`);
      const first = document.querySelector('.tile');
      first.click();
      ok(P && P.id === idsOf(n + 1, tab)[0] && !solved, `${say}: 다음 스테이지의 첫 퍼즐이 열리지 않는다`);
      $('back').click();
    }
  }
  return { out, bad };
};
