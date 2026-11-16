# goin 디자인 넘기기 메모 (Figma 연동용)

> **누가 읽나**: 디자인 단계를 이어받는 AI·디자이너. 이 파일만 읽어도 "어떤 화면이 있고, 무엇을 디자인해야 하며, 디자인 결과를 코드 어디에 반영하는지" 알 수 있게 정리함.
> 프로젝트 전체 설명은 루트의 `CLAUDE.md`, 설치·실행은 `SETUP_개발용으로 실행하는 방법.md`.
> 작성: 2026-11-12 (기능 완성 직후, 디자인 단계 시작 전 점검과 함께 작성)

---

## 0. ⚠️ 시작 전 반드시 할 일 (작업 규칙 5번)

디자인 넘기기의 **구체적인 진행 방법은 사용자에게 먼저 다시 물어보기로 약속돼 있음.** 아래 "6. 미정 사항"을 사용자에게 번호로 물어본 뒤 진행할 것.

- 사용자는 한국어로 대화하며 React를 배우는 중 → **한국어로, 번호 매긴 항목**으로 답변
- **git 커밋은 사용자가 요청할 때만** (묻지도 않음)
- 단계가 끝나면 `CLAUDE.md`의 작업 기록·폴더 구조를 갱신

---

## 1. 전체 흐름 (사용자 확정, 설계 결정 9번)

```
① 각 페이지 화면을 HTML + CSS 로 추출 (a안)
② Figma 에 연동해서 업로드
③ Figma 에서 UI 디자인 가이드 보드 작성 (색·글자 크기·모서리·버튼·카드 등)
④ 가이드에 맞춰 코드 수정
     - 값(색·글꼴·크기)  → src/styles/tokens.css 만 수정 (CSS 변수)
     - MUI 부분 모양      → src/styles/muiTheme.ts (값은 tokens.css 변수를 var() 로 참조)
     - 배치·여백·모양     → 필요하면 각 컴포넌트 CSS
⑤ 디자인 단계 메모(아래 5번)에 있는 화면 문제 함께 수정
```

현재 상태: **기능은 모두 완성**(AI 상담은 2026-11-13 Claude API 연결 완료). 화면 모양은 "임시 기본 디자인"(흰 바탕, 회색 선, 검정 주요 버튼).

---

## 2. 코드 쪽 디자인 규칙 (디자인 반영 시 꼭 지킬 것)

1. **CSS 가 기본**: 컴포넌트마다 `이름.css`. 전체 공통은 `src/App.css`
2. **색·글꼴·글자 크기·모서리·페이지 폭은 `src/styles/tokens.css`의 CSS 변수만 사용** (`var(--color-rise)`)
   - 컴포넌트 CSS 에 색 코드(`#fff`, `rgb()`) 직접 쓰기 금지 → 2026-11-12 점검: **0건**
   - 글자 크기도 변수(`--font-size-*`)로 통일 → 2026-11-12 점검 때 px 60곳을 변수로 바꿈 (값은 그대로)
   - 새 값이 필요하면 tokens.css 에 변수를 **추가**하고 그 변수를 사용
3. **MUI 는 꼭 필요한 곳만** (아이콘·Tooltip·Tabs). MUI 모양은 `muiTheme.ts`에서만 조정
   - MUI 를 쓴 컴포넌트는 CSS 파일 맨 위 주석에 "MUI로 처리하는 부분", tsx import 줄에 `// MUI`
4. 시세 색 의미는 바꾸지 말 것: **상승 = 빨강(`--color-rise`), 하락 = 파랑(`--color-fall`)** (국내 거래소 관례). 업비트 값 `RISE`/`FALL`/`EVEN`이 그대로 CSS 클래스명
5. 전원 아이콘 색 의미: 로그아웃 상태 = 초록(누르면 로그인), 로그인 상태 = 빨강(누르면 로그아웃)
6. 금액 표기 규칙(`src/utils/format.ts`): 큰 금액은 영어 축약(K/M/B/T), 각 가격 옆 "KRW"는 생략(`SHOW_PRICE_UNIT=false`) 대신 `UnitGuide` 한 줄로 설명. 디자인에서 단위 표시 방식을 바꾸려면 이 파일 한 곳에서
7. 투자 책임 고지·시세 출처는 **푸터(`Footer.tsx`) 한 곳**에만. AI 상담 화면의 경고 상자는 별도로 항상 표시(사용자 결정)

