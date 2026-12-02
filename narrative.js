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
    before: "Mức tiền đội trưởng đang là $100,000. Ai nhận sẽ được tiền nhưng cả nhóm tuổi sẽ bị loại.",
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
  document.getElementById("guide-title").innerText = item.title;
  const after = customAfter ? `${item.after}\n\nKết quả vừa rồi: ${customAfter}` : item.after;
  document.getElementById("guide-content").innerText = `TRƯỚC VÒNG:\n${item.before}\n\nSAU VÒNG / DIỄN GIẢI:\n${after}`;
  document.getElementById("yt-jump-link").href = `https://www.youtube.com/watch?v=l-nMKJ5J3Uc&t=${item.sec}s`;
}

function switchTab(tab) {
  const isGuide = tab === "guide";
  document.getElementById("view-guide").classList.toggle("hidden", !isGuide);
  document.getElementById("view-play").classList.toggle("hidden", isGuide);
  document.getElementById("tab-guide").classList.toggle("active", isGuide);
  document.getElementById("tab-play").classList.toggle("active", !isGuide);
  if (isGuide) setNarrativeStage(currentStageKey);
  else if (window.speechSynthesis) speechSynthesis.cancel();
}

function speakGuide() {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(document.getElementById("guide-content").innerText);
  utter.lang = "vi-VN";
  speechSynthesis.speak(utter);
}
