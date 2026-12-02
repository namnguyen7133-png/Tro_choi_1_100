function spinLuckyNumber() {
  let min = parseInt(document.getElementById('min-num').value, 10);
  let max = parseInt(document.getElementById('max-num').value, 10);
  if (isNaN(min) || isNaN(max)) return;
  if (min > max) [min, max] = [max, min];
  min = Math.max(1, min);
  max = Math.min(100, max);

  const numEl = document.getElementById('lucky-num');
  const msgEl = document.getElementById('lucky-msg');
  let ticks = 0;

  const spinInterval = setInterval(() => {
    const rand = Math.floor(Math.random() * (max - min + 1)) + min;
    numEl.innerText = rand;
    ticks++;
    if (ticks >= 12) {
      clearInterval(spinInterval);
      const finalNum = Math.floor(Math.random() * (max - min + 1)) + min;
      numEl.innerText = finalNum;
      msgEl.innerText = `Con số may mắn: ${finalNum} (từ ${min} đến ${max}).`;
    }
  }, 60);
}
