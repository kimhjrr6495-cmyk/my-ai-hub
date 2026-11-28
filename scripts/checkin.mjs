// 원신 HoYoLAB 일일 출석 자동화 스크립트
// GitHub Actions가 매일 실행합니다. 쿠키는 GitHub Secrets(HOYOLAB_COOKIE)에서만 읽어요.
// 결과는 status.json에 저장되고, 사이트(js/widgets/genshin.js)가 그 파일을 읽어서 보여줘요.
// ※ status.json은 공개 레포에 올라가니까 UID 같은 개인 정보는 저장하지 않아요.

import { readFileSync, writeFileSync } from 'node:fs';

const ACT_ID = 'e202102251931481';
const BASE = 'https://sg-hk4e-api.hoyolab.com/event/sol';
const STATUS_FILE = 'status.json';
const cookie = (process.env.HOYOLAB_COOKIE || '').trim();

// 출석 날짜는 HoYoLAB 기준(UTC+8, 한국 시간 새벽 1시에 바뀜)
const checkinDate = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

let prev = { history: [] };
try { prev = JSON.parse(readFileSync(STATUS_FILE, 'utf8')); } catch {}

let extra = {}; // 이번 달 보상판, 출석 일수 등 (아래에서 채움)

function save(result, message) {
  const entry = { date: checkinDate, result, message, at: new Date().toISOString() };
  // 연속 출석 계산용으로 1년치 기록 보관
  const history = [entry, ...(prev.history || []).filter(h => h.date !== checkinDate)].slice(0, 400);
  const status = { ...entry, ...extra, history };
  writeFileSync(STATUS_FILE, JSON.stringify(status, null, 2) + '\n');
  const ok = result === 'signed' || result === 'already';
  (ok ? console.log : console.error)(message);
  process.exit(ok ? 0 : 1);
}

if (!cookie) save('error', '❌ HOYOLAB_COOKIE 시크릿이 비어 있어요.');

const headers = {
  'Cookie': cookie,
  'Content-Type': 'application/json;charset=UTF-8',
  'Origin': 'https://act.hoyolab.com',
  'Referer': 'https://act.hoyolab.com/',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  'x-rpc-lang': 'ko-kr'
};

async function call(path, options = {}) {
  try {
    const res = await fetch(`${BASE}/${path}`, { headers, ...options });
    return await res.json();
  } catch (e) {
    return { retcode: -1, message: String(e) };
  }
}

// 이번 달 보상 목록 (실패해도 출석에는 지장 없음)
const home = await call(`home?lang=ko-kr&act_id=${ACT_ID}`);
extra.month = home.data?.month ?? null;
extra.awards = (home.data?.awards || []).map(a => ({ name: a.name, count: a.cnt, icon: a.icon }));

const info = await call(`info?lang=ko-kr&act_id=${ACT_ID}`);
if (info.retcode !== 0) {
  save('error', `❌ 쿠키가 만료됐거나 잘못됐어요. (retcode ${info.retcode}: ${info.message})`);
}

const days = info.data?.total_sign_day ?? 0;
extra.totalDays = days;

if (info.data?.is_sign) {
  save('already', `✅ 오늘은 이미 출석했어요. (이번 달 ${days}일째)`);
}

const sign = await call(`sign?lang=ko-kr`, { method: 'POST', body: JSON.stringify({ act_id: ACT_ID }) });

if (sign.data?.gt_result?.is_risk) {
  save('captcha', '⚠️ HoYoLAB이 보안 문자(캡차)를 요구했어요. 오늘은 직접 출석해 주세요.');
} else if (sign.retcode === 0) {
  extra.totalDays = days + 1;
  save('signed', `🎉 출석 성공! (이번 달 ${days + 1}일째)`);
} else if (sign.retcode === -5003) {
  save('already', `✅ 이미 출석한 상태예요. (이번 달 ${days}일째)`);
} else {
  save('error', `❌ 출석 실패 (retcode ${sign.retcode}: ${sign.message})`);
}
