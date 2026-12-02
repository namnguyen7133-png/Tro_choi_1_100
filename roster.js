function formatProfileLabel(num) {
  const n = Number(num);
  const p = ROSTER[n] || (activeProfile && activeProfile.number === n ? activeProfile : null);
  if (!p) return `Thí sinh #${n}`;
  const info = [p.birthDate, p.birthTime, p.gender, p.deathDate, p.deathTime]
    .filter(Boolean)
    .join(' • ');
  const nameText = p.name || `Thí sinh #${n}`;
  return info ? `${nameText} (#${n} • ${info})` : `${nameText} (#${n})`;
}

function refreshRosterDisplay() {
  [1, 2, 3, 4, 5].forEach((slotNum) => {
    const el = document.getElementById(`age-slot-${slotNum}`);
    if (el && ROSTER[slotNum]) {
      const p = ROSTER[slotNum];
      const parts = [p.birthDate, p.birthTime, p.gender].filter(Boolean);
      el.textContent = parts.length
        ? `#${slotNum} ${p.name || 'Thí sinh'} (${parts.join(' • ')})`
        : `#${slotNum} ${p.name || 'Thí sinh'}`;
    }
  });

  const currentNum = activeProfile ? activeProfile.number : state.playerNumber;
  if (currentNum && ROSTER[currentNum]) {
    renderProfileByNumber(currentNum);
  }
}

const _origParseRosterText = parseRosterText;
parseRosterText = function (text) {
  _origParseRosterText(text);
  refreshRosterDisplay();
};

document.addEventListener('DOMContentLoaded', () => {
  const fileInput = document.getElementById('txt-file-input');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = String(ev.target.result || '');
        parseRosterText(content);
        const total = Object.keys(ROSTER).length;
        const statusEl = document.getElementById('roster-status');
        if (statusEl) {
          statusEl.textContent = `Đã nạp ${total} hồ sơ từ "${file.name}".`;
        }
      };
      reader.readAsText(file, 'UTF-8');
    });
  }
  refreshRosterDisplay();
});

const state = {
  age: 47,
  playerNumber: 47,
  group: '',
  trust: 3,
  alive: 100,
  timer: null
};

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
  ['screen-start', 'screen-bribe', 'screen-dark', 'screen-briefcase', 'screen-final', 'screen-end']
    .forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  const target = document.getElementById(screenId);
  if (target) target.classList.remove('hidden');
  const badgeEl = document.getElementById('stage-badge');
  if (badgeEl) badgeEl.innerText = badge;
  if (typeof aliveCount === 'number') {
    state.alive = aliveCount;
    const aliveEl = document.getElementById('alive-info');
    if (aliveEl) aliveEl.innerText = `Còn lại: ${aliveCount} người`;
  }
}

function spinLuckyNumber() {
  const minEl = document.getElementById('min-num');
  const maxEl = document.getElementById('max-num');
  let minVal = parseInt(minEl && minEl.value, 10);
  let maxVal = parseInt(maxEl && maxEl.value, 10);
  if (isNaN(minVal) || minVal < 1) minVal = 1;
  if (isNaN(maxVal) || maxVal < minVal) maxVal = 100;

  const picked = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;
  state.playerNumber = picked;
  renderProfileByNumber(picked);

  const numEl = document.getElementById('lucky-num');
  if (numEl) numEl.innerText = String(picked).padStart(2, '0');

  const msgEl = document.getElementById('lucky-msg');
  if (msgEl) {
    const p = ROSTER[picked];
    msgEl.innerText = p && p.name
      ? `Đã chọn số ${picked}: ${p.name}. Bấm "Vào vòng chơi" để bắt đầu.`
      : `Đã chọn số ${picked}. Bấm "Vào vòng chơi" để bắt đầu.`;
  }
}

function startGameWithSelected() {
  const num = activeProfile ? activeProfile.number : state.playerNumber;
  const ageVal = state.age || num || 47;
  enterCube(ageVal, getGroupByAge(ageVal), 3, num);
}

function enterCube(age, group, trust, rosterNum) {
  clearInterval(state.timer);
  state.age = age;
  const num = Number(rosterNum) || state.playerNumber || Number(age) || 47;
  state.playerNumber = num;
  renderProfileByNumber(num);

  state.group = group || getGroupByAge(age);
  state.trust = trust || (age >= 40 && age < 50 ? 4 : 3);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('bribe');

  const who = formatProfileLabel(num);
  showOnly('screen-bribe', `${who} • VÒNG 2/5`, 55);

  const log2 = document.getElementById('log-2');
  if (log2) log2.innerHTML = '';
  addLog('log-2', `<b>Hướng dẫn:</b> Bạn đang điều khiển <b>${who}</b> (${state.group}). Chọn 1 nút bên dưới.`, 'log-system');
  addLog('log-2', `Tiền đội trưởng đang là <b>$100,000</b>. Nhận tiền sẽ loại cả nhóm của bạn.`);
}

