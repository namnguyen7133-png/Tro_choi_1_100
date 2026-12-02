const TEAM_TARGET_SIZE = 80;

const state = {
  age: 47,
  playerNumber: 47,
  group: '',
  trust: 3,
  alive: 100,
  timer: null,
  teamMembers: [],
  teamSize: TEAM_TARGET_SIZE
};

function getCombinedRosterPool() {
  const merged = {};
  if (typeof window !== 'undefined' && window.CUSTOM_ROSTER && typeof window.CUSTOM_ROSTER === 'object') {
    Object.values(window.CUSTOM_ROSTER).forEach((item, idx) => {
      if (!item) return;
      const num = Number(item.number) || idx + 1;
      merged[num] = { ...item, number: num };
    });
  }
  if (typeof ROSTER !== 'undefined' && ROSTER && typeof ROSTER === 'object') {
    Object.keys(ROSTER).forEach((key) => {
      const item = ROSTER[key];
      if (!item) return;
      const num = Number(item.number) || Number(key) || 1;
      merged[num] = { ...merged[num], ...item, number: num };
    });
  }
  return merged;
}

function getPersonRecord(num) {
  const n = Number(num) || 1;
  if (typeof ROSTER !== 'undefined' && ROSTER && ROSTER[n]) {
    return { ...ROSTER[n], number: n };
  }
  if (typeof activeProfile !== 'undefined' && activeProfile && Number(activeProfile.number) === n) {
    return { ...activeProfile, number: n };
  }
  if (typeof window !== 'undefined' && window.CUSTOM_ROSTER && window.CUSTOM_ROSTER[n]) {
    return { ...window.CUSTOM_ROSTER[n], number: n };
  }
  return {
    number: n,
    name: `Thí sinh #${n}`,
    birthDate: '',
    birthTime: '',
    gender: '',
    deathDate: '',
    deathTime: ''
  };
}

function formatProfileLabel(num) {
  const n = Number(num);
  const p =
    (typeof ROSTER !== 'undefined' && ROSTER && ROSTER[n]) ||
    (typeof activeProfile !== 'undefined' && activeProfile && Number(activeProfile.number) === n ? activeProfile : null) ||
    (typeof window !== 'undefined' && window.CUSTOM_ROSTER && window.CUSTOM_ROSTER[n]) ||
    null;
  if (!p) return `Thí sinh #${n}`;
  const info = [p.birthDate, p.birthTime, p.gender, p.deathDate, p.deathTime]
    .filter(Boolean)
    .join(' • ');
  const nameText = p.name || `Thí sinh #${n}`;
  return info ? `${nameText} (#${n} • ${info})` : `${nameText} (#${n})`;
}

function formatTeamMemberLine(member, indexLabel = '') {
  const rolePrefix = member.role === 'Đội trưởng' ? '<b>[ĐỘI TRƯỞNG]</b> ' : indexLabel ? `${indexLabel} ` : '';
  const extra = [member.birthDate, member.birthTime, member.gender].filter(Boolean).join(' • ');
  return `${rolePrefix}#${member.number} — ${member.name || `Thí sinh #${member.number}`}${extra ? ` (${extra})` : ''}`;
}

function buildTeam80WithLeader(leaderNum, totalSize = TEAM_TARGET_SIZE) {
  const targetCount = Math.max(1, Number(totalSize) || TEAM_TARGET_SIZE);
  const members = [];
  const capNum = Number(leaderNum) || 1;
  const leaderRec = getPersonRecord(capNum);

  // 1. Luôn đưa người chơi hiện tại (Đội trưởng) vào vị trí đầu tiên của đội
  members.push({
    number: capNum,
    name: leaderRec.name || `Thí sinh #${capNum}`,
    birthDate: leaderRec.birthDate || '',
    birthTime: leaderRec.birthTime || '',
    gender: leaderRec.gender || '',
    role: 'Đội trưởng'
  });

  // 2. Ưu tiên lấy các thí sinh khác từ ROSTER / window.CUSTOM_ROSTER (danhsach.txt)
  const pool = getCombinedRosterPool();
  const sortedEntries = Object.values(pool).sort((a, b) => Number(a.number) - Number(b.number));
  for (const person of sortedEntries) {
    if (members.length >= targetCount) break;
    const pNum = Number(person.number);
    if (!pNum || pNum === capNum) continue;
    if (members.some((m) => Number(m.number) === pNum)) continue;
    members.push({
      number: pNum,
      name: person.name || `Thí sinh #${pNum}`,
      birthDate: person.birthDate || '',
      birthTime: person.birthTime || '',
      gender: person.gender || '',
      role: 'Thành viên'
    });
  }

  // 3. Tự động bù thêm thành viên cho đủ đúng 80 người nếu thiếu
  let candidateNum = 1;
  while (members.length < targetCount) {
    const exists = members.some((m) => Number(m.number) === candidateNum);
    if (!exists) {
      const fromPool = pool[candidateNum];
      members.push({
        number: candidateNum,
        name: (fromPool && fromPool.name) || `Thành viên đội #${candidateNum}`,
        birthDate: (fromPool && fromPool.birthDate) || '',
        birthTime: (fromPool && fromPool.birthTime) || '',
        gender: (fromPool && fromPool.gender) || '',
        role: 'Thành viên'
      });
    }
    candidateNum += 1;
  }

  return members.slice(0, targetCount);
}

