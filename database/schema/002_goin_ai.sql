-- =========================================================
-- goin 데이터베이스 구조 (2) — AI 상담 대화 / 메시지 / 하루 사용 횟수 / 금일 시장요약
-- 만든 날: 2026-11-12   대상: MariaDB 10.11 (HeidiSQL 로 실행)
--
-- [실행 방법 — HeidiSQL]
--   1) 왼쪽 목록에서 goin 데이터베이스를 클릭해서 선택  (⚠️ mysite·furever 가 아닌지 확인)
--   2) 파일 > SQL 파일 불러오기 로 이 파일(002_goin_ai.sql) 열기
--   3) F9 (전체 실행)   ※ Ctrl+F9 / Shift+F9 는 한 문장만 실행하므로 쓰지 않기
--   4) 맨 아래 SHOW TABLES 결과에 goin_ 표 8개(001 의 4개 + 이 파일의 4개)가 보이면 성공
--      왼쪽 목록에 안 보이면 F5(새로 고침)
--
-- [안전 장치]
--   - CREATE TABLE IF NOT EXISTS 만 사용 → 여러 번 실행해도 기존 표·데이터를 지우지 않음
--   - DROP / DELETE / ALTER 없음
--   - 001_goin_core.sql 을 먼저 실행해야 함 (goin_users 를 참조)
--
-- [사용자 결정 (2026-11-12)]
--   - 회원당 하루 질문 20번          → goin_ai_usage 로 셈 (서버 상수 AI_DAILY_LIMIT)
--   - 회원당 최근 대화 20개만 보관    → 21번째 대화를 만들면 가장 오래된 대화를 서버가 삭제 (MAX_CONVERSATIONS)
--   - AI 에게는 최근 메시지 20개만 보냄 → DB 에는 전부 저장 (AI_CONTEXT_MESSAGES)
--
-- 표 구조를 바꾸면 이 파일, docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md, server/src/store/ 의 코드를 같이 고칠 것
-- =========================================================


-- ===== AI 상담 대화방 =====
-- 주소 /ai/대화번호 의 "대화번호" = id
-- 서버 코드: server/src/store/conversations.ts
CREATE TABLE IF NOT EXISTS goin_conversations (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT          NOT NULL,                        -- 대화 주인 (goin_users.id)
  market      VARCHAR(20)  NULL,                            -- 관련 코인 (예: KRW-BTC). NULL = 일반 상담
  title       VARCHAR(50)  NOT NULL,                        -- 대화 제목 (예: "비트코인에 대하여", 사용자가 변경 가능)
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP, -- 마지막 대화 시각 (메시지를 추가할 때 서버가 갱신)
  INDEX idx_goin_conv_user (user_id, updated_at),           -- "내 대화 목록 최근 순" 을 빠르게
  CONSTRAINT fk_goin_conv_user FOREIGN KEY (user_id)
    REFERENCES goin_users (id) ON DELETE CASCADE            -- 회원이 지워지면 대화도 함께 삭제
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ===== 대화 내용 (메시지) =====
-- 서버 코드: server/src/store/conversations.ts
CREATE TABLE IF NOT EXISTS goin_messages (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  conversation_id  INT          NOT NULL,                   -- 어느 대화의 메시지인지 (goin_conversations.id)
  role             ENUM('user', 'assistant') NOT NULL,      -- user = 사용자 질문, assistant = AI 답변
  content          TEXT         NOT NULL,
  created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_goin_msg_conv (conversation_id, id),            -- "이 대화의 메시지 순서대로" 를 빠르게
  CONSTRAINT fk_goin_msg_conv FOREIGN KEY (conversation_id)
    REFERENCES goin_conversations (id) ON DELETE CASCADE    -- 대화가 지워지면 메시지도 함께 삭제
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ===== 회원별 하루 AI 질문 횟수 =====
-- 대화를 지워도 횟수가 줄지 않도록 메시지와 따로 셈 (한국 날짜 기준)
-- 서버 코드: server/src/store/aiUsage.ts
CREATE TABLE IF NOT EXISTS goin_ai_usage (
  user_id     INT      NOT NULL,
  usage_date  DATE     NOT NULL,                            -- 한국 날짜 (예: 2026-11-12)
  count       INT      NOT NULL DEFAULT 0,                  -- 그날 질문한 횟수
  PRIMARY KEY (user_id, usage_date),                        -- 회원 × 날짜 당 1줄
  CONSTRAINT fk_goin_usage_user FOREIGN KEY (user_id)
    REFERENCES goin_users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ===== AI 금일 시장요약 =====
-- 하루 1번 만들어 저장해 두고 그날은 계속 재사용 (AI 비용 절약)
-- 서버 코드: server/src/store/summaries.ts
CREATE TABLE IF NOT EXISTS goin_market_summaries (
  summary_date  DATE     NOT NULL PRIMARY KEY,              -- 한국 날짜, 하루 1줄
  content       TEXT     NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ===== 결과 확인 =====
SHOW TABLES LIKE 'goin\_%';
