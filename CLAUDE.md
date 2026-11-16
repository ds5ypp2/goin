     
       # goin — 프로젝트 안내서 (AI·개발자 참고용)

코인 시세를 보여주고, AI 상담을 제공하는 웹 앱입니다.
이 파일은 다음 작업자(AI 포함)가 프로젝트 의도와 현재 상태를 빠르게 파악하도록 정리한 문서입니다.
사용자는 한국어로 대화하며 React/라우팅을 학습하는 중이므로, 설명은 **한국어로, 개념 위주로 친절하게** 해 주세요.

## 기술 스택

- Vite 8 + React 19 + TypeScript 7
- 라우팅: `react-router-dom` v7 (`BrowserRouter` 방식, `main.tsx`에서 감쌈)
- 스타일 규칙 (사용자 결정):
  - **디자인은 CSS가 기본** (컴포넌트마다 `이름.css` 파일, 전체 공통은 `src/App.css`를 `main.tsx`에서 import)
  - **MUI(`@mui/material`, `@mui/icons-material`)는 꼭 필요한 경우만** (아이콘, Tooltip, Tabs 같은 기능성 컴포넌트)
    - 현재 사용처: Header(전원 아이콘·달/해 화면 모드 아이콘·Tooltip), Login(Tabs), Coin·CoinDetail(☆ Tooltip), ConfirmDialog(Dialog), **Sparkline(`@mui/x-charts` SparkLineChart + 말풍선), CoinChartView(`LineChart`, 상세 큰 차트), NotifyProvider(Snackbar — alert() 대신), HeaderSearch(Autocomplete), Coin(Pagination)** (모두 2026-11-13). 모양용 MUI(아이콘 교체·Skeleton 등)는 디자인 후 결정 → `docs/DESIGN_디자인 단계 안내.md` 5-6번
  - MUI를 쓴 컴포넌트는 **CSS 파일 맨 위 주석에 "MUI로 처리하는 부분"을 적어 둘 것**, tsx의 MUI import 줄에도 `// MUI` 주석
  - **색·글꼴·크기 값은 `src/styles/tokens.css`(CSS 변수)에만 적는다.** 글자 크기도 `--font-size-*` 변수 사용 (2026-11-12 정리) 컴포넌트 CSS에서는 `var(--color-rise)`처럼 변수만 사용 (색 코드 직접 쓰기 금지). 새 값이 필요하면 tokens.css에 변수를 추가
  - **MUI 모양은 `src/styles/muiTheme.ts`에서만 조정**하고, 값은 tokens.css 변수를 `var()`로 참조 → 디자인 가이드가 나오면 tokens.css만 고치면 전체(MUI 포함) 반영
  - MUI 아이콘 색은 부모 CSS의 `color`(currentColor)를 따름
- 린트: `oxlint`
- 백엔드: `server/` 폴더 (Express 5 + TypeScript, Node 24가 `.ts`를 직접 실행). 프론트와 같은 저장소에 함께 커밋
- DB: **MariaDB 10.11, `goin` 전용 데이터베이스** (사용자가 HeidiSQL로 생성). 서버는 `mysql2`(연결 풀) + `express-mysql-session`(세션). 접속 정보는 `server/.env`
- 명령어
  - 프론트(goin 폴더): `npm run dev` (5173) / `npm run build` (`tsc -b && vite build --base=/goin/` — **배포용**, 웹 서버 `/goin/` 폴더 기준) / `npm run lint`
  - 백엔드(server 폴더): `npm run dev` (4000, 파일 저장 시 자동 재시작) / `npm run typecheck`
  - **개발 시 터미널 2개로 프론트·백엔드 둘 다 실행**해야 함. 프론트의 `/api/...` 요청은 `vite.config.ts`의 proxy가 4000번으로 전달
  - 처음 받은 컴퓨터에서는 goin 폴더와 server 폴더 각각 `npm install` 필요 + `server/.env` 옮기기 → **자세한 순서는 `docs/SETUP_개발용으로 실행하는 방법.md`**
- 배포: **KANU 와 같은 방식** (사용자 결정 2026-11-16) — 화면 `dist/` → 웹 서버 `/goin/` 폴더(`.htaccess` + `proxy.php`), 서버 → NAS 포트 4000 → **순서는 `docs/DEPLOY_서버에 올리는 순서.md`**
  - ⚠️ 서버 요청은 항상 `utils/api.ts`의 `api()` / `apiUrl()`을 거칠 것 (`fetch("/api/...")` 직접 사용 금지 — 배포 후 `/goin/`이 빠져 실패)
- AI: **Claude API** (`server/src/ai.ts`). 키 `ANTHROPIC_API_KEY`, 모델 `AI_MODEL`(기본 `claude-sonnet-5-5`) — 둘 다 `server/.env`
  - **모델 바꾸는 법 = `docs/SETUP_개발용으로 실행하는 방법.md` 5-1** (`.env`의 `AI_MODEL` 수정 → 서버 다시 켜기). 기본값을 바꾸려면 `ai.ts`의 `AI_MODEL` 한 줄

## 작업 규칙 (사용자 요청 — 다른 AI도 반드시 지킬 것)

1. **git 커밋은 사용자가 요청할 때만** 한다 (보통 하루 작업을 마무리하고 요청함). 커밋할지 묻지도 않는다.
2. 답변은 **번호 매긴 항목**으로 정리해서, 사용자가 번호로 답할 수 있게 한다.
3. **단계(작업)가 끝날 때마다 이 파일을 갱신**한다.
   - 아래 "작업 기록"에 **한 일 / 다음에 할 일**을 추가
   - "개발 순서" 체크 표시, "폴더 구조" 갱신
   - 서버 코드를 바꿨다면 "서버 동작 설명 (공부용)"도 갱신 — 사용자가 프로젝트 완료 후 이 설명을 보며 서버를 공부할 예정
4. 완료 전 확인: 프론트 `npm run build` + `npm run lint`, 서버 `npm run typecheck`
5. **해당 단계가 되면 사용자에게 먼저 다시 물어볼 것** (사용자 요청으로 미뤄 둔 결정):
   - 7단계 시작 전: AI 비용 제한(사용자별 하루 질문 횟수 등), 대화 기록 저장 방식(DB) 등 "사용자가 많아질 때" 대비책
   - 디자인 넘기기 단계: HTML 추출(a안) + Figma 연동 업로드 방식의 구체적인 진행 방법

## 화면 설계 (사용자 원안)

```
공용
  - 상단 바: 로고 / 코인 / AI상담 / 로그인 on/off
  - 오류화면
메인: 시장판 요약
  - 등락률 상·하위 각 3개 표시
  - 로그인 / 회원가입
  - 선호 코인 결과 간단히 표시
  - AI 금일 시장요약
코인 목록: 코인 대략적 정보
  - 현재가 / 일일 등락, 거래량(▲▼)
  - 검색창 / 정렬 / 선호관리
코인 상세: 코인 상세정보
  - 등락량 / 거래량 / 현재가
  - 선호표시 / AI상담
AI 상담
  - 투자권유 X / 비로그인 시 사용 X
```

## 확정된 설계 결정 (원안 이후 사용자와 합의)

1. **로그인 진입점은 상단 바 하나로 통합**: 메인 화면에는 로그인 창을 두지 않음. 그 공간은 코인 정보로 채움.
2. **상단 바 로그인 on/off = MUI `PowerSettingsNew` 아이콘** (아이콘·Tooltip만 MUI, 버튼 모양·색은 CSS)
   - 색은 "누르면 일어날 일": 로그아웃 상태 → 초록(`.is-off`), 로그인 상태 → 빨강(`.is-on`)
   - 마우스 오버 설명(MUI `Tooltip`) + `aria-label`을 상태에 따라 "로그인" / "로그아웃"으로 표시 ("로그인 버튼"이라고 쓰지 않음, 낭독기가 "버튼"을 자동으로 붙임)
   - 로그아웃 상태에서 클릭 → `/login` 이동, 로그인 상태에서 클릭 → 바로 로그아웃
3. **`/login` 페이지는 탭으로 "로그인 / 회원가입" 구분** (MUI `Tabs` 사용 예정)
4. **메인의 등락률 상·하위 3개는 로그인 여부에 따라 표시 수준이 다름**: 하나의 컴포넌트에 `compact` props로 전환 (예: `<TopMovers compact={!!user} />`)
   - 로그아웃 시(자세히): 코인 이름, 현재가, 등락률 / 등락 금액(▲▼), 거래대금
   - 로그인 시(간단히): 코인 이름 + 등락률(▲▼)만. 남는 공간에 선호 코인·AI 시장요약
   - ✅ **스파크라인(최근 24시간 작은 선 그래프)** — 2026-11-13 사용자 결정으로 추가. 처음엔 SVG 직접(이름 오른쪽 작게) → 사용자 요청으로 **MUI X Charts `SparkLineChart`로 교체, 각 줄의 이름·등락률 아래에 넓고 크게**(높이 56px, 면 채우기, 마우스를 올리면 시각·가격). 자세히·간단히 모두, 색 = 상승 빨강/하락 파랑 (`Sparkline.tsx`, `useSparklines.ts`, 서버 `/api/coins/sparklines`)
5. **선호관리(★)** — ✅ 6단계에서 구현 완료. 로그인 필수(서버 `/api/favorites`, 회원별)
   - 코인 목록: 맨 앞 ☆/★ 열(누르면 추가·삭제, 줄 클릭 이동과 분리) + "★ 선호만 보기 (개수)" 체크(로그인 시만 보임)
   - 코인 상세: ☆/★ 버튼으로 추가·삭제
   - 메인: 로그인 시 "선호 코인" 구역에 이름·현재가·등락률 간단히 (`FavoriteCoins`), 없으면 코인 목록으로 안내
     - **메인에는 최대 6개만** (3열×2줄). 순서는 제목 옆 **[최근 추가 순 | 등락률 순] 버튼**으로 전환 → 그 순서의 앞 6개 (사용자 결정 2026-11-13, 고른 순서는 localStorage `goin.favSort`). 더 많으면 "전체 n개 보기 →" = `/coin?fav=1`(선호만 보기 켜진 목록). 개수는 `FavoriteCoins.tsx`의 `HOME_LIMIT`
   - 비로그인 상태에서 ☆를 누르면 `/login`으로 이동(`state.from`으로 로그인 후 복귀)
6. **시세 색 관례**: 상승 = 빨강, 하락 = 파랑 (국내 거래소 관례). 업비트 `change` 값(RISE/FALL/EVEN)을 그대로 CSS 클래스명으로 사용
7. **코인 상세 → AI상담 연결**: `/ai?market=KRW-BTC`처럼 쿼리 문자열로 코인을 넘김. (state가 아니라 쿼리를 쓴 이유: RequireAuth가 로그인 페이지로 보냈다가 돌아올 때도 주소에 남아 있음)
   - AI상담 페이지는 **하나**(`/ai`). 코인마다 페이지를 만드는 게 아니라, 같은 페이지가 `?market=` 값을 읽어 내용을 바꿈 (`market` 없으면 일반 상담)
8. **AI 상담 대화 흐름 (7단계에서 구현, 사용자 확정)**
   ```
   코인 상세 [AI상담] 클릭 → /ai?market=KRW-BTC
     → "새 대화로 시작" / "기존 대화 이어가기" 중 선택 (해당 코인 대화가 있을 때)
     → 새 대화면 기본 대화 입력창에 "비트코인에 대하여"만 채워 둠 (자동 전송 X, 사용자가 질문을 이어서 입력)
     → 첫 메시지 전송 시 대화 저장, 주소를 /ai/대화번호 로 교체 (?market= 제거 → 새로고침해도 중복 생성 X)
     → 기록 목록에 제목 "비트코인에 대하여"로 표시
   ```
   - ✅ **7단계에서 가짜 AI로 구현 → 2026-11-13 진짜 AI(Claude) 연결 완료** (아래 "7단계 (1)", "7단계 (2)" 작업 기록)
   - **대화 제목 변경 기능** 넣기 (어려우면 제외 가능하다고 사용자가 허용. 서버에 제목 수정 API 하나면 되므로 구현 권장)
   - AI상담 화면 전체에 경고 문구 상시 표시: **"기록이 오래되거나 많은 경우 지워질 수 있어요"** (코인이 많아지면 AI가 모든 대화를 기억하기 어렵기 때문)
   - 기존 "투자 판단의 책임은 본인에게 있습니다" 고지도 함께
9. **디자인 넘기기 (기능 완성 후, 사용자 확정)**: 각 페이지 화면을 HTML+CSS로 추출(a안) → Figma에 연동해서 업로드 → UI 디자인 가이드 보드 작성 → 가이드에 맞춰 `tokens.css`(+ 필요 시 컴포넌트 CSS) 수정. 구체적인 방법은 그 단계에서 사용자에게 다시 물어볼 것
   - **디자인 넘기기 메모 = `docs/DESIGN_디자인 단계 안내.md`** (화면 목록·상태, 토큰 표, MUI 위치, 고칠 것, 미정 사항, 반영 후 체크리스트) — 디자인 작업 AI 는 이 파일부터 읽을 것
   - 📝 **디자인 단계에서 고칠 것 (사용자 메모 — 지금 코드는 고치지 않음, 디자인 HTML 에서 수정)**
     1. AI 상담: 대화를 처음 시작할 때 왼쪽 **"＋ 새 대화" 버튼**과 오른쪽 **제목 "새 대화"** 가 같은 말이라 헷갈림 (2026-11-12 사용자 지적)
        - 관련 코드: `src/pages/AiChat.tsx`(버튼 `.ai-new-btn`), `src/components/ChatPanel.tsx`(제목 `.chat-title` — 새 대화일 때 "새 대화" / "○○ 새 대화")
     2. ✅ 메인 선호 코인 6개 기준 → **[최근 추가 순 | 등락률 순] 전환 버튼** (2026-11-13 결정·반영)
     3. ✅ 스파크라인 → 메인 상·하위 6개에 추가 (2026-11-13, MUI SparkLineChart, 24시간, 줄 아래 넓게)
10. **공통 하단 바(푸터)**: 투자 책임 고지·시세 출처는 `Footer.tsx` 한 곳에만 둔다 (페이지마다 따로 쓰지 않음). 상단 바와 같이 `RootLayout`에 포함 → 상단 바가 있는 모든 페이지에 표시. AI 상담 전용 경고는 7단계에서 AI 화면에 별도 표시
11. **큰 금액 단위 = 영어 축약** (K/M/B/T, 예: `75.3B`, `546M`). `utils/format.ts`의 `formatTradePrice` 한 곳에서 관리 → 단위를 바꾸려면 이 함수만 수정. 화면에 "백만" 같은 단위를 직접 쓰지 말 것
    - **단위 글자도 한 곳에서 관리**: `format.ts`의 `UNIT` 상수(`price: "KRW"`, `rate: "%"`, 축약 단위 설명). 화면에 "KRW"를 직접 쓰지 말고 `UNIT.price` 사용
    - **금액은 항상 `<Amount>{formatPrice(x)}</Amount>`처럼 `components/Amount.tsx`로 감쌈.** 가격 옆 "KRW" 표시 여부는 `format.ts`의 `SHOW_PRICE_UNIT` 한 곳에서 결정 → **현재 `false`(사용자 결정: 각 가격의 KRW 생략)**. 거래량처럼 KRW가 아닌 단위는 `<Amount unit="XRP">`로 항상 표시
    - 대신 목록·메인·상세 숫자 위에 `UnitGuide` 한 줄로 설명: "모든 가격 단위 KRW / 현재가 = 코인 1개 가격 / 전일대비 = 등락률(%)·등락 금액 / 거래대금 = 24시간 거래 총액(K/M/B/T)"
12. **DB는 사용자가 가진 별도 DB 서버** 사용 (Supabase/Firebase 사용 안 함). 주소·종류는 추후 사용자가 제공
    - DB 서버에 올릴 SQL은 `database/` 폴더에 모음 (테이블 설계 초안은 `docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md`)
    - 브라우저는 DB에 직접 접속하지 않고 항상 `server/`를 거침. 접속 정보는 `server/.env`(git 제외), 견본은 `server/.env.example`
    - 따라서 로그인(회원가입·비밀번호 암호화·로그인 유지)은 **우리 서버(`server/`)에 직접 구현**
    - DB 서버 조사 결과는 아래 "DB 서버 정보" 참고
13. **메인 상·하위 3개의 최소 거래대금 필터** (사용자 결정)
    - 선택지: 전체 / 100M+ / 1B+ / 10B+ (원 단위, 표시는 `formatTradePrice`로 K/M/B 통일). **기본값 1B+(10억)**
    - 저장 (사용자 결정 갱신: "작업 영향이 작으면 로그인 사용자는 회원별 저장" → 영향이 작아 적용함)
      - 비로그인: **브라우저 localStorage** (키 `goin.minTradePrice`), 같은 브라우저에서만 유지
      - 로그인: **서버 `/api/settings`(회원별, `goin_user_settings`)** + 브라우저에도 같이 저장. 서버에 값이 없으면(처음) 브라우저 값 사용
    - 코드: `hooks/useMinTradePrice.ts`(저장·읽기 전담) + `TopMovers.tsx`(선택 상자, 필터). 허용 값은 화면과 서버(`server/src/me.ts`) 두 곳에 같이 있음

