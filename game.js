const state = { age: 47, group: '', trust: 3, alive: 100, timer: null };

function addLog(id, text, cls = '') {
  const box = document.getElementById(id);
  const div = document.createElement('div');
  div.className = 'log-item ' + cls;
  div.innerHTML = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function showOnly(screenId, badge, aliveCount) {
  ['screen-start','screen-bribe','screen-dark','screen-briefcase','screen-final','screen-end']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById(screenId).classList.remove('hidden');
  document.getElementById('stage-badge').innerText = badge;
  if (typeof aliveCount === 'number') {
    state.alive = aliveCount;
    document.getElementById('alive-info').innerText = `Còn lại: ${aliveCount} người`;
  }
}

function enterCube(age, group, trust) {
  state.age = age; state.group = group; state.trust = trust;
  showOnly('screen-bribe', `THÍ SINH #${age} • VÒNG 2`, 55);
  addLog('log-2', 'Sau vòng loại 25 người và đêm đầu, còn 55 người.', 'log-system');
  addLog('log-2', 'Mức tiền cám dỗ đội trưởng đang là $100,000.');
}

function takeBribe() {
  finishGame(false, `Bạn nhận $100,000 nhưng cả nhóm ${state.group} bị loại!`);
}

function refuseBribe() {
  state.trust += 1;
  addLog('log-2', 'Bạn từ chối tiền để giữ đồng đội.', 'log-success');
  setTimeout(startDarkRoom, 1200);
}

function startDarkRoom() {
  showOnly('screen-dark', `THÍ SINH #${state.age} • VÒNG 3`, 20);
  let sec = 12;
  addLog('log-3', 'Rèm đen hạ xuống. Chỉ 1 người ra mới thắng $250,000.', 'log-system');
  state.timer = setInterval(() => {
    sec--;
    document.getElementById('timer-dark').innerText = `00:${sec < 10 ? '0' + sec : sec}`;
    if (sec <= 0) {
      clearInterval(state.timer);
      addLog('log-3', 'Hết giờ! Có người ra cùng lúc nên bị loại. Bạn an toàn!', 'log-success');
      setTimeout(startBriefcase, 1300);
    }
  }, 1000);
}

function stepOutDark() {
  clearInterval(state.timer);
  if (Math.random() < 0.7) finishGame(false, 'Có người khác cũng bước ra cùng lúc. Cả hai bị loại!');
  else finishGame(true, 'Không ai khác bước ra. Bạn thắng $250,000!');
}

function stayInDark() {
  clearInterval(state.timer);
  addLog('log-3', 'Bạn ở lại trong rèm đen và đi tiếp.', 'log-success');
  setTimeout(startBriefcase, 1000);
}

function startBriefcase() {
  showOnly('screen-briefcase', `THÍ SINH #${state.age} • VÒNG 4`, 12);
  addLog('log-4', 'Đối thủ nói cặp của bạn ghi "BỊ LOẠI".', 'log-system');
}

function bluffAndKeep() {
  state.trust += 1;
  addLog('log-4', 'Bạn giữ vững tâm lý và vào Top 5!', 'log-success');
  setTimeout(startFinal, 1100);
}

function swapBriefcase() {
  if (Math.random() < 0.55) {
    addLog('log-4', 'Bạn đổi sang cặp "AN TOÀN" và vào Top 5!', 'log-success');
    setTimeout(startFinal, 1100);
  } else finishGame(false, 'Cặp mới ghi "BỊ LOẠI". Bạn dừng cuộc chơi.');
}

function startFinal() {
  showOnly('screen-final', `THÍ SINH #${state.age} • CHUNG KẾT`, 5);
  let sec = 15;
  addLog('log-5', 'Top 5 đang ở Khối Lập Phương. Hết giờ mà còn >1 người sẽ cháy tiền!', 'log-danger');
  state.timer = setInterval(() => {
    sec--;
    document.getElementById('timer-final').innerText = `00:${sec < 10 ? '0' + sec : sec}`;
    if (sec <= 0) { clearInterval(state.timer); finishGame(false, 'Hết giờ! Tiền $250,000 bị thiêu rụi.'); }
  }, 1000);
}

function runRankedVote() {
  clearInterval(state.timer);
  const prob = Math.min(0.9, 0.25 + state.trust * 0.12);
  if (Math.random() < prob) finishGame(true, `Thí sinh #${state.age} dẫn đầu phiếu xếp hạng và thắng $250,000!`);
  else finishGame(false, 'Bạn về nhì sau bỏ phiếu xếp hạng nhưng nhận $10,000 từ MrBeast!');
}

function stepOutFinal() {
  clearInterval(state.timer);
  finishGame(false, 'Bạn rút lui nhường cơ hội và nhận $10,000 từ MrBeast!');
}

function finishGame(won, msg) {
  showOnly('screen-end', won ? 'CHIẾN THẮNG' : 'KẾT THÚC');
  const t = document.getElementById('end-title');
  t.innerText = won ? 'BẠN ĐÃ THẮNG $250,000!' : 'THỬ THÁCH KẾT THÚC';
  t.style.color = won ? '#2ecc71' : '#ff1e1e';
  document.getElementById('end-desc').innerText = msg;
}
