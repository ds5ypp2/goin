# goin — 서버에 올리는 방법 (KANU 와 같은 방식)

> 다른 컴퓨터에서 **개발용으로 실행**하는 방법은 `SETUP_개발용으로 실행하는 방법.md`. 이 문서는 **인터넷에 공개(배포)**하는 방법입니다.
> 작성: 2026-11-16

## 0. 구조 한눈에 보기

```
[브라우저]  https://웹서버주소/goin/coin/KRW-BTC
     │  화면 파일(index.html, assets)은 웹 서버의 /goin/ 폴더에서 받음
     │  /goin/api/... 요청은
     ▼
[웹 서버 /goin/ 폴더]  .htaccess → proxy.php 가 대신 전달
     ▼
[NAS goin 서버 (Express, 포트 4000)]  → 업비트 시세 / MariaDB(goin) / Claude API
```

- 화면(프론트)과 서버(백엔드)를 **따로** 올립니다: 화면 = 웹 서버 `/goin/` 폴더, 서버 = NAS
- 이전 프로젝트 KANU 와 같은 구조 (KANU: `/KANU/` 폴더 + NAS 포트 3000)
- 브라우저는 웹 서버하고만 이야기함 → 다른 사이트로 요청하지 않으니 CORS 문제가 없고, 로그인 쿠키도 그대로 오감

## 1. 화면(프론트) 올리기

1. goin 폴더에서 빌드
   ```bash
   npm run build
   ```
   → `dist/` 폴더가 생김 (`vite build --base=/goin/` = "/goin/ 폴더 아래에서 동작하는 화면"으로 만듦)
2. `dist/` **안의 파일 전부**를 웹 서버의 `/goin/` 폴더에 올림 (KANU 를 올렸던 것과 같은 방법·같은 웹 서버)
   - `index.html`, `assets/` 폴더, **`.htaccess`**, **`proxy.php`**
   - ⚠️ `.htaccess` 는 이름이 점(.)으로 시작하는 **숨김 파일**이라 탐색기·FTP 프로그램에서 안 보일 수 있음 → 숨김 파일 보기를 켜고 꼭 함께 올릴 것
3. `proxy.php` 맨 위의 서버 주소 확인
   ```php
   $TARGET = 'http://zoomedia.synology.me:4000';
   ```
   NAS 주소·포트가 다르면 여기만 고침 (올린 뒤 웹 서버에서 고쳐도 됨)

> 화면만 고쳤을 때(업데이트): 다시 `npm run build` → `dist/` 안의 파일을 다시 올림. `assets/` 안의 예전 파일(이름 끝 글자가 다른 것)은 지워도 됨

## 2. 서버(백엔드) NAS 에 올리기

1. **Node 버전 확인** (NAS 터미널에서 `node -v`)
   - **22.18 이상** 필요 (권장 24) — goin 서버는 `.ts` 파일을 Node 가 바로 실행하는 기능을 씀
   - 낮으면: 패키지 센터의 Node.js 업데이트, 또는 Docker(Container Manager)로 Node 24 이미지 사용
2. `goin/server` 폴더를 NAS 로 복사 — **`node_modules` 폴더는 빼고** (NAS 에서 새로 설치)
3. `server/.env` 를 NAS 의 같은 폴더에 넣음 (USB·File Station 등 본인만 보는 방법으로. git·메신저 금지)
   | 이름 | 값 |
   |---|---|
   | `PORT` | `4000` (`proxy.php` 의 포트와 같게) |
   | `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | 개발 때와 같음 (`DB_NAME=goin`) |
   | `SESSION_SECRET` | 개발 때와 같은 값 또는 새 긴 무작위 값 |
   | `ANTHROPIC_API_KEY` | Claude API 키 |
   | `AI_MODEL` | (선택) 비우면 `claude-sonnet-5-5` — 바꾸는 법은 `SETUP_개발용으로 실행하는 방법.md` 5-1 |
4. NAS 의 server 폴더에서 패키지 설치
   ```bash
   npm install --omit=dev
   ```
   (`--omit=dev` = 타입 검사 도구처럼 실행에 필요 없는 것은 빼고 설치)
5. 실행
   ```bash
   npm start
   ```
   성공 표시: `goin server: http://localhost:4000` + `DB 연결 성공 (goin)`