function ensureTeam80Box() {
  let box = document.getElementById('team-80-roster-box');
  if (box) return box;

  const bribeScreen = document.getElementById('screen-bribe');
  const parent = bribeScreen || document.body;

  box = document.createElement('div');
  box.id = 'team-80-roster-box';
  box.style.cssText =
    'margin-top:12px;padding:12px;border:1px solid #2e3342;border-radius:10px;background:#191b22;color:#f3f4f6;font-size:0.94rem;';
  parent.appendChild(box);
  return box;
}

function renderTeam80Display(members, logId = 'log-2') {
  const list = Array.isArray(members) && members.length ? members : buildTeam80WithLeader(state.playerNumber, state.teamSize);
  const captain = list[0];
  const rowsHtml = list
    .map(
      (m, idx) =>
        `<div style="padding:4px 0;border-bottom:1px dashed #242938;"><b>${idx + 1}/${list.length}.</b> ${formatTeamMemberLine(m)}</div>`
    )
    .join('');

  const summaryEl = document.getElementById('team-leader-summary');
  const listEl = document.getElementById('team-80-list');

  if (summaryEl && listEl) {
    summaryEl.innerHTML = `<b>ĐỘI TRƯỞNG (Vị trí #1):</b> ${captain ? formatTeamMemberLine(captain) : formatProfileLabel(state.playerNumber)} — <b>Quân số đội: ${list.length} người</b>`;
    listEl.innerHTML = rowsHtml;
  } else {
    const box = ensureTeam80Box();
    box.innerHTML = `
      <div style="padding:8px 10px;margin-bottom:8px;border:1px solid #f59e0b;border-radius:8px;background:#242836;">
        <b>ĐỘI TRƯỞNG (Vị trí #1):</b> ${captain ? formatTeamMemberLine(captain) : formatProfileLabel(state.playerNumber)} — <b>Quân số đội: ${list.length} người</b>
      </div>
      <div style="max-height:220px;overflow-y:auto;padding:8px 10px;border:1px solid #232836;border-radius:8px;background:#0d0f14;">
        ${rowsHtml}
      </div>
    `;
  }

  addLog(
    logId,
    `<b>Đội trưởng (đã đưa vào đầu đội):</b> ${captain ? formatTeamMemberLine(captain) : formatProfileLabel(state.playerNumber)} — <b>Tổng số người trong đội: ${list.length} người</b>.`,
    'log-system'
  );
}

function refreshRosterDisplay() {
  const pool = getCombinedRosterPool();
  [1, 2, 3, 4, 5].forEach((slotNum) => {
    const el = document.getElementById(`age-slot-${slotNum}`);
    const p =
      (typeof ROSTER !== 'undefined' && ROSTER && ROSTER[slotNum]) ||
      pool[slotNum] ||
      null;
    if (el && p) {
      const parts = [p.birthDate, p.birthTime, p.gender].filter(Boolean);
      el.textContent = parts.length
        ? `#${slotNum} ${p.name || 'Thí sinh'} (${parts.join(' • ')})`
        : `#${slotNum} ${p.name || 'Thí sinh'}`;
    }
  });

  const currentNum =
    typeof activeProfile !== 'undefined' && activeProfile && activeProfile.number
      ? activeProfile.number
      : state.playerNumber;
  if (currentNum && (pool[currentNum] || (typeof ROSTER !== 'undefined' && ROSTER && ROSTER[currentNum])) && typeof renderProfileByNumber === 'function') {
    renderProfileByNumber(currentNum);
  }
}

if (typeof parseRosterText === 'function') {
  const _origParseRosterText = parseRosterText;
  parseRosterText = function (text) {
    const res = _origParseRosterText(text);
    if (res && typeof res === 'object' && typeof window !== 'undefined') {
      window.CUSTOM_ROSTER = { ...(window.CUSTOM_ROSTER || {}), ...res };
    }
    refreshRosterDisplay();
    return res;
  };
}

async function fetchDefaultRosterIfNeeded() {
  const existing = Object.keys(getCombinedRosterPool()).length;
  if (existing > 0) {
    refreshRosterDisplay();
    return;
  }
  try {
    const res = await fetch('./danhsach.txt?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    const text = await res.text();
    if (typeof parseRosterText === 'function') {
      parseRosterText(text);
    }
    const total = Object.keys(getCombinedRosterPool()).length;
    const statusEl = document.getElementById('roster-status');
    if (statusEl && total > 0) {
      statusEl.textContent = `Đã tự nạp ${total} hồ sơ từ danhsach.txt.`;
    }
  } catch (_) {
    refreshRosterDisplay();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const fileInput = document.getElementById('txt-file-input');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = String(ev.target.result || '');
        if (typeof parseRosterText === 'function') {
          parseRosterText(content);
        }
        const total = Object.keys(getCombinedRosterPool()).length;
        const statusEl = document.getElementById('roster-status');
        if (statusEl) {
          statusEl.textContent = `Đã nạp ${total} hồ sơ từ "${file.name}".`;
        }
      };
      reader.readAsText(file, 'UTF-8');
    });
  }
  refreshRosterDisplay();
  fetchDefaultRosterIfNeeded();
});

