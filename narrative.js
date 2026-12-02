window.CUSTOM_ROSTER = window.CUSTOM_ROSTER || {};

const TEAM_TARGET_SIZE = 80;

const state = {
  age: 47,
  playerNumber: 47,
  profile: null,
  group: "",
  trust: 3,
  alive: 100,
  timer: null,
  teamMembers: [],
  teamSize: TEAM_TARGET_SIZE
};

function parseRosterText(rawText) {
  const map = {};
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

  lines.forEach((line, idx) => {
    const parts = line.split("|").map((s) => s.trim());
    const num = /^\d+$/.test(parts[0]) ? Number(parts[0]) : idx + 1;
    map[num] = {
      number: num,
      name: parts[1] || `Thí sinh #${num}`,
      birthDate: parts[2] || "",
      birthTime: parts[3] || "",
      gender: parts[4] || "",
      raw: line
    };
  });
  return map;
}

function getRosterPerson(num) {
  const n = Number(num);
  return window.CUSTOM_ROSTER[n] || null;
}

function getPlayerInfoText() {
  const p = state.profile || getRosterPerson(state.playerNumber) || getRosterPerson(state.age);
  const tag = `#${state.playerNumber || state.age}`;
  if (!p || !p.name) return `Thí sinh ${tag}`;
  const info = [p.birthDate, p.birthTime, p.gender].filter(Boolean).join(" • ");
  return info ? `${p.name} (${tag} • ${info})` : `${p.name} (${tag})`;
}

function applyPlayerProfile(num, fallbackAge) {
  const chosen = Number(num) || Number(fallbackAge) || state.age;
  state.playerNumber = chosen;
  state.profile = getRosterPerson(chosen) || {
    number: chosen,
    name: `Thí sinh #${chosen}`,
    birthDate: "",
    birthTime: "",
    gender: ""
  };
}

function formatTeamMemberText(member, indexLabel = "") {
  const rolePrefix = member.role === "Đội trưởng" ? "<b>[ĐỘI TRƯỞNG]</b> " : indexLabel ? `${indexLabel} ` : "";
  const extra = [member.birthDate, member.birthTime, member.gender].filter(Boolean).join(" • ");
  return `${rolePrefix}#${member.number} — ${member.name}${extra ? ` (${extra})` : ""}`;
}

function buildTeam80WithLeader(leaderProfile, totalSize = TEAM_TARGET_SIZE) {
  const targetCount = Math.max(1, Number(totalSize) || TEAM_TARGET_SIZE);
  const members = [];
  const leaderNum = Number(leaderProfile?.number || state.playerNumber || state.age || 1);
  const rosterLeader = getRosterPerson(leaderNum);

  // 1. Luôn đưa Đội trưởng (người chơi hiện tại) vào vị trí đầu tiên của đội
  members.push({
    number: leaderNum,
    name: leaderProfile?.name || rosterLeader?.name || `Thí sinh #${leaderNum}`,
    birthDate: leaderProfile?.birthDate || rosterLeader?.birthDate || "",
    birthTime: leaderProfile?.birthTime || rosterLeader?.birthTime || "",
    gender: leaderProfile?.gender || rosterLeader?.gender || "",
    role: "Đội trưởng"
  });

  // 2. Lấy thêm thành viên từ danhsach.txt / window.CUSTOM_ROSTER (không trùng Đội trưởng)
  const rosterItems = Object.values(window.CUSTOM_ROSTER || {});
  for (const item of rosterItems) {
    if (members.length >= targetCount) break;
    const itemNum = Number(item.number);
    if (!itemNum || itemNum === leaderNum) continue;
    if (members.some((m) => Number(m.number) === itemNum)) continue;
    members.push({
      number: itemNum,
      name: item.name || `Thí sinh #${itemNum}`,
      birthDate: item.birthDate || "",
      birthTime: item.birthTime || "",
      gender: item.gender || "",
      role: "Thành viên"
    });
  }

  // 3. Nếu chưa đủ 80 người, tự động bù thêm thành viên cho đủ đúng 80 người
  let nextNum = 1;
  while (members.length < targetCount) {
    const exists = members.some((m) => Number(m.number) === nextNum);
    if (!exists) {
      const fromRoster = getRosterPerson(nextNum);
      members.push({
        number: nextNum,
        name: fromRoster?.name || `Thành viên đội #${nextNum}`,
        birthDate: fromRoster?.birthDate || "",
        birthTime: fromRoster?.birthTime || "",
        gender: fromRoster?.gender || "",
        role: "Thành viên"
      });
    }
    nextNum += 1;
  }

  return members.slice(0, targetCount);
}

