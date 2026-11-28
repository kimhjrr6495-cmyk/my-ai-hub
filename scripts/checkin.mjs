// 원신 HoYoLAB 일일 출석 자동화 스크립트
// GitHub Actions가 매일 실행합니다. 쿠키는 GitHub Secrets(HOYOLAB_COOKIE)에서만 읽어요.

const ACT_ID = 'e202102251931481';
const BASE = 'https://sg-hk4e-api.hoyolab.com/event/sol';
const cookie = (process.env.HOYOLAB_COOKIE || '').trim();

if (!cookie) {
  console.error('❌ HOYOLAB_COOKIE 시크릿이 비어 있어요. README의 3단계를 확인하세요.');
  process.exit(1);
}

const headers = {
  'Cookie': cookie,
  'Content-Type': 'application/json;charset=UTF-8',
  'Origin': 'https://act.hoyolab.com',
  'Referer': 'https://act.hoyolab.com/',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  'x-rpc-lang': 'ko-kr'
};

async function call(path, options = {}) {
  const res = await fetch(`${BASE}/${path}`, { headers, ...options });
  const json = await res.json().catch(() => ({}));
  return json;
}

const info = await call(`info?lang=ko-kr&act_id=${ACT_ID}`);
if (info.retcode !== 0) {
  console.error(`❌ 정보 조회 실패 (retcode ${info.retcode}): ${info.message}`);
  console.error('   쿠키가 만료됐을 수 있어요. HoYoLAB에 다시 로그인해서 쿠키를 새로 넣어 주세요.');
  process.exit(1);
}

if (info.data?.is_sign) {
  console.log(`✅ 오늘은 이미 출석했어요. (이번 달 ${info.data.total_sign_day}일째)`);
  process.exit(0);
}

const sign = await call(`sign?lang=ko-kr`, { method: 'POST', body: JSON.stringify({ act_id: ACT_ID }) });

if (sign.retcode === 0 && !(sign.data?.gt_result?.is_risk)) {
  console.log(`🎉 출석 성공! (이번 달 ${(info.data?.total_sign_day ?? 0) + 1}일째)`);
} else if (sign.retcode === -5003) {
  console.log('✅ 이미 출석한 상태예요.');
} else if (sign.data?.gt_result?.is_risk) {
  console.error('⚠️ HoYoLAB이 보안 문자(캡차)를 요구해서 자동 출석을 못 했어요. 오늘은 직접 출석해 주세요.');
  process.exit(1);
} else {
  console.error(`❌ 출석 실패 (retcode ${sign.retcode}): ${sign.message}`);
  process.exit(1);
}
