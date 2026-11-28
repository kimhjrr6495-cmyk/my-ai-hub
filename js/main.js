// ===================================================
//  My Hub 공통 코드
//  - 맨 위 시간 바
//  - 기능 카드를 붙이는 addWidget()
// ===================================================

// ---------- 맨 위 타이머 목록 ----------
// 새 타이머를 넣고 싶으면 여기에 한 줄 추가하면 돼요. (시간은 한국 시간)
// days를 넣으면 그 요일에만 (0=일, 1=월 ... 6=토)
const TIMERS = [
  { label: '원신 자동 출석', hour: 1, minute: 7 },
  { label: '원신 일일 초기화', hour: 5, minute: 0 },
  { label: '원신 주간 초기화', hour: 5, minute: 0, days: [1] },
];

// ---------- 공용 도우미 (새 기능에서도 써도 돼요) ----------
const Hub = {
  REPO: 'kimhjrr6495-cmyk/my-ai-hub',

  // HTML 특수문자 막기 (외부 데이터를 화면에 넣을 때 꼭 사용)
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),

  // 브라우저에 값 저장/불러오기
  load(key, fallback) { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },

  // 다음 한국 시간 hour:minute까지 남은 ms (days: 요일 제한)
  msUntilKst(hour, minute = 0, days = null) {
    const now = Date.now();
    const k = new Date(now + 9 * 3600e3);
    let t = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate(), hour, minute) - 9 * 3600e3;
    for (let i = 0; i < 8; i++) {
      const dow = new Date(t + 9 * 3600e3).getUTCDay();
      if (t > now && (!days || days.includes(dow))) break;
      t += 86400e3;
    }
    return t - now;
  },

  // ms → "1일 02:03:04" 또는 "02:03:04"
  formatLeft(ms) {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400);
    const hms = [(s % 86400) / 3600, (s % 3600) / 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':');
    return d > 0 ? `${d}일 ${hms}` : hms;
  },

  // ISO 시간 → "11. 28. 오후 11:58"
  kstTime: iso => new Date(iso).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
};

// ---------- 이름 바꾸기 (클릭해서 수정, 이 브라우저에 저장) ----------
// 사용법: Hub.editable(요소, '저장키', '기본 이름')
Hub.editable = (el, key, fallback) => {
  const show = () => { el.textContent = Hub.load(key, fallback); };
  el.classList.add('editable');
  el.title = '클릭해서 이름 바꾸기';
  el.onclick = () => {
    const input = document.createElement('input');
    input.value = Hub.load(key, fallback);
    input.maxLength = 30;
    el.replaceWith(input); input.focus(); input.select();
    const done = () => {
      const v = input.value.trim();
      Hub.save(key, v || fallback);
      input.replaceWith(el); show();
    };
    input.onblur = done;
    input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) input.blur(); if (e.key === 'Escape') { input.value = ''; input.blur(); } };
  };
  show();
};

// ---------- 기능 카드 붙이기 ----------
// 사용법: addWidget({ title: '🎮 이름', wide: true(넓은 카드, 선택), render(body) { body.innerHTML = '...'; } })
function addWidget({ title, render, wide = false }) {
  const card = document.createElement('section');
  card.className = 'card' + (wide ? ' wide' : '');
  card.innerHTML = `<h2>${title}</h2><div class="body"></div>`;
  document.getElementById('widgets').appendChild(card);
  try { render(card.querySelector('.body')); }
  catch (e) { card.querySelector('.body').innerHTML = `<div class="dim">오류: ${Hub.esc(e.message)}</div>`; }
}

// ---------- 사이트 이름 (클릭해서 바꾸기) ----------
Hub.editable(document.getElementById('brand'), 'hubName', '✦ My Hub');

// ---------- 시계 + 타이머 그리기 ----------
const timersEl = document.getElementById('timers');
timersEl.innerHTML = TIMERS.map((t, i) =>
  `<div class="timer"><div class="label">${Hub.esc(t.label)}</div><div class="left" id="timer${i}">--:--:--</div></div>`
).join('');

function tick() {
  const now = new Date();
  document.getElementById('clockTime').textContent = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Seoul', hour12: false });
  document.getElementById('clockDate').textContent = now.toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short' });
  TIMERS.forEach((t, i) => {
    document.getElementById('timer' + i).textContent = Hub.formatLeft(Hub.msUntilKst(t.hour, t.minute, t.days));
  });
}
tick();
setInterval(tick, 1000);
