function spinLuckyNumber() {
  let min = parseInt(document.getElementById('min-num').value, 10);
  let max = parseInt(document.getElementById('max-num').value, 10);
  if (isNaN(min) || isNaN(max)) { min = 1; max = 100; }
  if (min > max) [min, max] = [max, min];
  min = Math.max(1, min);
  max = Math.min(100, max);

  const numEl = document.getElementById('lucky-num');
  const msgEl = document.getElementById('lucky-msg');
  let ticks = 0;

  const spinInterval = setInterval(() => {
    numEl.innerText = Math.floor(Math.random() * (max - min + 1)) + min;
    ticks++;
    if (ticks >= 12) {
      clearInterval(spinInterval);
      const age = Math.floor(Math.random() * (max - min + 1)) + min;
      numEl.innerText = age;
      if (typeof renderProfileByNumber === 'function') renderProfileByNumber(age);
      const label = (typeof activeProfile !== 'undefined' && activeProfile && activeProfile.name)
        ? `${activeProfile.name} (số ${age})` : `số ${age}`;
      msgEl.innerText = `Quay trúng ${label}! Đang vào vòng chơi...`;
      setTimeout(() => {
        if (typeof enterCube === 'function') enterCube(age);
      }, 1100);
    }
  }, 60);
}
