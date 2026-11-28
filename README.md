# ✦ My AI Hub

나만 쓰는 AI 채팅 + 원신 대시보드 + 원신 자동 출석 사이트예요.

- 💬 **채팅**: Claude랑 대화 (대화 기록은 내 브라우저에 저장)
- 🎮 **대시보드**: 출석 체크, 초기화 타이머, 레진 계산기, 할 일 목록, 바로가기
- 🤖 **자동 출석**: GitHub Actions가 매일 새벽 1시쯤 HoYoLAB 출석을 대신 해 줌

---

## 1단계. 사이트 켜기 (GitHub Pages)

1. 이 레포 → **Settings** → 왼쪽 **Pages**
2. **Source**: `Deploy from a branch`, **Branch**: `main` / `(root)` → **Save**
3. 1~2분 뒤 `https://내아이디.github.io/my-ai-hub/` 주소로 접속 가능

> 무료 계정은 레포가 **public**이어야 Pages가 돼요. 괜찮아요: 코드에는 비밀 값이 하나도 없어요.

## 2단계. Claude API 키 넣기

1. https://console.anthropic.com 가입 → **Billing**에서 크레딧 충전 (5달러면 Haiku로 꽤 오래 써요)
2. **Settings → Limits**에서 월 사용 한도를 낮게 걸어 두기 (안전장치)
3. **API Keys → Create Key**로 키 발급
4. 내 사이트의 ⚙️ 설정 탭에 붙여넣고 저장

🔒 키는 **내 브라우저(localStorage)에만** 저장돼요. 깃허브에 올라가지 않아요.
대신 PC방이나 학교 컴퓨터처럼 남이 쓰는 컴퓨터에서는 키를 넣지 마세요.

## 3단계. 원신 자동 출석 켜기

### 쿠키 복사하기
1. PC 브라우저로 https://www.hoyolab.com 로그인
2. `F12` → **Application**(크롬) 탭 → 왼쪽 **Cookies** → `https://www.hoyolab.com`
3. `ltoken_v2`와 `ltuid_v2` 값을 찾아서 아래처럼 한 줄로 만들기:

```
ltoken_v2=여기에값; ltuid_v2=여기에값
```

### GitHub에 비밀로 저장하기
1. 이 레포 → **Settings** → **Secrets and variables** → **Actions**
2. **New repository secret**
3. Name: `HOYOLAB_COOKIE` / Secret: 위에서 만든 한 줄 → **Add secret**

### 테스트
**Actions** 탭 → **원신 자동 출석** → **Run workflow** → 초록색 체크가 뜨면 성공!

⚠️ 쿠키는 **내 계정 로그인 정보랑 똑같아요.** 코드 파일에 직접 쓰거나 남에게 보여주면 절대 안 돼요. Secrets에 넣은 값은 레포가 public이어도 남이 못 봐요.

---

## 자주 생기는 문제

| 증상 | 해결 |
|---|---|
| 채팅에서 `오류 401` | API 키 다시 확인 |
| 채팅에서 크레딧 관련 오류 | console.anthropic.com에서 충전 |
| 출석이 빨간 X로 실패 | 쿠키 만료 → 다시 로그인해서 새 쿠키로 시크릿 교체 |
| 출석에서 캡차 경고 | 그날은 직접 출석 (가끔 생김) |
| 자동 출석이 어느 날부터 안 돌아감 | public 레포는 60일 동안 커밋이 없으면 GitHub가 예약 실행을 멈춰요. Actions 탭에서 다시 Enable 누르기 |

> 자동 출석은 호요버스 공식 기능이 아니에요. 문제 된 사례는 거의 없지만 본인 판단으로 사용하세요.
