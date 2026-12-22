// 브라우저 콘솔용 자동 풀이: 실제 손가락과 같은 누르기·끌기 이벤트로 모든 퍼즐을 푼다. 저장된 기록을 지우니 개발용으로만 쓴다
window.autoplay = async ids => {
  cv.setPointerCapture = () => {};
  const fire = (type, x, y) => {
    const r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: r.left + x, clientY: r.top + y, bubbles: true, cancelable: true, buttons: type === 'pointerup' ? 0 : 1 }));
  };
  const drag = (x1, y1, x2, y2) => {
    fire('pointerdown', x1, y1);
    for (let i = 1; i <= 6; i++) fire('pointermove', x1 + (x2 - x1) * i / 6, y1 + (y2 - y1) * i / 6);
    fire('pointerup', x2, y2);
  };
  const failed = [];
  for (const id of ids) {
    delete save.solved[id]; delete save.boards[id];
    open(id);
    const goal = Engine.goalOf(P);
    for (let c = 1; c <= inks.length; c++) {
      document.querySelector(`.ink[data-v="${c}"]`).click();
      for (let y = 0; y < H; y++) for (let x = 0; x < W && !solved; x++) {
        if (goal[y][x] !== c) continue;
        const gx = box.x - box.gw + 2, gy = box.y - box.gh + 2;
        if (box.scroll) { // 숫자 쪽을 끌어 그 칸이 보이게 옮긴다
          drag(gx, gy, gx + view.ox - x * view.s, gy);
          drag(gx, gy, gx, gy + view.oy - Math.max(0, y - 3) * view.s);
        }
        const last = Math.floor((view.ox + box.vw) / view.s) - 1;
        let e = x;
        while (e + 1 < W && e + 1 <= last && goal[y][e + 1] === c) e++;
        const X = i => box.x - view.ox + (i + 0.5) * view.s, Y = box.y - view.oy + (y + 0.5) * view.s;
        drag(X(x), Y, X(e), Y);
        x = e;
      }
    }
    if (!solved) failed.push(id);
    await new Promise(r => setTimeout(r, 0));
  }
  return { played: ids.length, failed };
};

// 방향 패드와 버튼만으로 푼다. 버튼을 누른 채 패드를 움직이는 이어 칠하기를 쓴다
window.autoplayPad = async ids => {
  const send = (el, type, id, x = 0, y = 0) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, cancelable: true }));
  pad.setPointerCapture = () => {};
  const press = dir => {
    const r = pad.getBoundingClientRect(), [dx, dy] = WAYS[dir];
    send(pad, 'pointerdown', 1, r.left + r.width / 2 + dx * 60, r.top + r.height / 2 + dy * 60);
    send(pad, 'pointerup', 1);
  };
  const failed = [];
  for (const id of ids) {
    delete save.solved[id]; delete save.boards[id];
    open(id);
    document.querySelectorAll('.ink').forEach(b => { b.setPointerCapture = () => {}; });
    const goal = Engine.goalOf(P);
    press('right'); // 커서 보이기
    for (let c = 1; c <= inks.length; c++) {
      const key = document.querySelector(`.ink[data-v="${c}"]`);
      for (let y = 0; y < H; y++) for (let x = 0; x < W && !solved; x++) {
        if (goal[y][x] !== c) continue;
        while (cursor.y !== y) press(cursor.y < y ? 'down' : 'up');
        while (cursor.x !== x) press(cursor.x < x ? 'right' : 'left');
        send(key, 'pointerdown', 2);
        while (x + 1 < W && goal[y][x + 1] === c) { press('right'); x++; }
        send(key, 'pointerup', 2);
      }
    }
    if (!solved) failed.push(id);
    await new Promise(r => setTimeout(r, 0));
  }
  return { played: ids.length, failed };
};