14. **다크 모드** (사용자 결정, 2026-11-12): 상단 바에 **MUI 달/해 아이콘**(`DarkModeOutlined`/`LightModeOutlined`) + Tooltip으로 전환. 아이콘 = "누르면 바뀔 모드"(전원 아이콘과 같은 원칙)
    - 색은 `tokens.css`의 `:root[data-theme="dark"]` 묶음이 덮어씀 (색 변수만, 크기는 공통). 시세 의미 유지(상승 빨강·하락 파랑, 밝은 톤)
    - 저장: localStorage `goin.theme` (로그인과 무관, 같은 브라우저). 처음엔 컴퓨터 설정(prefers-color-scheme)
    - `index.html`의 작은 스크립트가 화면 그리기 전에 적용(흰 화면 번쩍임 방지), 전환은 `hooks/useColorMode.ts`

## DB 서버 정보 (이전 프로젝트 조사 결과, 2026-11-12)

> 사용자가 "DB는 별도 서버가 있다"고 했고, 이전 작업물 `C:\Users\HKIT\Desktop\26.10.29-kanu`를 참고하라고 함.
> **비밀번호·주소 등 실제 값은 이 파일에 적지 않음.** 실제 값은 이전 프로젝트의 `26.10.15-kanu/.env`에 있음 → goin에서 쓸 때는 사용자 허락을 받은 뒤 `server/.env`로 옮길 것.

- **DB 종류: MariaDB 10.11** (사용자 HeidiSQL 화면 상태 표시줄에서 확인) — Synology NAS에서 운영. 이전 서버가 `mysql2` 드라이버 사용
- **DB 작업 도구 = HeidiSQL** (사용자가 직접 실행). AI는 `database/schema/` 에 SQL 파일을 만들고, 사용자가 HeidiSQL에서 DB 선택 → 파일 열기 → F9 로 실행. AI가 DB에 직접 접속해 실행하지 않음
- 같은 서버에 있는 데이터베이스: `furever`(다른 프로젝트 FUREVER), `mysite`(KANU), **`goin`(이 프로젝트, 사용자가 생성)**, 시스템 DB들
  - ⚠️ `mysite`에도 `products` 등 같은 이름의 표가 있음 → HeidiSQL에서 삭제·실행 전에 왼쪽에서 **`goin`이 선택됐는지** 항상 확인
  - HeidiSQL 왼쪽 목록은 처음 불러온 상태를 기억함 → 표가 생겨도 안 보이면 **F5(새로 고침)**
- 접속 정보 키: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (goin의 `server/.env.example`과 키 이름이 같음) + `SESSION_SECRET`
- 이전 프로젝트(KANU) 구조 — goin에 참고할 만한 것
  - 서버: Express + `mysql2/promise`(연결 풀) + `bcryptjs`(비밀번호 암호화) + `express-session` + `express-mysql-session`(로그인 세션을 DB `sessions` 테이블에 저장)
  - 문서: `26.10.15-kanu/API.md`(API 명세), `26.10.15-kanu/schema.sql`(테이블 12개)
  - 배포: Express 서버를 NAS에서 실행(포트 3000), 웹 서버의 `proxy.php` + `.htaccess`가 `/api` 요청을 Express로 전달 (`KANU-COOP/KANU/public/proxy.php`)
- ⚠️ **주의: 이전 프로젝트 DB에 이미 `users`, `sessions` 테이블이 있음** → 이름 충돌
  - **결정 (사용자, 2026-11-12): 같은 DB를 쓰되 모든 goin 테이블 이름 앞에 `goin_`** (`goin_users`, `goin_sessions` …). 이후 전용 DB `goin`을 만들었지만 접두사는 그대로 유지 (아래 "결정 갱신")
  - KANU 테이블(`goin_`으로 시작하지 않는 것)은 **절대 수정·삭제 금지**
  - 서버 코드에서 테이블 이름은 상수 한 곳에 모아서 사용
- **결정 갱신 (사용자, 2026-11-12): goin 전용 DB `goin` 사용** — 사용자가 HeidiSQL로 직접 생성 후 "거기에 연결시켜줘" 요청. 표 이름 `goin_` 접두사는 그대로 유지
- 서버 접속: KANU `.env`의 DB 주소·계정을 `server/.env`로 복사, `DB_NAME=goin`, `SESSION_SECRET`은 goin용으로 새로 생성 (값은 이 파일에 적지 않음)
- 접속 확인(읽기 전용): MariaDB 10.11.11 접속 성공. 이 계정의 권한은 **`ALL PRIVILEGES ON *.*`(모든 DB 전체 권한)** → 실수로 다른 DB(mysite·furever)를 건드릴 수 있으므로 SQL은 항상 `goin` DB에서만, 배포 전에는 goin 전용 제한 계정 사용 권장
- **표 만들기(SQL 실행)는 사용자가 HeidiSQL에서 직접** 함 (AI는 SQL 파일만 작성)

## ✅ 임시 저장소 (b안) → DB 전환 완료 (2026-11-12)

> 처음엔 DB 접속 전이라 **서버가 JSON 파일에 임시 저장**하는 방식(b안)으로 개발했고, "DB 서버로 옮길 때는 저장 코드를 SQL로 다시 작성해야 한다"고 기록해 둠 (사용자 요청).
> 같은 날 사용자가 `goin` DB를 만들어 **저장 코드를 SQL로 다시 작성 완료**. 아래는 당시 체크리스트와 처리 결과.

- 저장 코드는 `server/src/store/`에만 있음 → 저장 방법을 바꿀 때 **이 폴더만** 다시 작성 (실제로 그렇게 전환함)
- 당시 체크리스트
  1. ✅ SQL 작성 완료: `database/schema/001_goin_core.sql` (goin_users, goin_sessions, goin_favorites, goin_user_settings) → ⬜ 사용자가 HeidiSQL에서 실행
  2. ✅ `mysql2`·`express-mysql-session` 설치(세션 패키지 안의 옛 mysql2는 `overrides`로 최신 버전 사용 → 취약점 0), `server/.env` 작성
  3. ✅ `store/users.ts`, `favorites.ts`, `settings.ts`를 SQL로 다시 작성 (함수 이름·모양 유지 → `auth.ts`·`me.ts` 수정 없음). 연결 풀·표 이름은 `src/db.ts`
  4. ✅ `server/src/store/jsonFile.ts` 삭제
  5. ✅ 세션을 `goin_sessions` 표에 저장 (`index.ts`) → 서버를 껐다 켜도 로그인 유지
  6. ✅ 해당 없음 (테스트 데이터는 매번 지워서 `server/data`가 없었음)

## 폴더 구조 (현재)

```
src/
├─ main.tsx              # StrictMode + ThemeProvider(MUI) + AuthProvider + FavoritesProvider + BrowserRouter, tokens.css → App.css 순서로 import
├─ App.css               # 전체 공통 스타일 (body·포커스·.num 숫자 글꼴) + ★ 공통 부품: .page-head·.eyebrow·.page-title·.page-meta·.live / .card·.card-head·.card-foot / .pill(RISE·FALL·EVEN) / .state·.state-icon / .sk(로딩) / .btn(is-primary·is-secondary·is-danger·is-ghost·is-small·is-full) / .note(is-ok·is-warning·is-error) / .tag·.link-more·.text-sub·.text-fine·.title-md·.title-sm·.select-box·.sr-only
├─ App.tsx               # 라우트 정의만 담당
├─ styles/               # ★ 디자인 값 모음 (디자인 가이드 적용 시 여기만 수정)
│  ├─ tokens.css         # CSS 변수 (리디자인 확정값): 글꼴(IBM Plex Sans KR / Mono)·글자 크기 8단계(+hero·hero-mobile·icon)·굵기·줄 간격·여백 --space-*·모서리 4종·폭·색·그림자 + MUI 전용(--mui-*) + 다크 모드 색 묶음([data-theme="dark"]). 모바일(640px) 상단 바·여백 값도 여기
│  └─ muiTheme.ts        # MUI 테마: Tooltip·Tabs 스타일을 tokens.css 변수로 덮어씀
├─ layouts/
│  └─ RootLayout.tsx     # <Header /> + <main><Outlet /></main> + <Footer /> (+ RootLayout.css: 푸터를 화면 맨 아래로 + 페이지 폭 틀 .page / .page.narrow)
├─ components/
│  ├─ Header.tsx         # 상단 바 (NavLink로 현재 메뉴 강조, 로그인 시 닉네임 + 전원 아이콘 on/off — MUI는 아이콘·Tooltip만)
│  ├─ Header.css         # 상단 바 스타일
│  ├─ Footer.tsx         # 하단 바: 투자 책임 고지·시세 출처 (+ Footer.css)
│  ├─ Amount.tsx         # 금액 표시 + 단위. KRW 표시 여부는 format.ts 의 SHOW_PRICE_UNIT(현재 false), 코인 심볼 단위는 항상 표시 (+ Amount.css)
│  ├─ Icon.tsx           # 선 아이콘 모음 (리디자인 캔버스와 같은 SVG): search·star·star-filled·alert·arrow-*·filter·chat·plus·clock·check. 색 = 글자색
│  ├─ UnitGuide.tsx      # 단위·뜻 안내 둥근 칩 (가격 KRW, 현재가=1개 가격, 전일대비, 거래대금=24H 총액 K/M/B/T) (+ UnitGuide.css)
│  ├─ FavoriteCoins.tsx  # 메인 "선호 코인" 구역: 이름·현재가·등락률, [최근 추가 순 | 등락률 순] 전환 버튼 + 앞 6개(HOME_LIMIT) + 전체 보기 링크, 없으면 안내 (+ FavoriteCoins.css)
│  ├─ TopMovers.tsx      # 등락률 상·하위 3개 카드, compact props 로 자세히/간단히, 각 줄 아래 24시간 그래프 (+ TopMovers.css)
│  ├─ Sparkline.tsx      # 24시간 그래프 상자: 높이 = --sparkline-height, 데이터 없으면 회색 상자, 그림은 React.lazy 로 나중에 불러옴 (+ Sparkline.css)
│  ├─ SparklineChart.tsx # 그래프 그림 = MUI SparkLineChart (면 채우기·마우스 오버 시각·가격). 색 = --color-rise/-fall, 세로축 = 최저~최고가. 별도 파일로 분리돼 따로 받아짐
│  ├─ MarketSummary.tsx  # 메인 "AI 금일 시장요약" 구역: GET /api/ai/summary (+ MarketSummary.css)
│  ├─ CoinChart.tsx      # 코인 상세 큰 시세 차트 카드: [1일|1주|1개월](.seg), 기간 등락 알약, 그림은 lazy (+ CoinChart.css)
│  ├─ CoinChartView.tsx  # 큰 차트 그림 = MUI LineChart (축·보조선·면·마우스 오버 시각·가격). 별도 파일로 분리
│  ├─ HeaderSearch.tsx   # 상단 바 코인 검색 = MUI Autocomplete (한글·영어·심볼, 정확도→거래대금 순 8개, Enter 로 상세). 640px 이하 숨김 (+ HeaderSearch.css)
│  ├─ ConfirmDialog.tsx  # 확인 창 (MUI Dialog, 브라우저 confirm() 대신) — AI 대화 삭제에서 사용 (+ ConfirmDialog.css)
│  ├─ ChatPanel.tsx      # AI 상담 대화창: 대화 불러오기·질문 보내기·새 대화/이어가기 선택·제목 변경·삭제 (+ ChatPanel.css)
│  └─ RequireAuth.tsx    # 로그인 검사 "문지기": 확인 중이면 대기, 비로그인 → /login (state.from), 로그인 → <Outlet />
├─ contexts/             # (예전 Contents/ 에서 이름 변경 완료)
│  ├─ authContext.ts     # 로그인 보관함 정의: User·AuthValue 타입 + createContext
│  ├─ AuthProvider.tsx   # 보관함에 값 채우기: 처음에 /api/auth/me 확인, login·signup·logout (main.tsx 에서 앱 전체 감쌈)
│  ├─ favoritesContext.ts # 선호 코인 보관함 정의 (markets, isFavorite, toggleFavorite)
│  ├─ notifyContext.ts   # 화면 아래 알림 보관함 정의 (notify(message, kind))
│  ├─ NotifyProvider.tsx # MUI Snackbar 로 알림 표시 (4초 뒤 자동 닫힘) — alert() 대신. main.tsx 에서 가장 바깥쪽 (+ NotifyProvider.css)
│  └─ FavoritesProvider.tsx # 로그인 회원의 선호 목록을 서버에서 가져옴, 토글은 화면 먼저 반영 후 서버 저장(실패 시 되돌림)
├─ hooks/
│  ├─ useCoins.ts        # GET /api/coins 를 5초마다 가져오는 커스텀 훅 (목록·메인에서 재사용)
│  ├─ useCandles.ts      # GET /api/coins/:market/candles?range= 를 코인·기간이 바뀔 때 + 1분마다 (상세 큰 차트)
│  ├─ useNotify.ts       # const notify = useNotify(); notify("실패했어요")
│  ├─ useSparklines.ts   # GET /api/coins/sparklines?markets=... 를 코인 목록이 바뀔 때 + 1분마다 (메인 상·하위 그래프)
│  ├─ useCoinDetail.ts   # GET /api/coins/:market 을 5초마다 가져옴, 404면 notFound + 폴링 중단
│  ├─ useAuth.ts         # const { user, checking, login, signup, logout } = useAuth()
│  ├─ useFavorites.ts    # const { markets, isFavorite, toggleFavorite } = useFavorites()
│  ├─ useColorMode.ts    # 화면 모드(밝게/어둡게): html data-theme 바꾸기 + localStorage goin.theme 저장 (Header 의 달/해 버튼)
│  └─ useMinTradePrice.ts # 메인 상·하위 최소 거래대금 (기본 10억). 비로그인 = localStorage, 로그인 = 서버 /api/settings
├─ types/
│  ├─ coin.ts            # Coin, CoinDetail, Sparklines 타입 (server/src/upbit.ts 의 타입과 모양을 맞출 것)
│  └─ ai.ts              # Conversation, ChatMessage, AiUsage, MarketSummary 타입 (server/src/store/conversations.ts 와 맞출 것)
├─ utils/
│  ├─ format.ts          # 가격·등락률·거래대금(영어 축약 K/M/B) 표시 형식, ▲▼ 기호
│  └─ api.ts             # 서버 요청 도우미 api<T>(url, {method, body, signal}) — 실패 시 ApiError(status, 서버 message). apiUrl(path) = 배포 폴더(BASE_URL) + 주소 → 모든 서버 요청이 거침
└─ pages/
   ├─ Home.tsx + Home.css             # 메인 (오늘의 시장 = TopMovers, 로그인 시 선호 코인(FavoriteCoins)·AI 시장요약(MarketSummary))
   ├─ Coin.tsx + Coin.css             # 코인 목록 (☆/★ 선호, 선호만 보기(`?fav=1`이면 켜진 채 시작), 검색·헤더 클릭 정렬·▲▼, 줄 클릭 → 상세)
   ├─ CoinDetail.tsx + CoinDetail.css # 코인 상세 (상단 바 O, ← 목록으로, 현재가·등락·거래량·고저가·52주(설명 포함), ☆, AI상담)
   ├─ NotFound.tsx + NotFound.css     # 404: 문장 한 줄 + "메인으로 돌아가기" (상단 바·푸터 없음)
   ├─ Login.tsx + Login.css           # 로그인/회원가입 (상단 바 O, MUI Tabs, ?tab=signup, 아이디(이메일)), 서버 API 연결 완료
   └─ AiChat.tsx + AiChat.css         # AI 상담 (/ai, /ai?market=, /ai/:id): 경고 상자, 왼쪽 대화 목록·오늘 횟수, 오른쪽 ChatPanel(key 로 대화마다 새로 만듦)

server/                   # 백엔드 (별도 package.json)
├─ package.json          # dev/start 는 --env-file-if-exists=.env 로 .env 자동 읽기 (없어도 실행됨). overrides 로 하위 패키지의 옛 mysql2 를 최신으로 통일(취약점 0)
├─ tsconfig.json         # 타입 검사용 (실행은 node 가 직접)
├─ .env.example          # 환경 변수 견본 (PORT, DB_*, SESSION_SECRET, ANTHROPIC_API_KEY, AI_MODEL). 새 컴퓨터에서는 복사해서 .env 로 만들고 값 채움
├─ .env                  # 실제 값 (git 제외): KANU 접속 정보 + DB_NAME=goin + goin용 SESSION_SECRET
└─ src/
   ├─ index.ts           # Express 서버: JSON 읽기, 세션(goin_sessions), 라우트 연결, 오류 처리기, 시작 시 DB 연결 확인
   ├─ db.ts              # DB 연결 풀(mysql2) + 표 이름 모음 TABLES + todayKst()(한국 날짜)
   ├─ upbit.ts           # 업비트 호출 + 화면용 데이터로 변환 + 캐시
   ├─ auth.ts            # /api/auth/... 회원가입·로그인·로그아웃·내 정보 (bcrypt 암호화, 세션) + requireLogin(로그인 필수 검사)
   ├─ me.ts              # /api/favorites, /api/settings — 로그인한 "나"의 데이터 (모두 로그인 필수)
   ├─ ai.ts              # ★ AI 담당: askAi()·writeMarketSummary() = Claude API(@anthropic-ai/sdk). 모델 AI_MODEL(기본 claude-sonnet-5-5), effort low, 거절 시 자동 대체 모델(fallbacks). SYSTEM_PROMPT(투자 권유 금지·마크다운 금지). 키 없으면 테스트 답변
   ├─ aiRoutes.ts        # /api/ai/... 대화·질문·제목 변경·삭제·횟수·시장요약 (로그인 필수). AI_DAILY_LIMIT=20, AI_CONTEXT_MESSAGES=20
   └─ store/             # 저장 코드 (SQL). 저장 방법이 바뀌면 이 폴더만 수정
      ├─ users.ts        # 회원 찾기·만들기 (goin_users)
      ├─ favorites.ts    # 선호 코인 목록·추가·삭제 (goin_favorites)
      ├─ settings.ts     # 회원 설정 읽기·저장 (goin_user_settings)
      ├─ conversations.ts # AI 대화·메시지 (goin_conversations, goin_messages), 회원당 최근 20개 보관(MAX_CONVERSATIONS)
      ├─ aiUsage.ts      # 회원별 하루 질문 횟수 (goin_ai_usage, 한국 날짜)
      └─ summaries.ts    # 금일 시장요약 하루 1줄 (goin_market_summaries)

public/                   # 빌드할 때 dist/ 에 그대로 복사되는 파일 (배포용)
├─ .htaccess             # 웹 서버 /goin/ 설정: api/ → proxy.php, 없는 주소 → index.html (새로고침 404 방지). RewriteBase /goin/
└─ proxy.php             # /goin/api/* 를 NAS goin 서버(Express, $TARGET = …:4000)로 전달 (KANU proxy.php 를 줄인 것)

README.md                 # 저장소 첫 화면: 프로젝트 한 줄 소개 + 설명서 위치 안내

docs/                     # ★ 설명서 모음 (앱 실행·서버 동작에는 필요 없음, 사람이 읽는 문서만). CLAUDE.md 는 Claude 가 자동으로 읽어서 루트에 둠
├─ DEPLOY_서버에 올리는 순서.md  # ★ 서버에 올리는 순서 (화면 = 웹 서버 /goin/, 서버 = NAS 4000), 확인 표, 문제 해결
├─ SETUP_개발용으로 실행하는 방법.md  # 다른 컴퓨터에서 개발용으로 실행하는 순서 + AI 키·모델 바꾸기(5-1)
├─ DATABASE_DB 설계와 HeidiSQL 실행 방법.md  # DB 연결 구조, 테이블 설계, HeidiSQL 실행 방법 (예전 database/README.md)
├─ DESIGN_디자인 단계 안내.md  # ★ 디자인 단계 안내: 흐름, 코드 규칙, 화면·상태 목록, 토큰 표, 고칠 것, 미정 사항, Figma 파일 주소(6-1) (예전 design/README.md)
├─ REDESIGN_FEEDBACK_리디자인 검토 메모.md  # 리디자인 캔버스 검토 메모 (코드 반영 전 수정 요청 1~6번)
└─ REDESIGN_TOKENS_디자인 값 표.md  # 리디자인 토큰 표 (tokens.css 이름 | 밝게 | 어둡게 | 쓰는 곳) + 피드백 답변

design/                   # 디자인 넘기기 (Figma 연동) — 설명은 docs/DESIGN_디자인 단계 안내.md
└─ export/               # 화면 캡처 도구 + Figma 에 올린 HTML
   ├─ capture.mjs        # 실제 앱을 화면 없는 Edge 로 열어 화면 56장 캡처 → HTML 3개 (회원 데이터는 가짜 응답)
   ├─ shot.mjs           # 묶은 HTML 의 특정 화면을 PNG 로 확인
   └─ goin-desktop-light.html / goin-desktop-dark.html / goin-mobile.html

database/                 # 별도 DB 서버에 올릴 파일 모음 — 설명(연결 구조·테이블 설계)은 docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md
├─ schema/               # 표 생성 SQL — HeidiSQL에서 goin DB 선택 후 번호 순서대로 F9
│  ├─ 001_goin_core.sql  # goin_users, goin_sessions, goin_favorites, goin_user_settings
│  └─ 002_goin_ai.sql    # goin_conversations, goin_messages, goin_ai_usage, goin_market_summaries (7단계)
└─ seed/                 # (선택) 개발용 샘플 데이터
```

