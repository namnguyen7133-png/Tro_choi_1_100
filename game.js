const state = { age: 47, group: '', trust: 3, alive: 100, timer: null };

function getGroupByAge(age) {
  if (age <= 17) return 'Nhóm dưới 18';
  if (age < 40) return `Nhóm tuổi ${Math.floor(age / 10) * 10}s`;
  if (age < 50) return 'Liên minh tuổi 40';
  return 'Nhóm lớn tuổi';
}

function addLog(id, text, cls = '') {
  const box = document.getElementById(id);
  if (!box) return;
  const div = document.createElement('div');
  div.className = 'log-item ' + cls;
  div.innerHTML = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function showOnly(screenId, badge, aliveCount) {
  ['screen-start','screen-bribe','screen-dark','screen-briefcase','screen-final','screen-end']
    .forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  const target = document.getElementById(screenId);
  if (target) target.classList.remove('hidden');
  document.getElementById('stage-badge').innerText = badge;
  if (typeof aliveCount === 'number') {
    state.alive = aliveCount;
    document.getElementById('alive-info').innerText = `Còn lại: ${aliveCount} người`;
  }
}

function enterCube(age, group, trust) {
  clearInterval(state.timer);
  state.age = age;
  state.group = group || getGroupByAge(age);
  state.trust = trust || (age >= 40 && age < 50 ? 4 : 3);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('bribe');
  showOnly('screen-bribe', `BẠN #${age} • VÒNG 2/5`, 55);
  document.getElementById('log-2').innerHTML = '';
  addLog('log-2', `<b>Hướng dẫn:</b> Bạn là thí sinh <b>#${age}</b> (${state.group}). Chọn 1 nút bên dưới.`, 'log-system');
  addLog('log-2', `Tiền đội trưởng đang là <b>$100,000</b>. Nhận tiền sẽ loại cả nhóm của bạn.`);
}

function takeBribe() {
  finishGame(false, `Thí sinh #${state.age} nhận $100,000, khiến toàn bộ ${state.group} bị loại!`);
}

function refuseBribe() {
  state.trust += 1;
  addLog('log-2', `Bạn từ chối $100,000 để giữ nhóm. Sang Vòng 3...`, 'log-success');
  setTimeout(startDarkRoom, 900);
}

function startDarkRoom() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('dark');
  showOnly('screen-dark', `BẠN #${state.age} • VÒNG 3/5`, 20);
  document.getElementById('log-3').innerHTML = '';
  let sec = 12;
  document.getElementById('timer-dark').innerText = '00:12';
  addLog('log-3', `<b>Hướng dẫn:</b> Bấm <b>Bước ra nhận tiền</b> nếu liều ăn $250,000, hoặc <b>Ở lại trong rèm</b>.`, 'log-system');
  state.timer = setInterval(() => {
    sec--;
    document.getElementById('timer-dark').innerText = `00:${sec < 10 ? '0' + sec : sec}`;
    if (sec <= 0) {
      clearInterval(state.timer);
      addLog('log-3', `Hết giờ! Có người ra cùng lúc nên bị loại. Bạn an toàn sang Vòng 4!`, 'log-success');
      setTimeout(startBriefcase, 1000);
    }
  }, 1000);
}

function stepOutDark() {
  clearInterval(state.timer);
  if (Math.random() < 0.7) finishGame(false, `Thí sinh #${state.age} bước ra nhưng có người khác ra cùng lúc. Cả hai bị loại!`);
  else finishGame(true, `Thí sinh #${state.age} bước ra một mình thành công và thắng $250,000!`);
}

function stayInDark() {
  clearInterval(state.timer);
  addLog('log-3', `Bạn ở lại trong rèm đen an toàn. Sang Vòng 4...`, 'log-success');
  setTimeout(startBriefcase, 800);
}

function startBriefcase() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('briefcase');
  showOnly('screen-briefcase', `BẠN #${state.age} • VÒNG 4/5`, 12);
  document.getElementById('log-4').innerHTML = '';
  addLog('log-4', `<b>Hướng dẫn:</b> Đối thủ bảo cặp của bạn ghi "BỊ LOẠI". Chọn <b>Giữ chắc cặp</b> hoặc <b>Đổi sang cặp khác</b>.`, 'log-system');
}

function bluffAndKeep() {
  state.trust += 1;
  addLog('log-4', `Bạn giữ vững chiếc cặp và vào Chung kết Top 5!`, 'log-success');
  setTimeout(startFinal, 800);
}

function swapBriefcase() {
  if (Math.random() < 0.55) {
    addLog('log-4', `Chiếc cặp mới ghi "AN TOÀN". Bạn vào Chung kết Top 5!`, 'log-success');
    setTimeout(startFinal, 800);
  } else finishGame(false, `Chiếc cặp bạn chọn ghi "BỊ LOẠI". Thí sinh #${state.age} dừng cuộc chơi.`);
}

function startFinal() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('final');
  showOnly('screen-final', `BẠN #${state.age} • CHUNG KẾT`, 5);
  document.getElementById('log-5').innerHTML = '';
  let sec = 15;
  document.getElementById('timer-final').innerText = '00:15';
  addLog('log-5', `<b>Hướng dẫn:</b> Bấm <b>Bỏ phiếu xếp hạng</b> trước khi hết giờ để phân định thắng $250,000, hoặc <b>Rút lui</b> nhận $10,000.`, 'log-danger');
  state.timer = setInterval(() => {
    sec--;
    document.getElementById('timer-final').innerText = `00:${sec < 10 ? '0' + sec : sec}`;
    if (sec <= 0) {
      clearInterval(state.timer);
      finishGame(false, `Hết giờ! Không thống nhất được ai rời đi, tiền $250,000 bị thiêu rụi.`);
    }
  }, 1000);
}

function runRankedVote() {
  clearInterval(state.timer);
  const prob = Math.min(0.9, 0.25 + state.trust * 0.12);
  if (Math.random() < prob) finishGame(true, `Thí sinh #${state.age} xếp hạng cao nhất và thắng trọn $250,000!`);
  else finishGame(false, `Kết thúc bỏ phiếu xếp hạng: Thí sinh #${state.age} nhận $10,000 từ MrBeast.`);
}

function stepOutFinal() {
  clearInterval(state.timer);
  finishGame(false, `Thí sinh #${state.age} rút lui nhường cơ hội và nhận $10,000 từ MrBeast.`);
}

function finishGame(won, msg) {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === 'function') setNarrativeStage(won ? 'final' : 'dark', msg);
  showOnly('screen-end', won ? 'CHIẾN THẮNG' : 'KẾT THÚC');
  const t = document.getElementById('end-title');
  t.innerText = won ? 'BẠN ĐÃ THẮNG $250,000!' : 'THỬ THÁCH KẾT THÚC';
  t.style.color = won ? '#2ecc71' : '#ff1e1e';
  document.getElementById('end-desc').innerText = msg;
}
