# goin — 프로젝트 안내서 (AI·개발자 참고용)

코인 시세를 보여주고, AI 상담을 제공하는 웹 앱입니다.
이 파일은 다음 작업자(AI 포함)가 프로젝트 의도와 현재 상태를 빠르게 파악하도록 정리한 문서입니다.
사용자는 한국어로 대화하며 React/라우팅을 학습하는 중이므로, 설명은 **한국어로, 개념 위주로 친절하게** 해 주세요.

## 기술 스택

- Vite 8 + React 19 + TypeScript 7
- 라우팅: `react-router-dom` v7 (`BrowserRouter` 방식, `main.tsx`에서 감쌈)
- 린트: `oxlint`
- 명령어: `npm run dev` (개발 서버) / `npm run build` (`tsc -b && vite build`) / `npm run lint`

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

## 폴더 구조 (현재)

```
src/
├─ main.tsx              # StrictMode + BrowserRouter로 App 감쌈
├─ App.tsx               # 라우트 정의만 담당
├─ layouts/
│  └─ RootLayout.tsx     # <Header /> + <main><Outlet /></main>
├─ components/
│  ├─ Header.tsx         # 상단 바 (아직 비어 있음)
│  └─ RequireAuth.tsx    # 로그인 검사 "문지기" (현재는 <Outlet />만 반환 = 무조건 통과)
├─ Contents/
│  └─ AuthContext.tsx    # 로그인 상태 공유용 (주석만 있음). 폴더명은 contexts 로 바꾸는 것을 권장
└─ pages/
   ├─ Home.tsx, Coin.tsx, CoinDetail.tsx
   ├─ AiChat.tsx (컴포넌트명은 Aichat), Login.tsx, NotFound.tsx
```

모든 페이지/컴포넌트는 현재 빈 껍데기(`<></>`)입니다. 라우팅 뼈대만 잡힌 단계입니다.

## 라우트 (현재 App.tsx 기준)

| 경로 | 페이지 | 상단 바(레이아웃) | 로그인 필요 |
|---|---|---|---|
| `/` | Home | O | X |
| `/coin` | Coin (목록) | O | X |
| `/ai` | Aichat | O | O (RequireAuth) |
| `/coin/:market` | CoinDetail | **X (사용자 의도: 레이아웃 밖)** | X |
| `/login` | Login | X | X |
| `*` | NotFound | X | X |

- 코인 상세를 레이아웃 밖에 둔 것은 사용자가 정한 설계입니다. 대신 상세 화면에 "← 목록으로" 같은 이동 버튼이 필요합니다.
- `:market`은 업비트 마켓 코드(예: `KRW-BTC`). 상세 페이지에서 `useParams()`로 꺼내 씀.
- 상세를 목록 라우트 **안에 중첩하지 말 것** (중첩하면 목록 안에 상세가 끼워져 렌더링됨).

## 핵심 개념 (사용자에게 설명한 내용)

- **레이아웃 라우트**: `path` 없는 `<Route element={<RootLayout />}>`로 자식 라우트를 감싸면, 자식 페이지가 `RootLayout`의 `<Outlet />` 자리에 들어가 상단 바가 공통으로 보임. 상단 바를 빼고 싶은 페이지는 레이아웃 **밖**에 라우트를 두면 됨 (조건문 불필요).
- **Header vs RootLayout**: `Header`는 상단 바 자체, `RootLayout`은 그 Header를 모든 페이지 위에 배치하는 틀. Header를 그대로 쓰면 됨.
- **Outlet**: 폴더/파일이 아니라 `react-router-dom`이 제공하는 컴포넌트. 자식 라우트를 가진 부모 컴포넌트(`RootLayout`, `RequireAuth`)에서만 사용.
- **RequireAuth**: 로그인 여부를 검사하는 부모 라우트. 완성형은 아래와 같음.
  ```tsx
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
  ```
  `replace`는 뒤로가기 무한 튕김 방지, `state.from`은 로그인 후 원래 페이지로 복귀용.
- **Context**: 여러 컴포넌트가 함께 쓰는 공용 보관함(React 기능). 로그인 정보(`user`, `login`, `logout`)를 `AuthProvider`에 두고 `useAuth()`로 Header·RequireAuth·Home 등에서 바로 꺼내 씀 (props 내려주기 불필요).

## 데이터·백엔드 추천안 (합의된 방향, 아직 미구현)

- **시세**: 업비트 공개 API (키 불필요)
  - 마켓 목록 `GET https://api.upbit.com/v1/market/all`
  - 현재가/등락률/거래량 `GET https://api.upbit.com/v1/ticker?markets=KRW-BTC,...`
  - 상·하위 3개: `signed_change_rate` 기준 정렬 후 앞뒤 3개
  - 실시간은 WebSocket, 초기엔 폴링으로 충분
- **로그인·선호 코인 저장**: Supabase 또는 Firebase
- **AI 상담/시장요약**: 반드시 서버(서버리스 함수 등)를 경유 — 브라우저에서 AI API 직접 호출 시 키 노출.
  "투자 권유 금지"는 서버 측 시스템 프롬프트로 강제하고, 화면에 "투자 판단의 책임은 본인에게 있습니다" 고지. 시장요약은 하루 1회 생성 후 캐시.

## 개발 순서 (추천)

1. ✅ 라우팅 뼈대 + 레이아웃 + 빈 페이지 + 404
2. ⬜ 상단 바(Header) 구현
3. ⬜ 코인 목록 (업비트 연동, 검색·정렬·▲▼)
4. ⬜ 코인 상세
5. ⬜ 메인 (상·하위 3개, 목록 로직 재사용)
6. ⬜ 로그인 + 선호 코인 (AuthContext, RequireAuth 완성)
7. ⬜ AI 상담 + 시장요약 (서버 함수 + 로그인 제한)

## 알려진 문제 / TODO

- `App.tsx`에서 `./Layouts/RootLayout`으로 import하지만 실제 폴더는 `src/layouts/` (소문자).
  Windows에서는 동작하지만 Linux(배포·CI)에서는 **빌드 실패** → import 경로를 `./layouts/RootLayout`으로 고칠 것.
- `src/Contents/` → `src/contexts/`로 이름 변경 권장 (Context 보관 폴더라는 의미).
- 컴포넌트명 `Aichat` ↔ 파일명 `AiChat` 불일치 (기능 문제는 없음, 통일 권장).
- 헤더 메뉴의 코인 링크는 현재 라우트 경로인 `/coin`으로 걸어야 함 (목록·상세 경로를 `/coins`로 통일하는 것도 고려).