AI 상담·시장요약은 **Claude API**(서버 `ai.ts`, 키는 `server/.env`의 `ANTHROPIC_API_KEY`)로 동작합니다 (2026-11-13 연결). 키가 없으면 테스트 답변.

## 라우트 (현재 App.tsx 기준)

| 경로 | 페이지 | 상단 바(레이아웃) | 로그인 필요 |
|---|---|---|---|
| `/` | Home | O | X |
| `/coin` | Coin (목록) | O | X |
| `/coin/:market` | CoinDetail | O | X |
| `/ai` (`?market=`) | AiChat (새 대화) | O | O (RequireAuth) |
| `/ai/:id` | AiChat (저장된 대화) | O | O (RequireAuth) |
| `/login` | Login | O (사용자 결정) | X (이미 로그인했으면 돌아갈 곳으로 이동) |
| `*` | NotFound | X (사용자 결정) | X |

- **상단 바 원칙 (사용자 결정, 4단계 후 변경)**: 오류화면(NotFound)을 제외한 모든 페이지에 상단 바를 둔다.
  - 처음엔 코인 상세를 레이아웃 밖에 뒀으나, 사용자가 상단 바를 넣기로 변경 → 레이아웃 안으로 이동. "← 목록으로" 링크는 편의상 유지.
  - 로그인 페이지도 상단 바 포함으로 결정 (사용자, 로그인 화면 작업 후). → 레이아웃 밖은 오류화면(NotFound)뿐
- `:market`은 업비트 마켓 코드(예: `KRW-BTC`). 상세 페이지에서 `useParams()`로 꺼내 씀.
- 상세를 목록 라우트 **안에 중첩하지 말 것** (중첩하면 목록 안에 상세가 끼워져 렌더링됨). 레이아웃 안에서 `coin`과 `coin/:market`을 **형제**로 둠.
- 상세 페이지에서도 상단 바의 "코인" 메뉴가 강조됨 (NavLink는 `/coin/...`처럼 하위 주소도 같은 메뉴로 봄).

## API (백엔드 server/)

| 메서드·주소 | 응답 | 오류 |
|---|---|---|
| `GET /api/health` | `{ ok: true }` | - |
| `GET /api/coins` | `Coin[]` (원화 코인 전체, 약 300개) | 502: 업비트 요청 실패 |
| `GET /api/coins/sparklines?markets=KRW-BTC,KRW-ETH` | `{ "KRW-BTC": [{ time, price } 24개], ... }` 최근 24시간(1시간 캔들 시작 시각(한국)·종가, 옛날→지금). 없는 코인·실패한 코인은 빠짐 | 400: 코인 0개·11개 이상·형식 오류 / 502 |
| `GET /api/coins/:market/candles?range=1d|1w|1m` | `[{ time, price }, …]` 옛날→지금. 1d = 10분×144, 1w = 1시간×168, 1m = 하루×30 | 400: 형식·기간 오류 / 404: 없는 코인 / 502 |
| `GET /api/coins/:market` | `CoinDetail` (Coin + 시가·고가·저가·전일종가·52주 최고/최저) | 400: 형식 오류 / 404: 없는 코인 / 502: 업비트 실패 |
| `POST /api/auth/signup` `{email, nickname, password}` | 201 `{id, email, nickname}` (자동 로그인 X) | 400: 형식(아이디 이메일·닉네임 2~20자·비밀번호 8자+) / 409: 이미 가입된 아이디 |
| `POST /api/auth/login` `{email, password}` | 200 `{id, email, nickname}` + 세션 쿠키 `goin.sid` | 400: 빈 값 / 401: 아이디 또는 비밀번호 틀림 (어느 쪽인지 구분 안 함) |
| `POST /api/auth/logout` | 204 | - |
| `GET /api/auth/me` | 로그인 중이면 `{id, email, nickname}`, 아니면 `null` | - |
| `GET /api/favorites` 🔒 | `["KRW-BTC", ...]` (추가한 순서) | 401: 비로그인 |
| `PUT /api/favorites/:market` 🔒 | 추가 후 전체 목록 (이미 있어도 성공) | 400: 없는 코인 / 401 |
| `DELETE /api/favorites/:market` 🔒 | 삭제 후 전체 목록 (없어도 성공) | 401 |
| `GET /api/settings` 🔒 | `{ minTradePrice: number \| null }` (null = 저장한 적 없음) | 401 |
| `PUT /api/settings` 🔒 `{minTradePrice}` | `{ minTradePrice }` | 400: 허용 값(0/1억/10억/100억) 아님 / 401 |
| `GET /api/ai/usage` 🔒 | `{ used, limit }` 오늘 질문 횟수 | 401 |
| `GET /api/ai/summary` 🔒 | `{ date, content, createdAt }` 금일 시장요약 (한국 날짜당 1번 생성 후 재사용) | 502: 시세·AI 실패 |
| `GET /api/ai/conversations` 🔒 | `Conversation[]` 최근 대화 순 | 401 |
| `POST /api/ai/conversations` 🔒 `{market?, content}` | 201 `{conversation, messages}` 새 대화 + 첫 질문·답변. 제목 = "코인이름에 대하여" 또는 첫 질문 앞 30자 | 400 / 429: 오늘 20번 초과 |
| `GET /api/ai/conversations/:id` 🔒 | `{conversation, messages}` | 404: 없음(남의 대화 포함) |
| `POST /api/ai/conversations/:id/messages` 🔒 `{content}` | `{conversation, messages:[질문,답변], used}` | 400 / 404 / 429 / 502: AI 실패(질문 되돌림·횟수 차감 없음) |
| `PATCH /api/ai/conversations/:id` 🔒 `{title}` | `Conversation` | 400: 1~50자 / 404 |
| `DELETE /api/ai/conversations/:id` 🔒 | 204 | 404 |
| (공통) | | 깨진 JSON → 400 / 예상 못 한 오류 → 500 (원인은 서버 터미널에만) |

- 🔒 = 로그인 필수 (`requireLogin`). 누구의 데이터인지는 요청 내용이 아니라 세션(`req.session.userId`)으로 정함 → 남의 데이터 접근 불가

- 아이디 = 이메일. 서버가 앞뒤 공백 제거 + 소문자로 바꿔 저장·비교 (`Test@Goin.dev`와 `test@goin.dev`는 같은 아이디)

## 서버 동작 설명 (공부용)

> 사용자가 프로젝트 완료 후 이 부분을 보며 서버를 공부할 예정. 서버 코드를 바꾸면 여기도 갱신할 것.

### 0. 배포했을 때 요청이 흘러가는 길 (KANU 방식, docs/DEPLOY_서버에 올리는 순서.md)
```
[브라우저] /goin/api/coins
   ▼
[웹 서버 /goin/ 폴더] .htaccess: "api/ 로 시작하면 proxy.php 로"
   ▼
[proxy.php] curl 로 http://NAS:4000/api/coins 에 같은 요청을 보내고, 응답(Set-Cookie 포함)을 그대로 브라우저에 돌려줌
   ▼
[NAS goin 서버] 개발 때와 같은 Express 코드 (서버 코드는 배포용으로 바꾼 것이 없음)
```
- 개발 중의 Vite proxy 역할을 배포 후에는 `proxy.php`가 맡음 → 브라우저는 웹 서버하고만 이야기하므로 CORS 설정이 필요 없고, 로그인 쿠키(`goin.sid`, 경로 "/")도 그대로 오감
- `.htaccess`의 두 번째 규칙(없는 파일 → index.html): /goin/coin/KRW-BTC 같은 화면 주소는 실제 파일이 아니라 React 가 처리 → 새로고침해도 index.html 을 주어야 404 가 안 남

### 1. 왜 서버가 따로 있나?
- 브라우저(프론트)는 **누구나 코드를 열어 볼 수 있음** → 비밀 키(AI API 키 등)를 둘 수 없음. 서버는 사용자에게 코드가 보이지 않으므로 비밀을 지킬 수 있음.
- 여러 사용자의 요청을 **한곳에 모아** 처리 가능 → 업비트에 직접 100번 묻는 대신 서버가 한 번 묻고 결과를 나눠 줌(캐시).
- 화면이 쓰기 좋은 모양으로 **데이터를 미리 정리**해서 줄 수 있음 (업비트의 `trade_price` → 우리 `price`).

### 2. 요청이 흘러가는 길 (코인 목록 예시)
```
[브라우저] Coin.tsx
   │ useCoins() 가 fetch("/api/coins")          ← 5초마다 반복(폴링)
   ▼
[Vite 개발 서버 :5173]
   │ vite.config.ts 의 proxy: "/api 로 시작하면 4000번으로 넘겨라"
   ▼
[우리 서버 :4000] server/src/index.ts
   │ app.get("/api/coins", ...) 라우트가 받음
   │ → upbit.ts 의 getKrwCoins() 호출
   ▼
[upbit.ts]
   │ 3초 안에 가져온 적 있으면? → 저장해 둔 결과(캐시) 바로 반환
   │ 아니면 → 업비트 API 호출 → 이름+시세 합치기 → 캐시에 저장 → 반환
   ▼
[업비트 API] https://api.upbit.com/v1/...
```
응답은 같은 길을 거꾸로 돌아가 `res.json(...)` → 브라우저의 `await res.json()`으로 도착.

### 3. 파일별 역할
- **`index.ts` = 접수 창구**: "어떤 주소로 요청이 오면 어떤 함수를 실행할지"(라우트)를 정함. 입력 검사, 오류 응답(상태 코드) 담당.
- **`upbit.ts` = 실무 담당**: 실제로 업비트에 묻고, 데이터를 정리하고, 캐시를 관리. `index.ts`는 이 파일의 함수만 부르면 됨.
- 이렇게 나누면 나중에 시세 출처를 바꿔도(`upbit.ts`만 수정) 접수 창구(`index.ts`)는 그대로.

### 4. 핵심 개념
- **Express 라우트**: `app.get("주소", (req, res) => { ... })`
  - `req`(request) = 들어온 요청 정보. `req.params.market` → 주소의 `:market` 자리 값 (프론트 `useParams()`와 같은 개념)
  - `res`(response) = 돌려줄 응답. `res.json(데이터)`로 JSON 응답, `res.status(404)`로 상태 코드 지정
- **HTTP 상태 코드**: 응답에 붙는 "결과 번호"
  - `200` 성공 / `400` 요청이 잘못됨(형식 오류) / `404` 없음 / `502` 우리 서버가 외부(업비트)에서 받아오다 실패
  - 프론트는 이 번호로 상황을 구분함 (예: `useCoinDetail`은 404면 "존재하지 않는 코인" 표시 + 재요청 중단)
- **async / await**: 업비트 응답을 기다리는 동안 서버가 멈추지 않고 다른 요청도 처리. `await`는 "결과가 올 때까지 이 함수 안에서만 기다림".
- **try / catch**: 업비트가 응답을 안 주거나 오류가 나도 서버가 죽지 않게 잡아서, 502 응답으로 바꿔 보냄.
- **캐시**: `{ time, data }`로 "언제 가져왔는지"와 "결과"를 변수에 저장. 지금 시간 − 저장 시간 < 3초면 업비트에 묻지 않고 저장값 사용.
  - 마켓 이름 목록: 1시간 / 목록 시세: 3초 / 상세 시세: 코인별 3초(`Map`에 market 코드별로 저장)
  - 서버를 재시작하면 변수가 사라지므로 캐시도 비워짐 (메모리 캐시)
- **입력 검사**: `/^KRW-[A-Z0-9]+$/` 정규식으로 `:market` 형식을 확인. 사용자가 주소에 이상한 값을 넣어도 업비트 주소에 그대로 섞이지 않게 막음.
- **proxy**: 프론트(5173)와 서버(4000)는 포트가 달라 원래는 "다른 사이트" 취급(CORS 문제). 개발 중엔 Vite가 중간에서 대신 전달해 같은 사이트처럼 보이게 함. (배포 시에는 별도 설정 필요 — 배포 단계에서 정리)
- **Node 24의 TypeScript 직접 실행**: `node src/index.ts`가 타입 표시만 지우고 바로 실행. 그래서 import 경로에 `.ts`를 붙이고(`./upbit.ts`), 타입 검사는 `npm run typecheck`로 따로 함.
- **환경 변수(.env)**: DB 비밀번호·API 키처럼 **코드에 직접 쓰면 안 되는 값**을 담는 파일. `KEY=값` 형태로 적고, 코드에서는 `process.env.KEY`로 읽음 (예: `process.env.PORT`)
  - `.env`는 git에 올리지 않음 (`.gitignore`) → 비밀번호가 저장소에 남지 않음
  - 대신 `.env.example`(값이 빈 견본)을 올려 "어떤 값이 필요한지" 알려 줌
  - `node --env-file-if-exists=.env`: Node가 실행될 때 `.env`를 읽어 `process.env`에 넣어 줌 (파일이 없으면 건너뜀)
- **DB 연결 구조 (✅ 연결 완료, 아래 6번)**: 브라우저 → 우리 서버 → DB 서버. 브라우저가 DB에 직접 붙으면 DB 비밀번호가 노출되므로 반드시 서버를 거침

