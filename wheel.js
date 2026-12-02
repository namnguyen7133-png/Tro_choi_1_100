let _luckySpinInterval = null;
let _luckyEnterTimeout = null;

function spinLuckyNumber() {
  if (_luckySpinInterval) {
    clearInterval(_luckySpinInterval);
    _luckySpinInterval = null;
  }
  if (_luckyEnterTimeout) {
    clearTimeout(_luckyEnterTimeout);
    _luckyEnterTimeout = null;
  }

  const minEl = document.getElementById('min-num');
  const maxEl = document.getElementById('max-num');
  let min = parseInt(minEl && minEl.value, 10);
  let max = parseInt(maxEl && maxEl.value, 10);
  if (isNaN(min) || isNaN(max)) {
    min = 1;
    max = 100;
  }
  if (min > max) {
    [min, max] = [max, min];
  }
  min = Math.max(1, min);
  max = Math.min(100, max);

  const numEl = document.getElementById('lucky-num');
  const msgEl = document.getElementById('lucky-msg');
  let ticks = 0;

  _luckySpinInterval = setInterval(() => {
    const tempNum = Math.floor(Math.random() * (max - min + 1)) + min;
    if (numEl) {
      numEl.innerText = String(tempNum).padStart(2, '0');
    }
    ticks++;

    if (ticks >= 12) {
      clearInterval(_luckySpinInterval);
      _luckySpinInterval = null;

      const age = Math.floor(Math.random() * (max - min + 1)) + min;
      if (numEl) {
        numEl.innerText = String(age).padStart(2, '0');
      }

      if (typeof state !== 'undefined' && state) {
        state.age = age;
        state.playerNumber = age;
      }

      if (typeof renderProfileByNumber === 'function') {
        renderProfileByNumber(age);
      }

      const rosterPerson =
        (typeof ROSTER !== 'undefined' && ROSTER && ROSTER[age]) ||
        (typeof window !== 'undefined' && window.CUSTOM_ROSTER && window.CUSTOM_ROSTER[age]) ||
        null;

      const profileName =
        (typeof activeProfile !== 'undefined' && activeProfile && activeProfile.name) ||
        (rosterPerson && rosterPerson.name) ||
        null;

      const label = profileName ? `${profileName} (số ${age})` : `số ${age}`;
      if (msgEl) {
        msgEl.innerText = `Quay trúng ${label}! Đang vào vòng chơi...`;
      }

      _luckyEnterTimeout = setTimeout(() => {
        _luckyEnterTimeout = null;
        if (typeof enterCube === 'function') {
          enterCube(age, undefined, undefined, age, 80);
        }
      }, 1100);
    }
  }, 60);
}
