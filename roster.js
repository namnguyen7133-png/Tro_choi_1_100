const ROSTER = {};
let activeProfile = null;

function loadRosterTxt(url = 'danhsach.txt') {
  fetch(url, { cache: 'no-store' })
    .then(res => (res.ok ? res.text() : ''))
    .then(text => parseRosterText(text))
    .catch(() => {});
}

function cleanVal(v) {
  return (v || '').trim();
}

function parseRosterText(text) {
  if (!text) return;
  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    const raw = line.trim();
    if (!raw || raw.startsWith('#')) return;
    const parts = raw.split('|').map(cleanVal);

    let num = parseInt(parts[0], 10);
    let offset = 1;
    if (isNaN(num)) {
      num = idx + 1;
      offset = 0;
    }

    const entry = {
      number: num,
      name: cleanVal(parts[offset]),
      birthDate: cleanVal(parts[offset + 1]),
      birthTime: cleanVal(parts[offset + 2]),
      gender: cleanVal(parts[offset + 3]),
      deathDate: cleanVal(parts[offset + 4]),
      deathTime: cleanVal(parts[offset + 5])
    };

    const hasAny = entry.name || entry.birthDate || entry.birthTime ||
      entry.gender || entry.deathDate || entry.deathTime;
    if (hasAny) ROSTER[num] = entry;
  });
}

function renderProfileByNumber(num) {
  const box = document.getElementById('profile-card');
  const p = ROSTER[num];
  activeProfile = p || null;
  if (!box) return;

  if (!p) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }

  const rows = [];
  if (p.birthDate) rows.push(`<b>Ngày sinh:</b> ${p.birthDate}`);
  if (p.birthTime) rows.push(`<b>Giờ sinh:</b> ${p.birthTime}`);
  if (p.gender) rows.push(`<b>Giới tính:</b> ${p.gender}`);
  if (p.deathDate) rows.push(`<b>Ngày mất:</b> ${p.deathDate}`);
  if (p.deathTime) rows.push(`<b>Giờ mất:</b> ${p.deathTime}`);

  const title = p.name ? `${p.name} (#${num})` : `Thí sinh #${num}`;
  const detailHtml = rows.length ? `<div>${rows.join(' • ')}</div>` : '';
  box.innerHTML = `<div class="profile-name">${title}</div>${detailHtml}`;
  box.classList.remove('hidden');
}

loadRosterTxt();