function ensureTeam80Panel() {
  let panel = document.getElementById("team-80-auto-panel");
  if (panel) return panel;

  const bribeScreen = document.getElementById("screen-bribe");
  const parent = bribeScreen || document.body;

  panel = document.createElement("div");
  panel.id = "team-80-auto-panel";
  panel.style.cssText =
    "margin-top:12px;padding:12px;border:1px solid #2e3342;border-radius:10px;background:#191b22;color:#f3f4f6;font-size:0.95rem;";
  parent.appendChild(panel);
  return panel;
}

function renderTeam80InRound2(members = state.teamMembers, logId = "log-2") {
  const list = Array.isArray(members) && members.length ? members : buildTeam80WithLeader(state.profile, state.teamSize);
  const captain = list[0];

  const rowsHtml = list
    .map(
      (m, idx) =>
        `<div style="padding:4px 0;border-bottom:1px dashed #252a38;"><b>${idx + 1}/${list.length}.</b> ${formatTeamMemberText(m)}</div>`
    )
    .join("");

  const leaderSummaryEl = document.getElementById("team-leader-summary");
  const listEl = document.getElementById("team-80-list");

  if (leaderSummaryEl && listEl) {
    leaderSummaryEl.innerHTML = `<b>ĐỘI TRƯỞNG (Vị trí #1):</b> ${captain ? formatTeamMemberText(captain) : getPlayerInfoText()} — <b>Quân số đội: ${list.length} người</b>`;
    listEl.innerHTML = rowsHtml;
  } else {
    const panel = ensureTeam80Panel();
    panel.innerHTML = `
      <div style="padding:8px 10px;margin-bottom:8px;border:1px solid #f59e0b;border-radius:8px;background:#242836;">
        <b>ĐỘI TRƯỞNG (Vị trí #1):</b> ${captain ? formatTeamMemberText(captain) : getPlayerInfoText()} — <b>Quân số đội: ${list.length} người</b>
      </div>
      <div style="max-height:220px;overflow-y:auto;padding:8px 10px;border:1px solid #232836;border-radius:8px;background:#0d0f14;">
        ${rowsHtml}
      </div>
    `;
  }

  addLog(
    logId,
    `<b>Đội trưởng (đã vào đầu đội):</b> ${captain ? formatTeamMemberText(captain) : getPlayerInfoText()} — <b>Tổng quân số đội: ${list.length} người</b>.`,
    "log-system"
  );
}

function refreshRosterUI() {
  [1, 2, 3, 4, 5].forEach((n) => {
    const el = document.getElementById(`age-slot-${n}`);
    const p = getRosterPerson(n);
    if (el && p) {
      const info = [p.birthDate, p.birthTime, p.gender].filter(Boolean).join(" • ");
      el.textContent = info ? `#${n} ${p.name} (${info})` : `#${n} ${p.name}`;
    }
  });
  const card = document.getElementById("profile-card");
  if (card && state.profile) {
    const p = state.profile;
    const info = [p.birthDate, p.birthTime, p.gender].filter(Boolean).join(" | ");
    card.classList.remove("hidden");
    card.innerHTML = `<div><b>#${p.number || state.playerNumber} — ${p.name}</b></div><div>${info || "Đã nạp từ danhsach.txt"}</div>`;
  }
}

function setRosterStatus(text) {
  const el = document.getElementById("roster-status");
  if (el) el.innerHTML = text;
  refreshRosterUI();
  if (typeof setNarrativeStage === "function") {
    setNarrativeStage(currentStageKey);
  }
}

