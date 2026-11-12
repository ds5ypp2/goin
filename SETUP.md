# goin — 다른 컴퓨터에 설치·실행하는 방법

> 이 문서는 **새 컴퓨터에서 goin을 처음 실행할 때** 따라 하는 순서입니다.
> 프로젝트 전체 설명은 `CLAUDE.md`를 보세요.

## 0. 먼저 알아 둘 것: 데이터는 어디에 있나?

```
[이 컴퓨터]                                   [NAS의 DB 서버 (인터넷 너머)]
 브라우저 ─▶ 프론트(5173) ─▶ 우리 서버(4000) ──DB 접속──▶  MariaDB  ─ goin DB
                                  │                         (회원·선호 코인·설정·로그인 상태)
                                  └─▶ 업비트 API (시세)
```

- **DB는 이 컴퓨터가 아니라 NAS의 DB 서버에 있습니다.** 그래서 어느 컴퓨터에서 실행해도 같은 회원·선호 코인 데이터를 봅니다.
- 컴퓨터마다 설치하는 것은 **프로그램(코드 + 패키지)** 뿐이고, DB는 새로 만들 필요가 없습니다 (표도 이미 있음).
  - 단, 새 SQL 파일(`database/schema/00N_...sql`)이 추가되면 그 파일은 **한 번만** HeidiSQL에서 실행 (어느 컴퓨터에서 하든 같은 DB라 한 번이면 됨)
- 이 컴퓨터와 DB를 이어 주는 것이 `server/.env` 파일(접속 주소·계정·비밀번호)입니다.
  - 이 파일은 **git에 올라가지 않습니다** (비밀번호가 있어서). 그래서 새 컴퓨터에는 **직접 옮겨야** 합니다 (아래 3번).

## 1. 준비물 설치 (컴퓨터당 한 번)

1. **Node.js 24 이상** — https://nodejs.org 에서 설치
   - 설치 후 터미널에서 `node -v` → `v24.x.x` 이상이면 OK
   - 24 미만이면 서버가 실행되지 않습니다 (서버가 `.ts` 파일을 Node로 직접 실행하기 때문)
2. **Git** — https://git-scm.com
3. (선택) **VS Code**, **HeidiSQL**(DB 표를 직접 볼 때)

## 2. 코드 받기

```bash
git clone <저장소 주소> goin
cd goin
```

> 저장소에 올리지 않고 USB 등으로 폴더째 옮겨도 됩니다. 이때 `node_modules` 폴더는 빼고 옮기세요 (용량이 크고, 4번에서 다시 설치함).

## 3. 서버 접속 정보 파일(`server/.env`) 만들기 ⚠️ 가장 중요

**방법 A — 기존 컴퓨터의 `.env`를 그대로 복사 (추천)**
- 기존 컴퓨터의 `goin/server/.env` 파일을 새 컴퓨터의 같은 위치(`goin/server/.env`)에 넣습니다.
- 옮길 때는 **USB나 본인만 보는 곳**을 쓰세요. 단체 메신저·git·공개 게시판에 올리면 DB 비밀번호가 노출됩니다.

**방법 B — 견본을 보고 새로 작성**
1. `server/.env.example`을 복사해서 같은 폴더에 `.env`라는 이름으로 저장
2. 값 채우기

   | 이름 | 넣을 값 |
   |---|---|
   | `PORT` | `4000` |
   | `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` | NAS DB 서버 접속 정보 (기존 컴퓨터의 `.env`, 또는 HeidiSQL 접속 설정과 같은 값) |
   | `DB_NAME` | `goin` |
   | `SESSION_SECRET` | **기존 컴퓨터와 같은 값** 권장 (다르면 기존 로그인 상태가 풀릴 뿐 데이터는 안전) |

> 파일 이름은 정확히 `.env` (앞에 점, 확장자 없음). 윈도우 메모장으로 저장하면 `.env.txt`가 되는 경우가 있으니 주의.

## 4. 패키지 설치 (폴더 2곳에서 각각)

```bash
# goin 폴더에서 (프론트)
npm install

# server 폴더에서 (백엔드)
cd server
npm install
```

## 5. 실행 — 터미널 2개

| 터미널 | 위치 | 명령 | 성공 표시 |
|---|---|---|---|
| 1 (백엔드) | `goin/server` | `npm run dev` | `goin server: http://localhost:4000` + **`DB 연결 성공 (goin)`** |
| 2 (프론트) | `goin` | `npm run dev` | `Local: http://localhost:5173/` |

브라우저에서 **http://localhost:5173** 접속.

- 테스트 계정: 아이디 `dbtest@goin.dev` / 비밀번호 `12345678` (개발용, 삭제 전까지 사용 가능)
- 끌 때는 각 터미널에서 `Ctrl + C`

## 6. 잘 안 될 때

| 증상 | 원인·해결 |
|---|---|
| 서버 실행 시 `server/.env 에 DB_HOST 가 없습니다` 오류 | `server/.env`가 없거나 이름이 틀림(`.env.txt` 등) → 3번 다시 |
| `DB 연결 실패` + `ETIMEDOUT` / `ECONNREFUSED` | 이 컴퓨터(네트워크)에서 NAS DB 포트에 접속 불가 → 학교·회사 방화벽일 수 있음. 같은 컴퓨터에서 HeidiSQL 접속이 되는지 먼저 확인 |
| `DB 연결 실패` + `Access denied` | `.env`의 계정·비밀번호 오타 |
| `[경고] SESSION_SECRET 이 없어…` | `.env`에 `SESSION_SECRET` 추가 (개발은 되지만 배포 전엔 필수) |
| 화면은 뜨는데 코인 목록이 안 나옴 | 서버(터미널 1)가 꺼져 있음 → 터미널 2개 모두 실행 중인지 확인 |
| `node:` 관련 이상한 오류, `.ts` 실행 불가 | Node 버전이 24 미만 → 1번 다시 |
| `npm install` 후 취약점 경고 | `server/package.json`의 `overrides`가 처리함. 그래도 나오면 `node_modules`·`package-lock.json` 지우고 다시 `npm install` |

## 7. 주의

- `server/.env`는 **절대 git에 올리지 않기** (`.gitignore`에 등록돼 있음)
- 이 DB 계정은 NAS의 **모든 DB**(`mysite`·`furever` 포함)를 바꿀 수 있는 권한이 있음 → HeidiSQL로 작업할 때는 왼쪽에서 **`goin`이 선택됐는지** 항상 확인
- DB 표를 새로 만들 일이 생기면 `database/README.md`의 순서를 따름 (지금은 이미 다 만들어져 있어 할 필요 없음)