---

## 3. 화면 목록 — 추출·디자인할 대상

실행: 터미널 2개 (`goin`에서 `npm run dev`, `goin/server`에서 `npm run dev`) → http://localhost:5173
테스트 계정: `dbtest@goin.dev` / `12345678` (선호 코인 여러 개, AI 대화 몇 개 있음)

| # | 화면 | 주소 | 파일 | 꼭 담을 상태 |
|---|---|---|---|---|
| 1 | 공통 상단 바 | 모든 화면 (404 제외) | `components/Header.tsx` | 로그아웃(초록 전원) / 로그인(닉네임님 + 빨강 전원), 현재 메뉴 강조, Tooltip, **화면 모드 달/해 버튼** |
| 2 | 공통 하단 바 | 모든 화면 (404 제외) | `components/Footer.tsx` | 고지·출처 |
| 3 | 메인 | `/` | `pages/Home.tsx` | **로그아웃**: 상·하위 3개 "자세히"(`TopMovers compact=false`) / **로그인**: "간단히" + 선호 코인 + AI 시장요약. 최소 거래대금 선택 상자, 조건에 맞는 코인 없음 안내 |
| 3-1 | 메인 › 선호 코인 | `/` (로그인) | `components/FavoriteCoins.tsx` | 0개(안내) / 1~6개 / **7개 이상**(6개 + "전체 n개 보기 →") |
| 3-2 | 메인 › AI 시장요약 | `/` (로그인) | `components/MarketSummary.tsx` | 불러오는 중 / 요약 글 / 오류 |
| 4 | 코인 목록 | `/coin`, `/coin?fav=1` | `pages/Coin.tsx` | 검색, 헤더 클릭 정렬(▲▼), ☆/★ 열, "★ 선호만 보기 (n)"(로그인 시), 검색 결과 없음, 불러오는 중, 오류 |
| 5 | 코인 상세 | `/coin/KRW-BTC` | `pages/CoinDetail.tsx` | 현재가(가장 큰 숫자)·등락·거래대금·고저·52주(설명 포함), ☆ 버튼, [AI상담] 버튼, 없는 코인(`/coin/KRW-NOPE`) |
| 6 | 로그인 / 회원가입 | `/login`, `/login?tab=signup` | `pages/Login.tsx` | MUI Tabs, 입력 오류 문구, 가입 완료 안내, 전송 중 버튼 비활성 |
| 7 | AI 상담 | `/ai`, `/ai?market=KRW-BTC`, `/ai/:id` | `pages/AiChat.tsx` + `components/ChatPanel.tsx` | 아래 7-1~7-5 |
| 7-1 | › 새 일반 대화 | `/ai` | | 빈 대화 안내 문구, 입력창 |
| 7-2 | › 새 코인 대화 | `/ai?market=KRW-BTC` | | 기존 대화가 있으면 **"새 대화로 시작 / 이어가기" 선택 화면**, 없으면 입력창에 "비트코인에 대하여 " |
| 7-3 | › 저장된 대화 | `/ai/:id` | | 질문(오른쪽 검정)·답변(왼쪽 회색) 말풍선, "답변을 작성하고 있어요…", 제목 변경 입력, 삭제 |
| 7-4 | › 하루 횟수 초과 | | | "오늘 질문 20 / 20"(빨강) + 입력창 잠김 + 안내 |
| 7-5 | › 경고 상자 | 모든 AI 화면 | | "기록이 오래되거나 많은 경우 지워질 수 있어요" + 투자 권유 아님 |
| 8 | 404 | 아무 주소 (`/abc`) | `pages/NotFound.tsx` | **상단 바·푸터 없음**(사용자 결정), 문장 한 줄 + 메인으로 |