function takeBribe() {
  finishGame(false, `${formatProfileLabel(state.playerNumber)} nhận $100,000, khiến toàn bộ ${state.group} bị loại!`);
}

function refuseBribe() {
  state.trust += 1;
  addLog('log-2', `${formatProfileLabel(state.playerNumber)} từ chối $100,000 để giữ nhóm. Sang Vòng 3...`, 'log-success');
  setTimeout(startDarkRoom, 900);
}

function startDarkRoom() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('dark');
  const who = formatProfileLabel(state.playerNumber);
  showOnly('screen-dark', `${who} • VÒNG 3/5`, 20);

  const log3 = document.getElementById('log-3');
  if (log3) log3.innerHTML = '';
  let sec = 12;
  const timerEl = document.getElementById('timer-dark');
  if (timerEl) timerEl.innerText = '00:12';

  addLog('log-3', `<b>Hướng dẫn:</b> Bấm <b>Bước ra nhận tiền</b> nếu liều ăn $250,000, hoặc <b>Ở lại trong rèm</b>.`, 'log-system');
  state.timer = setInterval(() => {
    sec--;
    if (timerEl) timerEl.innerText = `00:${sec < 10 ? '0' + sec : sec}`;
    if (sec <= 0) {
      clearInterval(state.timer);
      addLog('log-3', `Hết giờ! Có người ra cùng lúc nên bị loại. ${who} an toàn sang Vòng 4!`, 'log-success');
      setTimeout(startBriefcase, 1000);
    }
  }, 1000);
}

function stepOutDark() {
  clearInterval(state.timer);
  const who = formatProfileLabel(state.playerNumber);
  if (Math.random() < 0.7) finishGame(false, `${who} bước ra nhưng có người khác ra cùng lúc. Cả hai bị loại!`);
  else finishGame(true, `${who} bước ra một mình thành công và thắng $250,000!`);
}

function stayInDark() {
  clearInterval(state.timer);
  addLog('log-3', `${formatProfileLabel(state.playerNumber)} ở lại trong rèm đen an toàn. Sang Vòng 4...`, 'log-success');
  setTimeout(startBriefcase, 800);
}

function startBriefcase() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('briefcase');
  const who = formatProfileLabel(state.playerNumber);
  showOnly('screen-briefcase', `${who} • VÒNG 4/5`, 12);

  const log4 = document.getElementById('log-4');
  if (log4) log4.innerHTML = '';
  addLog('log-4', `<b>Hướng dẫn:</b> Đối thủ bảo cặp của ${who} ghi "BỊ LOẠI". Chọn <b>Giữ chắc cặp</b> hoặc <b>Đổi sang cặp khác</b>.`, 'log-system');
}

function bluffAndKeep() {
  state.trust += 1;
  addLog('log-4', `${formatProfileLabel(state.playerNumber)} giữ vững chiếc cặp và vào Chung kết Top 5!`, 'log-success');
  setTimeout(startFinal, 800);
}

function swapBriefcase() {
  const who = formatProfileLabel(state.playerNumber);
  if (Math.random() < 0.55) {
    addLog('log-4', `Chiếc cặp mới ghi "AN TOÀN". ${who} vào Chung kết Top 5!`, 'log-success');
    setTimeout(startFinal, 800);
  } else {
    finishGame(false, `Chiếc cặp ${who} chọn ghi "BỊ LOẠI". Dừng cuộc chơi.`);
  }
}

function startFinal() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('final');
  const who = formatProfileLabel(state.playerNumber);
  showOnly('screen-final', `${who} • CHUNG KẾT`, 5);

  const log5 = document.getElementById('log-5');
  if (log5) log5.innerHTML = '';
  let sec = 15;
  const timerEl = document.getElementById('timer-final');
  if (timerEl) timerEl.innerText = '00:15';

  addLog('log-5', `<b>Hướng dẫn:</b> Bấm <b>Bỏ phiếu xếp hạng</b> trước khi hết giờ để phân định thắng $250,000, hoặc <b>Rút lui</b> nhận $10,000.`, 'log-danger');
  state.timer = setInterval(() => {
    sec--;
    if (timerEl) timerEl.innerText = `00:${sec < 10 ? '0' + sec : sec}`;
    if (sec <= 0) {
      clearInterval(state.timer);
      finishGame(false, `Hết giờ! Không thống nhất được ai rời đi, tiền $250,000 bị thiêu rụi.`);
    }
  }, 1000);
}

function runRankedVote() {
  clearInterval(state.timer);
  const who = formatProfileLabel(state.playerNumber);
  const prob = Math.min(0.9, 0.25 + state.trust * 0.12);
  if (Math.random() < prob) finishGame(true, `${who} xếp hạng cao nhất và thắng trọn $250,000!`);
  else finishGame(false, `Kết thúc bỏ phiếu xếp hạng: ${who} nhận $10,000 từ MrBeast.`);
}

