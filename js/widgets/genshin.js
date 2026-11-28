// ===================================================
//  원신 출석 현황 카드
//  GitHub Actions가 매일 만드는 status.json을 읽어서 보여줘요.
//  - 오늘 출석 상태
//  - 연속 출석 / 이번 달 출석 / 놓친 날
//  - 이번 달 보상판 (HoYoLAB 출석 화면처럼)
//  - 계정 이름은 클릭해서 바꾸기 (이 브라우저에 저장)
// ===================================================

addWidget({
  title: '📅 원신 출석 현황',
  wide: true,
  render(body) {
    const LABEL = {
      signed:  { e: '🎉', t: '자동 출석 성공' },
      already: { e: '✅', t: '출석 완료' },
      captcha: { e: '⚠️', t: '직접 출석 필요' },
      error:   { e: '❌', t: '자동 출석 실패' },
    };
    const CHECKIN_URL = 'https://act.hoyolab.com/ys/event/signin-sea-v3/index.html?act_id=e202102251931481';
    const isOk = h => h && (h.result === 'signed' || h.result === 'already');
    let showAll = false;
    let last = null;

    // 출석 날짜는 HoYoLAB 기준(UTC+8), 한국 시간 새벽 1시에 바뀜
    const dateStr = (offsetDays = 0) => new Date(Date.now() + 8 * 3600e3 - offsetDays * 86400e3).toISOString().slice(0, 10);

    // 연속 출석: 오늘(아직 안 했으면 어제)부터 거꾸로 세기
    function streak(history, todayDone) {
      const ok = new Set(history.filter(isOk).map(h => h.date));
      let n = 0;
      for (let i = todayDone ? 0 : 1; ok.has(dateStr(i)); i++) n++;
      return n;
    }

    function draw(s) {
      last = s;
      const today = dateStr();
      const thisMonth = today.slice(0, 7);
      const isToday = s && s.date === today;
      const todayDone = isToday && isOk(s);
      const sameMonth = s && s.date?.slice(0, 7) === thisMonth;

      // ----- 오늘 상태 -----
      let cls, emoji, title, sub;
      if (todayDone) {
        cls = 'ok'; emoji = LABEL[s.result].e; title = '오늘 출석 완료!';
        sub = `${Hub.kstTime(s.at)} 확인`;
      } else if (isToday) {
        cls = 'bad'; emoji = LABEL[s.result]?.e || '❌'; title = LABEL[s.result]?.t || '실패';
        sub = Hub.esc(s.message);
      } else {
        cls = 'wait'; emoji = '⏳'; title = '아직 오늘 기록 없음';
        sub = '자동 출석이 돌기 전이거나 늦어지고 있어요.';
      }

      // ----- 현황 숫자 -----
      const total = sameMonth ? (s.totalDays ?? 0) : 0;
      const dayOfMonth = Number(today.slice(8, 10));
      const missed = Math.max(0, dayOfMonth - total - (todayDone ? 0 : 1));
      const st = streak(s?.history || [], todayDone);

      // ----- 보상판 -----
      const awards = sameMonth ? (s.awards || []) : [];
      const shortLen = Math.max(14, Math.ceil((total + 1) / 7) * 7); // 오늘이 있는 줄까지는 항상 보이게
      const visible = showAll ? awards : awards.slice(0, shortLen);
      const board = visible.map((a, i) => {
        const day = i + 1;
        let c = '';
        if (todayDone && day === total) c = 'done today';
        else if (day <= total) c = 'done';
        else if (!todayDone && day === total + 1) c = 'next';
        const img = /^https:\/\//.test(a.icon) ? `<img src="${Hub.esc(a.icon)}" alt="${Hub.esc(a.name)}" loading="lazy">` : '';
        return `<div class="award ${c}" title="${Hub.esc(a.name)} ×${Hub.esc(a.count)}">
          <div class="pic">${img}<div class="cnt">×${Hub.esc(a.count)}</div></div>
          <div class="day">${day}일째</div></div>`;
      }).join('');

      body.innerHTML = `
        <div class="acct"><div class="name"></div><span class="dim">${thisMonth.replace('-', '년 ')}월</span></div>
        <div class="genshin-top">
          <div class="status ${cls}">
            <div class="emoji">${emoji}</div>
            <div class="title">${Hub.esc(title)}</div>
            <div class="sub dim">${sub}</div>
          </div>
          <div>
            <div class="stats">
              <div class="stat"><b class="fire">🔥${st}</b><span>연속 출석</span></div>
              <div class="stat"><b class="good">${total}</b><span>이번 달 출석</span></div>
              <div class="stat"><b class="${missed ? 'bad' : ''}">${missed}</b><span>놓친 날</span></div>
            </div>
            <div class="stat-note">연속 출석은 자동 출석을 시작한 날부터 세요</div>
          </div>
        </div>
        ${board ? `<div class="awards">${board}</div>` : '<div class="dim" style="text-align:center;margin-top:14px">이번 달 보상판은 자동 출석이 한 번 돌면 나타나요.</div>'}
        ${awards.length > shortLen ? `<button class="more">${showAll ? '▲ 접기' : '▼ 더보기'}</button>` : ''}
        <div style="display:flex;gap:8px;margin-top:14px">
          ${todayDone ? '' : `<a class="btn gold" style="flex:1" href="${CHECKIN_URL}" target="_blank" rel="noopener">직접 출석하러 가기</a>`}
          <a class="btn ghost" style="flex:1" href="https://github.com/${Hub.REPO}/actions" target="_blank" rel="noopener">실행 기록 보기</a>
        </div>`;

      Hub.editable(body.querySelector('.acct .name'), 'genshinAccountName', '🌟 여행자');
      const more = body.querySelector('.more');
      if (more) more.onclick = () => { showAll = !showAll; draw(last); };
    }

    async function load() {
      const urls = [
        `https://raw.githubusercontent.com/${Hub.REPO}/main/status.json?t=${Date.now()}`,
        `./status.json?t=${Date.now()}`,
      ];
      for (const u of urls) {
        try {
          const res = await fetch(u, { cache: 'no-store' });
          if (res.ok) { draw(await res.json()); return; }
        } catch {}
      }
      draw(null);
    }

    body.innerHTML = '<div class="dim">불러오는 중…</div>';
    load();
    setInterval(() => { if (!document.querySelector('.acct input')) load(); }, 5 * 60e3); // 5분마다 새로고침 (이름 수정 중엔 건너뜀)
  },
});