- **모든 화면을 밝은 화면 + 어두운 화면(다크 모드) 두 가지로** 추출 (상단 바 달/해 아이콘으로 전환, 2026-11-12 추가)
- 로그인이 필요한 화면(AI 상담)에 비로그인으로 가면 `/login`으로 이동했다가 로그인 후 원래 주소로 돌아옴
- **반응형 기준(현재)**: 720px(AI 상담: 목록이 위로), 640px(상·하위 카드·선호 코인 1열), 480px(상세), 420px(상·하위 카드). 디자인에서 화면 폭 기준(모바일/태블릿/PC)을 정해 주면 통일할 것

---

## 4. 디자인 토큰 현황 (`src/styles/tokens.css`) — 가이드 보드와 1:1로 맞출 이름

가이드 보드를 만들 때 **아래 변수 이름 단위로** 값을 정해 주면 코드 반영이 가장 쉬움.

| 묶음 | 변수 | 지금 값 / 쓰임 |
|---|---|---|
| 글꼴 | `--font-family` | system-ui, Malgun Gothic 등 시스템 글꼴 |
| 글자 크기 | `--font-size-2xs` ~ `--font-size-display` (13단계) | 10·11·12·13·14·15·16·17·18·20·22·26·36px. **단계가 많음 → 가이드에서 6~8단계로 줄이는 것 권장** (예: 15→14, 17→18 합치기) |
| 글자 색 | `--color-text` / `-secondary` / `-muted` / `-inverse` | 진한 / 보조 / 흐림 / 어두운 배경 위 (`-inverse`는 현재 미사용) |
| 배경 | `--color-bg` / `-bg-subtle` / `-bg-hover` / `--color-selected-bg` | 흰색 / 표 줄 hover / 아이콘 hover / 선택된 대화 |
| 선 | `--color-border` / `-light` / `-input` | 구분선 / 표 줄 사이 / 입력창·버튼 테두리 |
| 시세 | `--color-rise` / `--color-fall` | 빨강 / 파랑 (의미 유지) |
| 상태 | `--color-error`, `--color-login`, `--color-logout`, `--color-favorite` | 오류 / 전원 초록 / 전원 빨강 / ★ 노랑 |
| 경고 상자 | `--color-warning-bg` / `-border` / `-text` | AI 상담 경고 |
| 주요 버튼 | `--color-primary` / `-hover` / `--color-on-primary` | 검정 버튼 + 흰 글자 |
| AI 말풍선 | `--color-chat-user-bg/-text`, `--color-chat-ai-bg/-text` | 내 질문 검정 / AI 답변 회색 |
| 모양 | `--radius` | 6px (버튼·입력창·카드) |
| 크기 | `--header-height`, `--page-width`(960), `--page-width-narrow`(720), `--page-padding` | 상단 바 높이, 페이지 최대 폭, 페이지 안쪽 여백 |
| MUI | `--mui-tooltip-*`, `--mui-tab-active/-inactive`, `--mui-dialog-bg/-backdrop/-width` | `muiTheme.ts`가 사용 |

### 다크 모드 색 (`:root[data-theme="dark"]`)
- 위 표의 **모든 색 변수가 다크 값으로 한 번 더 정의**돼 있음 (글자 크기·모서리·폭은 공통). 가이드 보드에 **밝은 값 / 어두운 값 두 열**로 정해 주면 그대로 반영
- 다크에서 주요 버튼·내 질문 말풍선은 "밝은 바탕 + 어두운 글자"로 뒤집힘. 시세 색은 밝은 빨강·파랑(의미 유지)

### 아직 변수가 아닌 것 (디자인 반영 때 컴포넌트 CSS 를 직접 고쳐야 하는 부분)
- **여백**(padding·margin·gap): 컴포넌트 CSS 에 px 로 약 100곳. 가이드에서 간격 단계(예: 4·8·12·16·24·32)를 정하면 `--space-*` 변수로 바꾸는 작업을 함께 하는 것 권장
- **말풍선 모서리** `12px` (`ChatPanel.css`), 원형 버튼 `50%`(`Header.css`)
- **글자 굵기** 400 / 600 / 700, **줄 간격**(line-height) 1.6·1.7
- **반응형 기준** px (위 3번)