function getGroupByAge(age) {
  if (age <= 17) return 'Nhóm dưới 18';
  if (age < 40) return `Nhóm tuổi ${Math.floor(age / 10) * 10}s`;
  if (age < 50) return 'Liên minh tuổi 40';
  return 'Nhóm lớn tuổi';
}

function addLog(id, text, cls = '') {
  const box = document.getElementById(id) || document.getElementById('team-80-roster-box');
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
  if (typeof renderProfileByNumber === 'function') {
    renderProfileByNumber(picked);
  }

  const numEl = document.getElementById('lucky-num');
  if (numEl) numEl.innerText = String(picked).padStart(2, '0');

  const msgEl = document.getElementById('lucky-msg');
  if (msgEl) {
    const pool = getCombinedRosterPool();
    const p = (typeof ROSTER !== 'undefined' && ROSTER && ROSTER[picked]) || pool[picked] || null;
    msgEl.innerText = p && p.name
      ? `Đã chọn số ${picked}: ${p.name}. Bấm "Vào vòng chơi" để bắt đầu.`
      : `Đã chọn số ${picked}. Bấm "Vào vòng chơi" để bắt đầu.`;
  }
}

function startGameWithSelected() {
  const num =
    typeof activeProfile !== 'undefined' && activeProfile && activeProfile.number
      ? activeProfile.number
      : state.playerNumber;
  const ageVal = state.age || num || 47;
  enterCube(ageVal, getGroupByAge(ageVal), 3, num, TEAM_TARGET_SIZE);
}

function enterCube(age, group, trust, rosterNum, teamSize = TEAM_TARGET_SIZE) {
  clearInterval(state.timer);
  state.age = age;
  state.teamSize = teamSize;
  const num = Number(rosterNum) || state.playerNumber || Number(age) || 47;
  state.playerNumber = num;
  if (typeof renderProfileByNumber === 'function') {
    renderProfileByNumber(num);
  }

  state.teamMembers = buildTeam80WithLeader(num, state.teamSize);
  const actualCount = state.teamMembers.length;

  state.group = group || getGroupByAge(age);
  state.trust = trust || (age >= 40 && age < 50 ? 4 : 3);
  if (typeof setNarrativeStage === 'function') setNarrativeStage('bribe');

  const who = formatProfileLabel(num);
  showOnly('screen-bribe', `${who} • VÒNG 2/5`, actualCount);

  const log2 = document.getElementById('log-2');
  if (log2) log2.innerHTML = '';
  addLog(
    'log-2',
    `<b>Hướng dẫn:</b> Bạn là <b>Đội trưởng — ${who}</b> (${state.group}). Đội có đủ <b>${actualCount} người</b>. Chọn 1 nút bên dưới.`,
    'log-system'
  );
  addLog(
    'log-2',
    `Tiền đội trưởng đang là <b>$100,000</b>. Nhận tiền sẽ loại cả đội <b>${actualCount} người</b> của bạn.`
  );
  renderTeam80Display(state.teamMembers, 'log-2');
}

function takeBribe() {
  const teamTotal = (state.teamMembers && state.teamMembers.length) || state.teamSize || TEAM_TARGET_SIZE;
  finishGame(
    false,
    `Đội trưởng ${formatProfileLabel(state.playerNumber)} nhận $100,000, khiến toàn bộ đội ${teamTotal} người (${state.group}) bị loại!`
  );
}

function refuseBribe() {
  const teamTotal = (state.teamMembers && state.teamMembers.length) || state.teamSize || TEAM_TARGET_SIZE;
  state.trust += 1;
  addLog(
    'log-2',
    `Đội trưởng ${formatProfileLabel(state.playerNumber)} từ chối $100,000 để giữ đủ ${teamTotal} người trong đội. Sang Vòng 3...`,
    'log-success'
  );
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
    before: 'Mức tiền đội trưởng đang là $100,000. Đội trưởng đứng đầu đội 80 người; nếu nhận tiền thì cả đội 80 người sẽ bị loại.',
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
  const teamCount = (state.teamMembers && state.teamMembers.length) || state.teamSize || TEAM_TARGET_SIZE;

  if (titleEl) titleEl.innerText = item.title;
  const after = customAfter ? `${item.after}\n\nKết quả vừa rồi: ${customAfter}` : item.after;
  if (contentEl) {
    contentEl.innerText = `Đội trưởng hiện tại: ${formatProfileLabel(state.playerNumber)} • Quân số đội: ${teamCount} người\n\nTRƯỚC VÒNG:\n${item.before}\n\nSAU VÒNG / DIỄN GIẢI:\n${after}`;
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