### 4-1. 스파크라인 API (upbit.ts getSparklines, 2026-11-13)
```
[TopMovers] 상·하위 6개 코인 코드 → useSparklines → GET /api/coins/sparklines?markets=KRW-A,KRW-B,...
   ▼
[index.ts] ?markets= 를 쉼표로 나눔 → 대문자·중복 제거 → 1~10개·형식 검사(아니면 400)
   ▼
[upbit.ts getSparklines] 코인마다 1분 캐시 확인 → 없으면 업비트 캔들 API
   GET /v1/candles/minutes/60?market=KRW-A&count=24   (1시간 캔들 24개 = 최근 24시간)
   → { time: 캔들 시각(한국), price: 종가 } 로 바꿔 뒤집기(업비트는 최근 것부터 줌) → [옛날 … 지금]
```
- **라우트 순서가 중요**: `/api/coins/sparklines`를 `/api/coins/:market`보다 **먼저** 등록. 반대면 Express 가 "sparklines"를 코인 코드로 보고 상세 라우트로 보냄
- **쿼리 문자열**: 주소의 `?markets=...` 부분은 `req.query.markets`로 꺼냄 (`:market` 같은 주소 자리값은 `req.params`)
- **캔들 API 는 한 번에 코인 1개** → 코인별로 요청하되 **한 개씩 차례로**(for + await). 한꺼번에 보내면 업비트 초당 요청 제한에 걸릴 수 있음
- **Promise 를 캐시**: 결과가 아니라 "진행 중인 요청" 자체를 저장 → 같은 코인을 동시에 여러 명이 요청해도 업비트에는 1번만 물어봄. 실패하면 캐시에서 지움
- **일부 실패는 빼고 응답**: 그래프는 보조 정보라 한 코인이 실패해도 나머지는 보여 줌 (화면은 그 칸만 빈칸)
- 프론트 `useSparklines`는 1분마다만 갱신 (1시간 단위 그래프라 5초 폴링 불필요), 결과에 "어느 코인 목록의 결과인지(key)"를 같이 저장 (`useCoinDetail`과 같은 방식)

### 4-2. 상세 큰 차트 API (upbit.ts getCandles, 2026-11-13)
- `GET /api/coins/KRW-BTC/candles?range=1w` → 기간표 `CHART_RANGES`에서 캔들 크기·개수·캐시 시간을 꺼냄 (1d: 10분×144·1분 / 1w: 1시간×168·5분 / 1m: 하루×30·10분)
- 스파크라인과 **같은 캔들 함수(`fetchCandles`)·같은 Promise 캐시 방식**. 캐시 열쇠는 "코인:기간"(`KRW-BTC:1w`)
- **화이트리스트 검사**: `range`가 1d/1w/1m 중 하나인지(`isChartRange`) 확인 → 아무 값이나 업비트 주소에 섞이지 않게
- 주소 끝이 `/candles`라 `/api/coins/:market`과 겹치지 않음 (스파크라인처럼 순서를 신경 쓸 필요 없음)

### 5. 로그인은 어떻게 동작하나 (auth.ts)
```
[회원가입] 화면 → POST /api/auth/signup {email, nickname, password}
   → 서버: 형식 검사 → 비밀번호를 bcrypt 로 "해시" → store/users.ts 의 createUser() 로 저장
[로그인]   화면 → POST /api/auth/login {email, password}
   → 서버: findUserByEmail() → bcrypt.compare(입력 비밀번호, 저장된 해시) 로 비교
   → 맞으면 req.session.userId = 회원번호  →  응답에 쿠키 "goin.sid"(세션 번호표)가 붙어 감
[그 다음]  브라우저가 요청할 때마다 쿠키를 자동으로 같이 보냄
   → 서버: 쿠키의 번호표로 세션을 찾아 req.session.userId 확인 → "아, 1번 회원이구나"
[로그아웃] POST /api/auth/logout → 세션 삭제 + 쿠키 지우기
```
- **해시(bcrypt)**: 비밀번호를 **되돌릴 수 없는** 글자로 바꾸는 것. DB가 털려도 원래 비밀번호를 알 수 없음. 로그인 때는 입력값을 같은 방식으로 바꿔 "비교"만 함
  - 같은 비밀번호도 매번 다른 해시가 나옴(salt) → 해시만 보고 같은 비밀번호인지 알 수 없음
- **세션 vs 쿠키**: 쿠키 = 브라우저가 들고 있는 "번호표", 세션 = 서버가 들고 있는 "번호표 → 회원번호" 장부. 번호표만으로는 아무 정보도 알 수 없음
  - `httpOnly`: 화면의 자바스크립트가 쿠키를 못 읽게 함 (해킹 스크립트가 훔쳐 가지 못하게)
  - `sameSite: "lax"`: 다른 사이트에서 몰래 보낸 요청에는 쿠키를 안 붙임
  - `regenerate`: 로그인 순간 번호표를 새로 발급 (로그인 전 번호표를 훔친 사람이 그대로 쓰는 것 방지)
  - 세션 장부는 DB의 `goin_sessions` 표에 있음 → 서버를 껐다 켜도 로그인 유지 (처음엔 서버 메모리라 재시작하면 모두 로그아웃됐음)
- **비밀번호는 관리자도 볼 수 없음**: DB에는 해시만 있으므로 "비밀번호 찾기"는 불가능, "재설정/변경"만 가능 (**변경 기능은 만들지 않기로 결정** — 사용자, 2026-11-13)
- **401 메시지를 하나로 통일한 이유**: "없는 아이디"와 "비밀번호 틀림"을 구분해 알려 주면, 남이 어떤 이메일이 가입돼 있는지 캐낼 수 있음
- **화면 검사 + 서버 검사 둘 다 하는 이유**: 화면 검사는 사용자 편의(바로 안내), 서버 검사는 보안(화면을 거치지 않고 직접 요청을 보낼 수 있으므로)
- **저장소 층(store/)**: "어떻게 저장하는지"를 한 폴더에 가둬 둠. `auth.ts`는 `createUser()`만 부르고, 그게 JSON 파일인지 MySQL인지 모름 → 저장 방식을 바꿔도 `auth.ts`는 그대로
- **(지난 방식) JSON 파일 쓰기 줄 세우기**: 임시 저장소 시절, 두 사람이 동시에 가입하면 파일을 동시에 고쳐 한 명이 사라질 수 있어 쓰기를 한 줄로 세워 처리했음 → **DB는 이런 동시 처리를 알아서 해 줘서** DB 전환 후 삭제
- **express.json()**: 요청 본문(JSON 글자)을 읽어 `req.body` 객체로 바꿔 주는 도구. 이게 없으면 `req.body`가 비어 있음
- **오류 처리기**: `(err, req, res, next)` 4개짜리 함수를 맨 마지막에 `app.use` → 위에서 처리 못 한 오류를 모아 JSON으로 응답

### 6. DB 연결 (db.ts, store/*.ts)
```
[auth.ts / me.ts]  createUser(), addFavorite() … 함수만 부름
      ▼
[store/*.ts]       SQL 작성 → db.query("... WHERE email = ?", [email])
      ▼
[db.ts 연결 풀]     미리 열어 둔 연결 하나를 빌려서 DB에 보냄 → 결과 받고 돌려줌
      ▼
[MariaDB goin DB]  goin_users / goin_favorites / goin_user_settings / goin_sessions
```
- **연결 풀**: 요청마다 DB에 새로 접속하면 느림 → 연결 10개를 미리 열어 두고 빌려 씀
- **`?` 자리 표시 (SQL 인젝션 방지)**: 사용자가 입력한 값을 SQL 글자에 직접 이어 붙이면, 입력에 SQL 명령을 섞어 DB를 조작하는 공격이 가능 → 값은 항상 `?`로 따로 넘기면 mysql2가 "그냥 값"으로만 처리
- **UNIQUE·기본키가 중복을 막음**: 같은 이메일 가입 → DB가 `ER_DUP_ENTRY` 오류를 줌 → 409로 바꿔 응답. 선호 코인은 (회원, 코인) 기본키 + `INSERT IGNORE`로 중복이면 조용히 건너뜀
- **`ON DUPLICATE KEY UPDATE` (upsert)**: 설정이 없으면 추가, 있으면 수정을 SQL 한 줄로
- **외래키 `ON DELETE CASCADE`**: 회원 줄이 지워지면 그 회원의 선호 코인·설정 줄도 DB가 자동으로 지움
- **세션을 DB에 저장**: 세션 장부가 서버 메모리가 아니라 `goin_sessions` 표에 있어서 서버를 껐다 켜도 로그인이 유지됨
- **`dateStrings: true`**: 날짜를 JS Date 대신 글자로 받아 시간대(UTC/한국) 변환 혼란을 피함

### 7. 로그인 필수 API (me.ts) — 미들웨어
- **미들웨어**: 라우트 함수 "앞"에서 먼저 실행되는 함수. `requireLogin`은 세션에 `userId`가 없으면 401로 끝내고, 있으면 `next()`로 다음 함수에 넘김
  - `favoritesRouter.use(requireLogin)` → 이 라우터의 모든 주소에 한 번에 적용 (주소마다 검사 코드를 반복하지 않음)
  - 프론트의 `RequireAuth`(화면 문지기)와 같은 역할을 서버에서. **화면만 막으면 안 되는 이유**: 누구나 화면을 거치지 않고 API를 직접 부를 수 있음
- **"나"는 세션으로 판단**: `/api/favorites`에는 회원번호를 보내지 않음. 서버가 `req.session.userId`로 누구인지 정함 → 다른 회원 번호를 넣어 남의 선호 목록을 보는 공격이 불가능
- **PUT / DELETE 를 "여러 번 해도 결과가 같게"**: 이미 있는 코인을 다시 추가해도, 없는 코인을 삭제해도 성공 → 버튼을 두 번 눌러도 오류 없음 (이런 성질을 "멱등성"이라고 함)
- **입력값 검사**: 선호 코인은 실제로 있는 원화 마켓인지(`isKrwMarket`), 설정 값은 허용 목록(0/1억/10억/100억)에 있는지 확인 후 저장

### 8. AI 상담 (ai.ts, aiRoutes.ts) — Claude API (2026-11-13 연결)
```
[ChatPanel] 질문 보내기 → POST /api/ai/conversations/3/messages {content}
   ▼
[aiRoutes.ts] requireLogin → 질문 글자 검사(1~1000자) → 오늘 횟수 확인(20번 넘으면 429)
   → 질문 저장(goin_messages) → 최근 메시지 20개 꺼냄 → 코인 대화면 지금 시세(upbit.ts)도 준비
   ▼
[ai.ts] askAi(최근 메시지, 시세) → Claude API(client.beta.messages.create) → 답변 글자
   (실패하면 aiRoutes 가 방금 저장한 질문을 지우고 502 — 횟수는 안 늘어남)
   ▼
[aiRoutes.ts] 답변 저장 → 오늘 횟수 +1(goin_ai_usage) → 응답 { messages: [질문, 답변] }
```
- **왜 AI 를 서버에서 부르나**: API 키(돈이 나가는 출입증)를 브라우저에 두면 누구나 훔쳐 쓸 수 있음 → 키는 `server/.env`(ANTHROPIC_API_KEY)에만
- **AI 는 기억이 없음**: 매번 이전 대화를 같이 보내야 함 → 길어질수록 비용 증가 → **최근 20개만** 보냄(DB에는 전부 저장)
- **AI 는 지금 시세를 모름**: 서버가 업비트 시세를 글로 만들어(`describeCoin`) 질문과 함께 넘김
- **투자 권유 금지는 서버가 강제**: `SYSTEM_PROMPT`(AI 에게 매번 붙이는 기본 규칙). 화면 문구만으로는 막을 수 없기 때문
- **하루 횟수는 따로 셈**(`goin_ai_usage`): 메시지 개수로 세면 대화를 지울 때 횟수가 줄어드는 구멍이 생김. "회원×날짜" 1줄에 +1 (upsert)
- **한국 날짜**(`todayKst()`): DB·서버의 시간대 설정과 상관없이 UTC+9 로 직접 계산 → 한국 자정 기준으로 횟수 초기화·시장요약 새로 작성
- **보관 정책**: 새 대화를 만들 때 최근 20개를 뺀 오래된 대화 삭제 → 메시지는 외래키 CASCADE 로 함께 삭제
- **Claude 요청 모양** (`callClaude`): `model` + `system`(기본 규칙 + 코인 시세) + `messages`(대화 기록, **첫 메시지는 user** 여야 해서 앞쪽 assistant 는 버림) + `max_tokens`(상한일 뿐, 쓴 만큼만 비용)
  - `output_config.effort: "low"`: 생각 깊이·답 길이를 줄여 빠르고 저렴하게. 더 깊은 답이 필요하면 "medium"/"high"
  - `fallbacks: "default"`(베타 `server-side-fallback-2026-07-01`): Claude 가 안전 정책으로 거절하면 Anthropic 서버가 다른 모델로 자동 재시도. 끝내 거절이면 `stop_reason: "refusal"` → 정중한 안내 글
  - 답은 여러 조각(content block)으로 옴 → `type === "text"` 조각만 이어 붙임
- **시장요약은 "숫자는 서버, 문장은 AI"**: 서버가 상승/하락 개수·상위 5개 등을 정확히 계산해 넘기고, Claude 는 그 숫자로만 3~4문장 작성(숫자를 지어내지 않게)
- **실패 처리**: AI 가 실패하면(네트워크·한도 초과·잘못된 모델 등) 질문을 되돌리고(`deleteMessage`), 새 대화면 대화도 지움 → 화면은 입력했던 질문을 입력창에 되돌려 줌
- **남의 대화 보호**: 모든 SQL 에 `WHERE id = ? AND user_id = ?` → 남의 대화 번호를 넣으면 "없음"(404)
- **시장요약 캐시를 DB 에**: 메모리 캐시와 달리 서버를 재시작해도 남음. 그날 첫 요청이 만들고(INSERT IGNORE: 동시에 두 번 만들어도 하나만) 나머지는 읽기만
- **상태 코드 429**: "너무 많이 요청함". 화면은 이 번호를 보고 "오늘 횟수를 다 썼어요" 안내

## 핵심 개념 (프론트, 사용자에게 설명한 내용)

- **레이아웃 라우트**: `path` 없는 `<Route element={<RootLayout />}>`로 자식 라우트를 감싸면, 자식 페이지가 `RootLayout`의 `<Outlet />` 자리에 들어가 상단 바가 공통으로 보임. 상단 바를 빼고 싶은 페이지는 레이아웃 **밖**에 라우트를 두면 됨 (조건문 불필요).
- **Header vs RootLayout**: `Header`는 상단 바 자체, `RootLayout`은 그 Header를 모든 페이지 위에 배치하는 틀.
- **Outlet**: 폴더/파일이 아니라 `react-router-dom`이 제공하는 컴포넌트. 자식 라우트를 가진 부모 컴포넌트(`RootLayout`, `RequireAuth`)에서만 사용.
- **Link / NavLink**: 새로고침 없이 페이지 이동. NavLink는 현재 페이지 메뉴에 `active` 클래스를 자동으로 붙임.
- **RequireAuth**: 로그인 여부를 검사하는 부모 라우트. 완성형은 아래와 같음.
  ```tsx
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
  ```
  `replace`는 뒤로가기 무한 튕김 방지, `state.from`은 로그인 후 원래 페이지로 복귀용.
- **Context**: 여러 컴포넌트가 함께 쓰는 공용 보관함(React 기능). 로그인 정보(`user`, `login`, `logout`)를 `AuthProvider`에 두고 `useAuth()`로 Header·RequireAuth·Home 등에서 바로 꺼내 씀 (props 내려주기 불필요).
  - 파일 3개로 나눔: `contexts/authContext.ts`(보관함 정의) / `contexts/AuthProvider.tsx`(값 채우기) / `hooks/useAuth.ts`(꺼내기). 컴포넌트 파일에서 컴포넌트 외의 것을 같이 내보내면 개발 중 자동 새로고침(Fast Refresh)이 깨져서 (oxlint `only-export-components` 규칙)
  - `checking`: 처음 접속 때 `/api/auth/me` 확인이 끝나기 전엔 true → RequireAuth가 확인 전에 로그인 페이지로 튕기지 않게 함
- **커스텀 훅**(`useCoins`, `useCoinDetail`): `use`로 시작하는 함수에 상태·효과를 묶어 여러 페이지에서 재사용.
  - `useEffect`의 정리 함수에서 `clearInterval`(타이머 정리) + `AbortController.abort()`(진행 중 요청 취소)
  - `useCoinDetail`은 결과에 "어느 market의 결과인지"를 함께 저장 → 다른 코인으로 이동하면 effect 안에서 상태를 비우지 않아도 "불러오는 중"으로 계산됨 (oxlint `set-state-in-effect` 경고 회피, React 권장 방식)
- **useMemo**: 검색·정렬처럼 계산 결과를, 재료(coins·검색어·정렬)가 바뀔 때만 다시 계산.
- **낙관적 업데이트**(`FavoritesProvider.toggleFavorite`): ☆를 누르면 서버 응답을 기다리지 않고 화면부터 바꿈 → 빠르게 느껴짐. 서버 저장이 실패하면 원래대로 되돌리고 알림
- **이벤트 전파 중지**(`e.stopPropagation()`): 목록 줄(tr)을 누르면 상세로 이동하는데, 줄 안의 ☆를 누를 때는 이동하지 않도록 클릭이 부모(tr)까지 전달되는 것을 막음
- **코드 분할(React.lazy, 2026-11-13)**: `lazy(() => import("./파일"))` + `<Suspense fallback={대신 보여 줄 것}>` → 그 부품이 처음 필요할 때 파일을 따로 받음
  - 페이지: `App.tsx`에서 상세·로그인·AI 상담·404 를 lazy (메인·코인 목록은 바로). 받는 동안 `RootLayout`의 Suspense 가 빈 자리(상단 바·푸터는 그대로)
  - 차트: `Sparkline`→`SparklineChart`, `CoinChart`→`CoinChartView` (MUI 차트 패키지가 커서 분리)
  - 결과: 첫 화면 JS 약 396KB(압축 125KB). 차트 공통 코드 290KB 는 그래프가 나올 때만
