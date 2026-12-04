window.CUSTOM_ROSTER = window.CUSTOM_ROSTER || {};

const TEAM_TARGET_SIZE = 80;
let currentStageKey = 'start';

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

function parseRosterText(rawText) {
  const map = {};
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));

  lines.forEach((line, idx) => {
    const parts = line.split('|').map((s) => s.trim());
    let num = idx + 1;
    let name = '';
    let birthDate = '';
    let birthTime = '';
    let gender = '';
    let deathDate = '';
    let deathTime = '';

    if (/^\d+$/.test(parts[0])) {
      num = Number(parts[0]);
      name = parts[1] || `Thí sinh #${num}`;
      birthDate = parts[2] || '';
      birthTime = parts[3] || '';
      gender = parts[4] || '';
      deathDate = parts[5] || '';
      deathTime = parts[6] || '';
    } else {
      name = parts[0] || `Thí sinh #${num}`;
      birthDate = parts[1] || '';
      birthTime = parts[2] || '';
      gender = parts[3] || '';
      deathDate = parts[4] || '';
      deathTime = parts[5] || '';
    }

    map[num] = {
      number: num,
      name,
      birthDate,
      birthTime,
      gender,
      deathDate,
      deathTime,
      raw: line
    };
  });

  window.CUSTOM_ROSTER = { ...(window.CUSTOM_ROSTER || {}), ...map };
  refreshRosterDisplay();
  return map;
}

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
  const n = Number(num) || state.playerNumber || 1;
  const p = getPersonRecord(n);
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

  members.push({
    number: capNum,
    name: leaderRec.name || `Thí sinh #${capNum}`,
    birthDate: leaderRec.birthDate || '',
    birthTime: leaderRec.birthTime || '',
    gender: leaderRec.gender || '',
    role: 'Đội trưởng'
  });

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

