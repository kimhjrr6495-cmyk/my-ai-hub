# ✦ 원신 출석 체크

GitHub Actions가 매일 HoYoLAB 원신 출석을 대신 해 주고,
사이트에서 오늘 출석이 됐는지 확인할 수 있어요.

- 사이트: https://kimhjrr6495-cmyk.github.io/my-ai-hub/
- 자동 출석: 매일 한국 시간 새벽 1시 7분쯤 (조금 늦을 수 있음)
- 결과는 `status.json`에 저장되고 사이트가 그걸 보여줘요

## 쿠키 넣는 법 (처음 한 번, 또는 만료됐을 때)

1. PC 크롬으로 https://www.hoyolab.com 로그인
2. `Cmd + Option + I`(맥) / `F12`(윈도우) → **Application** → **Cookies** → `https://www.hoyolab.com`
3. `ltoken_v2`, `ltuid_v2` 값으로 한 줄 만들기:
   ```
   ltoken_v2=값; ltuid_v2=값
   ```
4. 레포 **Settings → Secrets and variables → Actions → Repository secrets**에
   이름 `HOYOLAB_COOKIE`로 저장 (이미 있으면 연필 아이콘으로 수정)

⚠️ 쿠키는 계정 로그인 정보랑 같아요. 코드에 적거나 남에게 보내지 마세요.

## 멈췄을 때

| 사이트에 뜨는 것 | 해결 |
|---|---|
| ❌ 자동 출석 실패 (쿠키 만료) | HoYoLAB에서 로그아웃했거나 오래돼서 만료 → 쿠키 새로 넣기 |
| ⚠️ 직접 출석 필요 | 캡차가 떠서 그날만 실패 → 사이트의 버튼으로 직접 출석 |
| ⏳ 아직 오늘 기록 없음 | 새벽 1~2시 전이면 정상. 오후까지 그대로면 Actions 탭 확인 |

> 자동 출석은 호요버스 공식 기능이 아니에요. 본인 판단으로 사용하세요.