### MUI 로 처리하는 부분 (전체)
| 위치 | MUI 요소 | 모양 조정 위치 |
|---|---|---|
| `Header.tsx` | `PowerSettingsNewIcon`(전원 아이콘), `DarkModeOutlined`·`LightModeOutlined`(화면 모드 달/해 아이콘), `Tooltip`(마우스 오버 설명) | 아이콘 색 = 부모 CSS `color` (`Header.css`), Tooltip = `muiTheme.ts` |
| `Login.tsx` | `Tabs`, `Tab` (로그인/회원가입) | `muiTheme.ts` |
| `Coin.tsx`, `CoinDetail.tsx` | `Tooltip` (☆/★ 버튼 설명, 2026-11-12 추가) | `muiTheme.ts` |
| `ConfirmDialog.tsx` (AI 대화 삭제에서 사용) | `Dialog` + 뒤 배경 `Backdrop` (브라우저 confirm() 대체, 2026-11-12 추가) | 창 바깥 = `muiTheme.ts`(`--mui-dialog-*`), 창 안 글자·버튼 = `ConfirmDialog.css` |
| `Sparkline.tsx` (메인 상·하위 각 줄 아래, 2026-11-13 추가) | `@mui/x-charts` 의 `SparkLineChart` + 말풍선 `ChartsTooltip` | 선 색 = props(`--color-rise/-fall`), 선 굵기·면 진하기 = sx(`--sparkline-*`), 말풍선 = `muiTheme.ts`(`MuiChartsTooltip`) |
| `CoinChartView.tsx` (코인 상세 큰 차트) | `@mui/x-charts` 의 `LineChart` + 말풍선 | 선 색 = props, 축·보조선 = sx(tokens.css 변수), 말풍선 = `muiTheme.ts` |
| `NotifyProvider.tsx` (화면 아래 알림) | `Snackbar`, `IconButton`, 아이콘(ErrorOutlineRounded·CheckCircleOutlineRounded·Close) | 상자 = `muiTheme.ts`(`MuiSnackbarContent`), 아이콘 색 = `NotifyProvider.css` |
| `HeaderSearch.tsx` (상단 바 코인 검색) | `Autocomplete` (후보 목록만, 입력창은 CSS) | 후보 목록 = `muiTheme.ts`(`MuiAutocomplete`), 입력창 = `HeaderSearch.css` |
| `Coin.tsx` (코인 목록 아래) | `Pagination` | 번호 버튼 = `muiTheme.ts`(`MuiPaginationItem`), 배치 = `Coin.css` |
| `main.tsx` | `ThemeProvider` | — |

---

## 5. 📝 디자인 단계에서 고칠 것 (사용자 메모 — 지금 코드는 일부러 안 고침)

1. ✅ (2026-11-12 반영: 제목 자리를 "무엇이든 물어보세요"/"○○에 대해 물어보세요"로) **AI 상담: "＋ 새 대화" 버튼과 제목 "새 대화"가 헷갈림** (2026-11-12 사용자 지적, "디자인 HTML 로 수정")
   - 왼쪽 버튼 `.ai-new-btn`(`pages/AiChat.tsx`) / 오른쪽 제목 `.chat-title`(`components/ChatPanel.tsx`: 새 대화일 때 "새 대화" 또는 "○○ 새 대화")
   - 예시 방향: 새 대화일 때 제목 자리를 안내 문구로 바꾸거나, 버튼 이름을 "대화 시작하기"로 바꾸는 등 — 디자인에서 결정
