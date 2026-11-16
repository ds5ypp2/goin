# goin

코인 시세(업비트)를 보여 주고, Claude AI 상담을 제공하는 웹 앱입니다.
화면은 React(Vite), 서버는 `server/` 폴더(Express + MariaDB)입니다.

## 설명서 위치 (`docs/` 폴더)

| 문서 | 내용 |
|---|---|
| [docs/SETUP_개발용으로 실행하는 방법.md](<docs/SETUP_개발용으로 실행하는 방법.md>) | 다른 컴퓨터에서 개발용으로 실행하는 순서, AI 키·모델 바꾸기 |
| [docs/DEPLOY_서버에 올리는 순서.md](<docs/DEPLOY_서버에 올리는 순서.md>) | 서버에 올리는 순서 (웹 서버 `/goin/` + NAS) |
| [docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md](<docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md>) | DB 연결 구조, 테이블 설계, HeidiSQL 실행 방법 |
| [docs/DESIGN_디자인 단계 안내.md](<docs/DESIGN_디자인 단계 안내.md>) | 디자인 단계 안내 (화면 목록, 디자인 값, 남은 할 일) |
| [docs/REDESIGN_TOKENS_디자인 값 표.md](<docs/REDESIGN_TOKENS_디자인 값 표.md>) | 디자인 값(토큰) 표 |
| [docs/REDESIGN_FEEDBACK_리디자인 검토 메모.md](<docs/REDESIGN_FEEDBACK_리디자인 검토 메모.md>) | 리디자인 검토 메모 |
| [CLAUDE.md](CLAUDE.md) | 프로젝트 전체 안내서 (설계 결정, 폴더 구조, API, 서버 공부용 설명, 작업 기록) |

## 빠른 실행 (개발)

```bash
npm install && npm run dev            # 화면 (http://localhost:5173)
cd server && npm install && npm run dev   # 서버 (4000) — server/.env 필요
```