async function loadDefaultRosterTxt() {
  try {
    const res = await fetch("./danhsach.txt?t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) {
      setRosterStatus("Không tìm thấy danhsach.txt trên host — hãy bấm Nạp file .txt.");
      return;
    }
    const text = await res.text();
    window.CUSTOM_ROSTER = parseRosterText(text);
    const count = Object.keys(window.CUSTOM_ROSTER).length;
    setRosterStatus(`Đã tự nạp ${count} hồ sơ từ danhsach.txt.`);
  } catch (err) {
    setRosterStatus("Chưa tự nạp được danhsach.txt — hãy bấm Nạp file .txt.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("txt-file-input");
  if (input) {
    input.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const text = await file.text();
      window.CUSTOM_ROSTER = parseRosterText(text);
      const count = Object.keys(window.CUSTOM_ROSTER).length;
      setRosterStatus(`Đã nạp ${count} hồ sơ từ "${file.name}".`);
    });
  }
  loadDefaultRosterTxt();
});

function getGroupByAge(age) {
  if (age <= 17) return "Nhóm dưới 18";
  if (age < 40) return `Nhóm tuổi ${Math.floor(age / 10) * 10}s`;
  if (age < 50) return "Liên minh tuổi 40";
  return "Nhóm lớn tuổi";
}

function addLog(id, text, cls = "") {
  const box = document.getElementById(id) || document.getElementById("team-80-auto-panel");
  if (!box) return;
  const div = document.createElement("div");
  div.className = "log-item " + cls;
  div.innerHTML = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function showOnly(screenId, badge, aliveCount) {
  ["screen-start", "screen-bribe", "screen-dark", "screen-briefcase", "screen-final", "screen-end"]
    .forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
  const target = document.getElementById(screenId);
  if (target) target.classList.remove("hidden");
  const badgeEl = document.getElementById("stage-badge");
  if (badgeEl) badgeEl.innerText = badge;
  if (typeof aliveCount === "number") {
    state.alive = aliveCount;
    const aliveEl = document.getElementById("alive-info");
    if (aliveEl) aliveEl.innerText = `Còn lại: ${aliveCount} người`;
  }
}

function enterCube(age, group, trust, rosterNum, teamSize = TEAM_TARGET_SIZE) {
  clearInterval(state.timer);
  state.age = age;
  state.teamSize = teamSize;
  applyPlayerProfile(rosterNum || age, age);
  state.group = group || getGroupByAge(age);
  state.trust = trust || (age >= 40 && age < 50 ? 4 : 3);
  state.teamMembers = buildTeam80WithLeader(state.profile, state.teamSize);

  if (typeof setNarrativeStage === "function") setNarrativeStage("bribe");
  showOnly("screen-bribe", `${getPlayerInfoText()} • VÒNG 2/5`, state.teamMembers.length);

  const logBox = document.getElementById("log-2");
  if (logBox) logBox.innerHTML = "";

  addLog(
    "log-2",
    `<b>Hướng dẫn:</b> Bạn là <b>Đội trưởng — ${getPlayerInfoText()}</b> (${state.group}). Đội có đủ <b>${state.teamMembers.length} người</b>. Chọn 1 nút bên dưới.`,
    "log-system"
  );
  addLog(
    "log-2",
    `Tiền đội trưởng đang là <b>$100,000</b>. Nhận tiền sẽ loại cả đội <b>${state.teamMembers.length} người</b> của bạn.`
  );
  renderTeam80InRound2(state.teamMembers, "log-2");
}

function takeBribe() {
  const count = state.teamMembers.length || state.teamSize;
  finishGame(false, `Đội trưởng ${getPlayerInfoText()} nhận $100,000, khiến toàn bộ đội ${count} người (${state.group}) bị loại!`);
}

function refuseBribe() {
  const count = state.teamMembers.length || state.teamSize;
  state.trust += 1;
  addLog("log-2", `Đội trưởng ${getPlayerInfoText()} từ chối $100,000 để giữ đủ ${count} người trong đội. Sang Vòng 3...`, "log-success");
  setTimeout(startDarkRoom, 900);
}

function startDarkRoom() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === "function") setNarrativeStage("dark");
  showOnly("screen-dark", `${getPlayerInfoText()} • VÒNG 3/5`, 20);
  const logBox = document.getElementById("log-3");
  if (logBox) logBox.innerHTML = "";
  let sec = 12;
  const timerEl = document.getElementById("timer-dark");
  if (timerEl) timerEl.innerText = "00:12";
  addLog("log-3", `<b>Hướng dẫn:</b> Bấm <b>Bước ra nhận tiền</b> nếu liều ăn $250,000, hoặc <b>Ở lại trong rèm</b>.`, "log-system");
  state.timer = setInterval(() => {
    sec--;
    if (timerEl) timerEl.innerText = `00:${sec < 10 ? "0" + sec : sec}`;
    if (sec <= 0) {
      clearInterval(state.timer);
      addLog("log-3", `Hết giờ! Có người ra cùng lúc nên bị loại. ${getPlayerInfoText()} an toàn sang Vòng 4!`, "log-success");
      setTimeout(startBriefcase, 1000);
    }
  }, 1000);
}