2. ✅ **메인 선호 코인 6개 기준** → 제목 옆 [최근 추가 순 | 등락률 순] 전환 버튼, 그 순서의 앞 6개 (2026-11-13 사용자 결정, 반영 완료). 개수는 `FavoriteCoins.tsx`의 `HOME_LIMIT`
3. ✅ **스파크라인(작은 시세 그래프)** → 메인 상·하위 6개(자세히·간단히) 각 줄 아래에 최근 24시간 그래프 (2026-11-13, MUI `SparkLineChart`, `Sparkline.tsx`)
4. ✅ (8단계 + 404 예외로 반영) **글자 크기 13단계 정리** (위 4번 표)
5. ✅ (960 / 640px 두 개로 반영) **반응형 기준 통일** (위 3번). 특히 **상단 바·코인 목록 표는 좁은 화면 처리가 아직 없음**(표 열이 많아 모바일에서 넘침 가능)
6. **MUI 를 더 쓸지 — 디자인에서 결정** (2026-11-12 사용자 결정: 기능용 Dialog·Tooltip 은 적용 완료, 모양용은 디자인 후)
   - 글자 기호 → MUI 아이콘: ☆/★(별), ▲▼(정렬·등락), 대화창 보내기·삭제·제목 변경, 코인 검색 돋보기
   - "불러오는 중…" 글자 → `Skeleton`(회색 상자 로딩) — 6곳: TopMovers, FavoriteCoins, MarketSummary, Coin, CoinDetail, AiChat/ChatPanel
   - "답변을 작성하고 있어요…" → `CircularProgress`
   - 모바일 AI 대화 목록 → `Drawer`(옆에서 열리는 서랍)
   - 쓰지 않기로 한 것: 최소 거래대금 `Select`(기본 select 유지), 버튼·카드·표(CSS 유지)
   - ✅ (2026-11-13 적용) `alert()` → `Snackbar` — 처음엔 사용자가 보류("괜찮을 것 같아")했던 항목: 선호 저장 실패(`FavoritesProvider.tsx`), 제목 변경·삭제 실패(`ChatPanel.tsx`) 3곳은 브라우저 기본 알림 유지
7. **로고·파비콘 (디자인 마무리 후 작업, 사용자 결정)**: 상단 바 로고는 지금 글자 "goin"(`Header.tsx` `.header-logo`). Vite 기본 아이콘 파일은 삭제함 → 새 아이콘을 `public/`에 넣고 `index.html`의 주석 처리된 `<link rel="icon">`을 풀 것
8. **브라우저 탭 제목**: 모든 페이지가 "goin" 하나 (`index.html`) → 페이지별 제목(예: "비트코인 - goin")을 넣을지
9. ✅ (App.css `:focus-visible` 청록 테두리로 통일) **키보드 포커스 표시**: 로그인 입력창만 포커스 테두리 스타일이 있고 나머지(버튼·링크)는 브라우저 기본 → 가이드에서 포커스 모양(`:focus-visible`)을 정하면 통일

---

## 6. 디자인 넘기기 결정 (2026-11-12 사용자 답변)

| 질문 | 결정 |
|---|---|
| 추출 방법 | ~~가) Figma 플러그인~~ → **변경(커넥터 연결 후): AI 가 실행 중인 화면을 캡처해 `html_to_figma`로 직접 업로드** (아래 6-1) |
| Figma 연동 | **Figma 커넥터 인증하는 방식** (사용자가 claude.ai 커넥터 설정에서 인증 예정 → 인증 후 가능한 작업 확인) |
| 가이드 보드 작성자 | **b) AI 가 초안 값 제안 → 사용자가 수정·확정** (Figma 로 가져온 화면을 보고 tokens.css 변수 이름 단위로 밝은/어두운 값 제안) |
| 범위 | **전체 화면 + 전체 상태 + 모바일 폭 전부** (+ 다크 모드) |
| 반영 범위 | **글자 크기 단계 축소 + 여백 변수화까지 함께** |
| 다크 모드 | **추가함** — 상단 바 MUI 달/해 아이콘으로 전환 (구현 완료) |
| `public/icons.svg`·`favicon.svg` | **둘 다 삭제** (폴더는 `.gitkeep`으로 유지). 탭 아이콘·로고는 **디자인 마무리 후** 새로 작업. `index.html`의 아이콘 `<link>`는 주석 처리해 둠 |

### 6-1. Figma 업로드 결과 (2026-11-12)

- **Figma 파일**: "goin 디자인" (사용자 드래프트) — https://www.figma.com/design/mkPlBFGPCx9Qddw1LVYGR5
  - 페이지 3개 (업로드 순서): ① PC 밝게 20장(1280px) ② PC 어둡게 20장 ③ 모바일 16장(390px, 밝게 8 + 어둡게 8)
  - 프레임 = 3번 표의 화면·상태 (메인 3, 목록 6, 상세 2, 로그인 2, AI 6, 404 1). 모바일은 메인 2·목록·상세·로그인·AI 2·404
  - 레이어는 "그림 레이어"(Figma 컴포넌트·변수 아님). 한글 글꼴은 Figma 가 비슷한 글꼴로 대체