- **배포 폴더 기준 주소(BASE_URL, 2026-11-16)**: `vite build --base=/goin/` → Vite 가 코드 안의 `import.meta.env.BASE_URL`을 "/goin/"으로 채움 (개발 중엔 "/")
  - `<BrowserRouter basename={import.meta.env.BASE_URL}>`: 화면 주소를 /goin/ 아래로 (`<Link to="/coin">` → /goin/coin)
  - `apiUrl("/api/coins")` = "/goin/api/coins" → 웹 서버의 `.htaccess`·`proxy.php`가 NAS 서버로 전달. 개발 중엔 "/api/coins" 그대로 (Vite proxy)
- **"누구의 데이터인지" 함께 저장**: `FavoritesProvider`·`useMinTradePrice`는 서버에서 받은 값을 `{ userId, ... }`로 저장 → 로그아웃·다른 계정 로그인 시 effect 안에서 비우지 않아도 자동으로 무시됨 (`useCoinDetail`과 같은 방식)

- **key 로 컴포넌트 초기화**(AiChat → ChatPanel): `<ChatPanel key={대화번호} />` 처럼 key 가 바뀌면 React 가 컴포넌트를 새로 만듦 → 다른 대화로 가면 입력 중 글·메시지가 자동으로 비워짐 (effect 로 상태를 비우지 않아도 됨)
- **navigate(주소, { replace: true })**: 첫 질문 후 `/ai?market=…` → `/ai/3` 으로 "교체". 뒤로가기 기록에 `?market=` 주소가 남지 않아 새로고침·뒤로가기로 대화가 또 생기지 않음
- **한글 입력 Enter**: 한글 조합 중 Enter 는 `e.nativeEvent.isComposing` 이 true → 무시. 안 그러면 마지막 글자가 한 번 더 전송됨
- **api() 도우미**(`utils/api.ts`): fetch + JSON + 오류 메시지 꺼내기를 한 곳에. 실패하면 `ApiError`(status 포함)를 던져서 화면이 404·429 등을 구분

## 데이터·백엔드 추천안 (합의된 방향)

- **시세** (✅ 구현: 백엔드 `server/`가 업비트를 대신 호출 → 프론트는 `/api/...`만 호출): 업비트 공개 API (키 불필요)
  - 마켓 목록 `GET https://api.upbit.com/v1/market/all`
  - 현재가/등락률/거래량 `GET https://api.upbit.com/v1/ticker?markets=KRW-BTC,...`
  - 상·하위 3개: 등락률(`changeRate`) 기준 정렬 후 앞뒤 3개
  - 실시간은 WebSocket, 초기엔 폴링(5초)으로 충분
- **로그인·선호 코인·AI 기록 저장**: 사용자의 별도 DB 서버 (설계 결정 12번). `server/`가 DB에 접속, 로그인도 `server/`에 직접 구현
- **AI 상담/시장요약**: 반드시 서버(`server/`)를 경유 — 브라우저에서 AI API 직접 호출 시 키 노출.
  "투자 권유 금지"는 서버 측 시스템 프롬프트로 강제하고, 화면에 "투자 판단의 책임은 본인에게 있습니다" 고지. 시장요약은 하루 1회 생성 후 캐시.

## 개발 순서 (추천)

1. ✅ 라우팅 뼈대 + 레이아웃 + 빈 페이지 + 404
2. ✅ 상단 바(Header) 구현 — `useAuth()` 연결 완료 (로그인 시 닉네임 + 빨간 전원 아이콘 = 로그아웃)
3. ✅ 코인 목록 (백엔드 경유 업비트 연동, 검색·정렬·▲▼) — 선호관리(★)는 6단계에서 추가
4. ✅ 코인 상세 — ☆는 버튼만(비로그인 → /login), 실제 저장은 6단계
5. ✅ 메인 (상·하위 3개 `compact` 전환, `useCoins` 재사용) — 선호 코인·AI 요약은 자리만
6. ✅ 로그인(탭: 로그인/회원가입) + 선호 코인 — 임시 JSON 저장(b안)으로 개발 후 ✅ goin DB로 전환·실제 테스트 완료. 최소 거래대금 회원별 저장 포함
7. ✅ AI 상담 + 시장요약 — 가짜 AI로 화면·저장·횟수 제한 → **2026-11-13 Claude API 연결 완료** (`server/src/ai.ts`)
8. ✅ 디자인 넘기기 (✅ HTML 추출 → ✅ Figma 업로드 → ✅ 가이드(리디자인 캔버스 + 토큰 표) → ✅ 코드 반영, 2026-11-12) — 안내: `docs/DESIGN_디자인 단계 안내.md`, 값: `docs/REDESIGN_TOKENS_디자인 값 표.md`

## 작업 기록

> 단계가 끝날 때마다 아래에 추가 (한 일 / 다음에 할 일).

### 1단계 — 라우팅 뼈대
- **한 일**: `BrowserRouter`, 레이아웃 라우트(`RootLayout`), 빈 페이지 6개, 404, `RequireAuth` 자리. `layouts` import 대소문자 오류 수정.

### 2단계 — 상단 바 (Header)
- **한 일**: 로고 / 코인 / AI상담(NavLink로 현재 메뉴 강조) + 전원 아이콘 로그인 on/off. 처음엔 MUI로 만들었다가 "CSS 기본, MUI는 필요한 곳만" 규칙에 따라 CSS로 다시 작성(MUI는 아이콘·Tooltip만). 공통 스타일 `App.css` 추가.
- **남은 것**: `user = null` 고정 → 6단계에서 `useAuth()` 연결.

### 3단계 — 코인 목록 + 백엔드 서버 생성
- **한 일**: `server/` 폴더(Express) 생성, `GET /api/coins`(업비트 market/all + ticker 합치기, 3초 캐시). Vite proxy 설정. 프론트 `useCoins` 훅(5초 폴링), `Coin.tsx`(검색·헤더 클릭 정렬·▲▼ 색·줄 클릭 → 상세), `format.ts`.
- **확인**: 서버·프론트를 실제로 띄워 proxy 경유 301개 코인 응답 확인.

### 4단계 — 코인 상세
- **한 일**
  - 서버: `GET /api/coins/:market` 추가(형식 검사 400, 없는 코인 404, 코인별 3초 캐시). 마켓 이름 목록은 1시간 캐시로 분리해 목록·상세가 같이 사용.
  - 프론트: `useCoinDetail` 훅, `CoinDetail.tsx`(← 목록으로, 현재가·등락·거래대금·거래량·전일종가·시가·고가·저가·52주 최고/최저, ☆ 버튼, AI상담 버튼 → `/ai?market=...`, 투자 책임 고지).
- **확인**: KRW-BTC 정상 / 소문자 `krw-eth` 정상 / `KRW-NOPE123` → 404 / `KRW-BTC,KRW-ETH` → 400. build·lint·typecheck 통과.
- **수정 (사용자 피드백)**
  - 코인 상세를 레이아웃 안으로 옮겨 상단 바 표시 (오류화면 제외 전 페이지 상단 바 원칙, 로그인은 6단계 후 결정)
  - 52주 최고/최저 항목 아래에 "최근 1년(52주) 동안 가장 높았던/낮았던 가격" 설명 추가
  - AI상담은 코인마다 페이지를 만들지 않고 `/ai` 한 페이지가 `?market=` 값을 읽어 코인을 구분 (7단계에서 `useSearchParams()`로 구현)
  - AI상담 대화 흐름·제목 변경·경고 문구 결정 → "확정된 설계 결정 8번"에 기록 (구현은 7단계)

### 4.5단계 — 디자인 값 정리 (CSS 변수)
- **한 일**
  - `src/styles/tokens.css`: 흩어져 있던 색·글꼴·모서리·페이지 폭을 CSS 변수로 모음. MUI 전용 변수(`--mui-*`)와 MUI 연결 방법 주석 포함
  - `src/styles/muiTheme.ts`: MUI Tooltip·Tabs 스타일을 tokens.css 변수로 덮어쓰는 테마. `main.tsx`에서 `ThemeProvider`로 적용
  - `App.css`, `Header.css`, `Coin.css`, `CoinDetail.css`의 색 코드를 전부 `var(--...)`로 교체 (색 코드 직접 사용 0건 확인)
- **효과**: 디자인 가이드가 나오면 `tokens.css` 값만 바꾸면 전체(MUI 포함) 반영
- **다음에 할 일**: 5단계 메인

### 5단계 — 메인 (시장판 요약)
- **한 일**
  - `components/TopMovers.tsx` + `.css`: `useCoins()` 재사용, `changeRate` 내림차순 정렬 → 앞 3개 = 상위, 뒤 3개(뒤집음) = 하위. 카드 2개(좁은 화면은 위아래)
    - `compact` props: false(자세히) = 순위·이름·심볼·현재가·등락률/등락금액·거래대금 / true(간단히) = 이름 + 등락률만
    - 각 줄은 `<Link>` → 상세 페이지 이동
  - `pages/Home.tsx` + `.css`: "오늘의 시장" 제목 + TopMovers. `user = null`이라 항상 자세히. `user`가 있을 때만 보이는 "선호 코인"(6단계)·"AI 금일 시장요약"(7단계) 자리 마련. 하단 투자 책임 고지
- **확인**: build·lint 통과, 색 코드 직접 사용 0건. 실제 데이터로 상위(무비블록 +15.38% 등)·하위(리 -8.78% 등) 계산 확인
- **참고**: 거래대금이 아주 작은 코인도 등락률만 크면 상·하위에 들어옴 (현재는 필터 없음 — 사용자가 "최소 거래대금을 사용자가 설정"하는 방식 검토 중)
- **수정 (사용자 피드백)**
  - 공통 하단 바 `Footer` 추가(RootLayout), 메인·상세에 따로 있던 투자 책임 고지를 푸터로 이동
  - 거래대금 단위 "백만" → 영어 축약(`75.3B`, `546M`). `formatTradePrice` 한 곳만 수정 (`Intl.NumberFormat`의 `notation: "compact"`)
  - DB용 `database/` 폴더(테이블 설계 초안), `server/.env.example`, `.gitignore`에 `.env` 추가, 서버 실행 시 `.env` 자동 읽기
  - 단위 표시 보강: `format.ts`에 `UNIT` 상수, 목록 표 제목 아래 단위, `UnitGuide` 컴포넌트(목록·메인·상세), 상세 등락 금액에 KRW 추가
  - 최소 거래대금 필터: `useMinTradePrice`(localStorage, 기본 1B) + TopMovers 선택 상자·"대상 n개" 표시·조건에 맞는 코인 없을 때 안내 (설계 결정 13번)
  - 이전 프로젝트(KANU) 폴더 조사 → "DB 서버 정보" 섹션 작성 (MySQL 계열, 테이블 이름 충돌 주의)
  - 금액 단위 전면 표시: `Amount` 컴포넌트 추가, 목록(현재가·등락금액·거래대금)·상세(10개 금액, 거래량은 코인 심볼)·메인 카드 모두 적용. 목록 표 제목 아래 단위는 중복이라 제거
  - DB 테이블 이름 `goin_` 접두사로 결정 → `docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md` 설계 이름 변경, `goin_sessions` 추가
  - 404 오류 화면 완성: 사용자 요청대로 간단한 문장("요청하신 페이지를 찾을 수 없습니다.") + 메인으로 링크, 화면 가운데 배치
  - 사용자 질문 정리: 현재가는 코인 1개 가격(축약 X), 거래대금은 24시간 거래 총액(축약 B 사용) — 둘 다 KRW지만 의미가 다름
  - 단위 표시 변경 (사용자 결정): 각 가격 옆 KRW 생략(`SHOW_PRICE_UNIT = false`), `UnitGuide`에 "현재가 = 코인 1개 가격", "거래대금 = 24시간 거래 총액" 설명 추가
  - 로그인 화면(6단계 일부): `Login.tsx` + `Login.css`. MUI `Tabs`(로그인/회원가입, `?tab=signup`으로 탭 지정), 로그인(이메일·비밀번호) / 회원가입(이메일·닉네임·비밀번호 8자 이상·비밀번호 확인) 입력 검사. 제출 시 "서버·DB 연결 후 사용 가능" 안내. `location.state.from`(돌아갈 주소)을 탭 전환 때도 유지

### 6단계 (1) — 로그인 (임시 JSON 저장소, b안)
- **사용자 결정**: ① 로컬 개발 DB는 b안(JSON 파일 임시 저장) — **DB 서버로 옮길 때 저장 코드를 다시 작성해야 함** ② 로그인 페이지에도 상단 바 ③ 입력칸 이름 "이메일" → "아이디(이메일)"
- **한 일**
  - 서버: `bcryptjs`·`express-session` 설치. `auth.ts`(signup/login/logout/me), `store/jsonFile.ts`(임시 파일 저장), `store/users.ts`(회원 저장소), `index.ts`에 `express.json()`·세션(`goin.sid`, httpOnly, sameSite=lax, 1일)·JSON 오류 처리기. `.env.example`에 `SESSION_SECRET`, `.gitignore`에 `server/data/`
  - 프론트: `src/Contents` → `src/contexts` 이름 변경, `authContext.ts` + `AuthProvider.tsx` + `hooks/useAuth.ts`, `RequireAuth` 완성(확인 중 대기 → 비로그인 시 /login + state.from), `main.tsx`에 `AuthProvider`
  - `Login.tsx`: 레이아웃 안으로 이동(상단 바·푸터 O), "아이디(이메일)", 실제 서버 호출, 전송 중 버튼 비활성, 가입 성공 → 로그인 탭 + 아이디 미리 채움 + 완료 안내, 로그인 성공 → `state.from`(쿼리 포함)으로 이동, 이미 로그인 상태면 바로 이동
  - `Header.tsx`: `useAuth()` 연결, 로그인 시 "닉네임님" + 빨간 전원(누르면 로그아웃), 로그인 링크에 현재 위치를 `state.from`으로 넘김
  - `Home.tsx`·`CoinDetail.tsx`: `user = null` → `useAuth()`. 메인 로그인 시 "선호 코인"·"AI 시장요약" 구역에 "준비 중" 안내
  - `App.tsx`: `Aichat` → `AiChat` 이름 통일
- **확인**: 서버 직접 + Vite proxy 경유 두 번 테스트 — 가입 형식오류 400 / 가입 201 / 대소문자만 다른 아이디 중복 409 / 비밀번호 틀림 401 / 깨진 JSON 400 / 로그인 200 + goin.sid 쿠키 / me(로그인) 회원정보 / 로그아웃 204 / me(로그아웃 후) null. 저장 파일에 비밀번호는 bcrypt 해시로만 저장됨 확인. 테스트 데이터는 삭제. build·lint·typecheck 통과. (브라우저 화면 직접 확인은 사용자에게 요청)
- **참고**: 세션은 서버 메모리 → `npm run dev`(파일 저장 시 서버 자동 재시작) 중에는 서버 코드를 고칠 때마다 로그아웃됨 (DB 세션 저장으로 옮기면 해결)

### 6단계 (2) — 선호 코인 + 최소 거래대금 회원별 저장
- **사용자 결정**: 선호 코인 진행. 최소 거래대금 회원별 저장은 "작업 영향이 크지 않으면 적용, 크면 원래 방식(브라우저)" → 테이블 1개 + API 2개 수준이라 적용
- **한 일**
  - 서버: `store/favorites.ts`(goin_favorites), `store/settings.ts`(goin_user_settings) — 둘 다 임시 JSON, 파일 맨 위에 MySQL로 옮길 때의 SQL 예시 주석. `auth.ts`에 `requireLogin` 미들웨어, `me.ts`에 `/api/favorites`(GET/PUT/DELETE)·`/api/settings`(GET/PUT). `upbit.ts`에 `MARKET_PATTERN`·`isKrwMarket` 공용화
  - 프론트: `favoritesContext.ts` + `FavoritesProvider.tsx` + `useFavorites.ts`(로그인 보관함과 같은 구조, main.tsx에서 AuthProvider 안쪽)
  - 코인 목록: 맨 앞 ☆/★ 열, "★ 선호만 보기 (개수)" 체크, 상황별 빈 목록 안내, 열 정렬 CSS 수정(코인명 = 2번째 열)
  - 코인 상세: ☆/★ 실제 저장, `aria-pressed`
  - 메인: `FavoriteCoins` 컴포넌트(로그인 시 "선호 코인" 구역)
  - `useMinTradePrice`: 로그인 시 서버 값 사용·저장, 비로그인 시 브라우저
  - `docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md`에 `goin_user_settings` 테이블 추가
- **확인**: 서버 직접 + Vite proxy 경유 두 번 — 비로그인 401(선호·설정) / 선호 빈 목록 / 추가 / 소문자 코드 추가 / 중복 추가(변화 없음) / 없는 코인 400 / 삭제 / 설정 처음 null / 저장 / 허용 안 된 값 400 / 저장 후 조회. 테스트 데이터 삭제(`server/data` 없음 확인). build·lint·typecheck 통과. 브라우저 화면 직접 확인은 사용자에게 요청
- **다음에 할 일 (7단계 AI 상담 + 시장요약)**
  - ⚠️ **시작 전 사용자에게 재질문** (작업 규칙 5번): AI 비용 제한(사용자별 하루 질문 횟수 등), 대화 기록 저장·정리 정책, 사용할 AI 서비스·API 키 준비
  - 설계는 "확정된 설계 결정 8번"(대화 흐름·제목 변경·경고 문구) 따름. 저장은 DB 연결 이후이므로 `database/schema/002_...sql`(대화·메시지·시장요약 표) + `store/conversations.ts` 등 SQL로 바로 작성

