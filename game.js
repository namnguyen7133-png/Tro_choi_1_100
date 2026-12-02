window.CUSTOM_ROSTER = window.CUSTOM_ROSTER || {};

const state = {
  age: 47,
  playerNumber: 47,
  profile: null,
  group: "",
  trust: 3,
  alive: 100,
  timer: null,
  teamMembers: [],
  teamSize: 80
};

function parseRosterText(rawText) {
  const map = {};
  const lines = rawText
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

function formatTeamMemberLine(member, indexLabel = "") {
  const roleTag = member.role === "Đội trưởng" ? "<b>[ĐỘI TRƯỞNG]</b> " : indexLabel ? `${indexLabel} ` : "";
  const extra = [member.birthDate, member.birthTime, member.gender].filter(Boolean).join(" • ");
  return `${roleTag}#${member.number} — ${member.name}${extra ? ` (${extra})` : ""}`;
}

function buildTeamMembers(leaderProfile, totalSize = 80) {
  const targetSize = Math.max(1, Number(totalSize) || 80);
  const members = [];
  const rosterList = Object.values(window.CUSTOM_ROSTER || {});
  const leaderNum = Number(leaderProfile?.number || state.playerNumber || state.age || 1);
  const leaderRosterData = getRosterPerson(leaderNum);

  // 1. Luôn đưa Đội trưởng (người chơi hiện tại) vào vị trí đầu tiên của đội
  members.push({
    number: leaderNum,
    name: leaderProfile?.name || leaderRosterData?.name || `Thí sinh #${leaderNum}`,
    birthDate: leaderProfile?.birthDate || leaderRosterData?.birthDate || "",
    birthTime: leaderProfile?.birthTime || leaderRosterData?.birthTime || "",
    gender: leaderProfile?.gender || leaderRosterData?.gender || "",
    role: "Đội trưởng"
  });

  // 2. Lấy thêm thành viên từ danhsach.txt / window.CUSTOM_ROSTER (không trùng đội trưởng)
  for (const person of rosterList) {
    if (members.length >= targetSize) break;
    const num = Number(person.number);
    if (!num || num === leaderNum) continue;
    if (members.some((m) => Number(m.number) === num)) continue;
    members.push({
      number: num,
      name: person.name || `Thí sinh #${num}`,
      birthDate: person.birthDate || "",
      birthTime: person.birthTime || "",
      gender: person.gender || "",
      role: "Thành viên"
    });
  }

  // 3. Bù thêm thành viên tự động cho đủ đúng 80 người trong đội
  let candidateNum = 1;
  while (members.length < targetSize) {
    const exists = members.some((m) => Number(m.number) === candidateNum);
    if (!exists) {
      const fromRoster = getRosterPerson(candidateNum);
      members.push({
        number: candidateNum,
        name: fromRoster?.name || `Thành viên dự bị #${candidateNum}`,
        birthDate: fromRoster?.birthDate || "",
        birthTime: fromRoster?.birthTime || "",
        gender: fromRoster?.gender || "",
        role: "Thành viên"
      });
    }
    candidateNum++;
  }

  return members.slice(0, targetSize);
}

function ensureTeamRosterBox() {
  let box = document.getElementById("team-roster-80-box");
  if (box) return box;

  const bribeScreen = document.getElementById("screen-bribe");
  const log2 = document.getElementById("log-2");
  const parent = (log2 && log2.parentElement) || bribeScreen || document.body;

  box = document.createElement("div");
  box.id = "team-roster-80-box";
  box.style.cssText =
    "margin-top:12px;padding:12px;border:1px solid #30363d;border-radius:8px;background:#161b22;color:#e6edf3;font-size:0.9rem;";
  if (log2 && log2.parentElement) {
    log2.insertAdjacentElement("afterend", box);
  } else {
    parent.appendChild(box);
  }
  return box;
}

function renderTeamRosterUI(members = state.teamMembers, logId = "log-2") {
  const list = Array.isArray(members) && members.length ? members : buildTeamMembers(state.profile, state.teamSize);
  const leader = list[0];
  const fromRosterCount = Object.keys(window.CUSTOM_ROSTER || {}).length;
  const rowsHtml = list
    .map(
      (m, idx) =>
        `<div style="padding:3px 0;border-bottom:1px dashed rgba(255,255,255,0.08);${
          idx === 0 ? "color:#ffd43b;font-weight:600;" : ""
        }">${formatTeamMemberLine(m, `[${idx + 1}/${list.length}]`)}</div>`
    )
    .join("");

  const box = ensureTeamRosterBox();
  box.classList.remove("hidden");
  box.innerHTML = `
    <div style="margin-bottom:6px;line-height:1.45;">
      <b>Đội trưởng (Vị trí #1):</b> ${leader ? formatTeamMemberLine(leader) : getPlayerInfoText()}<br/>
      <b>Quân số đội:</b> ${list.length} người (từ danh sách: ${fromRosterCount} hồ sơ, tự bù để đủ ${list.length} người).
    </div>
    <div style="max-height:240px;overflow-y:auto;padding-right:4px;border-top:1px solid rgba(255,255,255,0.12);padding-top:6px;">${rowsHtml}</div>
  `;

  addLog(
    logId,
    `<b>Đội trưởng:</b> ${leader ? formatTeamMemberLine(leader) : getPlayerInfoText()} — <b>Danh sách đội đủ ${list.length} người</b> (xem bảng bên dưới).`,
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
  const box = document.getElementById(id) || document.getElementById("team-roster-80-box");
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

function enterCube(age, group, trust, rosterNum, teamSize = 80) {
  clearInterval(state.timer);
  const parsedAge = Number(age) || state.age || 47;
  state.age = parsedAge;
  state.teamSize = Number(teamSize) || 80;
  applyPlayerProfile(rosterNum || parsedAge, parsedAge);
  state.group = group || getGroupByAge(parsedAge);
  state.trust = typeof trust === "number" ? trust : (parsedAge >= 40 && parsedAge < 50 ? 4 : 3);
  state.teamMembers = buildTeamMembers(state.profile, state.teamSize);

  if (typeof setNarrativeStage === "function") setNarrativeStage("bribe");
  showOnly("screen-bribe", `${getPlayerInfoText()} • VÒNG 2/5`, state.teamMembers.length);

  const logBox = document.getElementById("log-2");
  if (logBox) logBox.innerHTML = "";

  addLog(
    "log-2",
    `<b>Hướng dẫn Vòng 2:</b> Bạn là <b>Đội trưởng — ${getPlayerInfoText()}</b> (${state.group}), đứng đầu đội gồm <b>${state.teamMembers.length} người</b>. Hãy chọn <b>Nhận $100,000</b> (loại cả đội) hoặc <b>Từ chối</b> (giữ đủ đội sang Vòng 3).`,
    "log-system"
  );
  addLog(
    "log-2",
    `Tiền thưởng hối lộ hiện tại là <b>$100,000</b>. Nếu nhận tiền, cả <b>${state.teamMembers.length} người</b> trong đội sẽ bị loại ngay.`
  );
  renderTeamRosterUI(state.teamMembers, "log-2");
}

function takeBribe() {
  const count = state.teamMembers.length || state.teamSize;
  finishGame(false, `Đội trưởng ${getPlayerInfoText()} nhận $100,000, khiến toàn bộ đội ${count} người (${state.group}) bị loại!`);
}

function refuseBribe() {
  const count = state.teamMembers.length || state.teamSize;
  state.trust += 1;
  addLog("log-2", `Đội trưởng ${getPlayerInfoText()} từ chối $100,000 để giữ đủ ${count} người trong đội. Đang sang Vòng 3...`, "log-success");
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
