let _luckySpinInterval = null;
let _luckyEnterTimeout = null;

function clearLuckySpinTimers() {
  if (_luckySpinInterval) {
    clearInterval(_luckySpinInterval);
    _luckySpinInterval = null;
  }
  if (_luckyEnterTimeout) {
    clearTimeout(_luckyEnterTimeout);
    _luckyEnterTimeout = null;
  }
}

function getPersonByNumberSafe(num) {
  const n = Number(num);
  if (!Number.isFinite(n)) return null;
  if (typeof ROSTER !== 'undefined' && ROSTER && ROSTER[n]) {
    return ROSTER[n];
  }
  if (typeof window !== 'undefined' && window.CUSTOM_ROSTER && window.CUSTOM_ROSTER[n]) {
    return window.CUSTOM_ROSTER[n];
  }
  if (typeof activeProfile !== 'undefined' && activeProfile && Number(activeProfile.number) === n) {
    return activeProfile;
  }
  return null;
}

function spinLuckyNumber() {
  clearLuckySpinTimers();

  const minEl = document.getElementById('min-num');
  const maxEl = document.getElementById('max-num');
  let min = parseInt(minEl && minEl.value, 10);
  let max = parseInt(maxEl && maxEl.value, 10);

  if (Number.isNaN(min) && Number.isNaN(max)) {
    min = 1;
    max = 100;
  } else if (Number.isNaN(min)) {
    min = Math.min(1, max);
  } else if (Number.isNaN(max)) {
    max = Math.max(min, 100);
  }

  if (min > max) {
    [min, max] = [max, min];
  }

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

      const rosterPerson = getPersonByNumberSafe(age);
      const profileName = (rosterPerson && rosterPerson.name) || null;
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