function stepOutDark() {
  clearInterval(state.timer);
  if (Math.random() < 0.7) finishGame(false, `${getPlayerInfoText()} bước ra nhưng có người khác ra cùng lúc. Cả hai bị loại!`);
  else finishGame(true, `${getPlayerInfoText()} bước ra một mình thành công và thắng $250,000!`);
}

function stayInDark() {
  clearInterval(state.timer);
  addLog("log-3", `${getPlayerInfoText()} ở lại trong rèm đen an toàn. Sang Vòng 4...`, "log-success");
  setTimeout(startBriefcase, 800);
}

function startBriefcase() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === "function") setNarrativeStage("briefcase");
  showOnly("screen-briefcase", `${getPlayerInfoText()} • VÒNG 4/5`, 12);
  const logBox = document.getElementById("log-4");
  if (logBox) logBox.innerHTML = "";
  addLog("log-4", `<b>Hướng dẫn:</b> Đối thủ bảo cặp của ${getPlayerInfoText()} ghi "BỊ LOẠI". Chọn <b>Giữ chắc cặp</b> hoặc <b>Đổi sang cặp khác</b>.`, "log-system");
}

function bluffAndKeep() {
  state.trust += 1;
  addLog("log-4", `${getPlayerInfoText()} giữ vững chiếc cặp và vào Chung kết Top 5!`, "log-success");
  setTimeout(startFinal, 800);
}

function swapBriefcase() {
  if (Math.random() < 0.55) {
    addLog("log-4", `Chiếc cặp mới ghi "AN TOÀN". ${getPlayerInfoText()} vào Chung kết Top 5!`, "log-success");
    setTimeout(startFinal, 800);
  } else finishGame(false, `Chiếc cặp ${getPlayerInfoText()} chọn ghi "BỊ LOẠI". Dừng cuộc chơi.`);
}

function startFinal() {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === "function") setNarrativeStage("final");
  showOnly("screen-final", `${getPlayerInfoText()} • CHUNG KẾT`, 5);
  const logBox = document.getElementById("log-5");
  if (logBox) logBox.innerHTML = "";
  let sec = 15;
  const timerEl = document.getElementById("timer-final");
  if (timerEl) timerEl.innerText = "00:15";
  addLog("log-5", `<b>Hướng dẫn:</b> Bấm <b>Bỏ phiếu xếp hạng</b> trước khi hết giờ để phân định thắng $250,000, hoặc <b>Rút lui</b> nhận $10,000.`, "log-danger");
  state.timer = setInterval(() => {
    sec--;
    if (timerEl) timerEl.innerText = `00:${sec < 10 ? "0" + sec : sec}`;
    if (sec <= 0) {
      clearInterval(state.timer);
      finishGame(false, `Hết giờ! Không thống nhất được ai rời đi, tiền $250,000 bị thiêu rụi.`);
    }
  }, 1000);
}

function runRankedVote() {
  clearInterval(state.timer);
  const prob = Math.min(0.9, 0.25 + state.trust * 0.12);
  if (Math.random() < prob) finishGame(true, `${getPlayerInfoText()} xếp hạng cao nhất và thắng trọn $250,000!`);
  else finishGame(false, `Kết thúc bỏ phiếu xếp hạng: ${getPlayerInfoText()} nhận $10,000 từ MrBeast.`);
}

function stepOutFinal() {
  clearInterval(state.timer);
  finishGame(false, `${getPlayerInfoText()} rút lui nhường cơ hội và nhận $10,000 từ MrBeast.`);
}

function finishGame(won, msg) {
  clearInterval(state.timer);
  if (typeof setNarrativeStage === "function") setNarrativeStage(won ? "final" : "dark", msg);
  showOnly("screen-end", won ? "CHIẾN THẮNG" : "KẾT THÚC");
  const t = document.getElementById("end-title");
  if (t) {
    t.innerText = won ? "BẠN ĐÃ THẮNG $250,000!" : "THỬ THÁCH KẾT THÚC";
    t.style.color = won ? "#2ecc71" : "#ff1e1e";
  }
  const desc = document.getElementById("end-desc");
  if (desc) desc.innerText = msg;
}

