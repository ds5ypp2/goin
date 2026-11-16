-- =========================================================
-- goin 데이터베이스 구조 (1) — 회원 / 로그인 상태 / 선호 코인 / 회원 설정
-- 만든 날: 2026-11-12   대상: MariaDB 10.11 (HeidiSQL 로 실행)
--
-- [실행 방법 — HeidiSQL]
--   1) 왼쪽 목록에서 goin 테이블을 넣을 데이터베이스를 클릭해서 선택
--      (지금 결정: 기존 DB 를 같이 쓰고 모든 표 이름 앞에 goin_ — docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md 참고)
--   2) 파일 > SQL 파일 불러오기 로 이 파일 열기 (또는 새 쿼리 탭에 전체 붙여넣기)
--   3) F9 (전체 실행)
--   4) 맨 아래 SHOW TABLES 결과에 goin_ 표 4개가 보이면 성공
--
-- [안전 장치]
--   - 모든 표가 goin_ 으로 시작 → 같은 DB 에 있는 다른 프로젝트(KANU 등)의 표와 이름이 겹치지 않음
--   - CREATE TABLE IF NOT EXISTS → 이미 있는 표는 건너뜀. 여러 번 실행해도 데이터가 지워지지 않음
--   - DROP / DELETE / ALTER 없음 → 기존 표·데이터를 바꾸거나 지우지 않음
--
-- [goin 전용 데이터베이스를 따로 만들 경우 (a안)]
--   아래 두 줄의 "-- " 를 지우고 실행하면 goin 데이터베이스를 새로 만들고 그 안에 표를 만듦
--   (표 이름은 goin_ 그대로 둬도 문제없음)
-- CREATE DATABASE IF NOT EXISTS goin DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE goin;
--
-- 표 구조를 바꾸면 이 파일, docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md, server/src/store/ 의 코드를 같이 고칠 것
-- =========================================================


-- ===== 회원 =====
-- 회원가입 화면(Login.tsx 회원가입 탭): 아이디(이메일), 닉네임, 비밀번호
-- 서버 코드: server/src/store/users.ts
CREATE TABLE IF NOT EXISTS goin_users (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  email          VARCHAR(100) NOT NULL UNIQUE,              -- 로그인 아이디 (서버가 소문자로 바꿔서 저장)
  nickname       VARCHAR(20)  NOT NULL,                     -- 화면에 보일 이름 (2~20자)
  password_hash  VARCHAR(255) NOT NULL,                     -- bcrypt 암호화된 비밀번호 (원래 비밀번호는 저장 안 함)
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ===== 로그인 상태 (세션) =====
-- express-mysql-session 이 쓰는 모양 그대로 (서버를 다시 켜도 로그인 유지)
-- 서버 코드: server/src/index.ts 의 session 설정 (DB 로 옮길 때 표 이름을 goin_sessions 로 지정)
CREATE TABLE IF NOT EXISTS goin_sessions (
  session_id  VARCHAR(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  expires     INT(11) UNSIGNED NOT NULL,                    -- 만료 시각 (초 단위 숫자)
  data        MEDIUMTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  PRIMARY KEY (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ===== 선호 코인 =====
-- 코인 목록 ☆/★, 상세 ☆/★, 메인 "선호 코인" 구역
-- 서버 코드: server/src/store/favorites.ts
CREATE TABLE IF NOT EXISTS goin_favorites (
  user_id     INT          NOT NULL,                        -- 누가 (goin_users.id)
  market      VARCHAR(20)  NOT NULL,                        -- 어떤 코인 (업비트 마켓 코드, 예: KRW-BTC)
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,  -- 추가한 순서대로 보여 주는 데 사용
  PRIMARY KEY (user_id, market),                            -- 같은 회원이 같은 코인을 두 번 추가할 수 없음
  CONSTRAINT fk_goin_favorites_user
    FOREIGN KEY (user_id) REFERENCES goin_users (id)
    ON DELETE CASCADE                                       -- 회원이 탈퇴(삭제)되면 그 회원의 선호 코인도 같이 삭제
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ===== 회원 설정 =====
-- 메인 "등락률 상·하위"의 최소 거래대금 (로그인 회원별 저장)
-- 서버 코드: server/src/store/settings.ts
CREATE TABLE IF NOT EXISTS goin_user_settings (
  user_id          INT      NOT NULL PRIMARY KEY,           -- 회원당 1줄
  min_trade_price  BIGINT   NOT NULL,                       -- 원 단위. 허용 값 0 / 1억 / 10억 / 100억
                                                            --   (100억은 INT 최댓값 약 21억을 넘어서 BIGINT)
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_goin_user_settings_user
    FOREIGN KEY (user_id) REFERENCES goin_users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ===== 확인 =====
-- goin_ 으로 시작하는 표 목록 (4개가 보이면 성공)
SHOW TABLES LIKE 'goin\_%';