function stepOutFinal() {
  clearInterval(state.timer);
  finishGame(false, `${formatProfileLabel(state.playerNumber)} rút lui nhường cơ hội và nhận $10,000 từ MrBeast.`);
}

function finishGame(won, msg) {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === 'function') setNarrativeStage(won ? 'final' : 'dark', msg);
  showOnly('screen-end', won ? 'CHIẾN THẮNG' : 'KẾT THÚC');
  const t = document.getElementById('end-title');
  if (t) {
    t.innerText = won ? 'BẠN ĐÃ THẮNG $250,000!' : 'THỬ THÁCH KẾT THÚC';
    t.style.color = won ? '#2ecc71' : '#ff1e1e';
  }
  const d = document.getElementById('end-desc');
  if (d) d.innerText = msg;
}

const NARRATIVES = {
  start: {
    title: 'Mở đầu (00:00)',
    sec: 0,
    before: '100 người từ 1 đến 100 tuổi tranh $250,000. Chính người chơi sẽ quyết định ai xứng đáng thắng.',
    after: 'Bấm Quay số hoặc chọn tuổi để nhập vai và đi qua từng vòng loại.'
  },
  bribe: {
    title: 'Đội trưởng & Cám dỗ (05:39)',
    sec: 339,
    before: 'Mức tiền đội trưởng đang là $100,000. Ai nhận sẽ được tiền nhưng cả nhóm tuổi sẽ bị loại.',
    after: 'Trong video, thí sinh 30 tuổi nhận $100,000 vì con trai khiến cả nhóm bị loại.'
  },
  dark: {
    title: 'Căn phòng tối (17:05)',
    sec: 1025,
    before: 'Rèm đen kéo kín. Chỉ 1 người bước ra mới thắng $250,000; từ 2 người trở lên sẽ bị loại.',
    after: 'Trong video, 42 tuổi tuyên bố bước ra nhưng một người nhóm 50 cũng ra vào 2 giây cuối.'
  },
  briefcase: {
    title: 'Chiếc cặp quyết định (21:46)',
    sec: 1306,
    before: "Các chiếc cặp ghi 'An toàn' hoặc 'Bị loại'. Đọc tâm lý đối thủ để giữ hay đổi cặp.",
    after: 'Thật thà hay đánh lừa đều có rủi ro; chọn đúng giúp bạn vào Top 5.'
  },
  final: {
    title: 'Chung kết Khối lập phương (35:10)',
    sec: 2110,
    before: 'Top 5 ở khối lập phương lớn. Hết giờ mà còn >1 người sẽ cháy tiền. Dùng Bỏ phiếu xếp hạng để chọn người thắng.',
    after: 'Trong video, nhóm dùng Bỏ phiếu xếp hạng và thí sinh 47 tuổi thắng $250,000.'
  }
};

let currentStageKey = 'start';

function setNarrativeStage(key, customAfter) {
  currentStageKey = key;
  const item = NARRATIVES[key] || NARRATIVES.start;
  const titleEl = document.getElementById('guide-title');
  const contentEl = document.getElementById('guide-content');
  const ytEl = document.getElementById('yt-jump-link');

  if (titleEl) titleEl.innerText = item.title;
  const after = customAfter ? `${item.after}\n\nKết quả vừa rồi: ${customAfter}` : item.after;
  if (contentEl) {
    contentEl.innerText = `Hồ sơ hiện tại: ${formatProfileLabel(state.playerNumber)}\n\nTRƯỚC VÒNG:\n${item.before}\n\nSAU VÒNG / DIỄN GIẢI:\n${after}`;
  }
  if (ytEl) ytEl.href = `https://www.youtube.com/watch?v=l-nMKJ5J3Uc&t=${item.sec}s`;
}

function switchTab(tab) {
  const isGuide = tab === 'guide';
  const viewGuide = document.getElementById('view-guide');
  const viewPlay = document.getElementById('view-play');
  const tabGuide = document.getElementById('tab-guide');
  const tabPlay = document.getElementById('tab-play');

  if (viewGuide) viewGuide.classList.toggle('hidden', !isGuide);
  if (viewPlay) viewPlay.classList.toggle('hidden', isGuide);
  if (tabGuide) tabGuide.classList.toggle('active', isGuide);
  if (tabPlay) tabPlay.classList.toggle('active', !isGuide);

  if (isGuide) setNarrativeStage(currentStageKey);
  else if (window.speechSynthesis) speechSynthesis.cancel();
}

function speakGuide() {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const contentEl = document.getElementById('guide-content');
  if (!contentEl) return;
  const utter = new SpeechSynthesisUtterance(contentEl.innerText);
  utter.lang = 'vi-VN';
  speechSynthesis.speak(utter);
}