6. **계속 켜 두기**: 터미널을 닫아도 꺼지지 않게 — KANU 서버를 켜 둔 방법과 같게 (예: 작업 스케줄러 "부팅 시 실행", pm2, Docker)
7. **포트 4000 열기**: 웹 서버가 NAS 의 4000번에 접속할 수 있어야 함 — KANU 의 3000번을 열어 둔 것과 같게 (공유기 포트포워딩 + NAS 방화벽)

> 서버만 고쳤을 때(업데이트): 바뀐 `server/src` 파일만 교체 → 서버 다시 시작. `package.json` 이 바뀌었으면 `npm install --omit=dev` 도 다시

## 3. 올린 뒤 확인

| 확인 | 주소 | 정상 |
|---|---|---|
| 서버 | `http://NAS주소:4000/api/health` | `{"ok":true}` |
| 전달(proxy) | `https://웹서버주소/goin/api/health` | `{"ok":true}` |
| 화면 | `https://웹서버주소/goin/` | 메인 "오늘의 시장" + 시세 |
| 새로고침 | `https://웹서버주소/goin/coin/KRW-BTC` 에서 F5 | 404 없이 상세 화면 |
| 로그인 | 테스트 계정 `dbtest@goin.dev` / `12345678` | 로그인 후 새로고침해도 유지 |
| AI | AI상담에서 질문 1개 | Claude 답변 (테스트 답변이면 `.env` 키 확인) |

## 4. 잘 안 될 때

| 증상 | 원인·해결 |
|---|---|
| 화면이 하얗고 아무것도 안 나옴 | 폴더 이름과 빌드 기준이 다름 → 웹 서버 폴더가 `/goin/` 인지 확인 (아래 5번) |
| 하위 주소에서 새로고침하면 404 | `.htaccess` 를 안 올렸음(숨김 파일) 또는 웹 서버에서 `.htaccess`(mod_rewrite) 사용이 꺼져 있음 |
| "goin 서버에 연결할 수 없습니다" (502) | NAS 서버가 꺼졌거나 포트 4000 이 막힘, 또는 `proxy.php` 의 `$TARGET` 주소·포트가 다름 |
| 시세는 나오는데 로그인·선호·AI 가 500 | NAS 서버의 DB 연결 실패 → 서버 터미널 로그와 `.env` 의 `DB_*` 확인 |
| AI 상담이 "테스트 답변" | NAS 의 `server/.env` 에 `ANTHROPIC_API_KEY` 없음 → 넣고 서버 다시 시작 |
| 서버 시작 시 `.ts` 관련 오류 | NAS 의 Node 가 22.18 미만 → 2-1 |

## 5. 폴더 이름을 `/goin/` 말고 다르게 쓰려면

두 곳을 같이 바꾸고 다시 빌드합니다.
1. `package.json` 의 `build` 스크립트: `vite build --base=/새이름/`
2. `public/.htaccess` 의 `RewriteBase /새이름/`

(개발 중 `npm run dev` 는 항상 `/` 기준이라 영향 없음)

## 6. 주의

- `server/.env` 는 **절대 git·웹 서버 폴더에 올리지 않기** (DB 비밀번호·AI 키). 웹 서버에는 `dist/` 안의 파일만
- 배포 전에 권장: DB 계정을 goin DB 만 쓸 수 있는 계정으로 바꾸기 (지금 계정은 NAS 의 모든 DB 권한)
- 코드에서 서버를 부를 때는 항상 `utils/api.ts` 의 `api()` 또는 `apiUrl()` 을 거칠 것 — `fetch("/api/...")` 를 바로 쓰면 배포 후 `/goin/` 이 빠져 웹 서버 맨 위로 요청이 가서 실패함
