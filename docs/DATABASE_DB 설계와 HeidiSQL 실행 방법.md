# database — DB 서버에 올릴 파일 모음

goin의 데이터(회원, 선호 코인, AI 상담 기록 등)는 **별도의 DB 서버**에 저장합니다.
이 폴더는 그 DB 서버에 **업로드(실행)할 SQL 파일**을 모아 두는 곳입니다.

> 상태 (2026-11-12): **MariaDB 10.11, goin 전용 데이터베이스 `goin`** (사용자가 HeidiSQL로 생성). 서버(`server/`)가 이 DB에 연결됨.
> 표는 `database/schema/001_goin_core.sql`을 HeidiSQL에서 실행해 만듦 (전용 DB지만 표 이름 `goin_` 접두사는 그대로 유지).

## 폴더 구성

```
database/           # (설명서는 공부용 폴더로 옮김, 2026-11-16)
├─ schema/          # 테이블 만들기 SQL (번호 순서대로 실행)
│                   #   예) 001_users.sql, 002_favorites.sql ...
└─ seed/            # (선택) 개발용 샘플 데이터 SQL
```

## 연결 구조

```
[브라우저] ──/api──▶ [우리 서버 server/] ──DB 접속──▶ [DB 서버]
```

- 브라우저는 DB에 **직접 접속하지 않음** (DB 비밀번호가 노출되므로). 항상 우리 서버를 거침
- 서버의 DB 접속 정보는 `server/.env` 파일에 적음 (`server/.env.example` 참고). `.env`는 git에 올라가지 않음

## 테이블 이름 규칙: 앞에 `goin_` 붙이기 (사용자 결정, 2026-11-12)

- 처음엔 이전 프로젝트(KANU)와 같은 DB를 함께 쓸 예정이라, 이름 충돌(`users`, `sessions` 등)을 피하려고 **모든 goin 테이블은 `goin_`으로 시작**하기로 함
- 이후 사용자가 goin 전용 DB `goin`을 만들었지만, 접두사는 그대로 유지 (어느 DB에 있어도 goin 표임을 바로 알 수 있음)
- 서버 코드에서는 테이블 이름을 한 곳(상수)에 모아 두고 사용할 것 → 이름을 바꿀 일이 생겨도 한 곳만 수정
- ⚠️ KANU 테이블(`goin_`으로 시작하지 않는 테이블)은 **절대 수정·삭제하지 않음**

## 테이블 설계 (확정: 001·002 SQL 파일과 같음)

### goin_users — 회원 (6단계)
| 컬럼 | 설명 |
|---|---|
| id | 회원 번호 (자동 증가, 기본키) |
| email | 로그인 아이디 (중복 불가) |
| password_hash | 비밀번호 **암호화 값** (원래 비밀번호는 저장하지 않음) |
| nickname | 화면에 보일 이름 |
| created_at | 가입 일시 |

### goin_favorites — 선호 코인 (6단계)
| 컬럼 | 설명 |
|---|---|
| user_id | 회원 번호 (goin_users.id 참조) |
| market | 마켓 코드 (예: KRW-BTC) |
| created_at | 추가 일시 |

- (user_id, market) 조합은 중복 불가 → 같은 코인을 두 번 추가하지 못함

### goin_conversations — AI 상담 대화방 (7단계)
| 컬럼 | 설명 |
|---|---|
| id | 대화 번호 (주소 `/ai/대화번호`에 사용) |
| user_id | 회원 번호 |
| market | 관련 코인 (없으면 비어 있음 = 일반 상담) |
| title | 대화 제목 (기본값 "비트코인에 대하여", **사용자가 변경 가능**) |
| created_at / updated_at | 생성 / 마지막 대화 일시 |

### goin_messages — 대화 내용 (7단계)
| 컬럼 | 설명 |
|---|---|
| id | 메시지 번호 |
| conversation_id | 대화 번호 (goin_conversations.id 참조) |
| role | `user`(사용자) / `assistant`(AI) |
| content | 내용 |
| created_at | 작성 일시 |

- "기록이 오래되거나 많은 경우 지워질 수 있어요" 정책 (사용자 결정): **회원당 최근 대화 20개만 보관** → 새 대화를 만들 때 서버가 오래된 대화 삭제(메시지도 함께). AI 에게는 대화의 최근 메시지 20개만 보냄

### goin_ai_usage — 회원별 하루 AI 질문 횟수 (7단계)
| 컬럼 | 설명 |
|---|---|
| user_id + usage_date | 기본키 (회원 × 한국 날짜 당 1줄) |
| count | 그날 질문 횟수 (하루 20번 제한) |

### goin_user_settings — 회원 설정 (6단계)
| 컬럼 | 설명 |
|---|---|
| user_id | 회원 번호 (goin_users.id 참조, 기본키 → 회원당 1줄) |
| min_trade_price | 메인 상·하위 최소 거래대금 (원, 허용 값: 0 / 1억 / 10억 / 100억) |
| updated_at | 마지막 수정 일시 |

### goin_sessions — 로그인 상태 (6단계)
- 로그인 유지 정보 저장용. KANU처럼 `express-mysql-session`을 쓰면 테이블 이름 옵션(`schema.tableName`)으로 `goin_sessions` 지정 (KANU의 `sessions`와 분리)

### goin_market_summaries — AI 금일 시장요약 (7단계)
| 컬럼 | 설명 |
|---|---|
| summary_date | 한국 날짜 (하루 1개, 기본키) |
| content | 요약 내용 |
| created_at | 생성 일시 |

## 업로드(적용) 방법 — HeidiSQL

DB 서버는 **MariaDB 10.11** (HeidiSQL 상태 표시줄에서 확인). 이전 프로젝트(KANU·FUREVER)와 같은 방식으로 HeidiSQL에서 SQL 파일을 실행합니다.

1. HeidiSQL로 DB 서버에 접속
2. 왼쪽 목록에서 **`goin` 데이터베이스를 클릭해서 선택** (사용자가 만든 goin 전용 DB)
3. `database/schema/` 안의 파일을 **번호 순서대로** 열어서 **F9(전체 실행)**
   - `001_goin_core.sql` — 회원 / 로그인 상태 / 선호 코인 / 회원 설정 (6단계)
   - `002_goin_ai.sql` — AI 상담 대화 / 메시지 / 하루 질문 횟수 / 금일 시장요약 (7단계)
4. 각 파일 맨 아래 `SHOW TABLES LIKE 'goin\_%'` 결과로 표가 만들어졌는지 확인

- 모든 파일은 `CREATE TABLE IF NOT EXISTS`만 사용 → 여러 번 실행해도 안전, 기존 표·데이터를 지우지 않음
- `goin` DB는 이미 만들어져 있으므로 `001` 파일 위쪽의 `CREATE DATABASE` / `USE goin` 주석은 **풀지 않음** (새 서버에 처음부터 만들 때만 사용)
- ⚠️ `mysite`(KANU)에도 `products` 등 같은 이름의 표가 있음 → 삭제·실행 전에 왼쪽에서 **`goin`이 선택됐는지** 확인. KANU의 `schema.sql`을 goin에서 실행하지 않도록 파일 이름도 확인
- 표를 만들었는데 왼쪽 목록에 안 보이면 **F5(새로 고침)**
- 서버 저장 코드(`server/src/store/`)는 SQL로 전환 완료 → 표만 만들면 회원가입·로그인·선호 코인·설정이 이 DB에 저장됨
