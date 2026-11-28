// ===================================================
//  원신 자동 출석 결과 카드
//  GitHub Actions가 매일 만드는 status.json을 읽어서 보여줘요.
// ===================================================

addWidget({
  title: '📅 원신 출석',
  render(body) {
    const LABEL = {
      signed:  { e: '🎉', t: '자동 출석 성공' },
      already: { e: '✅', t: '출석 완료' },
      captcha: { e: '⚠️', t: '직접 출석 필요' },
      error:   { e: '❌', t: '자동 출석 실패' },
    };
    const CHECKIN_URL = 'https://act.hoyolab.com/ys/event/signin-sea-v3/index.html?act_id=e202102251931481';

    // 출석 날짜는 HoYoLAB 기준(UTC+8), 한국 시간 새벽 1시에 바뀜
    const checkinDate = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

    function draw(s) {
      const today = checkinDate();
      const isToday = s && s.date === today;
      const ok = isToday && (s.result === 'signed' || s.result === 'already');
      let cls, emoji, title, sub;

      if (ok) {
        cls = 'ok'; emoji = LABEL[s.result].e; title = '오늘 출석 완료!';
        sub = `이번 달 ${Hub.esc(s.totalDays)}일째 · ${Hub.kstTime(s.at)} 확인`;
      } else if (isToday) {
        cls = 'bad'; emoji = LABEL[s.result]?.e || '❌'; title = LABEL[s.result]?.t || '실패';
        sub = Hub.esc(s.message);
      } else {
        cls = 'wait'; emoji = '⏳'; title = '아직 오늘 기록 없음';
        sub = '자동 출석이 돌기 전이거나 늦어지고 있어요.';
      }

      const r = ok ? s.reward : null;
      const reward = r ? `<div class="reward">${/^https:\/\//.test(r.icon) ? `<img src="${Hub.esc(r.icon)}" alt="">` : ''}<div>오늘 보상<br><b>${Hub.esc(r.name)} ×${Hub.esc(r.count)}</b></div></div>` : '';

      const hist = (s?.history || []).slice(0, 7).reverse()
        .map(h => `<span title="${Hub.esc(h.message)}">${Hub.esc(h.date.slice(5).replace('-', '/'))} ${(LABEL[h.result] || { e: '•' }).e}</span>`).join('');

      body.innerHTML = `
        <div class="status ${cls}">
          <div class="emoji">${emoji}</div>
          <div class="title">${Hub.esc(title)}</div>
          <div class="sub dim">${sub}</div>
        </div>
        ${reward}
        ${hist ? `<div class="history">${hist}</div>` : ''}
        ${ok ? '' : `<a class="btn gold" href="${CHECKIN_URL}" target="_blank" rel="noopener">직접 출석하러 가기</a>`}
        <a class="btn ghost" style="margin-top:8px" href="https://github.com/${Hub.REPO}/actions" target="_blank" rel="noopener">실행 기록 보기</a>`;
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
    setInterval(load, 5 * 60e3); // 5분마다 새로고침
  },
});