### DB 작업 (7단계 잠시 멈춤, 사용자 요청 2026-11-12)
- **배경**: 사용자가 HeidiSQL로 DB 작업하는 방식을 떠올려 7단계(AI) 전에 DB로 전환하기로 함
- **한 일**: `database/schema/001_goin_core.sql` 작성 — MariaDB 문법, 이전 프로젝트(FUREVER) SQL 파일과 같은 형식(머리말 주석·F9 실행·IF NOT EXISTS)
  - 표 4개: `goin_users`(email UNIQUE), `goin_sessions`(express-mysql-session 형식), `goin_favorites`(PK user_id+market, 회원 삭제 시 함께 삭제), `goin_user_settings`(min_trade_price BIGINT — 100억이 INT 범위 초과)
  - DROP/DELETE/ALTER 등 없음 확인. 맨 아래 `SHOW TABLES LIKE 'goin\_%'`로 결과 확인
  - a안(전용 DB) 전환용 `CREATE DATABASE goin` / `USE goin` 은 주석으로 넣어 둠
  - `docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md`에 HeidiSQL 실행 방법 정리
- **사용자**: HeidiSQL로 goin 전용 DB `goin` 생성 → "거기에 연결시켜줘"

### DB 연결 (서버 → goin DB)
- **한 일**
  - `server/.env` 작성: KANU `.env`의 DB 주소·계정 복사 + `DB_NAME=goin` + 새 `SESSION_SECRET` (값은 출력·기록하지 않음, git 제외 확인)
  - 패키지: `mysql2`, `express-mysql-session`, `@types/express-mysql-session`. 세션 패키지 안의 옛 mysql2(취약점 있음)는 `package.json`의 `overrides`로 최신 mysql2 사용 → `npm audit` 0건
  - `src/db.ts`(연결 풀 + `TABLES` 표 이름 모음, .env 누락 시 바로 오류), `store/users.ts`·`favorites.ts`·`settings.ts`를 SQL로 재작성(`?` 자리 표시), `jsonFile.ts` 삭제
  - `index.ts`: 세션을 `goin_sessions`에 저장(`createDatabaseTable: false`), 서버 시작 시 DB 연결 확인 로그
- **확인**: 읽기 전용 접속 테스트 — MariaDB 10.11.11, 현재 DB `goin`, **표 없음**(아직 SQL 실행 전), 계정 권한 `ALL PRIVILEGES ON *.*`. 서버 실행 시 "DB 연결 성공 (goin)". typecheck 통과
- **다음에 할 일**
  1. ✅ 사용자: HeidiSQL에서 `goin` DB 선택 → `database/schema/001_goin_core.sql` 실행(F9) → 표 4개 확인
  2. ✅ 표가 생기면 회원가입·로그인·선호·설정 API를 DB로 실제 테스트 (통과, 테스트 계정 삭제는 사용자 허락 대기)
  3. ⬜ 그 다음 7단계(AI) 재개 — 시작 전 재질문 3가지 그대로 유효
- **점검 (사용자 "잘못 누른 것 같다", 읽기 전용 확인)**: `goin` DB에 goin 표는 없고 **KANU의 `products` 표(빈 표, 구조가 KANU `schema.sql`과 동일)만 생성돼 있음**. 다른 DB(mysite·furever)·로컬 파일 변화 없음
  - 처리: 사용자가 HeidiSQL에서 `goin` 아래 `products`만 삭제 → `001_goin_core.sql` 실행 (AI는 실행하지 않음)
  - 참고: HeidiSQL 왼쪽 목록은 처음 불러온 상태를 기억 → 표가 생겨도 화살표(>)가 안 보이면 **F5(새로 고침)**. 선택된 DB에 붙는 점선은 하위 폴더 표시가 아님
- ✅ **표 4개 생성 확인** (`products` 삭제됨). 다른 DB 변화 없음
- ✅ **실제 DB로 API 테스트 통과**: 비로그인 401 / 가입 형식오류 400 / 가입 201 / 대소문자만 다른 중복 409 / 비밀번호 틀림 401 / 로그인 200 / 내 정보 / 선호 추가·소문자·중복·없는 코인 400·삭제 / 설정 처음 null·저장·허용 안 된 값 400
  - **서버를 껐다 켠 뒤에도 로그인·선호·설정 유지** 확인 (세션 DB 저장 효과) → 로그아웃 204 → 내 정보 null
  - 비밀번호는 bcrypt 해시(`$2b$10$…`, 60자)로만 저장됨 확인
  - 남은 테스트 데이터: `goin_users` id 1 `dbtest@goin.dev` / 비밀번호 `12345678` (+ 선호 1줄, 설정 1줄) → **사용자 결정: 일단 보류(남겨 둠)**. 지울 때는 HeidiSQL에서 `DELETE FROM goin_users WHERE email = 'dbtest@goin.dev';` (선호·설정은 자동 삭제)

### 7단계 전 남은 작업 점검 (사용자 요청)
- **한 일**
  - build·lint·typecheck 통과, 프론트 `npm audit` 0건
  - 서버 `npm audit`에서 2건 발견: 타입 패키지 `@types/express-mysql-session` 안에 옛 mysql2(3.9.8)가 따로 설치돼 있었음 → `overrides`에 이 패키지도 추가해 최신 mysql2로 통일 → **0건**, typecheck 통과
  - CLAUDE.md·`docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md`의 옛 설명 정리 (전용 DB 권한 "확인 중", 세션 "서버 메모리", "6단계 예정", 폴더 구조의 `.env` 설명, `001` 주석 풀기 안내 등) + HeidiSQL 주의점(goin 선택 확인·F5) 추가
- **보류 → 결정 (2026-11-13)**: 테스트 계정 `dbtest@goin.dev` **유지**, 비밀번호 변경 기능 **만들지 않음**
- **사용자가 해야 할 확인**: 브라우저에서 로그인·선호·설정 화면 직접 확인 (테스트 계정 사용 가능)
- **다음에 할 일**: 7단계 — 시작 전 재질문 3가지 (AI 서비스·API 키 / 하루 질문 횟수 / 대화 기록 보관 정책)

### 다른 컴퓨터 설치 설명서
- **사용자 질문**: "DB가 로컬에 저장된 건가?" → 아님. DB는 NAS의 DB 서버(`DB_HOST`가 도메인 이름)에 있어 어느 컴퓨터에서든 같은 데이터
- **한 일**: 루트에 `docs/SETUP_개발용으로 실행하는 방법.md` 작성 — 데이터 위치 그림, Node 24 이상, 코드 받기, `server/.env` 옮기기(USB 등 안전한 방법, git 금지), `npm install` 2곳, 터미널 2개 실행, 테스트 계정, 문제 해결 표(.env 누락·방화벽·Access denied·Node 버전 등)
- **사용자 결정**: 테스트 계정 `dbtest@goin.dev` **유지**
- **진행 순서 논의**: 사용자가 "AI 서비스·API 키 준비가 오래 걸릴 것 같아 디자인을 먼저 할까" 제안 → AI 연결 방법(구조·키 발급·비용·모델) 설명 후 답변 대기. 결정 필요: AI 서비스(Claude 추천) / 결제 수단 / 모델(Opus 5.5 추천, Sonnet·Haiku 가능) / 순서(a: 가짜 AI로 화면 먼저 → 디자인 → 진짜 AI)

### AI 서비스 결정 (7단계 준비)
- **사용자 결정: OpenAI(ChatGPT) API 사용** (Claude 아님). 키 이름 `OPENAI_API_KEY`, `server/.env`에만 (값은 출력·기록하지 않음)
- 키 확인: 형식(`sk-proj-`, 이름=값)은 맞음. 그러나 OpenAI 모델 목록 요청(무료)에 **401 invalid_api_key** → 사용자에게 키 재확인/재발급 요청
- 참고: 키 점검 중 AI 실수로 키 앞부분 30글자가 작업 기록에 출력됨 → 재발급 권장함. 이후 키 점검은 길이·형식만 출력
- 모델·가격(2026-11, OpenAI 공식 pricing 페이지, 100만 토큰당 입력/출력): gpt-6-astra $10/$50, gpt-6.1-sol $2/$10, gpt-6.1-terra $1/$5, gpt-6-luna $0.10/$0.50 → 모델 선택은 사용자 결정 대기

### 메인 선호 코인 개수 제한 (사용자 요청)
- **배경**: 테스트 계정에 선호를 많이 추가하니 메인 "선호 코인"이 2열로 끝없이 길어짐
- **한 일**: `FavoriteCoins`가 최대 6개(`HOME_LIMIT`)만 표시 + 넘으면 오른쪽 아래 "전체 n개 보기 →"(`/coin?fav=1`). `Coin.tsx`는 `useSearchParams`로 `?fav=1`이면 "선호만 보기"를 켠 채 시작(처음 값만, 이후 체크 상자로 변경). 카드 테두리는 `.fav-box`로 옮김
- **확인**: build·lint 통과. 브라우저 확인은 사용자에게 요청

### 7단계 (1) — AI 상담 + 시장요약 (가짜 AI)
- **사용자 결정 (2026-11-12)**: OpenAI 사용(키 401 → 결제 수단이 없어 재확인 어려움) → **가짜 AI로 먼저 구현**. 하루 질문 **20번** / 회원당 최근 대화 **20개 보관**(넘치면 오래된 것 자동 삭제) / AI 에게는 최근 메시지 **20개**만
- **한 일**
  - DB: `database/schema/002_goin_ai.sql` — goin_conversations, goin_messages, goin_ai_usage, goin_market_summaries (CREATE IF NOT EXISTS만, 외래키 CASCADE)
  - 서버: `ai.ts`(가짜 askAi·writeMarketSummary + 진짜 AI 교체 방법 주석 + SYSTEM_PROMPT), `aiRoutes.ts`(/api/ai/... 8개), `store/conversations.ts`·`aiUsage.ts`·`summaries.ts`, `db.ts`에 표 이름 4개 + `todayKst()`
  - 프론트: `AiChat.tsx`(경고 상자·대화 목록·횟수) + `ChatPanel.tsx`(새 대화/이어가기 선택, "○○에 대하여 " 입력창 채움(자동 전송 X), 첫 질문 후 `/ai/:id`로 replace, 제목 변경, 삭제, Enter 전송·한글 조합 처리, 429 안내) + `MarketSummary.tsx`(메인), `utils/api.ts`, `types/ai.ts`, `App.tsx`에 `ai/:id`
  - `tokens.css`에 경고 상자·말풍선·선택 색 변수 추가 (컴포넌트 CSS 에 색 코드 직접 사용 0건 확인)