function ensureFallbackGameUI() {
  if (document.getElementById('screen-start') && document.getElementById('screen-bribe')) {
    return;
  }
  const container = document.createElement('div');
  container.id = 'fallback-game-container';
  container.style.cssText =
    'max-width:920px;margin:16px auto;padding:16px;border:1px solid #2e3342;border-radius:12px;background:#12151c;color:#f3f4f6;font-family:sans-serif;';
  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <div>
        <span id="stage-badge" style="font-weight:700;color:#58a6ff;">MỞ ĐẦU</span>
        <span id="alive-info" style="margin-left:10px;color:#9ca3af;">Còn lại: 100 người</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="tab-play" type="button" onclick="switchTab('play')">Chơi game</button>
        <button id="tab-guide" type="button" onclick="switchTab('guide')">Diễn giải</button>
        <button type="button" onclick="speakGuide()">Đọc diễn giải</button>
      </div>
    </div>

    <div id="view-play">
      <div id="roster-status" style="margin-bottom:8px;color:#9ca3af;font-size:0.9rem;">Đang kiểm tra danhsach.txt...</div>
      <div style="margin-bottom:10px;">
        <label style="font-size:0.88rem;">Nạp danh sách (.txt): <input id="txt-file-input" type="file" accept=".txt" /></label>
      </div>

      <div id="screen-start">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
          <label>Từ: <input id="min-num" type="number" value="1" min="1" max="100" style="width:68px;" /></label>
          <label>Đến: <input id="max-num" type="number" value="100" min="1" max="100" style="width:68px;" /></label>
          <button type="button" onclick="spinLuckyNumber()">Quay số</button>
          <button type="button" onclick="startGameWithSelected()">Vào vòng chơi</button>
          <span id="lucky-num" style="font-weight:700;color:#fbbf24;">47</span>
        </div>
        <div id="lucky-msg" style="margin-bottom:10px;color:#cbd5e1;"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="age-slot-1" type="button" onclick="selectSlotNumber(1)">#1</button>
          <button id="age-slot-2" type="button" onclick="selectSlotNumber(2)">#2</button>
          <button id="age-slot-3" type="button" onclick="selectSlotNumber(3)">#3</button>
          <button id="age-slot-4" type="button" onclick="selectSlotNumber(4)">#4</button>
          <button id="age-slot-5" type="button" onclick="selectSlotNumber(5)">#5</button>
        </div>
      </div>

      <div id="screen-bribe" class="hidden">
        <h3>Vòng 2: Đội trưởng & $100,000</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" onclick="takeBribe()">Nhận $100,000 (Loại cả đội)</button>
          <button type="button" onclick="refuseBribe()">Từ chối (Giữ đủ đội)</button>
        </div>
        <div id="log-2" style="max-height:150px;overflow-y:auto;padding:8px;border:1px solid #262c36;border-radius:8px;background:#0d0f14;"></div>
      </div>

      <div id="screen-dark" class="hidden">
        <h3>Vòng 3: Căn phòng tối (<span id="timer-dark">00:12</span>)</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" onclick="stepOutDark()">Bước ra nhận tiền ($250,000)</button>
          <button type="button" onclick="stayInDark()">Ở lại trong rèm</button>
        </div>
        <div id="log-3" style="max-height:150px;overflow-y:auto;padding:8px;border:1px solid #262c36;border-radius:8px;background:#0d0f14;"></div>
      </div>

      <div id="screen-briefcase" class="hidden">
        <h3>Vòng 4: Chiếc cặp quyết định</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" onclick="bluffAndKeep()">Giữ chắc cặp</button>
          <button type="button" onclick="swapBriefcase()">Đổi sang cặp khác</button>
        </div>
        <div id="log-4" style="max-height:150px;overflow-y:auto;padding:8px;border:1px solid #262c36;border-radius:8px;background:#0d0f14;"></div>
      </div>

      <div id="screen-final" class="hidden">
        <h3>Vòng 5: Chung kết (<span id="timer-final">00:15</span>)</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" onclick="runRankedVote()">Bỏ phiếu xếp hạng</button>
          <button type="button" onclick="stepOutFinal()">Rút lui ($10,000)</button>
        </div>
        <div id="log-5" style="max-height:150px;overflow-y:auto;padding:8px;border:1px solid #262c36;border-radius:8px;background:#0d0f14;"></div>
      </div>

      <div id="screen-end" class="hidden">
        <h3 id="end-title">Kết thúc</h3>
        <p id="end-desc"></p>
        <button type="button" onclick="showOnly('screen-start', 'MỞ ĐẦU', 100)">Chơi lại</button>
      </div>
    </div>

    <div id="view-guide" class="hidden">
      <h3 id="guide-title">Diễn giải</h3>
      <div id="guide-content" style="white-space:pre-line;padding:10px;border:1px solid #262c36;border-radius:8px;background:#0d0f14;margin-bottom:8px;"></div>
      <a id="yt-jump-link" href="https://www.youtube.com/watch?v=l-nMKJ5J3Uc" target="_blank" rel="noopener noreferrer">Xem video tham chiếu</a>
    </div>
  `;
  document.body.prepend(container);
}

function ensureTeam80Box() {
  let box = document.getElementById('team-80-roster-box');
  if (box) return box;

  const bribeScreen = document.getElementById('screen-bribe');
  const parent = bribeScreen || document.getElementById('fallback-game-container') || document.body;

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
    parseRosterText(text);
    const total = Object.keys(getCombinedRosterPool()).length;
    const statusEl = document.getElementById('roster-status');
    if (statusEl && total > 0) {
      statusEl.textContent = `Đã tự nạp ${total} hồ sơ từ danhsach.txt.`;
    }
  } catch (_) {
    refreshRosterDisplay();
  }
}

function bindRosterFileInput() {
  const fileInput = document.getElementById('txt-file-input');
  if (!fileInput || fileInput.dataset.bound === '1') return;
  fileInput.dataset.bound = '1';
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target.result || '');
      parseRosterText(content);
      const total = Object.keys(getCombinedRosterPool()).length;
      const statusEl = document.getElementById('roster-status');
      if (statusEl) {
        statusEl.textContent = `Đã nạp ${total} hồ sơ từ "${file.name}".`;
      }
    };
    reader.readAsText(file, 'UTF-8');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  ensureFallbackGameUI();
  bindRosterFileInput();
  refreshRosterDisplay();
  setNarrativeStage('start');
  fetchDefaultRosterIfNeeded();
});

function getGroupByAge(age) {
  const n = Number(age) || 47;
  if (n <= 17) return 'Nhóm dưới 18';
  if (n < 40) return `Nhóm tuổi ${Math.floor(n / 10) * 10}s`;
  if (n < 50) return 'Liên minh tuổi 40';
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
  ensureFallbackGameUI();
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

function selectSlotNumber(num) {
  const picked = Number(num) || 1;
  state.playerNumber = picked;
  if (typeof renderProfileByNumber === 'function') {
    renderProfileByNumber(picked);
  }
  const numEl = document.getElementById('lucky-num');
  if (numEl) numEl.innerText = String(picked).padStart(2, '0');
  const msgEl = document.getElementById('lucky-msg');
  if (msgEl) msgEl.innerText = `Đang chọn: ${formatProfileLabel(picked)}.`;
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
  const parsedAge = Number(age) || state.age || 47;
  state.age = parsedAge;
  state.teamSize = Number(teamSize) || TEAM_TARGET_SIZE;
  const num = Number(rosterNum) || state.playerNumber || parsedAge;
  state.playerNumber = num;
  if (typeof renderProfileByNumber === 'function') {
    renderProfileByNumber(num);
  }

  state.teamMembers = buildTeam80WithLeader(num, state.teamSize);
  const actualCount = state.teamMembers.length;

  state.group = group || getGroupByAge(parsedAge);
  state.trust = typeof trust === 'number' ? trust : (parsedAge >= 40 && parsedAge < 50 ? 4 : 3);
  setNarrativeStage('bribe');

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
  setNarrativeStage('dark');
  const who = formatProfileLabel(state.playerNumber);
  const count = (state.teamMembers && state.teamMembers.length) || state.teamSize || 20;
  showOnly('screen-dark', `${who} • VÒNG 3/5`, count);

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
  setNarrativeStage('briefcase');
  const who = formatProfileLabel(state.playerNumber);
  const count = (state.teamMembers && state.teamMembers.length) || state.teamSize || 12;
  showOnly('screen-briefcase', `${who} • VÒNG 4/5`, count);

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
  setNarrativeStage('final');
  const who = formatProfileLabel(state.playerNumber);
  const count = (state.teamMembers && state.teamMembers.length) || state.teamSize || 5;
  showOnly('screen-final', `${who} • CHUNG KẾT`, count);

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
  setNarrativeStage(won ? 'final' : 'dark', msg);
  showOnly('screen-end', won ? 'CHIẾN THẮNG' : 'KẾT THÚC');
  const t = document.getElementById('end-title');
  if (t) {
    t.innerText = won ? 'BẠN ĐÃ THẮNG $250,000!' : 'THỬ THÁCH KẾT THÚC';
    t.style.color = won ? '#2ecc71' : '#ff1e1e';
  }
  const d = document.getElementById('end-desc');
  if (d) d.innerText = msg;
}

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
  ensureFallbackGameUI();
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