const NARRATIVES = {
  start: {
    title: "Mở đầu (00:00)",
    sec: 0,
    before: "100 người từ 1 đến 100 tuổi tranh $250,000. Chính người chơi sẽ quyết định ai xứng đáng thắng.",
    after: "Bấm Quay số hoặc chọn tuổi để nhập vai và đi qua từng vòng loại."
  },
  bribe: {
    title: "Đội trưởng & Cám dỗ (05:39)",
    sec: 339,
    before: "Mức tiền đội trưởng đang là $100,000. Đội trưởng đứng đầu đội 80 người; nếu nhận tiền thì cả đội 80 người sẽ bị loại.",
    after: "Trong video, thí sinh 30 tuổi nhận $100,000 vì con trai khiến cả nhóm bị loại."
  },
  dark: {
    title: "Căn phòng tối (17:05)",
    sec: 1025,
    before: "Rèm đen kéo kín. Chỉ 1 người bước ra mới thắng $250,000; từ 2 người trở lên sẽ bị loại.",
    after: "Trong video, 42 tuổi tuyên bố bước ra nhưng một người nhóm 50 cũng ra vào 2 giây cuối."
  },
  briefcase: {
    title: "Chiếc cặp quyết định (21:46)",
    sec: 1306,
    before: "Các chiếc cặp ghi 'An toàn' hoặc 'Bị loại'. Đọc tâm lý đối thủ để giữ hay đổi cặp.",
    after: "Thật thà hay đánh lừa đều có rủi ro; chọn đúng giúp bạn vào Top 5."
  },
  final: {
    title: "Chung kết Khối lập phương (35:10)",
    sec: 2110,
    before: "Top 5 ở khối lập phương lớn. Hết giờ mà còn >1 người sẽ cháy tiền. Dùng Bỏ phiếu xếp hạng để chọn người thắng.",
    after: "Trong video, nhóm dùng Bỏ phiếu xếp hạng và thí sinh 47 tuổi thắng $250,000."
  }
};

let currentStageKey = "start";

function setNarrativeStage(key, customAfter) {
  currentStageKey = key;
  const item = NARRATIVES[key] || NARRATIVES.start;
  const teamCount = state.teamMembers.length || state.teamSize;
  const playerLine = `Đội trưởng hiện tại: ${getPlayerInfoText()} • Quân số đội: ${teamCount} người`;
  const titleEl = document.getElementById("guide-title");
  if (titleEl) titleEl.innerText = item.title;
  const after = customAfter ? `${item.after}\n\nKết quả vừa rồi: ${customAfter}` : item.after;
  const contentEl = document.getElementById("guide-content");
  if (contentEl) {
    contentEl.innerText = `${playerLine}\n\nTRƯỚC VÒNG:\n${item.before}\n\nSAU VÒNG / DIỄN GIẢI:\n${after}`;
  }
  const ytEl = document.getElementById("yt-jump-link");
  if (ytEl) ytEl.href = `https://www.youtube.com/watch?v=l-nMKJ5J3Uc&t=${item.sec}s`;
}

function switchTab(tab) {
  const isGuide = tab === "guide";
  const viewGuide = document.getElementById("view-guide");
  const viewPlay = document.getElementById("view-play");
  const tabGuide = document.getElementById("tab-guide");
  const tabPlay = document.getElementById("tab-play");
  if (viewGuide) viewGuide.classList.toggle("hidden", !isGuide);
  if (viewPlay) viewPlay.classList.toggle("hidden", isGuide);
  if (tabGuide) tabGuide.classList.toggle("active", isGuide);
  if (tabPlay) tabPlay.classList.toggle("active", !isGuide);
  if (isGuide) setNarrativeStage(currentStageKey);
  else if (window.speechSynthesis) speechSynthesis.cancel();
}

function speakGuide() {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const guideEl = document.getElementById("guide-content");
  if (!guideEl) return;
  const utter = new SpeechSynthesisUtterance(guideEl.innerText);
  utter.lang = "vi-VN";
  speechSynthesis.speak(utter);
}
