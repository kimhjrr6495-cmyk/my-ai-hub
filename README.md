# ✦ My Hub

나만 쓰는 개인 허브 사이트예요. 맨 위에 시계와 타이머, 아래에 기능 카드들이 있어요.

- 사이트: https://kimhjrr6495-cmyk.github.io/my-ai-hub/
- 지금 있는 기능: 원신 자동 출석 결과, 바로가기

## 파일 구조

```
index.html            뼈대 (새 기능 파일을 여기에 한 줄 추가)
css/style.css         디자인
js/main.js            맨 위 시계·타이머 (TIMERS 목록) + 공용 도우미
js/widgets/*.js       기능 카드 하나당 파일 하나
scripts/checkin.mjs   원신 자동 출석 (GitHub Actions가 실행)
status.json           자동 출석 결과 (자동 생성, 직접 수정 X)
```

## 새 기능 추가하는 법

1. `js/widgets/새기능.js` 파일을 만들고:
   ```js
   addWidget({
     title: '🎯 새 기능',
     render(body) {
       body.innerHTML = '여기에 내용';
     },
   });
   ```
2. `index.html` 맨 아래에 `<script src="js/widgets/새기능.js"></script>` 한 줄 추가

AI한테 맡길 때는 "js/widgets 폴더에 addWidget으로 ○○ 카드 만들어줘"라고 하면 돼요.

## 타이머 추가하는 법

`js/main.js` 맨 위 `TIMERS`에 한 줄 추가:
```js
{ label: '이름', hour: 4, minute: 0 },              // 매일 새벽 4시
{ label: '이름', hour: 5, minute: 0, days: [1] },   // 월요일만 (0=일 ~ 6=토)
```

---

# 원신 자동 출석

- 매일 한국 시간 새벽 1시 7분쯤 (조금 늦을 수 있음)
- 결과는 `status.json`에 저장되고 사이트의 원신 카드가 그걸 보여줘요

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
