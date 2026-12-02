const NARRATIVES = {
  start: {
    title: "Lời dẫn mở đầu (00:00)",
    sec: 0,
    before: "MrBeast: 'Phía sau tôi là 100 người từ 1 đến 100 tuổi tranh $250,000. Không giống video khác, chính họ sẽ quyết định ai xứng đáng thắng.'",
    after: "Diễn giải: Chọn một độ tuổi để nhập vai. Mỗi lựa chọn ảnh hưởng đến mức độ tin tưởng và cách bạn vượt qua các vòng loại tâm lý."
  },
  bribe: {
    title: "Lời dẫn Vòng Đội trưởng & Cám dỗ (05:39)",
    sec: 339,
    before: "MrBeast nâng mức tiền cho đội trưởng lên $100,000. Ai bước ra sẽ nhận tiền, nhưng toàn bộ người cùng hàng sẽ bị loại ngay lập tức.",
    after: "Diễn giải: Trong video, thí sinh 30 tuổi bước ra nhận $100,000 vì con trai, khiến cả hàng 20 và 30 bị loại."
  },
  dark: {
    title: "Lời dẫn Căn phòng tối (17:05)",
    sec: 1025,
    before: "Rèm đen kéo kín các ô. Chỉ duy nhất 1 người bước ra mới thắng $250,000; nếu từ 2 người trở lên bước ra, tất cả cùng bị loại.",
    after: "Diễn giải: Ở video, thí sinh 42 tuổi tuyên bố bước ra nhưng một người nhóm 50 cũng ra vào 2 giây cuối khiến cả hai bị loại."
  },
  briefcase: {
    title: "Lời dẫn Chiếc cặp Deal or No Deal (21:46)",
    sec: 1306,
    before: "Các chiếc cặp chứa thẻ 'An toàn' hoặc 'Bị loại'. Bạn phải đọc tâm lý đối thủ để quyết định giữ nguyên hay đổi sang cặp khác.",
    after: "Diễn giải: Thật thà hay đánh lừa đều có cái giá. Nhiều người chọn giữ nguyên lập trường hoặc đổi cặp đúng lúc đã lọt vào Top 5."
  },
  final: {
    title: "Lời dẫn Chung kết Khối lập phương (35:10)",
    sec: 2110,
    before: "Top 5 vào khối lập phương lớn. Hết giờ mà còn hơn 1 người, súng phun lửa sẽ thiêu rụi $250,000. Đề xuất bỏ phiếu xếp hạng để tìm người xứng đáng nhất.",
    after: "Diễn giải: Trong video, nhóm dùng Bỏ phiếu xếp hạng và thí sinh 47 tuổi thắng $250,000 nhờ sự tử tế xuyên suốt."
  }
};

let currentStageKey = "start";

function setNarrativeStage(key, customAfter) {
  currentStageKey = key;
  const item = NARRATIVES[key] || NARRATIVES.start;
  document.getElementById("guide-title").innerText = item.title;
  const afterText = customAfter ? `${item.after}\n\nKết quả vừa rồi: ${customAfter}` : item.after;
  document.getElementById("guide-content").innerText = `TRƯỚC VÒNG CHƠI:\n${item.before}\n\nSAU VÒNG CHƠI / DIỄN GIẢI:\n${afterText}`;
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
  const text = document.getElementById("guide-content").innerText;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "vi-VN";
  speechSynthesis.speak(utter);
}