- **만든 방법 (`design/export/`)**
  - `capture.mjs`: 화면 없는 Edge 를 CDP 로 조종 → 각 화면의 DOM + 모든 CSS 규칙을 떠서 HTML 3개로 묶음
    - **회원 데이터 API 는 가짜 응답**(닉네임 "테스트", 선호 8개, 대화 3개, 횟수) → **DB 접근 없음**. 시세(`/api/coins…`)만 실제 서버
    - 불러오는 중 = 응답을 안 줌, 오류 = 502 가짜 응답, 빈 상태 = 거래대금을 낮춘 시세
    - 한 문서에 여러 화면을 담으려고 CSS 를 바꿈: `:root`→`.screen`, 다크 `:root[data-theme="dark"]`→`.screen.theme-dark`, `@media (폭)`→`@container`(화면 상자 폭 기준), `100vh`→화면 높이
  - `shot.mjs`: 묶은 HTML 의 특정 화면을 PNG 로 찍어 확인
  - `goin-desktop-light.html` / `goin-desktop-dark.html` / `goin-mobile.html`: 업로드한 HTML (브라우저로 열어 볼 수 있음)
  - **디자인 반영 후 다시 캡처**해 Figma 에 올리면 전·후 비교 가능 (프론트·서버를 켠 뒤 `node design/export/capture.mjs design/export`)
- **가이드 보드 진행 (사용자 결정 5-b)**: AI 가 토큰 초안 값을 **채팅으로 먼저** 제안 → 사용자 확정 → 확정된 값만 Figma 가이드 보드로 그림 (Figma 호출 횟수 절약)

### (원래 질문 목록 — 기록용)

1. **HTML 추출 방법**
   - (가) 실행 중인 화면(localhost:5173)을 Figma 플러그인(예: html.to.design 같은 "웹페이지 → Figma 변환" 플러그인)으로 바로 가져오기 — 사용자가 Figma 에서 직접 실행
   - (나) 화면별 정적 HTML 파일(CSS 포함, 테스트 데이터 고정)을 `design/export/`에 만들어 업로드 — 시세가 5초마다 바뀌지 않아 비교가 쉬움
   - (다) 화면 캡처 이미지(PNG)만 올리고 Figma 에서 다시 그리기
2. **Figma 연동 방식**: Claude 의 Figma 커넥터를 쓸 경우 **claude.ai 커넥터 설정에서 Figma 인증이 먼저 필요**(2026-11-12 기준 미인증). 인증 후 어떤 작업(읽기/쓰기)이 가능한지 확인하고 진행
3. **가이드 보드를 누가 만드나**: 사용자(또는 디자이너)가 Figma 에서 직접 / AI 가 초안 제안
4. **추출할 화면·상태 범위**: 위 3번 표 전체 vs 주요 화면만, PC 폭만 vs 모바일 폭도
5. 가이드 반영 후 **글자 크기 단계 축소·여백 변수화**까지 할지
6. **다크 모드**(어두운 화면)가 필요한지 — 필요하면 tokens.css 에 어두운 값 묶음을 추가하는 방식 (지금은 밝은 화면만)

---

## 7. 디자인 반영 후 확인 순서 (다음 AI 용 체크리스트)

1. `tokens.css` 값 변경 → 화면 전체 확인 (메인 로그아웃/로그인, 목록, 상세, 로그인, AI 상담, 404)
2. MUI(Tooltip·Tabs)도 바뀌었는지 확인 (`muiTheme.ts`가 변수를 참조하는지)
3. 컴포넌트 CSS 에 색 코드 직접 사용 0건 확인:
   `grep -rnE "#[0-9a-fA-F]{3,8}\b|rgba?\(" src --include=*.css | grep -v tokens.css`
4. 상승 빨강 / 하락 파랑 의미 유지 확인
5. `npm run build` + `npm run lint` (goin 폴더), 서버를 고쳤다면 `npm run typecheck` (server 폴더)
6. `CLAUDE.md` 작업 기록·폴더 구조 갱신, 이 파일의 5번 목록에서 처리한 항목 체크