- **확인**: build·lint·typecheck 통과, 비로그인 /api/ai/* → 401 확인
- **다음에 할 일**
  1. ✅ 사용자: HeidiSQL 에서 `002_goin_ai.sql` 실행 → 표 8개 확인 (이상 없음)
  2. ✅ AI API 실제 테스트 통과 (테스트 계정, 사용자 허락)
     - 비로그인 401 / 시장요약 생성·재사용(같은 생성시각) / 빈 질문·없는 코인·1001자 400 / 코인 대화 201(제목 "비트코인에 대하여", 소문자 코드 OK) / 일반 대화 제목 앞 30자+… / 이어서 질문 / 없는 대화·이상한 번호 404 / 제목 변경 빈 값·51자 400, 정상 200 / 목록 최근 순
     - 하루 20번: 20번째까지 성공, 21번째 질문·새 대화 모두 429 / 긴 대화 DB 에는 전부 저장(32개) / 삭제 204 → 404, 메시지 CASCADE 0개
     - 보관 정책: **임시 회원**으로 대화 22개 → 20개만 남고 가장 오래된 2개 삭제 / AI 에 보내는 최근 메시지 20개(6~25번) 확인 → 임시 회원 삭제
     - 정리: 테스트 대화 삭제, 오늘 질문 횟수 테스트 전 값(2)으로 복원. 사용자가 만든 대화 2개는 건드리지 않음
     - 수정: 시장요약 문장 "99,228,000원로" → "현재 99,228,000원이며" (오늘 저장된 요약은 옛 문장 그대로, 내일부터 새 문장)
  3. ⬜ 브라우저 화면 확인 (사용자)
  4. ⬜ 진짜 AI: OpenAI 결제 수단 등록 → 키 재확인 → OpenAI 패키지 설치 → `ai.ts`의 askAi·writeMarketSummary 교체 (모델 결정: gpt-6.1-terra 추천)
  5. ⬜ 그 다음 디자인 넘기기 단계 — 시작 전 재질문 (HTML 추출 + Figma 연동 방법, Figma 커넥터 인증 필요)

### 디자인 넘기기 전 전체 점검 (사용자 요청)
- **점검 결과**: 프론트 build·lint, 서버 typecheck 통과 / `npm audit` 프론트·서버 0건 / 컴포넌트 CSS 색 코드 직접 사용 0건 / MUI 사용 3곳(Header 아이콘·Tooltip, Login Tabs, main ThemeProvider) 모두 `// MUI` 주석·CSS 머리 주석 있음 / `--color-text-inverse` 미사용(남겨 둠)
- **고친 것**: 글자 크기 px 60곳이 규칙(크기 값은 tokens.css 에만) 위반 → `tokens.css`에 `--font-size-2xs`~`--font-size-display` 13단계 추가 후 전부 변수로 교체 (**값은 그대로라 화면 변화 없음**). 남은 것: `Amount.css`의 `0.75em`(비율이라 그대로)
- **남겨 둔 것 (디자인 때 결정)**: 여백 px 약 100곳, 말풍선 모서리 12px, 글자 굵기, 반응형 기준(720/640/480/420px) → `docs/DESIGN_디자인 단계 안내.md` 4번
- **한 일**: `docs/DESIGN_디자인 단계 안내.md` 작성 — 다른 AI 가 Figma 연동 디자인 작업을 이어받을 수 있게 흐름·규칙·화면 목록(상태 포함)·토큰 표·MUI 위치·고칠 것·미정 사항·체크리스트 정리
- **다음에 할 일**: 디자인 단계 시작 — 사용자에게 `docs/DESIGN_디자인 단계 안내.md` 6번(추출 방법, Figma 인증·연동 방식, 가이드 보드 작성자, 화면 범위, 글자 크기·여백 정리 여부) 먼저 질문

### MUI 추가 적용 + 디자인 전 빠진 것 점검 (사용자 요청)
- **사용자 결정**: 기능용 MUI 중 ① 확인 창(Dialog) ③ Tooltip 통일은 적용, ② alert → Snackbar 는 보류("괜찮을 것 같아"). 모양용 MUI(아이콘·Skeleton·CircularProgress·Drawer)는 디자인에서 결정 → `docs/DESIGN_디자인 단계 안내.md`에 기록
- **한 일**
  - `components/ConfirmDialog.tsx` + `.css`(MUI Dialog, 취소에 먼저 포커스, 위험 버튼 빨강). `ChatPanel` 대화 삭제의 `confirm()` → ConfirmDialog
  - `muiTheme.ts`에 `MuiDialog`·`MuiBackdrop` 덮어쓰기, `tokens.css`에 `--mui-dialog-bg/-backdrop/-width`
  - 코인 목록·상세 ☆/★ 버튼: 브라우저 기본 `title` → MUI `Tooltip` (상단 바와 같은 모양). 각 CSS 머리 주석에 "MUI로 처리하는 부분" 추가
  - `index.html` `<html lang="en">` → `"ko"` (화면 낭독기·번역기가 한국어 페이지로 인식)
- **점검에서 찾아 디자인 메모에 넣은 것**: 파비콘이 Vite 기본 로고, 안 쓰는 `public/icons.svg`, 탭 제목 전 페이지 "goin", 포커스 표시 스타일 없음, 상단 바·코인 표 모바일 처리 없음, 다크 모드 여부
- **확인**: build·lint 통과, 색 코드 직접 사용 0건
- **다음에 할 일**: 디자인 넘기기 — `docs/DESIGN_디자인 단계 안내.md` 6번 질문(추출 방법·Figma 인증·가이드 작성자·범위·정리 범위·다크 모드) 사용자 답변 받기

### 디자인 넘기기 방법 결정 + 다크 모드 (사용자 결정 2026-11-12)
- **디자인 넘기기 결정** (`docs/DESIGN_디자인 단계 안내.md` 6번 답변)
  1. 추출: **가) 실행 중인 화면을 Figma 플러그인으로 가져오기** + **Figma 커넥터 인증**(사용자가 claude.ai 커넥터 설정에서 진행 예정)
  2. 가이드 보드: **b) AI 가 초안 값 제안 → 사용자가 수정·확정**
  3. 범위: **전체 화면 + 전체 상태 + 모바일 폭까지 전부**
  4. 가이드 반영 때 **글자 크기 단계 축소 + 여백 변수화(`--space-*`)도 함께**
  5. **다크 모드 추가** → 바로 구현 (아래)
  6. `public/icons.svg`·`favicon.svg`(Vite 기본) **삭제**, `public/`는 `.gitkeep`으로 유지, `index.html` 아이콘 `<link>` 주석 처리. 탭 아이콘·로고는 **디자인 마무리 후** 작업
  7. 다크 모드 브라우저 확인: 사용자 "이상 없어 보임"
- **한 일 (다크 모드)**: `tokens.css` 다크 색 묶음(모든 색 변수 재정의 확인), `index.html` 사전 적용 스크립트 + `lang="ko"`, `hooks/useColorMode.ts`, `Header.tsx` 달/해 버튼(MUI 아이콘 + Tooltip, `.header-icon-btn` 공통 틀), `Header.css` MUI 주석 갱신
- **확인**: build·lint 통과, 컴포넌트 CSS 색 이름·코드 직접 사용 0건, 사용자 브라우저 확인 이상 없음
- **다음에 할 일**: 사용자 Figma 커넥터 인증 → 인증 후 Figma 도구로 가능한 작업 확인 → 화면 가져오기(사용자, Figma 플러그인) → AI 가 가이드 보드 초안 제안

### Figma 커넥터 연결 확인 (2026-11-12)
- **확인**: 연결 성공. 플랜 1개(Starter, 좌석 **View**). 계정 정보는 여기 적지 않음
- **쓸 수 있는 도구 (요약)**: `html_to_figma`(AI 가 만든 HTML 을 Figma 레이어로 바로 넣기 → 사용자가 플러그인을 안 써도 됨), `create_new_file`(새 Figma 파일), `use_figma`(변수·스타일·보드 직접 작성 → 가이드 보드용), `get_screenshot`·`get_design_context`(Figma → 코드 반영 때 읽기)
- **주의**: Starter·View 좌석은 Figma MCP 호출 횟수 제한이 작을 수 있음 → 호출을 아껴서 사용 (공식 안내: developers.figma.com/docs/figma-mcp-server/rate-limits-access/)
- **사용자 결정**: 화면은 **AI 가 HTML 로 직접 업로드**, **새 파일** 생성, 가이드 보드는 **채팅으로 값 먼저 → 확정 후 Figma**

### 디자인 (1) — 화면 Figma 업로드 (2026-11-12)
- **한 일**
  - `design/export/capture.mjs`: 화면 없는 Edge(CDP)로 실제 앱(5173)을 열어 화면 56장의 DOM+CSS 캡처 → HTML 3개. 회원 데이터 API 는 가짜 응답(DB 접근 없음), 시세만 실제
  - Figma 새 파일 "goin 디자인"(드래프트)에 `html_to_figma`로 업로드: PC 밝게 20 / PC 어둡게 20 / 모바일 16 (페이지 3개). 주소·자세한 내용은 `docs/DESIGN_디자인 단계 안내.md` 6-1
  - 확인: 업로드 전 HTML 을 직접 렌더링해 원래 화면과 비교(Tooltip·Dialog·다크·모바일 배치 정상), Figma 화면 1장 확인. lint 통과
- **다음에 할 일**: 토큰 초안(글자 크기 단계·여백·모서리·굵기·글꼴·색) 사용자 확정 → 확정값으로 Figma 가이드 보드 → `tokens.css` 반영
- ⏸️ **대기 (사용자 결정)**: 사용자가 Figma 파일을 **다른 AI 에게 맡겨 디자인**하기로 함 → 그동안 AI 가 제안한 토큰 초안(글자 8단계·여백 4~48·모서리·Pretendard·색)은 **보류**
  - 돌아오면: 디자인된 Figma 파일(또는 새 주소)을 받아 `get_screenshot`·`get_design_context`·`get_variable_defs`로 읽기 → 값을 `tokens.css`(+ 필요 시 컴포넌트 CSS, `muiTheme.ts`) 반영 → `design/export/capture.mjs`로 다시 캡처해 비교

### 디자인 (2) — 리디자인 캔버스 + 토큰 표 (2026-11-12)
- **배경**: Figma 좌석이 View·Starter 호출 한도 초과라 Figma 에 직접 쓸 수 없음 → 리디자인을 **claude.ai 디자인 캔버스**(https://claude.ai/artifact/CR7v3y2UPe4CDTTFcA2GBG, 56장, 공통 스타일 `project/goin.css`)로 작성
- **한 일**
  - 다른 AI 의 검토 메모 `docs/REDESIGN_FEEDBACK_리디자인 검토 메모.md`(1~6번) 반영: 변수 이름을 `tokens.css` 이름으로 통일, 글자 크기 8단계(+404 숫자), 굵기·줄 간격 3단계, 여백 `--space-*`(4px 단계), 모서리 4종, 반응형 960/640px, 404 상단 바·푸터 제거, 로그인 Tabs, 전원 아이콘 초록/빨강 복원, AI 경고 원래 문구, 새 대화 제목 문구("무엇이든 물어보세요"), 자세히/간단히 전환·추천 질문 삭제
  - `docs/REDESIGN_TOKENS_디자인 값 표.md`: 토큰 표(밝게/어둡게 값·쓰는 곳) + 이전 글자 크기 변수 → 새 변수 대응표 + 피드백 5번 답변 + 코드 반영 순서
  - 브랜치 `design/redesign-tokens` (커밋 안 함)
- **확인**: 캔버스 화면은 claude.ai 로그인이 필요해 AI 가 직접 렌더링 확인 못 함 → 사용자 확인 필요 (특히 390px 화면이 `@media` 로 한 열로 바뀌는지)
- **다음에 할 일**: 사용자·검토 AI 가 토큰 표 확정 → `tokens.css`·컴포넌트 CSS·`muiTheme.ts`·`ChatPanel.tsx`(새 대화 제목) 반영 → `docs/DESIGN_디자인 단계 안내.md` 7번 체크리스트

### 디자인 (3) — 리디자인 코드 반영 (2026-11-12)
- **사용자 확인**: 캔버스 모바일 화면이 한 열로 잘 쌓임 → "그대로 작업" (브랜치 `design/redesign-tokens`)
- **한 일**
  - `tokens.css`: `docs/REDESIGN_TOKENS_디자인 값 표.md` 값 전부 반영 (청록 주요 색, 회색 바탕 + 흰 카드, IBM Plex 글꼴, 글자 8단계, 굵기·줄 간격, `--space-*`, 모서리 4종, `--shadow-card/-dialog`, 새 색 `--color-surface`·`*-subtle`). `index.html`에 Google Fonts
  - 글자 크기 이전 이름 → 새 이름 일괄 교체 (예전 sm 12px → 새 xs 등, 이름이 겹쳐서 2단계 치환)
  - 공통 부품을 `App.css`에 모음 (위 폴더 구조 참고) + `components/Icon.tsx`
  - 화면별: 상단 바(가운데 폭·로고 마름모·네모 아이콘 버튼), 푸터, 단위 안내 칩, 메인(제목 줄을 TopMovers 가 그림 — 최소 거래대금 선택이 TopMovers 상태라서), 선호 코인 3열 격자, AI 요약 카드, 코인 목록(카드 안 표·검색 상자·선호만 보기 상자·로딩 상자·빈/오류 상태), 코인 상세(심볼 배지·숫자 칸 격자·**52주 위치 막대**·AI상담 카드), 로그인(카드 위 탭·안내 상자), AI 상담(사용량 막대·말풍선·점 세 개·입력 상자·이어가기/새 대화 선택 카드), 404(큰 404 + 버튼), 확인 창
  - 반응형 기준 960 / 640 두 개로 통일 (720·480·420 삭제)
  - 등락률 표시 "▲ +5.23%" → "▲ 5.23%" (`formatRate` 부호 제거, 항상 ▲▼ 옆에 쓰므로)
  - AI 새 대화 제목: "새 대화" → "무엇이든 물어보세요" / "○○에 대해 물어보세요" (README 5번 1 해결)
  - 버그 수정: `useCoins` 가 취소된 요청에도 loading=false 로 바꿔서 개발 모드에서 시세 오기 전 "검색 결과 없음"이 잠깐 보였음 → 취소면 그대로 둠
  - `design/export/capture.mjs` 대기 조건을 새 클래스 이름으로 갱신 (다시 캡처 가능)
- **캔버스와 다르게 둔 것 (의도)**
  - AI 경고 문구: 코드에 원래 있던 "(회원당 최근 대화 20개까지 보관)"을 유지. 피드백 5-3 에서 "코드에 20개 규칙이 없다"고 한 것은 검토 AI 의 착오였음
  - 코인 목록 ☆ 열: 캔버스는 로그아웃 때 없음 → 코드는 기존대로 항상 표시 (누르면 로그인으로 안내). 바꾸려면 사용자에게 확인
  - 최소 거래대금: 브라우저 기본 select 유지 (README 결정), 모양만 맞춤
  - 회원가입 오류: 캔버스는 칸마다 오류 문구 → 코드는 기존대로 한 번에 하나(안내 상자). 칸별 표시는 기능 변경이라 보류
- **확인**: `npm run build`·`npm run lint` 통과, 색 코드 직접 사용 0건, 정의 안 된 변수 0건. 캡처 도구로 56장 다시 찍어 PC 밝게/어둡게 확인 + 실제 앱을 390px·768px 로 열어 모바일·태블릿 확인(가로 넘침 없음)
  - 참고: 캡처 도구는 `@media`→`@container` 로 바꾸므로 `tokens.css`의 모바일 변수(상단 바 56px 등)는 캡처 HTML 에서 적용 안 됨. 실제 앱은 정상
- **다음에 할 일**: 사용자 화면 확인 → 커밋 여부 결정. 남은 디자인 항목: 로고·파비콘, 페이지별 탭 제목 (`docs/DESIGN_디자인 단계 안내.md` 5번 7·8)

### 디자인 (4) — 리디자인 main 합치기 (2026-11-13)
- **사용자**: GitHub 에서 받아 와 달라고 요청 → `main`엔 새 커밋 없고 브랜치 `design/redesign-tokens`(커밋 `13de753`)만 있어 그 브랜치를 받아 build·lint 통과 확인 → 사용자 화면 확인 후 **"현 디자인으로 가자"**
- **한 일**
  - `main`에 **fast-forward 로 합침** (새 merge 커밋 없음). 브랜치 `design/redesign-tokens`는 로컬·GitHub 에 그대로 남아 있음
  - 규칙 점검: 색 코드 직접 사용 0건, MUI import 모두 `// MUI` 주석 OK, 서버·패키지 변경 없음
  - 글자 크기 px 2곳이 규칙 위반 → `tokens.css`에 `--font-size-icon`(20px, 상단 바 MUI 아이콘)·`--font-size-hero-mobile`(72px, 404 모바일) 추가해 `Header.css`·`NotFound.css`에서 변수로 교체 (값 그대로라 화면 변화 없음)
- **확인**: build·lint 통과
- **다음에 할 일**: 사용자 요청 시 커밋 + GitHub `main` 올리기 (로컬 `main`이 GitHub 보다 리디자인 커밋 1개 앞 + 위 수정). 남은 것: 로고·파비콘·탭 제목, 디자인 메모 2(메인 선호 6개 기준)·3(스파크라인), ~~`--color-text-muted` 정리~~(2026-11-13 완료), ~~진짜 AI 연결~~(2026-11-13 완료)

### 메인 선호 코인 6개 기준 (2026-11-13)
- **사용자 결정**: "최근추가, 등락률 순" → **최근 추가한 6개를 골라, 등락률 높은 순으로 표시**로 해석해 반영
  - 로고·파비콘·탭 제목은 "디자인 완료 후 따로 요청", 진짜 AI 도 따로 요청, 스파크라인은 이 작업 마무리 후 결정
- **한 일**: `FavoriteCoins.tsx` — `list.slice(-HOME_LIMIT)`(서버 목록이 추가한 순서라 뒤에서 6개 = 최근 추가) → `sort`(changeRate 내림차순). 제목 옆 글 "8개 중 최근 6개 · 등락률 순" / "3개 · 등락률 순". 5초마다 시세가 바뀌면 순서도 따라 바뀜
- **확인**: build·lint 통과. 브라우저 확인은 사용자에게 요청
- **변경 (사용자 요청, 같은 날)**: "최근 추가 순 / 등락률 순을 버튼으로 바꿔 보기" 방식으로 변경
  - 제목 옆 붙은 버튼 2개(`.fav-sort`, 선택된 쪽 청록 바탕, `aria-pressed`). 선호 코인이 2개 이상일 때만 표시
  - 최근 추가 순 = 목록을 뒤집어(`[...list].reverse()`) 앞 6개 / 등락률 순 = 선호 전체를 등락률 내림차순 정렬해 앞 6개
  - 고른 순서는 브라우저에 기억 (localStorage `goin.favSort`, 기본 "최근 추가 순", 저장소를 못 써도 동작)
  - 제목 줄 배치 (사용자 요청): 왼쪽에 **[선호 코인 + 8개 중 6개]를 한 묶음**(`.fav-head-left`, 한 줄 유지), 오른쪽에 순서 버튼. 모바일(390px)은 버튼이 다음 줄로 내려감
- **확인**: build·lint 통과, 캡처 도구로 PC 밝게·모바일 어둡게/밝게 확인 (최근 추가 순에서 마지막에 추가한 코인부터 표시)
- **다음에 할 일**: 사용자 확인 → 스파크라인(설계 결정 4번 보류 메모) 넣을지 결정

### 스파크라인 추가 (2026-11-13)
- **사용자 결정**: MUI `SparkLineChart`(@mui/x-charts, 무료)도 가능하다고 안내 → **가) SVG 직접 그리기** 선택, 기간 **최근 24시간**(1시간 × 24), 위치 **메인 상·하위 6개**(자세히·간단히 모두)
- **한 일**
  - 서버: `upbit.ts`에 `getSparklines()`(업비트 1시간 캔들 24개, 코인별 1분 캐시, Promise 캐시로 중복 요청 방지, 차례로 요청), `index.ts`에 `GET /api/coins/sparklines`(상세 라우트보다 먼저, 1~10개·형식 검사)
  - 프론트: `types/coin.ts` `Sparklines`, `hooks/useSparklines.ts`(목록 바뀔 때 + 1분), `components/Sparkline.tsx`+`.css`(SVG polyline, 최저=아래·최고=위로 펼침, 24시간 같은 가격이면 수평선, 데이터 없으면 같은 크기 빈칸), `TopMovers`에 그래프 칸 추가
  - `tokens.css`: `--sparkline-width` 72px(모바일 48px)·`--sparkline-height` 28px·`--sparkline-stroke`
  - 긴 코인 이름은 "…"로 줄이고 마우스를 올리면 전체 이름(`title`)
- **확인**: 서버 typecheck, 프론트 build·lint 통과. API: BTC·ETH 각 24개, 없는 코인 빠짐, 빈 값·형식 오류·11개 → 400, 상세 라우트 정상, 두 번째 요청 0.08초(캐시). 화면: 캡처 도구(PC 밝게/어둡게) + 실제 앱 390px 직접 확인 (겹침 없음)
  - 참고: 캡처 도구 HTML 에서는 모바일 토큰(그래프 48px)이 적용 안 됨 (`@container` 변환 한계) → 모바일은 실제 앱으로 확인할 것
- **다음에 할 일**: 사용자 브라우저 확인. 남은 것: 로고·파비콘·탭 제목(디자인 완료 후 요청 예정), 진짜 AI 연결(따로 요청 예정), 커밋·GitHub 올리기(요청 시)

### 스파크라인 → MUI 로 교체 + 줄 아래로 크게 (2026-11-13)
- **사용자 요청**: "시세 변화는 알 수 있지만 부족하다. 코인 이름·등락률 아래로 내리고 크기를 늘리자. 원래 그래프는 지우고 MUI 로"
- **한 일**
  - 패키지: `@mui/x-charts`(MUI X Charts, 무료 MIT) 설치 — `npm audit` 0건
  - `Sparkline.tsx` 다시 작성: `SparkLineChart` + 면 채우기(`area`, `baseline="min"`) + 마우스 오버 말풍선(시각 "11-13 14:00" · 가격 `formatPrice`). 세로축을 24시간 최저~최고가(+10% 여유)로 → 기본값(0원부터)이면 선이 평평해 보였음
  - 서버 응답 모양 변경: 가격 배열 → `{ time, price }` 배열 (말풍선 시각용). `SparkPoint` 타입 = `server/src/upbit.ts` ↔ `src/types/coin.ts` 두 곳
  - `TopMovers`: 그래프를 각 줄의 둘째 줄로(`grid-column: 2 / -1` = 이름 칸부터 끝까지), 첫째 줄 칸은 원래대로
  - `tokens.css`: `--sparkline-width` 삭제, `--sparkline-height` 28→56px, `--sparkline-stroke` 2px, `--sparkline-area-opacity` 0.12 추가
  - `muiTheme.ts`: `MuiChartsTooltip` 덮어쓰기 (기본 흰색 → `--color-surface`·`--color-text`, 가격 칸은 MUI 기본 글자색이 더 강해서 클래스를 겹쳐 우선순위를 올림). 테마 타입은 `@mui/x-charts/themeAugmentation`
- **확인**: 서버 typecheck, 프론트 build·lint 통과. 실제 앱을 PC(1280)·모바일(390), 밝게·어둡게로 열어 그래프·마우스 오버 말풍선 확인 (다크 모드 말풍선 글자색 `rgb(237,240,245)` 확인)
- **참고 (용량)**: 차트 패키지 때문에 화면 JS 가 495KB → 804KB(압축 155KB → 253KB)로 늘어 Vite 가 "500KB 넘음" 경고. 필요하면 그래프만 나중에 불러오기(`React.lazy`)로 첫 화면 용량을 줄일 수 있음 — 사용자 결정 대기
- **다음에 할 일**: 사용자 브라우저 확인 → 용량 줄이기 여부 결정
- ✅ **용량 줄이기 (사용자 결정: 나)**: 차트 그림을 `SparklineChart.tsx`로 분리하고 `Sparkline.tsx`에서 `React.lazy` + `Suspense`(받는 동안 회색 상자)로 불러옴 → 첫 화면 JS 804KB → **497KB**(압축 159KB), 차트는 별도 파일 310KB(압축 95KB)로 그래프가 처음 나올 때만 받음. Vite 500KB 경고 사라짐. 실제 앱에서 그래프·말풍선 정상 확인

### MUI 추가 적용 4가지 (2026-11-13, 사용자 "추천 순서대로 전부")
- **가) 코인 상세 큰 시세 차트** — 서버 `GET /api/coins/:market/candles?range=1d|1w|1m`(`getCandles`, 기간별 캔들·캐시), 프론트 `useCandles`·`CoinChart`(카드, [1일|1주|1개월], 기간 등락 알약, 고른 기간은 localStorage `goin.chartRange`)·`CoinChartView`(MUI `LineChart`, lazy). 세로축 = 기간 최저~최고가, 축 글자 = 유효숫자 4자리 축약(2.725M), 가로축 글자 5개 정도. `--chart-height` 280px(모바일 220px)
  - 선택 버튼 모양을 공통 부품 `.seg`/`.seg-btn`(App.css)으로 옮김 → 선호 코인 [최근 추가 순|등락률 순]도 같이 사용
  - MUI 축 글자색이 다크 모드에서 안 보여 sx 에서 클래스를 겹쳐 우선순위를 올림 (말풍선과 같은 문제)
- **나) 화면 아래 알림(Snackbar)** — `notifyContext.ts`·`NotifyProvider.tsx`·`useNotify.ts`(로그인 보관함과 같은 3파일 구조). `alert()` 3곳(선호 저장 실패, 대화 제목 변경·삭제 실패) 교체 → `alert()` 0건. 모양 = `muiTheme` `MuiSnackbarContent`(카드 색)
- **다) 상단 바 코인 검색(Autocomplete)** — `HeaderSearch.tsx`: 입력창은 우리 CSS, 후보 목록만 MUI(`MuiAutocomplete` 테마). 순서 = 심볼 정확히 같음 → 이름·심볼이 그 글자로 시작 → 포함, 같은 등급은 거래대금 순, 최대 8개. 코인 목록은 처음 열 때 1번(1분 지나면 다시). 640px 이하 숨김
- **라) 코인 목록 페이지 나누기(Pagination)** — 50개씩, "51–100 / 301개", 검색·정렬·선호만 보기를 바꾸면 1페이지(조건 key 와 함께 저장하는 방식), 번호를 누르면 표 맨 위로 스크롤. 모바일은 번호 칸을 줄임(`MuiPaginationItem` 테마의 640px 규칙)
- **용량 유지**: 알림 부품으로 첫 화면이 515KB 가 되어 **페이지 단위 lazy** 추가(상세·로그인·AI·404) → 396KB(압축 125KB)
- **확인**: 서버 typecheck, 프론트 build·lint, `npm audit` 0건. 실제 앱으로 직접 확인 — 상세 차트 1일/1주/1개월·밝게/어둡게·390px·마우스 오버, 알림(선호 저장 실패를 가짜 응답으로 만들어 확인, ☆ 되돌림 포함, 밝게/어둡게), 검색("eth"→이더리움 1위, "비트"→비트코인 1위, 없는 코인 안내, Enter 이동 후 입력창 비움), 페이지(1→2페이지 51–100, 검색 시 1페이지·번호 숨김, PC·390px)
- **참고**: 개발 서버가 heredoc 으로 파일을 다시 쓰는 도중의 빈 파일을 읽어 화면이 하얗게 된 적 있음 → 파일을 한 번 더 저장(`touch`)하니 해결 (코드 문제 아님)
- **다음에 할 일**: 사용자 브라우저 확인. 남은 것: 로고·파비콘·탭 제목(디자인 완료 후 요청 예정), 진짜 AI 연결(따로 요청 예정), 커밋·GitHub 올리기(요청 시)

### 상세 차트 가로축 단위 고침 (2026-11-13, 사용자 "가로축에 단위가 잘 나오지 않는다")
- **원인**: ① 눈금을 점 순서로 골라 간격이 들쭉날쭉(1주: 하루/이틀 섞임) ② "16:40", "11-07"처럼 단위가 없어 자정을 넘으면 날짜를 알 수 없음 ③ 맨 왼쪽 글자가 빈칸
  - 고치는 중 MUI 동작 확인: MUI 는 "축 높이 − 눈금선 길이" 안에 글자가 안 들어가면 글자를 빈칸으로 지우고(`shortenLabels`), 그래프 끝에 붙은 글자는 "1…"처럼 자름 → 한글 글꼴이 키가 커서 눈금선을 켜자 모든 글자가 사라졌었음
- **한 일** (`CoinChartView.tsx`, `CoinChart.tsx`)
  - 눈금을 "시간" 기준으로: 1일 = 3시간마다 정각("15시", 자정은 날짜 "11/13") / 1주 = 매일 0시("11/7") / 1개월 = 마지막 날부터 7일마다. 왼쪽 끝 6% 안의 눈금은 제외
  - `tickLabelInterval: () => true`(고른 눈금 글자는 항상 표시), `disableTicks` + 축 높이 30px
  - 말풍선: "11월 13일 14:10" / 1개월 "2026년 11월 13일"
  - 그래프 아래 단위 안내 한 줄: "가로축: 시각 (한국 시간, 0시에는 날짜 월/일) · 세로축: 가격 (KRW, K/M/B 축약)" (MUI 축 label 은 글자 공간을 줄여 쓰지 않음)
- **확인**: build·lint 통과. 실제 앱 1280px·390px × 1일/1주/1개월 축 글자 읽어 확인 — 1일 "15시/18시/21시/11/13/3시/6시/9시", 1주 "11/7~11/13", 1개월 "10/23/10/30/11/6/11/13", 잘린 글자 없음

### 상단 검색 후보 선택 표시 (2026-11-13, 사용자 "위아래로 움직여도 어느 코인에 가 있는지 모르겠다")
- **원인**: ↑↓로 고른 줄(MUI `Mui-focused`) 바탕이 `--color-bg-subtle`(흰색 위 #F5F7FA)이라 거의 안 보였음
- **한 일**: `muiTheme.ts` `MuiAutocomplete` — 고른 줄 = 연한 청록 바탕(`--color-primary-subtle`) + 청록 글자 + 왼쪽 청록 막대(inset box-shadow) → 사용자 요청으로 오른쪽 막대도 추가, 심볼 글자도 청록. 다른 "선택됨" 표시(.seg, 페이지 번호)와 같은 색
- **확인**: build·lint 통과. 실제 앱에서 "비트" 입력 → ↓ 한 번 → 2번째 줄(비트코인캐시)에만 표시, 밝게 rgb(226,242,239) / 어둡게 rgb(16,48,43)

### 7단계 (2) — 진짜 AI 연결: Claude API (2026-11-13)
- **사용자 결정**: "진짜 AI 연결하자, 키 연결되었어" → `server/.env`의 키가 `sk-ant-`(Anthropic) 형식이라 확인 → 사용자: OpenAI 는 단순 실험이었고 **Claude 로 진행**(결제 완료). 키 값은 출력·기록하지 않음
  - 키가 실제 동작하는지 미리 확인하려던 Anthropic 모델 목록 요청은 자동 권한 검사에서 차단됨(키를 외부로 보내는 동작) → 앱 기능 테스트로 확인
- **한 일**
  - `server/.env`: 키 이름 `OPENAI_API_KEY` → `ANTHROPIC_API_KEY` (값은 그대로). `.env.example`에 `ANTHROPIC_API_KEY`·`AI_MODEL` 견본
  - 패키지: `@anthropic-ai/sdk` 1.8.0 (`npm audit` 0건)
  - `ai.ts` 다시 작성: `callClaude()` 공통 + `askAi`·`writeMarketSummary`(함수 모양 그대로 → 화면·DB 변경 없음). 모델 `claude-opus-5-5`(Claude 기본 추천, `AI_MODEL`로 변경 가능, 100만 토큰당 입력 $4 / 출력 $20), effort low, fallbacks "default", 거절 시 안내 글, 키 없으면 테스트 답변
  - SYSTEM_PROMPT 에 "3~8문장, 마크다운 기호 쓰지 말 것"(화면이 글자를 그대로 보여 줌) 추가
  - 시장요약: 비트코인·이더리움·상승/하락 상위 5개 통계를 넘기고 3~4문장 요약 요청
  - `aiRoutes.ts`: AI 실패 시 질문 삭제(`store/conversations.ts` `deleteMessage` 추가), 새 대화면 대화도 삭제, 502 "AI 답변을 받지 못했어요… (질문 횟수는 차감되지 않았어요)"
- **확인** (테스트 계정, 사용자 허락 범위): typecheck 통과. 실제 질문 2개 → Claude 답변 정상(약 10초, 시세 숫자 정확, 투자 권유 없음, 마크다운 없음). 첫 질문은 테스트 도구(Windows curl)가 한글을 다른 인코딩으로 보내 깨져 저장됐음 → UTF-8 로 다시 보내니 정상 (브라우저는 항상 UTF-8 이라 앱 문제 아님). 일부러 없는 모델 이름으로 실패시켜 502·대화 남지 않음·횟수 그대로 확인 후 설정 복원. 테스트 대화 2개 삭제, 테스트 계정 오늘 질문 횟수 2 남음
- **참고**: 오늘(2026-11-13) 시장요약은 이미 테스트 문장으로 DB 에 저장돼 있어 내일부터 Claude 가 작성. 바로 바꾸려면 HeidiSQL(goin DB)에서 `DELETE FROM goin_market_summaries WHERE summary_date = '2026-11-13';` 후 메인 새로고침 (사용자 결정)
- **다음에 할 일**: 사용자 브라우저에서 AI 상담 확인. 비용·속도 조정이 필요하면 effort(`ai.ts`)·모델(`AI_MODEL`) 조정
- **모델 변경 (사용자 "비용이 걱정된다, 조금 더 저렴한 모델로")**: 기본 모델 `claude-opus-5-5` → **`claude-sonnet-5-5`**(100만 토큰당 입력 $2 / 출력 $10, Opus 5.5 의 절반). effort low·fallbacks "default" 그대로 (Sonnet 5.5 는 "default" 형식 권장). 더 아끼려면 `.env`에 `AI_MODEL=claude-haiku-5-5`(입력 $0.10 / 출력 $0.50). `.env.example` 안내도 갱신
  - 확인: typecheck 통과, 같은 질문(거래대금 vs 거래량) 정상 답변·약 6초. 테스트 대화 삭제(테스트 계정 오늘 횟수 3)

### 작은 정리 (2026-11-13)
- **사용자 결정**: 비밀번호 변경 기능은 **없어도 됨**(만들지 않음), 테스트 계정 `dbtest@goin.dev` / `12345678` **그대로 유지**, 색 변수는 **하나로 합치기**
- **한 일**: `--color-text-muted`(보조 글자와 같은 값)를 `--color-text-secondary`로 합침 — `Amount.css`·`TopMovers.css`(2곳)·`Coin.css`·`CoinDetail.css` 교체, `tokens.css` 밝게·어둡게에서 삭제. 값이 같아 화면 변화 없음
- **확인**: build·lint 통과, `src`에 `--color-text-muted` 사용 0건 (설명 주석만)
- 참고: `design/export/*.html`(예전 캡처 HTML)에는 옛 변수 이름이 남아 있지만 그 시점 화면을 그대로 떠 둔 기록이라 그대로 둠

### 배포 준비 — KANU 방식 (2026-11-16)
- **사용자 결정**: "저번 KANU 올리는 방식이랑 동일하게" (나안: 화면은 웹 서버 폴더 + `proxy.php`, 서버는 NAS)
- **KANU 조사** (읽기만): `KANU-COOP/KANU/public/proxy.php`·`.htaccess`(`/KANU/` 폴더, `api|uploads` → proxy.php → NAS :3000), `vite build --base=/KANU/`, `BrowserRouter basename={import.meta.env.BASE_URL}`, `fetch(import.meta.env.BASE_URL + "api/...")`
- **한 일**
  - `package.json` build = `tsc -b && vite build --base=/goin/`
  - `utils/api.ts`에 `apiUrl()` 추가, `api()`가 자동으로 사용. 직접 `fetch("/api…")`하던 5개 파일 7곳(`AuthProvider`·`FavoritesProvider`·`useCoins`·`useCoinDetail`·`useMinTradePrice`)을 `apiUrl()`로 → 직접 `/api` fetch 0건
  - `main.tsx` `BrowserRouter basename`
  - `public/.htaccess`(RewriteBase /goin/, api/ → proxy.php, SPA 새로고침) + `public/proxy.php`(KANU 것에서 업로드 처리 제거, 타임아웃 90초 — AI 답변용, `$TARGET = 'http://zoomedia.synology.me:4000'`)
  - `docs/DEPLOY_서버에 올리는 순서.md` 작성: 구조 그림, 화면 올리기(숨김 파일 .htaccess 주의), NAS 서버(Node 22.18+, node_modules 빼고 복사, `.env`, `npm install --omit=dev`, `npm start`, 계속 켜 두기, 포트 4000 열기), 확인 표, 문제 해결, 폴더 이름 바꾸는 법
  - 서버 코드는 바꾸지 않음 (쿠키 경로 "/"·도메인 미지정·secure 꺼짐 → KANU 처럼 proxy 를 거쳐도 로그인 유지)
- **확인**: build·lint 통과. `dist/`에 `.htaccess`·`proxy.php`·`index.html`·`assets`(경로 /goin/assets/…) 확인. **배포 흉내 테스트**: `dist`를 /goin/ 으로 띄우고 /goin/api 를 로컬 서버로 전달(임시 vite preview 설정, PHP 대신) → /goin/, /goin/coin/KRW-BTC(하위 주소), /goin/login 모두 index.html, /goin/api/health·coins·auth/me 정상, 실제 브라우저로 상세 화면·차트(나중에 불러오는 파일 포함)·상단 바 링크(/goin/coin …) 정상. 개발(`npm run dev`)은 기준 "/" 라 그대로
- **다음에 할 일 (사용자)**: NAS 에서 `node -v` 확인(22.18 이상), 포트 4000 열기, `docs/DEPLOY_서버에 올리는 순서.md` 순서대로 올리기. `proxy.php`의 NAS 주소·포트가 다르면 알려 주기

## 알려진 문제 / TODO

- ✅ (해결) `layouts` 폴더 import 경로 대소문자 불일치 → `./layouts/RootLayout`으로 수정 완료.
  앞으로도 import 경로와 폴더명 대소문자를 정확히 맞출 것 (Linux 배포 환경은 대소문자 구분).
- ✅ (해결) 헤더 메뉴의 코인 링크는 `/coin`으로 연결됨.
- ✅ (해결) `src/Contents/` → `src/contexts/` 이름 변경 완료.
- ✅ (해결) `Aichat` ↔ `AiChat` 이름 불일치 → `AiChat`으로 통일.
- AI 타입도 두 곳: `src/types/ai.ts` ↔ `server/src/store/conversations.ts` / 질문 1000자·제목 50자 제한이 `ChatPanel.tsx`(maxLength)와 `aiRoutes.ts` 두 곳
- 프론트 `src/types/coin.ts`와 서버 `server/src/upbit.ts`에 같은 타입이 두 번 정의됨 → 한쪽을 바꾸면 다른 쪽도 맞출 것. (로그인 `User` 타입도 `contexts/authContext.ts` ↔ `server/src/store/users.ts`의 `PublicUser`)
- 입력 검사 규칙(아이디 이메일 형식, 닉네임 2~20자, 비밀번호 8자+)이 `Login.tsx`와 `server/src/auth.ts` 두 곳에 있음 → 바꿀 때 둘 다 수정.
- ✅ (해결) 세션 서버 메모리 저장 → `goin_sessions` 표에 저장.
- DB 계정이 모든 DB 전체 권한(`ALL PRIVILEGES ON *.*`) → 배포 전 goin DB만 쓸 수 있는 제한 계정으로 바꾸는 것 권장.
- `SESSION_SECRET` 미설정 시 개발용 임시 값 사용 + 경고 출력 → 배포 전 반드시 `server/.env`에 설정.
- ✅ (결정) 배포 시 프론트·서버 연결 = KANU 와 같은 `proxy.php` + `.htaccess` 방식 (2026-11-16, `docs/DEPLOY_서버에 올리는 순서.md`). 남은 것: NAS 의 Node 버전(22.18 이상 필요) 확인, 포트 4000 열기, 서버 계속 켜 두는 방법

### 설명서 폴더 정리 (2026-11-16)
- **사용자 요청**: "서버나 작동 방식에 필요 없는 설명서는 하나의 폴더로"
- **한 일**: `docs/` 폴더 생성 → `SETUP.md`·`DEPLOY.md`(루트), `database/README.md` → `docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md`, `design/README.md` → `docs/DESIGN_디자인 단계 안내.md`, `design/REDESIGN_FEEDBACK.md`·`REDESIGN_TOKENS.md` → `docs/` (git 기록 유지되게 `git mv`)
  - 문서·SQL 주석·`server/src/db.ts` 주석 안의 옛 경로를 모두 새 경로로 교체, 폴더 구조 갱신
  - `CLAUDE.md`는 Claude 가 자동으로 읽는 파일이라 루트에 그대로. 루트 `README.md`(Vite 기본 영어 안내)는 프로젝트 소개 + 설명서 목록으로 교체
  - 코드 동작 변화 없음 (바뀐 코드는 주석뿐)

### 설명서 이름 변경 (2026-11-16, 사용자)
- 사용자가 설명서를 `공부용goin` 폴더로 옮겨 이름을 `영어이름_내용.md`로 바꿈 → AI 가 나머지 5개도 같은 형식으로 변경, 문서끼리 가리키는 이름 수정
- 사용자가 그 복사본을 프로젝트 `docs/`에 다시 넣음 → `CLAUDE.md`·`README.md`·SQL 주석·`db.ts` 주석의 경로를 새 이름으로 교체 (공부용 폴더와 `docs/`는 따로 관리 — 한쪽을 고치면 다른 쪽은 그대로)
